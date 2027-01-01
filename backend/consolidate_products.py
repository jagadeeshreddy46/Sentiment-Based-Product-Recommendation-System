"""Safely merge exact-name duplicate products while preserving every review.

Run from the backend directory:
    python consolidate_products.py

A timestamped SQLite backup is created before any database changes.
Only products whose names match after case/whitespace/punctuation normalization
are merged. Similar-but-different names (for example, Laptop and NovaBook Pro)
are deliberately not merged automatically.
"""
from datetime import datetime
from pathlib import Path
import re
import shutil
import sqlite3
import unicodedata

from sqlalchemy import func
from app.database import SessionLocal, engine
from app import models


def product_key(value: str | None) -> str:
    value = unicodedata.normalize("NFKC", value or "").casefold()
    return "".join(ch for ch in value if ch.isalnum())


def create_backup() -> Path:
    raw_path = engine.url.database
    if not raw_path or raw_path == ":memory:":
        raise RuntimeError("A file-backed database is required for this migration.")
    db_path = Path(raw_path).resolve()
    if not db_path.exists():
        raise FileNotFoundError(f"Database not found: {db_path}")
    backup_dir = Path(__file__).resolve().parent / "backups"
    backup_dir.mkdir(parents=True, exist_ok=True)
    backup_path = backup_dir / f"reviews_before_product_merge_{datetime.now():%Y%m%d_%H%M%S}.db"
    source = sqlite3.connect(str(db_path))
    destination = sqlite3.connect(str(backup_path))
    try:
        source.backup(destination)
    finally:
        destination.close()
        source.close()
    return backup_path


def main() -> None:
    backup_path = create_backup()
    print(f"Database backup: {backup_path}")
    db = SessionLocal()
    merged = 0
    preserved_reviews = db.query(models.Review).count()
    try:
        products = db.query(models.Product).order_by(models.Product.product_id).all()
        groups: dict[str, list[models.Product]] = {}
        for product in products:
            key = product_key(product.product_name)
            if key:
                groups.setdefault(key, []).append(product)

        for group in groups.values():
            if len(group) < 2:
                continue
            # Keep the record with the most reviews, then the lowest ID.
            group.sort(key=lambda p: (-len(p.reviews), p.product_id))
            target = group[0]
            for duplicate in group[1:]:
                db.query(models.Review).filter(
                    models.Review.product_id == duplicate.product_id
                ).update(
                    {models.Review.product_id: target.product_id},
                    synchronize_session=False,
                )
                if not target.category and duplicate.category:
                    target.category = duplicate.category
                if not target.brand and duplicate.brand:
                    target.brand = duplicate.brand
                db.delete(duplicate)
                merged += 1

        db.flush()
        after_reviews = db.query(models.Review).count()
        if after_reviews != preserved_reviews:
            raise RuntimeError(
                f"Review count changed unexpectedly: {preserved_reviews} -> {after_reviews}"
            )
        db.commit()
        print(f"Duplicate product records merged: {merged}")
        print(f"Reviews preserved: {after_reviews}")
        print(f"Products remaining: {db.query(models.Product).count()}")
        print("Only exact normalized-name duplicates were merged.")
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    main()
