"""
Sentiment-Based Product Recommendation Engine.

Ranks products using:
1. Bayesian average rating             - 40%
2. Positive sentiment ratio            - 30%
3. Sentiment balance                   - 20%
4. Review evidence coverage              - 5%

This is a transparent, review-driven ranking system.
It does not claim purchase-history personalization.
"""

from sqlalchemy import func, case
from sqlalchemy.orm import Session

from app import models


# ---------------------------------------------------------
# Recommendation configuration
# ---------------------------------------------------------

WEIGHTS = {
    "bayesian_rating": 0.35,
    "positive_ratio": 0.35,
    "sentiment_balance": 0.25,
    "review_evidence": 0.05,
}

PRIOR_REVIEW_COUNT = 5
MIN_REVIEWS_FOR_RECOMMENDATION = 5
EVIDENCE_SATURATION_COUNT = 20


# ---------------------------------------------------------
# Main recommendation function
# ---------------------------------------------------------

def get_product_recommendations(
    db: Session,
    category: str | None = None,
    limit: int = 10,
):
    """
    Generate ranked product recommendations.

    Products are evaluated using their associated reviews
    and sentiment results.
    """

    # Global statistics used as Bayesian priors.
    global_stats = (
        db.query(
            func.avg(models.Review.rating),
            func.count(models.Review.review_id),
            func.sum(
                case(
                    (
                        models.SentimentResult.sentiment_label
                        == "Positive",
                        1,
                    ),
                    else_=0,
                )
            ),
            func.sum(
                case(
                    (
                        models.SentimentResult.sentiment_label
                        == "Negative",
                        1,
                    ),
                    else_=0,
                )
            ),
        )
        .join(
            models.SentimentResult,
            models.SentimentResult.review_id
            == models.Review.review_id,
        )
        .first()
    )

    if global_stats is None:
        global_stats = (0, 0, 0, 0)

    global_average_rating = float(global_stats[0] or 0)
    global_review_count = int(global_stats[1] or 0)
    global_positive_count = int(global_stats[2] or 0)
    global_negative_count = int(global_stats[3] or 0)

    if global_review_count == 0:
        global_average_rating = 3.0
        global_positive_ratio = 0.5
        global_sentiment_balance = 0.0
    else:
        global_positive_ratio = (
            global_positive_count / global_review_count
        )

        global_sentiment_balance = (
            global_positive_count - global_negative_count
        ) / global_review_count

    # Aggregate review statistics for every product.
    query = (
        db.query(
            models.Product.product_id,
            models.Product.product_name,
            models.Product.category,
            models.Product.brand,

            func.count(models.Review.review_id).label(
                "review_count"
            ),

            func.avg(models.Review.rating).label(
                "average_rating"
            ),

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
            models.Review.product_id
            == models.Product.product_id,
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

    product_rows = query.all()

    recommendations = []

    for product in product_rows:

        review_count = int(product.review_count or 0)

        average_rating = float(
            product.average_rating or 0
        )

        positive_count = int(
            product.positive_count or 0
        )

        negative_count = int(
            product.negative_count or 0
        )

        neutral_count = int(
            product.neutral_count or 0
        )

        # Avoid ranking products on tiny samples where one or two reviews
        # can dominate the result. They remain visible in the catalogue.
        if review_count < MIN_REVIEWS_FOR_RECOMMENDATION:
            continue

        # ---------------------------------------------
        # 1. Bayesian average rating
        # ---------------------------------------------

        bayesian_rating = (
            (
                review_count * average_rating
                + PRIOR_REVIEW_COUNT * global_average_rating
            )
            / (
                review_count + PRIOR_REVIEW_COUNT
            )
        )

        rating_score = bayesian_rating / 5.0

        # ---------------------------------------------
        # 2. Smoothed positive sentiment ratio
        # ---------------------------------------------

        positive_ratio = (
            positive_count
            + PRIOR_REVIEW_COUNT * global_positive_ratio
        ) / (
            review_count + PRIOR_REVIEW_COUNT
        )

        # ---------------------------------------------
        # 3. Smoothed sentiment balance
        # ---------------------------------------------

        sentiment_balance = (
            positive_count - negative_count
            + PRIOR_REVIEW_COUNT * global_sentiment_balance
        ) / (
            review_count + PRIOR_REVIEW_COUNT
        )

        # Convert range -1..1 into range 0..1.
        sentiment_score = (
            sentiment_balance + 1
        ) / 2

        # ---------------------------------------------
        # 4. Review volume confidence
        # ---------------------------------------------

        # This is an evidence-coverage indicator, not a statistical
        # probability or a claim that the sentiment labels are correct.
        # The asymptotic formula avoids misleading 100% values.
        review_evidence = review_count / (
            review_count + EVIDENCE_SATURATION_COUNT
        )

        # ---------------------------------------------
        # Final recommendation score
        # ---------------------------------------------

        final_score = (
            WEIGHTS["bayesian_rating"] * rating_score
            + WEIGHTS["positive_ratio"] * positive_ratio
            + WEIGHTS["sentiment_balance"] * sentiment_score
            + WEIGHTS["review_evidence"] * review_evidence
        )

        score_percentage = round(
            final_score * 100,
            2,
        )

        # ---------------------------------------------
        # Explanation
        # ---------------------------------------------

        if positive_ratio >= 0.70 and negative_count < positive_count:
            explanation = "Strong positive customer feedback."
        elif positive_ratio >= 0.50 and negative_count <= positive_count:
            explanation = "Generally positive customer feedback."
        elif negative_count > positive_count:
            explanation = "Negative feedback outweighs positive feedback; consider product issues before recommending."
        else:
            explanation = "Mixed customer feedback; review details carefully."

        if review_count < 10:
            explanation += " Based on a small review sample."
        elif review_count >= 20:
            explanation += " Supported by a larger review sample."

        recommendations.append(
            {
                "product_id": product.product_id,
                "product_name": product.product_name,
                "category": product.category,
                "brand": product.brand,
                "review_count": review_count,
                "average_rating": round(
                    average_rating,
                    2,
                ),
                "bayesian_rating": round(
                    bayesian_rating,
                    2,
                ),
                "positive_count": positive_count,
                "negative_count": negative_count,
                "neutral_count": neutral_count,
                "positive_percentage": round(
                    positive_count / review_count * 100,
                    2,
                ),
                "negative_percentage": round(
                    negative_count / review_count * 100,
                    2,
                ),
                "neutral_percentage": round(
                    neutral_count / review_count * 100,
                    2,
                ),
                "review_confidence": round(
                    review_evidence * 100,
                    2,
                ),
                "recommendation_score": score_percentage,
                "explanation": explanation,
            }
        )

    # Products with a clearly dominant negative share receive a modest
    # additional penalty so a strong rating alone cannot hide poor feedback.
    for item in recommendations:
        if item["negative_percentage"] >= 50:
            item["recommendation_score"] = round(
                item["recommendation_score"] * 0.85, 2
            )

    # Highest-scoring products appear first.
    recommendations.sort(
        key=lambda item: (
            item["recommendation_score"],
            item["review_count"],
        ),
        reverse=True,
    )

    return recommendations[:limit]