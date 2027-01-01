"""
Product catalogue and sentiment-based recommendation APIs.
Available to authenticated users and administrators.
"""

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, case
from sqlalchemy.orm import Session
from difflib import SequenceMatcher

from app import models, schemas
from app.database import get_db
from app.security import get_current_user
from app.services.product_recommendation_service import (
    get_product_recommendations,
)


router = APIRouter(prefix="/products", dependencies=[Depends(get_current_user)], tags=["products"])


# ---------------------------------------------------------
# Product catalogue
# ---------------------------------------------------------

@router.get("", response_model=schemas.ProductsResponse)
def get_products(
    category: str | None = None,
    search: str | None = None,
    db: Session = Depends(get_db),
):
    """
    Return the product catalogue with review statistics.
    Supports optional category and name filtering.
    """

    query = (
        db.query(
            models.Product.product_id,
            models.Product.product_name,
            models.Product.category,
            models.Product.brand,

            func.count(
                models.Review.review_id
            ).label("review_count"),

            func.avg(
                models.Review.rating
            ).label("average_rating"),

            func.sum(
                case(
                    (
                        models.SentimentResult.sentiment_label
                        == "Positive",
                        1,
                    ),
                    else_=0,
                )
            ).label("positive_count"),

            func.sum(
                case(
                    (
                        models.SentimentResult.sentiment_label
                        == "Negative",
                        1,
                    ),
                    else_=0,
                )
            ).label("negative_count"),

            func.sum(
                case(
                    (
                        models.SentimentResult.sentiment_label
                        == "Neutral",
                        1,
                    ),
                    else_=0,
                )
            ).label("neutral_count"),
        )
        .outerjoin(
            models.Review,
            models.Review.product_id == models.Product.product_id,
        )
        .outerjoin(
            models.SentimentResult,
            models.SentimentResult.review_id
            == models.Review.review_id,
        )
        .group_by(models.Product.product_id)
    )

    if category:
        query = query.filter(
            func.lower(models.Product.category)
            == category.strip().lower()
        )

    if search:
        query = query.filter(
            models.Product.product_name.ilike(
                f"%{search.strip()}%"
            )
        )

    rows = query.order_by(
        models.Product.product_name.asc()
    ).all()

    products = []

    for row in rows:
        total_reviews = int(row.review_count or 0)

        positive = int(row.positive_count or 0)
        negative = int(row.negative_count or 0)
        neutral = int(row.neutral_count or 0)

        denominator = total_reviews or 1

        products.append(
            schemas.ProductOut(
                product_id=row.product_id,
                product_name=row.product_name,
                category=row.category,
                brand=row.brand,
                review_count=total_reviews,
                average_rating=round(
                    float(row.average_rating or 0), 2
                ),
                positive_percentage=round(
                    positive / denominator * 100, 2
                ),
                negative_percentage=round(
                    negative / denominator * 100, 2
                ),
                neutral_percentage=round(
                    neutral / denominator * 100, 2
                ),
            )
        )

    categories = [
        row[0]
        for row in (
            db.query(models.Product.category)
            .filter(models.Product.category.isnot(None))
            .distinct()
            .order_by(models.Product.category)
            .all()
        )
    ]

    return schemas.ProductsResponse(
        total=len(products),
        categories=categories,
        products=products,
    )


# ---------------------------------------------------------
# Sentiment-based product recommendations
# ---------------------------------------------------------

@router.get(
    "/recommendations",
    response_model=schemas.ProductRecommendationsResponse,
)
def recommend_products(
    category: str | None = None,
    limit: int = Query(default=10, ge=1, le=50),
    db: Session = Depends(get_db),
):
    """
    Return products ranked by the recommendation algorithm.
    """

    recommendations = get_product_recommendations(
        db=db,
        category=category,
        limit=limit,
    )

    return schemas.ProductRecommendationsResponse(
        total=len(recommendations),
        category=category,
        recommendations=recommendations,
    )

@router.get("/duplicate-candidates")
def get_duplicate_candidates(db: Session = Depends(get_db), threshold: float = Query(default=0.86, ge=0.70, le=0.99)):
    """Suggest likely duplicate/variant names for human review; never auto-merge."""
    rows = db.query(models.Product.product_id, models.Product.product_name, models.Product.category).order_by(models.Product.product_name).all()
    normalized = [(r.product_id, r.product_name, (r.product_name or "").casefold().replace("-", " ").replace("_", " ")) for r in rows]
    candidates = []
    for i, left in enumerate(normalized):
        for right in normalized[i + 1:]:
            score = SequenceMatcher(None, left[2], right[2]).ratio()
            if score >= threshold:
                candidates.append({"product_a_id": left[0], "product_a": left[1], "product_b_id": right[0], "product_b": right[1], "similarity": round(score * 100, 1), "review_required": True})
    candidates.sort(key=lambda item: item["similarity"], reverse=True)
    return {"total": len(candidates), "note": "Similarity is a review suggestion, not proof of duplicate identity. No products are merged automatically.", "candidates": candidates[:100]}
