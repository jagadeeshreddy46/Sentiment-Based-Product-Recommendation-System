"""Transparent hybrid sentiment pipeline: TF-IDF model plus conservative phrase rules.

The application exposes Positive/Negative/Neutral. Mixed or balanced evidence is
reported as Neutral rather than inventing a fourth class unsupported by the model.
"""
import re
import string
from pathlib import Path

try:
    import joblib
except ImportError:  # pragma: no cover
    joblib = None

ML_DIR = Path(__file__).resolve().parent.parent / "ml"
MODEL_PATH = ML_DIR / "sentiment_naive_bayes.pkl"

STOPWORDS = {
    "a", "an", "the", "is", "are", "was", "were", "be", "been", "being",
    "and", "or", "but", "if", "then", "so", "to", "of", "in", "on", "at",
    "for", "with", "this", "that", "it", "i", "my", "me", "we", "you",
    "your", "as", "by", "from", "not", "no", "do", "did", "does", "have",
    "has", "had", "will", "would", "can", "could", "should", "just", "very",
    # Review-template/filler words that add little business insight.
    "product", "item", "experience", "overall", "using", "use", "used", "after",
    "before", "also", "really", "quite", "thing", "things", "one", "got", "get",
    "buy", "bought", "purchase", "purchased", "review", "order", "ordered",
    "arrived", "received", "time", "day", "days", "well", "still", "much",
}

_model = None
_model_load_attempted = False

POSITIVE_TERMS = {
    "excellent", "amazing", "fantastic", "great", "good", "love", "loved",
    "perfect", "recommend", "comfortable", "reliable", "smooth", "durable",
    "convenient", "impressive", "happy", "responsive", "easy", "beautiful",
    "fast", "works", "wonderful", "superb", "brilliant", "sturdy", "accurate",
    "clear", "helpful", "value", "worthwhile", "satisfied", "efficient", "quick", "attractive", "stylish", "responsive",
    "dependable", "conveniently", "consistent", "consistently", "accurate", "needed", "recommendable", "enjoyable", "effective", "improved", "improvement", "impressed", "intuitive", "pleasant", "solid", "secure", "sturdy", "useful", "usable",
}
NEGATIVE_TERMS = {
    "poor", "bad", "terrible", "awful", "broken", "broke", "stopped", "leaks",
    "leak", "unreliable", "disappointed", "difficult", "uncomfortable", "slow",
    "damaged", "waste", "issue", "problem", "failed", "failure", "defective",
    "disconnects", "disconnected", "overheats", "refund", "hate", "shortly",
    "worst", "useless", "cheap", "flimsy", "faulty", "annoying", "unhappy",
    "return", "returned", "cracked", "laggy", "noisy", "missing", "late", "drains",
    "frustrating", "unusable", "inconsistent", "inconvenient", "disappointing", "disappoints", "defect", "defective", "poorly", "unacceptable", "worse", "overpriced", "fragile", "uncomfortable",
}
NEGATIONS = {"not", "never", "no", "hardly", "isnt", "wasnt", "dont", "doesnt", "didnt", "cannot", "cant"}
POSITIVE_PHRASES = ("not bad", "works perfectly", "value for money", "highly recommend", "as described", "worth the price", "exactly what i needed", "would recommend", "would consider buying again", "works better than i expected", "met my expectations", "genuinely useful", "performing consistently", "dependable and convenient", "easy to use", "easy to clean", "great purchase", "perfect condition")
NEGATIVE_PHRASES = ("not worth", "not working", "not good", "not great", "not satisfied", "does not work", "doesn't work", "waste of money", "poor quality", "stopped working", "no longer works", "never worked", "would not recommend", "wouldn't recommend", "quality control needs improvement", "repeated problems", "expected better", "frustrating to use", "not worth the price", "keeps disconnecting", "quality is not", "could be much better", "could be better", "not accurate", "not reliable")


def _lexicon_override(review_text: str):
    """Return decisive lexical evidence; balanced praise/complaints stay Neutral."""
    text = re.sub(r"[^a-z0-9' ]+", " ", str(review_text).lower())
    tokens = text.split()
    pos = neg = 0
    for phrase in POSITIVE_PHRASES:
        if phrase in text:
            pos += 2
    for phrase in NEGATIVE_PHRASES:
        if phrase in text:
            neg += 2
    for i, token in enumerate(tokens):
        window = tokens[max(0, i - 3):i]
        negated = any(t in NEGATIONS for t in window)
        if token in POSITIVE_TERMS:
            if negated: neg += 1
            else: pos += 1
        elif token in NEGATIVE_TERMS:
            if negated: pos += 1
            else: neg += 1
    # High-precision full-sentence phrases override a mismatched model prediction.
    # Generic single adjectives do not: they need corroborating evidence below.
    strong_positive = any(p in text for p in ("exactly what i needed", "would recommend", "works better than i expected", "genuinely useful", "dependable and convenient", "great purchase", "perfect condition", "highly recommend"))
    strong_negative = any(p in text for p in ("would not recommend", "wouldn't recommend", "quality control needs improvement", "repeated problems", "frustrating to use", "waste of money", "stopped working", "never worked"))
    if strong_positive and not strong_negative and neg == 0:
        return "Positive", 0.88
    if strong_negative and not strong_positive and pos == 0:
        return "Negative", 0.88
    # A clear margin is required. Mixed evidence is intentionally not forced.
    if pos >= 2 and pos >= neg + 2:
        return "Positive", min(0.94, 0.72 + 0.04 * (pos - neg))
    if neg >= 2 and neg >= pos + 2:
        return "Negative", min(0.94, 0.72 + 0.04 * (neg - pos))
    if pos > 0 and neg > 0:
        return "Neutral", 0.60
    return None


def clean_text(text: str) -> str:
    text = str(text).lower()
    text = re.sub(r"[^a-z\s]", " ", text)
    text = text.translate(str.maketrans("", "", string.punctuation))
    return " ".join(t for t in text.split() if t and t not in STOPWORDS)


def _load_model():
    global _model, _model_load_attempted
    if _model is not None or _model_load_attempted:
        return _model
    _model_load_attempted = True
    if joblib is not None and MODEL_PATH.exists():
        try:
            _model = joblib.load(MODEL_PATH)
        except Exception:
            # A corrupt/incompatible pickle should not prevent prediction startup.
            _model = None
    return _model


def _polarity_from_label(label: str, confidence: float) -> float:
    if label == "Positive": return round(confidence, 3)
    if label == "Negative": return round(-confidence, 3)
    return 0.0


def _build_model_input(review_text: str, product_name: str = None, category: str = None) -> str:
    if not product_name and not category:
        return review_text
    return f"Product: {product_name or 'Unknown'}. Category: {category or 'Unknown'}. Review: {review_text}"


def _heuristic_predict(review_text: str):
    lexical = _lexicon_override(review_text)
    if lexical:
        label, confidence = lexical
    else:
        label, confidence = "Neutral", 0.60
    return label, _polarity_from_label(label, confidence), clean_text(review_text)


def predict_new_review(review_text: str, product_name: str = None, category: str = None):
    """Return (label, polarity, cleaned text); rating is never used as text evidence."""
    cleaned = clean_text(review_text)
    lexical = _lexicon_override(review_text)
    model = _load_model()
    if model is None:
        if lexical:
            label, confidence = lexical
            return label, _polarity_from_label(label, confidence), cleaned
        return _heuristic_predict(review_text)

    model_input = _build_model_input(review_text, product_name, category)
    label = model.predict([model_input])[0]
    try:
        probabilities = model.predict_proba([model_input])[0]
        classes = list(model.classes_)
        confidence = float(probabilities[classes.index(label)])
    except (AttributeError, ValueError, IndexError):
        confidence = 0.70

    # Do not let a single keyword overturn a confident model result.
    if lexical:
        lexical_label, lexical_confidence = lexical
        if lexical_label == "Neutral":
            # Both positive and negative evidence is a mixed review, not a clean win.
            label, confidence = "Neutral", lexical_confidence
        elif lexical_label in {"Positive", "Negative"} and confidence < 0.86:
            label, confidence = lexical_label, lexical_confidence
    return label, _polarity_from_label(label, confidence), cleaned


def get_top_words(texts, top_n: int = 15):
    from collections import Counter
    counter = Counter()
    for text in texts:
        counter.update(clean_text(text).split())
    return counter.most_common(top_n)
