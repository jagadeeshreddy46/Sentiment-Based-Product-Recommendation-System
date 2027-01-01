from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.database import Base
from app import models
from app.services.demo_seed import seed_demo_data


def test_demo_seed_is_populated_and_idempotent():
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine)
    with Session() as db:
        assert seed_demo_data(db) is True
        assert db.query(models.Product).count() == 18
        assert db.query(models.Review).count() == 648
        assert db.query(models.SentimentResult).count() == 648
        assert seed_demo_data(db) is False
        assert db.query(models.Product).count() == 18
        assert db.query(models.Review).count() == 648
    engine.dispose()
