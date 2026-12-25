from app.database import SessionLocal
from app.models import Product


NEW_PRODUCTS = [
    # Electronics
    ("Smart Watch", "Electronics", "Noise"),
    ("Bluetooth Speaker", "Electronics", "JBL"),
    ("Wireless Mouse", "Electronics", "Logitech"),
    ("Mechanical Keyboard", "Electronics", "Redragon"),
    ("Tablet", "Electronics", "Samsung"),

    # Books
    ("Data Science Handbook", "Books", "O'Reilly"),
    ("Machine Learning Basics", "Books", "Packt"),
    ("Atomic Habits", "Books", "Penguin"),
    ("Deep Work", "Books", "Grand Central"),
    ("The Psychology of Money", "Books", "Jaico"),

    # Home & Kitchen
    ("Air Fryer", "Home & Kitchen", "Philips"),
    ("Electric Kettle", "Home & Kitchen", "Prestige"),
    ("Rice Cooker", "Home & Kitchen", "Panasonic"),
    ("Vacuum Cleaner", "Home & Kitchen", "Eureka"),
    ("Water Purifier", "Home & Kitchen", "Kent"),

    # Beauty
    ("Sunscreen Lotion", "Beauty", "Neutrogena"),
    ("Face Wash", "Beauty", "Cetaphil"),
    ("Hair Serum", "Beauty", "L'Oreal"),
    ("Body Lotion", "Beauty", "Nivea"),

    # Sports
    ("Resistance Bands", "Sports", "Boldfit"),
    ("Skipping Rope", "Sports", "Strauss"),
    ("Cricket Bat", "Sports", "SG"),
    ("Football", "Sports", "Nivia"),

    # Clothing
    ("Hoodie", "Clothing", "Roadster"),
    ("Casual Shirt", "Clothing", "Allen Solly"),
    ("Sneakers", "Clothing", "Puma"),
    ("Jacket", "Clothing", "Levi's"),

    # Fashion
    ("Travel Backpack", "Fashion", "Wildcraft"),
    ("Sunglasses", "Fashion", "Fastrack"),
    ("Wrist Watch", "Fashion", "Titan"),
]


def add_products():
    db = SessionLocal()

    try:
        added = 0
        skipped = 0

        for name, category, brand in NEW_PRODUCTS:

            existing = (
                db.query(Product)
                .filter(Product.product_name == name)
                .first()
            )

            if existing:
                skipped += 1
                continue

            product = Product(
                product_name=name,
                category=category,
                brand=brand,
            )

            db.add(product)
            added += 1

        db.commit()

        print("\nCATALOGUE UPDATE SUCCESSFUL")
        print("New products added:", added)
        print("Existing products skipped:", skipped)
        print("Total products:", db.query(Product).count())

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    add_products()