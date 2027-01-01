
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app import models  # noqa: F401

from app.routers import (
    auth,
    predict,
    upload,
    dashboard,
    recommendations,
    health,
    products,
    dataset,
    evaluation,
)


# ---------------------------------------------------------
# Database initialization
# ---------------------------------------------------------

# Creates newly introduced tables without deleting existing data.
Base.metadata.create_all(bind=engine)

# Seed realistic starter data only on a genuinely empty database.
from app.database import SessionLocal
from app.services.demo_seed import seed_demo_data
with SessionLocal() as _seed_db:
    seed_demo_data(_seed_db)


# ---------------------------------------------------------
# FastAPI application
# ---------------------------------------------------------

app = FastAPI(
    title="Sentiment-Based Product Recommendation System",
    description=(
        "A product recommendation platform powered by "
        "customer review sentiment analysis, Bayesian rating "
        "and review-based ranking."
    ),
    version="2.0.0",
)


# ---------------------------------------------------------
# CORS configuration
# ---------------------------------------------------------

default_origins = (
    "http://localhost:5173,"
    "http://127.0.0.1:5173,"
    "http://localhost:5174,"
    "http://127.0.0.1:5174,"
    "http://localhost:5175,"
    "http://127.0.0.1:5175"
)
origins_env = os.getenv("CORS_ORIGINS", default_origins)

origins = [
    origin.strip()
    for origin in origins_env.split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------
# API router registration
# ---------------------------------------------------------

app.include_router(auth.router)
app.include_router(health.router)
app.include_router(dataset.router)
app.include_router(evaluation.router)
app.include_router(predict.router)
app.include_router(upload.router)
app.include_router(dashboard.router)

# Business insights and recommendations are available to every signed-in user.
app.include_router(recommendations.router)

# Product catalogue and recommendations.
app.include_router(products.router)


# ---------------------------------------------------------
# Root endpoint
# ---------------------------------------------------------

@app.get("/")
def root():
    return {
        "message": "Sentiment-Based Product Recommendation System",
        "version": "2.0.0",
        "docs": "/docs",
        "endpoints": [
            "/auth/login",
            "/auth/signup",
            "/health",
            "/dataset/status",
            "/model/evaluation",
            "/predict",
            "/upload",
            "/dashboard",
            "/recommendations",
            "/products",
            "/products/recommendations",
        ],
    }
