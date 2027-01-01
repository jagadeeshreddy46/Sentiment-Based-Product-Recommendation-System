"""Idempotent starter dataset so new installations never open with empty charts."""
from datetime import datetime, timedelta
from hashlib import sha256
from sqlalchemy.orm import Session
from app import models

DEMO_SOURCE = "__sentimentai_demo__"

PRODUCTS = [
    ("AeroBook Pro 14", "Electronics", "AeroTech"),
    ("Nova Smart TV 4K", "Electronics", "Nova"),
    ("Pulse Wireless Headphones", "Electronics", "Pulse"),
    ("Orbit Gaming Mouse", "Electronics", "Orbit"),
    ("FitTrack Smart Watch", "Electronics", "FitTrack"),
    ("Zenith Bluetooth Speaker", "Electronics", "Zenith"),
    ("ErgoFlex Office Chair", "Furniture", "ErgoFlex"),
    ("Oakline Study Desk", "Furniture", "Oakline"),
    ("CloudRest Mattress", "Furniture", "CloudRest"),
    ("BrewMate Coffee Maker", "Home & Kitchen", "BrewMate"),
    ("ThermoSip Steel Bottle", "Home & Kitchen", "ThermoSip"),
    ("PureAir Room Purifier", "Home & Kitchen", "PureAir"),
    ("ChefPro Mixer Grinder", "Home & Kitchen", "ChefPro"),
    ("Luma LED Desk Lamp", "Home & Kitchen", "Luma"),
    ("Stride Running Shoes", "Fashion", "Stride"),
    ("Everyday Travel Backpack", "Fashion", "Wayfarer"),
    ("SkinGlow Face Cleanser", "Beauty", "SkinGlow"),
    ("AquaShield Sunscreen", "Beauty", "AquaShield"),
]

POSITIVE = [
    "Excellent quality and reliable performance. I am very happy with this purchase.",
    "Works perfectly and feels premium. Great value for the price.",
    "Easy to use, well designed, and delivers exactly what was promised.",
    "Impressive build quality and smooth performance. Highly recommended.",
    "Very comfortable and durable. The product exceeded my expectations.",
    "Fantastic experience, quick setup, and all features work smoothly.",
]
NEGATIVE = [
    "Poor quality and disappointing performance. It stopped working too soon.",
    "Very difficult to use and the material feels cheap. Not worth the price.",
    "The product arrived damaged and customer service did not resolve the issue.",
    "Battery life is terrible and it frequently fails. I would not recommend it.",
    "Uncomfortable design with unreliable performance. I regret buying this.",
    "Stopped working after a few days. The build quality is very poor.",
]
NEUTRAL = [
    "The product works as expected, but the design is fairly ordinary.",
    "Average quality for the price. It has useful features and some limitations.",
    "Decent product overall. Performance is acceptable but not outstanding.",
    "It meets basic requirements. Packaging and delivery were satisfactory.",
    "Nothing exceptional, although it is reasonably easy to use.",
    "The product is okay for everyday use and matches the description.",
]


def seed_demo_data(db: Session) -> bool:
    """Seed once, only when there are no reviews. Safe on every application restart."""
    if db.query(models.Review).count() > 0:
        return False

    now = datetime.utcnow()
    for p_index, (name, category, brand) in enumerate(PRODUCTS):
        product = (db.query(models.Product)
                   .filter(models.Product.product_name.ilike(name)).first())
        if product is None:
            product = models.Product(product_name=name, category=category, brand=brand)
            db.add(product)
            db.flush()
        elif not product.category:
            product.category = category
        if not product.brand:
            product.brand = brand
        # 36 reviews per product: 18 positive, 10 neutral, 8 negative.
        labels = [("Positive", POSITIVE, 5 if i % 3 else 4) for i in range(18)]
        labels += [("Neutral", NEUTRAL, 3) for _ in range(10)]
        labels += [("Negative", NEGATIVE, 1 if i % 2 else 2) for i in range(8)]
        for index, (label, templates, rating) in enumerate(labels):
            text = templates[(index + p_index) % len(templates)]
            # Stable variation makes the starter reviews look natural without random seeding.
            if index % 4 == 1:
                text += f" Product: {name}."
            customer = models.Customer(customer_name=f"Demo Customer {p_index * 36 + index + 1}")
            db.add(customer)
            db.flush()
            review_date = now - timedelta(days=(index * 2 + p_index) % 28, hours=index % 12)
            review = models.Review(
                customer_id=customer.customer_id,
                product_id=product.product_id,
                review_text=text,
                rating=rating,
                review_date=review_date,
            )
            db.add(review)
            db.flush()
            polarity = 0.82 if label == "Positive" else (-0.82 if label == "Negative" else 0.05)
            db.add(models.SentimentResult(
                review_id=review.review_id,
                cleaned_text=text.lower(),
                sentiment_label=label,
                polarity_score=polarity,
            ))
            digest = sha256(f"{DEMO_SOURCE}:{p_index}:{index}".encode()).hexdigest()
            db.add(models.ImportedReview(
                source_key=digest,
                review_id=review.review_id,
                source_filename=DEMO_SOURCE,
            ))
    db.commit()
    return True
