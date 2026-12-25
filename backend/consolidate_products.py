import sqlite3
from datetime import datetime
from pathlib import Path

from app.database import SessionLocal, engine
from app.models import Product, Review, SentimentResult, ImportedReview


# -------------------------------------------------
# Database configuration
# -------------------------------------------------

database_path = engine.url.database
if database_path is None:
    raise ValueError("Database URL does not specify a filesystem path.")

DB_PATH = Path(database_path)

BACKUP_DIR = Path(__file__).resolve().parent / "backups"
BACKUP_DIR.mkdir(parents=True, exist_ok=True)

timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")

BACKUP_PATH = BACKUP_DIR / f"reviews_backup_{timestamp}.db"


# -------------------------------------------------
# Correct product categories
# -------------------------------------------------

CORRECT_CATEGORIES = {
    "Blender": "Home & Kitchen",
    "Coffee Maker": "Home & Kitchen",
    "Dumbbells": "Sports",
    "Face Cream": "Beauty",
    "Headphones": "Electronics",
    "Jeans": "Clothing",
    "Laptop": "Electronics",
    "Novel": "Books",
    "Python Guide": "Books",
    "Shampoo": "Beauty",
    "T-Shirt": "Clothing",
    "Yoga Mat": "Sports",
}


# -------------------------------------------------
# Create database backup
# -------------------------------------------------

def create_backup():

    source = sqlite3.connect(str(DB_PATH))
    destination = sqlite3.connect(str(BACKUP_PATH))

    try:
        source.backup(destination)
    finally:
        destination.close()
        source.close()

    print("Database backup created:")
    print(BACKUP_PATH)


# -------------------------------------------------
# Consolidate duplicate products
# -------------------------------------------------

def consolidate_products():

    db = SessionLocal()

    try:

        original_product_count = db.query(Product).count()
        original_review_count = db.query(Review).count()
        original_sentiment_count = db.query(SentimentResult).count()
        original_imported_count = db.query(ImportedReview).count()

        print("\nBEFORE MIGRATION")
        print("Products:", original_product_count)
        print("Reviews:", original_review_count)
        print("Sentiment results:", original_sentiment_count)
        print("Imported reviews:", original_imported_count)

        merged = 0

        for product_name, correct_category in CORRECT_CATEGORIES.items():

            products = (
                db.query(Product)
                .filter(Product.product_name == product_name)
                .order_by(Product.product_id)
                .all()
            )

            if not products:
                print(f"Skipping missing product: {product_name}")
                continue

            # Find the product already assigned to the correct category.
            target = next(
                (
                    product
                    for product in products
                    if product.category is not None
                    and product.category.lower()
                    == correct_category.lower()
                ),
                None,
            )

            if target is None:
                raise ValueError(
                    f"Correct category record missing for {product_name}"
                )

            # Transfer reviews before deleting redundant products.
            for product in products:

                if product is target:
                    continue

                db.query(Review).filter(
                    Review.product_id == product.product_id
                ).update(
                    {"product_id": target.product_id},
                    synchronize_session=False,
                )

                db.delete(product)
                merged += 1

            print(
                f"Merged {product_name} -> {correct_category}"
            )

        db.flush()

        # Verify records before committing.
        final_product_count = db.query(Product).count()
        final_review_count = db.query(Review).count()
        final_sentiment_count = db.query(SentimentResult).count()
        final_imported_count = db.query(ImportedReview).count()

        if final_review_count != original_review_count:
            raise ValueError("Review count changed unexpectedly.")

        if final_sentiment_count != original_sentiment_count:
            raise ValueError("Sentiment result count changed.")

        if final_imported_count != original_imported_count:
            raise ValueError("Imported review count changed.")

        db.commit()

        print("\nMIGRATION SUCCESSFUL")
        print("Products before:", original_product_count)
        print("Products after:", final_product_count)
        print("Duplicate records removed:", merged)
        print("Reviews preserved:", final_review_count)
        print("Sentiment results preserved:", final_sentiment_count)
        print("Imported review records preserved:", final_imported_count)

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


# -------------------------------------------------
# Main
# -------------------------------------------------

if __name__ == "__main__":

    print("Starting product catalogue migration...")

    create_backup()

    consolidate_products()

    print("\nProduct catalogue migration completed.")