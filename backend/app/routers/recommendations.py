from datetime import datetime
from collections import defaultdict

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.security import get_current_user
from app import models, schemas
from app.services.ml_service import get_top_words
from app.services.recommendation_service import (
    suggest_recommendations,
    generate_executive_summary,
)

router = APIRouter(dependencies=[Depends(get_current_user)], tags=["recommendations"])


@router.get("/recommendations", response_model=schemas.RecommendationsResponse)
def get_recommendations(db: Session = Depends(get_db)):
    reviews = (
        db.query(models.Review, models.SentimentResult)
        .outerjoin(models.SentimentResult, models.Review.review_id == models.SentimentResult.review_id)
        .all()
    )

    total = len(reviews)
    ratings = [r.rating for r, s in reviews if r.rating]
    avg_rating = round(sum(ratings) / len(ratings), 2) if ratings else 0.0

    label_counts = defaultdict(int)
    for _, s in reviews:
        if s:
            label_counts[s.sentiment_label] += 1

    positive_pct = round(100 * label_counts.get("Positive", 0) / total, 1) if total else 0.0
    negative_pct = round(100 * label_counts.get("Negative", 0) / total, 1) if total else 0.0
    neutral_pct = round(100 * label_counts.get("Neutral", 0) / total, 1) if total else 0.0

    negative_texts = [r.review_text for r, s in reviews if s and s.sentiment_label == "Negative"]
    top_negative_words = [w for w, _ in get_top_words(negative_texts, top_n=10)]

    summary = generate_executive_summary(
        total_reviews=total,
        average_rating=avg_rating,
        positive_pct=positive_pct,
        negative_pct=negative_pct,
        neutral_pct=neutral_pct,
    )

    recs = suggest_recommendations(
        positive_pct=positive_pct,
        negative_pct=negative_pct,
        neutral_pct=neutral_pct,
        average_rating=avg_rating,
        top_negative_words=top_negative_words,
    )

    return schemas.RecommendationsResponse(
        executive_summary=summary,
        recommendations=recs,
        generated_at=datetime.utcnow(),
    )


ASPECT_KEYWORDS = {
    "Battery": {"battery", "charge", "charging", "power"},
    "Price & Value": {"price", "cost", "expensive", "cheap", "value", "worth"},
    "Delivery": {"delivery", "shipping", "arrived", "late", "package"},
    "Product Quality": {"quality", "material", "build", "durable", "damaged"},
    "Customer Service": {"service", "support", "refund", "response", "staff"},
    "Design & Comfort": {"design", "comfortable", "uncomfortable", "fit", "look"},
    "Performance": {"performance", "speed", "smooth", "slow", "works", "working"},
}

@router.get("/insights/aspects")
def get_aspect_insights(db: Session = Depends(get_db)):
    rows = (db.query(models.Review.review_text, models.SentimentResult.sentiment_label)
            .join(models.SentimentResult, models.SentimentResult.review_id == models.Review.review_id).all())
    output = []
    for aspect, keywords in ASPECT_KEYWORDS.items():
        matched = [(text or "", label or "Neutral") for text, label in rows
                   if any(word in (text or "").casefold() for word in keywords)]
        if not matched:
            continue
        counts = {"Positive": 0, "Negative": 0, "Neutral": 0}
        for _, label in matched:
            if label in counts: counts[label] += 1
        total = len(matched)
        output.append({"aspect": aspect, "total_reviews": total,
                       "positive_pct": round(counts["Positive"] * 100 / total, 1),
                       "negative_pct": round(counts["Negative"] * 100 / total, 1),
                       "neutral_pct": round(counts["Neutral"] * 100 / total, 1)})
    return {"aspects": output, "note": "Keyword-based aspect matching; sentiment labels come from the active review dataset."}


@router.get("/insights/overview")
def get_business_overview(db: Session = Depends(get_db)):
    """Decision-support summaries calculated from the active review dataset."""
    rows = (db.query(models.Review, models.SentimentResult, models.Product)
            .outerjoin(models.SentimentResult, models.Review.review_id == models.SentimentResult.review_id)
            .outerjoin(models.Product, models.Review.product_id == models.Product.product_id).all())
    categories = defaultdict(lambda: {"reviews":0,"rating_total":0,"rating_count":0,"positive":0,"negative":0,"neutral":0})
    products = defaultdict(lambda: {"reviews":0,"rating_total":0,"rating_count":0,"positive":0,"negative":0,"neutral":0})
    mismatches=[]; negative_texts=[]; monthly=defaultdict(lambda:{"positive":0,"negative":0,"neutral":0})
    for review, sentiment, product in rows:
        label = sentiment.sentiment_label if sentiment else "Unclassified"
        category = (product.category if product and product.category else "Uncategorised")
        name = product.product_name if product and product.product_name else "Unknown product"
        for bucket in (categories[category], products[name]):
            bucket["reviews"] += 1
            if review.rating is not None: bucket["rating_total"] += review.rating; bucket["rating_count"] += 1
            if label.lower() in ("positive","negative","neutral"): bucket[label.lower()] += 1
        if label == "Negative": negative_texts.append(review.review_text or "")
        if review.rating is not None and ((review.rating >= 4 and label == "Negative") or (review.rating <= 2 and label == "Positive")):
            mismatches.append({"product":name,"rating":review.rating,"sentiment":label,"review":(review.review_text or "")[:240]})
        if sentiment and review.review_date:
            month=review.review_date.strftime("%Y-%m")
            if label.lower() in monthly[month]: monthly[month][label.lower()] += 1
    def serialise(mapping):
        result=[]
        for name,b in mapping.items():
            n=b["reviews"]; result.append({"name":name,"reviews":n,"average_rating":round(b["rating_total"]/b["rating_count"],2) if b["rating_count"] else 0,
              "positive_pct":round(b["positive"]*100/n,1) if n else 0,"negative_pct":round(b["negative"]*100/n,1) if n else 0,"neutral_pct":round(b["neutral"]*100/n,1) if n else 0})
        return result
    themes = {"battery":["battery","charging","charge"],"price & value":["price","expensive","cheap","worth","value"],"delivery":["delivery","shipping","arrived","package"],"quality & durability":["quality","broken","damaged","durable","defective"],"performance":["slow","performance","overheat","freeze","speed"],"customer support":["support","service","refund","response"]}
    lower=[t.lower() for t in negative_texts]
    complaint_themes=[{"theme":theme,"mentions":sum(any(term in text for term in terms) for text in lower)} for theme,terms in themes.items()]
    return {"total_reviews":len(rows),"category_performance":sorted(serialise(categories),key=lambda x:x["reviews"],reverse=True),
      "product_performance":sorted(serialise(products),key=lambda x:x["reviews"],reverse=True),
      "rating_sentiment_mismatches":mismatches[:30],"negative_review_themes":complaint_themes,
      "monthly_trend":[{"month":m,**v} for m,v in sorted(monthly.items())],
      "methodology_note":"Category and product summaries use stored review sentiment labels. Complaint themes use transparent keyword matching and may overlap; they are exploratory signals, not a trained aspect-based sentiment model."}
