from datetime import datetime
from io import BytesIO
import hashlib
import json
import re
import html

import pandas as pd
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.security import get_current_user
from app import models, schemas
from app.services.ml_service import predict_new_review

router = APIRouter(dependencies=[Depends(get_current_user)], tags=["upload"])

MAX_FILE_SIZE = 10 * 1024 * 1024

TEXT_COLUMNS = ["review_text", "review", "text", "Review", "ReviewText"]
PRODUCT_COLUMNS = ["product_name", "Product", "ProductName"]
CATEGORY_COLUMNS = ["category", "Category"]
RATING_COLUMNS = ["rating", "Rating", "stars", "Stars"]
CUSTOMER_COLUMNS = ["customer_name", "Customer", "CustomerName"]
BRAND_COLUMNS = ["brand", "Brand"]
REVIEW_ID_COLUMNS = ["review_id", "ReviewID", "id"]
DATE_COLUMNS = ["review_date", "ReviewDate", "date", "Date", "created_at"]


def normalize_text(value):
    """Normalize text for consistent product matching."""
    if value is None or pd.isna(value):
        return ""

    value = html.unescape(str(value))
    value = re.sub(r"<[^>]+>", " ", value)
    value = re.sub(r"https?://\S+|www\.\S+", " ", value, flags=re.IGNORECASE)
    value = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", " ", value)
    return re.sub(r"\s+", " ", value).strip()[:5000]


def normalize_key(value):
    """Case-insensitive comparison key."""
    return normalize_text(value).casefold()


def find_column(df, candidates):
    """Find columns case-insensitively and tolerate spaces/underscores."""
    normalized = {re.sub(r"[\s_-]+", "", str(col)).casefold(): col for col in df.columns}
    for candidate in candidates:
        key = re.sub(r"[\s_-]+", "", candidate).casefold()
        if key in normalized:
            return normalized[key]
    return None


def generate_source_key(product, category, rating, text, customer):
    """Generate a stable fingerprint for an uploaded review."""

    payload = {
        "product": normalize_key(product),
        "category": normalize_key(category),
        "rating": rating,
        "review_text": normalize_key(text),
        "customer": normalize_key(customer),
    }

    raw = json.dumps(
        payload,
        sort_keys=True,
        ensure_ascii=False
    )

    return hashlib.sha256(raw.encode("utf-8")).hexdigest()


def get_or_create_product(db, name, category, brand):
    """
    Match products by normalized name.

    Never create another product merely because its category
    differs from an existing product's category.
    """

    normalized_name = normalize_key(name)

    products = db.query(models.Product).all()

    product = next(
        (
            item for item in products
            if normalize_key(item.product_name) == normalized_name
        ),
        None
    )

    if product is None:
        product = models.Product(
            product_name=name,
            category=category or "Uncategorized",
            brand=brand or None
        )

        db.add(product)
        db.flush()

        return product, True, False

    category_conflict = False

    existing_category = normalize_key(product.category)
    incoming_category = normalize_key(category)

    if incoming_category:
        if not existing_category or existing_category == "uncategorized":
            product.category = category

        elif existing_category != incoming_category:
            category_conflict = True

    if brand and not product.brand:
        product.brand = brand

    return product, False, category_conflict


@router.post(
    "/upload",
    response_model=schemas.UploadResponse
)
async def upload_reviews(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):

    filename = file.filename or ""
    extension = filename.lower().rsplit(".", 1)[-1]

    if extension not in {"csv", "xlsx"}:
        raise HTTPException(
            status_code=400,
            detail="Upload a CSV or XLSX file."
        )

    contents = await file.read()

    if not contents:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty."
        )

    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File size exceeds the 10 MB limit."
        )

    try:
        if extension == "csv":
            df = pd.read_csv(BytesIO(contents))
        else:
            df = pd.read_excel(BytesIO(contents))

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Unable to read the uploaded file. Check its format."
        )

    if df.empty:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file contains no records."
        )

    # Normalize column headers.
    df.columns = [str(column).strip() for column in df.columns]

    text_col = find_column(df, TEXT_COLUMNS)

    if not text_col:
        raise HTTPException(
            status_code=400,
            detail="Review text column is required."
        )

    product_col = find_column(df, PRODUCT_COLUMNS)
    if not product_col:
        raise HTTPException(
            status_code=400,
            detail="Product name column is required. Use product_name or Product.",
        )

    category_col = find_column(df, CATEGORY_COLUMNS)
    rating_col = find_column(df, RATING_COLUMNS)
    customer_col = find_column(df, CUSTOMER_COLUMNS)
    brand_col = find_column(df, BRAND_COLUMNS)
    review_id_col = find_column(df, REVIEW_ID_COLUMNS)
    date_col = find_column(df, DATE_COLUMNS)

    inserted = 0
    skipped = 0
    new_products = 0

    breakdown = {
        "Positive": 0,
        "Negative": 0,
        "Neutral": 0
    }

    category_conflicts = []
    row_errors = []

    product_cache = {}
    customer_cache = {}

    try:

        for row_number, (_, row) in enumerate(df.iterrows(), start=2):

            review_text = normalize_text(row.get(text_col))

            if not review_text:
                skipped += 1
                continue

            product_name = (
                normalize_text(row.get(product_col))
                if product_col else ""
            )

            category = (
                normalize_text(row.get(category_col))
                if category_col else ""
            )

            brand = (
                normalize_text(row.get(brand_col))
                if brand_col else ""
            )

            customer_name = (
                normalize_text(row.get(customer_col))
                if customer_col else ""
            )

            # Validate ratings.
            rating = None

            if rating_col and pd.notna(row.get(rating_col)):
                try:
                    rating_value = float(row[rating_col])

                    if not rating_value.is_integer():
                        raise ValueError()

                    rating = int(rating_value)

                    if rating < 1 or rating > 5:
                        raise ValueError()

                except (ValueError, TypeError):
                    skipped += 1
                    row_errors.append(
                        f"Row {row_number}: Rating must be an integer from 1 to 5."
                    )
                    continue

            # Find or create product.
            product = None

            if product_name:

                product_key = normalize_key(product_name)

                if product_key not in product_cache:

                    product, created, conflict = get_or_create_product(
                        db,
                        product_name,
                        category,
                        brand
                    )

                    product_cache[product_key] = product

                    if created:
                        new_products += 1

                    if conflict:
                        category_conflicts.append(
                            f"{product_name}: existing category "
                            f"'{product.category}', uploaded category "
                            f"'{category}'. Existing category retained."
                        )

                else:
                    product = product_cache[product_key]

                    if (
                        category
                        and normalize_key(product.category)
                        not in {"", "uncategorized", normalize_key(category)}
                    ):
                        message = (
                            f"{product_name}: existing category "
                            f"'{product.category}', uploaded category "
                            f"'{category}'. Existing category retained."
                        )

                        if message not in category_conflicts:
                            category_conflicts.append(message)

            # Find or create customer.
            customer = None

            if customer_name:

                customer_key = normalize_key(customer_name)

                if customer_key not in customer_cache:

                    customer = (
                        db.query(models.Customer)
                        .filter(
                            models.Customer.customer_name.ilike(
                                customer_name
                            )
                        )
                        .first()
                    )

                    if customer is None:
                        customer = models.Customer(
                            customer_name=customer_name
                        )

                        db.add(customer)
                        db.flush()

                    customer_cache[customer_key] = customer

                else:
                    customer = customer_cache[customer_key]

            product_id = product.product_id if product else None
            customer_id = customer.customer_id if customer else None

            # Generate a stable key for duplicate detection.
            source_key = generate_source_key(
                product_name,
                category,
                rating,
                review_text,
                customer_name
            )

            existing_import = (
                db.query(models.ImportedReview)
                .filter(
                    models.ImportedReview.source_key == source_key
                )
                .first()
            )

            if existing_import:
                skipped += 1
                continue

            # Also check existing reviews that predate upload tracking.
            duplicate_query = db.query(models.Review).filter(
                models.Review.product_id == product_id,
                models.Review.review_text == review_text,
                models.Review.rating == rating
            )

            if customer_id is not None:
                duplicate_query = duplicate_query.filter(
                    models.Review.customer_id == customer_id
                )
            else:
                duplicate_query = duplicate_query.filter(
                    models.Review.customer_id.is_(None)
                )

            if duplicate_query.first():
                skipped += 1
                continue

            review_date = datetime.utcnow()
            if date_col and pd.notna(row.get(date_col)):
                parsed_date = pd.to_datetime(row.get(date_col), errors="coerce", utc=True)
                if not pd.isna(parsed_date):
                    review_date = parsed_date.to_pydatetime().replace(tzinfo=None)

            review = models.Review(
                customer_id=customer_id,
                product_id=product_id,
                review_text=review_text,
                rating=rating,
                review_date=review_date
            )

            db.add(review)
            db.flush()

            label, polarity, cleaned = predict_new_review(
                review_text,
                product_name=product_name or "",
                category=category or ""
            )

            result = models.SentimentResult(
                review_id=review.review_id,
                cleaned_text=cleaned,
                sentiment_label=label,
                polarity_score=polarity
            )

            db.add(result)

            source_review_id = None

            if review_id_col and pd.notna(row.get(review_id_col)):
                try:
                    source_review_id = int(float(row[review_id_col]))
                except (ValueError, TypeError):
                    source_review_id = None

            imported = models.ImportedReview(
                source_key=source_key,
                source_review_id=source_review_id,
                review_id=review.review_id,
                source_filename=filename[:255] or "uploaded_file"
            )

            db.add(imported)

            inserted += 1
            breakdown[label] = breakdown.get(label, 0) + 1

        # First successful upload replaces the starter demo dataset atomically.
        # If any exception occurs below, rollback restores the demo rows.
        if inserted > 0:
            demo_imports = db.query(models.ImportedReview).filter(
                models.ImportedReview.source_filename == "__sentimentai_demo__"
            ).all()
            demo_review_ids = [item.review_id for item in demo_imports]
            if demo_review_ids:
                db.query(models.SentimentResult).filter(
                    models.SentimentResult.review_id.in_(demo_review_ids)
                ).delete(synchronize_session=False)
                db.query(models.ImportedReview).filter(
                    models.ImportedReview.review_id.in_(demo_review_ids)
                ).delete(synchronize_session=False)
                db.query(models.Review).filter(
                    models.Review.review_id.in_(demo_review_ids)
                ).delete(synchronize_session=False)
                # Remove demo-only products, retaining any product used by uploaded rows.
                demo_product_ids = [p.product_id for p in db.query(models.Product).all()]
                for product_id in demo_product_ids:
                    has_reviews = db.query(models.Review).filter(
                        models.Review.product_id == product_id
                    ).first()
                    if not has_reviews:
                        db.query(models.Product).filter(
                            models.Product.product_id == product_id
                        ).delete(synchronize_session=False)
                db.query(models.Customer).filter(~models.Customer.reviews.any()).delete(synchronize_session=False)
        db.commit()

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Upload failed. All changes were rolled back."
        )

    return schemas.UploadResponse(
        total_rows=int(len(df)),
        inserted=inserted,
        skipped=skipped,
        sentiment_breakdown=breakdown,
        new_products=new_products,
        category_conflicts=category_conflicts,
        row_errors=row_errors
    )
