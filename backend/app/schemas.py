from datetime import datetime
from typing import Optional, List

from pydantic import BaseModel, Field, EmailStr, field_validator

from app.models import UserRole


# ---------------------------------------------------------------------------
# Auth / User schemas
# ---------------------------------------------------------------------------

class SignupRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=72)

    @field_validator("password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        if not any(c.isdigit() for c in v):
            raise ValueError("Password must contain at least one digit")

        if not any(c.isalpha() for c in v):
            raise ValueError("Password must contain at least one letter")

        return v


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1)


class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: UserRole
    created_at: datetime

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class MessageResponse(BaseModel):
    message: str


# ---------------------------------------------------------------------------
# Sentiment Prediction schemas
# ---------------------------------------------------------------------------

class PredictRequest(BaseModel):
    review_text: str = Field(..., min_length=1, description="Raw review text")
    customer_name: Optional[str] = None
    product_name: Optional[str] = None
    category: Optional[str] = Field(
        default=None,
        description="Product category, improves model accuracy"
    )
    rating: Optional[int] = Field(default=None, ge=1, le=5)


class PredictResponse(BaseModel):
    review_id: int
    sentiment_label: str
    polarity_score: float
    cleaned_text: str


# ---------------------------------------------------------------------------
# Review Upload schemas
# ---------------------------------------------------------------------------

class UploadResponse(BaseModel):
    total_rows: int
    inserted: int
    skipped: int
    sentiment_breakdown: dict
    new_products: int = 0
    category_conflicts: List[str] = []
    row_errors: List[str] = []


# ---------------------------------------------------------------------------
# Review schemas
# ---------------------------------------------------------------------------

class ReviewOut(BaseModel):
    review_id: int
    review_text: str
    rating: Optional[int]
    review_date: datetime
    sentiment_label: Optional[str] = None
    polarity_score: Optional[float] = None
    product_name: Optional[str] = None
    category: Optional[str] = None
    customer_name: Optional[str] = None

    class Config:
        from_attributes = True


# ---------------------------------------------------------------------------
# Dashboard schemas
# ---------------------------------------------------------------------------

class KPICards(BaseModel):
    total_reviews: int
    average_rating: float
    positive_pct: float
    negative_pct: float
    neutral_pct: float


class RatingDistributionItem(BaseModel):
    rating: int
    count: int


class SentimentTrendItem(BaseModel):
    date: str
    positive: int
    negative: int
    neutral: int


class TopWordItem(BaseModel):
    word: str
    count: int


class DashboardResponse(BaseModel):
    kpis: KPICards
    rating_distribution: List[RatingDistributionItem]
    sentiment_trend: List[SentimentTrendItem]
    top_positive_words: List[TopWordItem]
    top_negative_words: List[TopWordItem]
    recent_reviews: List[ReviewOut]
    all_reviews: List[ReviewOut] = Field(default_factory=list)
    powerbi_embed_url: Optional[str] = None


# ---------------------------------------------------------------------------
# Product Recommendation schemas
# ---------------------------------------------------------------------------

class RecommendationsResponse(BaseModel):
    executive_summary: str
    recommendations: List[str]
    generated_at: datetime
# ---------------------------------------------------------
# Product Recommendation Schemas
# ---------------------------------------------------------

class ProductRecommendationOut(BaseModel):
    product_id: int
    product_name: str
    category: Optional[str] = None
    brand: Optional[str] = None

    review_count: int
    average_rating: float
    bayesian_rating: float

    positive_count: int
    negative_count: int
    neutral_count: int

    positive_percentage: float
    negative_percentage: float
    neutral_percentage: float

    # Review evidence coverage (not a statistical confidence probability).
    review_confidence: float
    recommendation_score: float
    explanation: str


class ProductRecommendationsResponse(BaseModel):
    total: int
    category: Optional[str] = None
    recommendations: List[ProductRecommendationOut]
# ---------------------------------------------------------
# Product Catalogue Schemas
# ---------------------------------------------------------

class ProductOut(BaseModel):
    product_id: int
    product_name: str
    category: Optional[str] = None
    brand: Optional[str] = None

    review_count: int
    average_rating: float

    positive_percentage: float
    negative_percentage: float
    neutral_percentage: float


class ProductsResponse(BaseModel):
    total: int
    categories: List[str]
    products: List[ProductOut]