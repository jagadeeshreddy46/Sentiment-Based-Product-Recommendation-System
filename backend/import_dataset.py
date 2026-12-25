"""
Safe and repeatable importer for the sample customer review dataset.

Features:
- Imports reviews from the project CSV dataset.
- Creates products using product_name + category.
- Preserves supplied sentiment labels.
- Preserves duplicate source review IDs when row contents differ.
- Prevents importing the same source row twice.
- Does not modify existing users or reviews.
"""

import csv
import hashlib
import json
from pathlib import Path

from sqlalchemy.exc import SQLAlchemyError

from app.database import Base, engine, SessionLocal
from app import models
from app.services.ml_service import clean_text


# ---------------------------------------------------------
# Configuration
# ---------------------------------------------------------

PROJECT_DIR = Path(__file__).resolve().parent.parent

CSV_PATH = (
    PROJECT_DIR
    / "sample_data"
    / "cleaned_customer_reviews.csv"
)

SOURCE_FILENAME = CSV_PATH.name

VALID_SENTIMENTS = {
    "positive": "Positive",
    "negative": "Negative",
    "neutral": "Neutral",
}

SENTIMENT_POLARITY = {
    "Positive": 1.0,
    "Negative": -1.0,
    "Neutral": 0.0,
}


# ---------------------------------------------------------
# Helper functions
# ---------------------------------------------------------

def generate_source_key(row):
    """
    Generate a unique fingerprint for the complete source row.

    Including every column means two rows with the same source
    review ID but different ratings remain separate records.
    """

    normalized_row = {
        key: str(value).strip()
        for key, value in row.items()
    }

    row_json = json.dumps(
        normalized_row,
        sort_keys=True,
        ensure_ascii=False,
    )

    return hashlib.sha256(
        row_json.encode("utf-8")
    ).hexdigest()


def get_source_review_id(value):
    """Convert the source review ID into an integer."""

    try:
        return int(float(value))
    except (ValueError, TypeError):
        return None


def validate_row(row, row_number):
    """Validate required dataset fields."""

    required_fields = [
        "review_id",
        "product_name",
        "category",
        "rating",
        "review_text",
        "true_sentiment",
    ]

    for field in required_fields:
        if not row.get(field, "").strip():
            raise ValueError(
                f"Row {row_number}: Missing required field '{field}'."
            )

    product_name = row["product_name"].strip()
    category = row["category"].strip()
    review_text = row["review_text"].strip()

    try:
        rating = int(float(row["rating"]))
    except (ValueError, TypeError):
        raise ValueError(
            f"Row {row_number}: Invalid rating."
        )

    if rating < 1 or rating > 5:
        raise ValueError(
            f"Row {row_number}: Rating must be between 1 and 5."
        )

    sentiment_key = row["true_sentiment"].strip().lower()

    if sentiment_key not in VALID_SENTIMENTS:
        raise ValueError(
            f"Row {row_number}: Invalid sentiment label."
        )

    return {
        "product_name": product_name,
        "category": category,
        "rating": rating,
        "review_text": review_text,
        "sentiment": VALID_SENTIMENTS[sentiment_key],
    }


def get_or_create_product(db, product_name, category):
    """
    Find or create a product using both its name and category.
    """

    product = (
        db.query(models.Product)
        .filter(
            models.Product.product_name == product_name,
            models.Product.category == category,
        )
        .first()
    )

    if product is None:
        product = models.Product(
            product_name=product_name,
            category=category,
        )

        db.add(product)
        db.flush()

    return product


# ---------------------------------------------------------
# Main import function
# ---------------------------------------------------------

def import_dataset():

    if not CSV_PATH.exists():
        raise FileNotFoundError(
            f"Dataset not found: {CSV_PATH}"
        )

    # Create any newly introduced tables if necessary.
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    inserted = 0
    skipped = 0
    sentiment_counts = {
        "Positive": 0,
        "Negative": 0,
        "Neutral": 0,
    }

    try:

        with CSV_PATH.open(
            "r",
            encoding="utf-8-sig",
            newline="",
        ) as file:

            reader = csv.DictReader(file)

            expected_columns = {
                "review_id",
                "product_name",
                "category",
                "rating",
                "review_text",
                "true_sentiment",
            }

            actual_columns = set(reader.fieldnames or [])

            missing_columns = expected_columns - actual_columns

            if missing_columns:
                raise ValueError(
                    f"Missing CSV columns: {missing_columns}"
                )

            for row_number, row in enumerate(reader, start=2):

                source_key = generate_source_key(row)

                # Prevent duplicate imports.
                existing = (
                    db.query(models.ImportedReview)
                    .filter(
                        models.ImportedReview.source_key
                        == source_key
                    )
                    .first()
                )

                if existing:
                    skipped += 1
                    continue

                validated = validate_row(
                    row,
                    row_number,
                )

                product = get_or_create_product(
                    db,
                    validated["product_name"],
                    validated["category"],
                )

                # Create the review without assigning an
                # unidentified customer to it.
                review = models.Review(
                    product_id=product.product_id,
                    review_text=validated["review_text"],
                    rating=validated["rating"],
                )

                db.add(review)
                db.flush()

                sentiment = validated["sentiment"]

                sentiment_result = models.SentimentResult(
                    review_id=review.review_id,
                    cleaned_text=clean_text(
                        validated["review_text"]
                    ),
                    sentiment_label=sentiment,
                    polarity_score=SENTIMENT_POLARITY[sentiment],
                )

                db.add(sentiment_result)

                imported_record = models.ImportedReview(
                    source_key=source_key,
                    source_review_id=get_source_review_id(
                        row.get("review_id")
                    ),
                    review_id=review.review_id,
                    source_filename=SOURCE_FILENAME,
                )

                db.add(imported_record)

                inserted += 1
                sentiment_counts[sentiment] += 1

        # Commit everything together.
        db.commit()

        print("\n========== DATASET IMPORT RESULT ==========")
        print(f"Dataset: {SOURCE_FILENAME}")
        print(f"New reviews imported: {inserted}")
        print(f"Duplicate rows skipped: {skipped}")
        print(f"Total processed: {inserted + skipped}")

        print("\nSentiment distribution of newly imported rows:")

        for label, count in sentiment_counts.items():
            print(f"{label}: {count}")

        print("\nDataset import completed successfully.")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    try:
        import_dataset()

    except (ValueError, FileNotFoundError, SQLAlchemyError) as error:
        print("\nDATASET IMPORT FAILED")
        print(error)
        raise

    except Exception as error:
        print("\nUNEXPECTED IMPORT ERROR")
        print(error)
        raise