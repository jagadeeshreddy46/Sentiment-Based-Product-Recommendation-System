from pathlib import Path
import csv
from collections import Counter
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sklearn.metrics import accuracy_score, precision_recall_fscore_support, confusion_matrix, classification_report
from app.database import get_db
from app.security import get_current_user
from app.services.ml_service import predict_new_review

router = APIRouter(prefix="/model", dependencies=[Depends(get_current_user)], tags=["model evaluation"])
LABELS = ["Negative", "Neutral", "Positive"]
TEST_FILE = Path(__file__).resolve().parents[3] / "sample_data" / "test_sentiment_dataset.csv"

@router.get("/evaluation")
def model_evaluation(db: Session = Depends(get_db)):
    if not TEST_FILE.exists():
        raise HTTPException(status_code=503, detail="The labelled evaluation dataset is missing.")
    y_true, y_pred = [], []
    with TEST_FILE.open("r", encoding="utf-8-sig", newline="") as handle:
        for row in csv.DictReader(handle):
            text = (row.get("review_text") or "").strip()
            rating = int(row.get("rating") or 3)
            if not text: continue
            # Fixed, documented rating-to-label mapping for this small labelled benchmark.
            actual = "Positive" if rating >= 4 else "Negative" if rating <= 2 else "Neutral"
            predicted, _, _ = predict_new_review(text, row.get("product_name"), row.get("category"))
            y_true.append(actual); y_pred.append(predicted)
    if not y_true:
        raise HTTPException(status_code=503, detail="Evaluation dataset contains no usable rows.")
    p, r, f, support = precision_recall_fscore_support(y_true, y_pred, labels=LABELS, zero_division=0)
    matrix = confusion_matrix(y_true, y_pred, labels=LABELS).tolist()
    return {"model_name":"Current SentimentAI pipeline (serialized classifier + lexical override)",
      "evaluation_dataset":"sample_data/test_sentiment_dataset.csv", "samples":len(y_true),
      "accuracy":round(float(accuracy_score(y_true,y_pred))*100,2),
      "macro_precision":round(float(sum(p)/len(p))*100,2), "macro_recall":round(float(sum(r)/len(r))*100,2),
      "macro_f1":round(float(sum(f)/len(f))*100,2), "labels":LABELS, "confusion_matrix":matrix,
      "class_metrics":[{"label":lab,"precision":round(float(p[i])*100,2),"recall":round(float(r[i])*100,2),"f1":round(float(f[i])*100,2),"support":int(support[i])} for i,lab in enumerate(LABELS)],
      "class_distribution":dict(Counter(y_true)),
      "methodology":"Each benchmark row is labelled from its rating (4–5 Positive, 3 Neutral, 1–2 Negative). The current prediction pipeline is evaluated against this fixed 20-row sample. This is a small smoke-test benchmark, not a statistically representative estimate of real-world performance. No training data is used in this evaluation."}
