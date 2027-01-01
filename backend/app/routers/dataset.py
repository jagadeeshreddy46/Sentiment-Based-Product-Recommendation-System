from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app import models
from app.security import get_current_user

router = APIRouter(prefix="/dataset", dependencies=[Depends(get_current_user)], tags=["dataset"])

@router.get("/status")
def dataset_status(db: Session = Depends(get_db)):
    demo_reviews = db.query(models.ImportedReview).filter(
        models.ImportedReview.source_filename == "__sentimentai_demo__"
    ).count()
    total_reviews = db.query(models.Review).count()
    imported_reviews = db.query(models.ImportedReview).filter(
        models.ImportedReview.source_filename != "__sentimentai_demo__"
    ).count()
    return {
        "total_reviews": total_reviews,
        "demo_reviews": demo_reviews,
        "uploaded_reviews": imported_reviews,
        "demo_active": demo_reviews > 0,
        "dataset_mode": "demo" if demo_reviews > 0 and imported_reviews == 0 else "uploaded" if imported_reviews else "existing",
    }
