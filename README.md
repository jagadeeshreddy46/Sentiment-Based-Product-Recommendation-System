# SentimentAI – Sentiment-Based Product Recommendation System

An AI-powered customer review analytics and product recommendation platform built using React, FastAPI, Python, and Machine Learning.

[![Python](https://img.shields.io/badge/Python-3.10+-blue.svg)](https://www.python.org/)
[![React](https://img.shields.io/badge/React-Vite-61DAFB.svg)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688.svg)](https://fastapi.tiangolo.com/)
[![Machine Learning](https://img.shields.io/badge/ML-Scikit--learn-orange.svg)](https://scikit-learn.org/)
[![License](https://img.shields.io/badge/Project-Academic%20Project-green.svg)]()

---

## 1. Project Overview

SentimentAI is a full-stack web application that analyzes customer reviews using Machine Learning and generates product recommendations based on customer sentiment, ratings, and review patterns.

The platform transforms unstructured customer feedback into meaningful analytical insights, helping users understand product performance, identify customer concerns, and discover highly rated products.

It integrates:

- Full Stack Web Development
- Machine Learning
- Natural Language Processing
- Data Analytics
- Business Intelligence

## 2. Key Features

### Authentication and User Management
- User registration and login.
- JWT-based authentication.
- Secure password handling.
- Session restoration.
- Shared workspace for authenticated users.
- No separate Admin section or role-restricted workspace navigation.

### Interactive Analytics Dashboard
- Total customer reviews.
- Average product rating.
- Positive, Negative and Neutral sentiment distribution.
- Rating distribution.
- Sentiment trends.
- Product and category analysis.
- Recent customer reviews.
- Date, category, product, sentiment and rating filters.
- Filtered review data export.

### AI Sentiment Prediction
- Analyze individual customer reviews.
- Classify reviews into Positive, Negative and Neutral categories.
- Display sentiment predictions and polarity information.
- TF-IDF and Naive Bayes machine learning integration.
- Hybrid phrase-aware lexical analysis to handle conflicting review expressions.

### Review Dataset Upload
- Upload customer reviews using CSV and Excel files.
- Automatic sentiment classification.
- Data validation and cleaning.
- Duplicate review detection.
- Product matching.
- Automatic product creation when necessary.
- Upload file size limit of 10 MB.
- Support for common variations in column names.

### Product Catalogue
- Browse available products.
- View product categories and brands.
- Average product ratings.
- Positive and negative review percentages.
- Total review counts.
- Product comparison.
- Potential duplicate product identification.

### Sentiment-Based Recommendation Engine
- Bayesian average rating.
- Smoothed positive review ratio.
- Sentiment balance scoring.
- Review evidence coverage.
- Negative sentiment penalty.
- Category-based filtering.
- Top 5 and Top 10 recommendations.
- Minimum review-count eligibility.

### Business Insights
- Category and product performance analysis.
- Rating and sentiment mismatch identification.
- Monthly review trends.
- Exploratory negative-review themes.
- Automated analytical summaries.
- CSV exports for selected analytical reports.

### Model Performance
- Model evaluation dashboard.
- Accuracy, precision, recall and F1-score.
- Class-wise evaluation metrics.
- Confusion matrix.
- Evaluation against a demonstration test dataset.

**Important:** The included benchmark contains only 20 examples and uses rating-derived sentiment labels. It is intended for demonstration and functional verification, not as a reliable measure of real-world model accuracy.

---

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Styling | Tailwind CSS |
| UI and Animation | React Icons, Framer Motion |
| Backend | Python, FastAPI |
| Database | SQLite (local), PostgreSQL (hosted configuration) |
| ORM | SQLAlchemy |
| Validation | Pydantic |
| Authentication | JWT |
| Machine Learning | Scikit-learn, Naive Bayes |
| Text Processing | TF-IDF, NLP techniques |
| Data Processing | Pandas, NumPy |
| Data Visualization | Recharts |
| API Communication | Axios, REST APIs |
| Testing | Pytest |
| Deployment Configuration | Docker, Nginx |
| Version Control | Git, GitHub |

---

## 4. System Architecture

```text
                   React Frontend
                         |
                    Axios API
                         |
                     FastAPI
                         |
          +--------------+--------------+
          |              |              |
      Authentication  Review Upload  Analytics APIs
          |              |              |
          +--------------+--------------+
                         |
                Sentiment Analysis
                         |
              TF-IDF + Naive Bayes
                         |
                  Data Processing
                         |
                   SQLAlchemy
                         |
                  Database Layer
                         |
          +--------------+--------------+
          |              |              |
       Dashboard    Recommendation    Business
       Analytics        Engine        Insights
          |              |              |
          +--------------+--------------+
                         |
                  Recharts Visuals
```

---

## 5. Recommendation Methodology

SentimentAI uses a weighted scoring approach to rank products based on customer feedback.

| Recommendation Factor | Weight |
|---|---:|
| Bayesian Average Rating | 35% |
| Smoothed Positive Review Ratio | 35% |
| Sentiment Balance | 25% |
| Review Evidence Coverage | 5% |
| **Total** | **100%** |

### Recommendation Components

**1. Bayesian Average Rating**

Reduces the influence of products with very few reviews by considering the overall rating baseline.

**2. Smoothed Positive Review Ratio**

Measures positive customer feedback while reducing instability caused by small review samples.

**3. Sentiment Balance**

Considers the distribution of positive, neutral and negative customer reviews.

**4. Review Evidence Coverage**

Considers the amount of available review evidence using:

`reviews / (reviews + 20)`

This is a sample-size indicator, not a probability, prediction confidence or model accuracy.

### Additional Ranking Rules

- Products with fewer than five reviews are excluded from recommendations.
- Products with at least 50% negative reviews receive an additional ranking penalty.
- Products excluded from recommendations remain available in the Product Catalogue.
- Recommendations are based on review data and are not personalized using individual purchase histories.

---

## 6. Dataset Management

SentimentAI supports a shared review dataset for authenticated users.

### Initial Dataset

When the database contains no reviews, the application can initialize demonstration data consisting of:

- 18 sample products.
- 5 product categories.
- 648 demonstration customer reviews.
- Positive, Neutral and Negative sentiment labels.

The demonstration dataset is seeded only when the database has no reviews.

### Upload Behaviour

1. Users upload a valid CSV or Excel review file.
2. The application validates the uploaded data.
3. Review text is cleaned and processed.
4. Sentiment classification is performed.
5. Duplicate reviews are skipped.
6. Product records are matched or created.
7. The first successful non-empty upload replaces the starter demonstration dataset.
8. Subsequent uploads append new valid reviews.

The initial demo removal and upload processing are designed to occur within a database transaction, helping preserve the original dataset if processing fails.

### Supported Upload Fields

Required:
- Product Name
- Review Text

Optional:
- Rating
- Category
- Brand
- Review Date
- Reviewer Name

The application accepts common variations in column names and validates ratings within the 1–5 range.

**Dataset limitation:** This release uses one shared workspace dataset. Authenticated users access the same active review analytics. Private per-user dataset isolation is not implemented.

---

## 7. Project Structure

```text
sentiment_final_work/
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── backend/
│   ├── app/
│   │   ├── ml/
│   │   │   └── sentiment_naive_bayes.pkl
│   │   │
│   │   ├── routers/
│   │   │   ├── auth.py
│   │   │   ├── dashboard.py
│   │   │   ├── dataset.py
│   │   │   ├── evaluation.py
│   │   │   ├── health.py
│   │   │   ├── predict.py
│   │   │   ├── products.py
│   │   │   ├── recommendations.py
│   │   │   └── upload.py
│   │   │
│   │   ├── services/
│   │   │   ├── demo_seed.py
│   │   │   ├── ml_service.py
│   │   │   ├── product_recommendation_service.py
│   │   │   └── recommendation_service.py
│   │   │
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── security.py
│   │   └── main.py
│   │
│   ├── tests/
│   ├── requirements.txt
│   ├── requirements-dev.txt
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── index.css
│   │
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   └── index.html
│
├── sample_data/
│   ├── cleaned_customer_reviews.csv
│   ├── sentimentai_upload_template.csv
│   └── test_sentiment_dataset.csv
│
├── docker-compose.yml
├── .gitignore
├── CHANGELOG.md
└── README.md
```

---

## 8. Installation and Setup

### Prerequisites

- Python 3.10 or later.
- Node.js and npm.
- Git.

### Step 1: Clone the Repository

```bash
git clone https://github.com/jagadeeshreddy46/Sentiment-Based-Product-Recommendation-System.git
```

Navigate into the project:

```bash
cd Sentiment-Based-Product-Recommendation-System
```

### Step 2: Backend Setup

Open a terminal:

```powershell
cd backend
```

Create a virtual environment:

```powershell
python -m venv .venv
```

Activate it:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```powershell
python -m pip install -r requirements.txt
```

Configure environment variables using the provided example:

```powershell
Copy-Item .env.example .env
```

Update the environment configuration as required. Never commit actual credentials or production secrets.

Start the backend:

```powershell
python -m uvicorn app.main:app --reload
```

Backend:

```text
http://127.0.0.1:8000
```

API Documentation:

```text
http://127.0.0.1:8000/docs
```

### Step 3: Frontend Setup

Open another terminal:

```powershell
cd frontend
```

Install dependencies:

```powershell
npm ci
```

Start the frontend:

```powershell
npm run dev
```

Frontend:

```text
http://localhost:5173
```

Create an account and sign in to access the workspace.

---

## 9. Testing and Verification

The project includes backend tests covering areas such as:

- Demonstration dataset initialization.
- Machine learning sentiment rules.
- Review text cleaning.
- Dataset processing behaviour.

Run backend tests from the `backend` directory:

```powershell
python -m pytest
```

Check Python compilation:

```powershell
python -m compileall app
```

Build the frontend for production from the `frontend` directory:

```powershell
npm ci
npm run build
```

The frontend production build should be completed successfully before considering a release deployment verified.

---

## 10. Deployment

The application supports a separate frontend and backend deployment architecture.

Typical deployment configuration:

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Hosted Database | Neon PostgreSQL |
| Local Database | SQLite |

### Backend Environment

Configure the required database connection, JWT secret and CORS settings in the hosting platform.

Never expose production secrets in source code or GitHub.

### Frontend Environment

Configure the backend API base URL:

```env
VITE_API_BASE_URL=https://your-backend-url
```

After deployment, verify:

- Frontend loads correctly.
- Backend health endpoint responds.
- Authentication works.
- Dataset upload works.
- Dashboard displays correct information.
- Predictions and recommendations return valid results.

---

## 11. Future Enhancements

Potential improvements include:

- Larger independently labelled sentiment datasets.
- Improved sentiment classification accuracy.
- Multilingual sentiment analysis.
- Advanced NLP and transformer-based models.
- Better product similarity detection.
- Personalized recommendations.
- Private per-user dataset isolation.
- More comprehensive automated testing.
- Advanced analytical reporting.

---

## 12. Limitations

- The included model evaluation dataset is small and demonstration-oriented.
- Keyword-based complaint themes are exploratory and may overlap.
- Sentiment predictions are not guaranteed to match human interpretation.
- Recommendations are review-driven, not personalized.
- The current workspace uses a shared dataset for authenticated users.
- Production readiness requires deployment testing, security review and performance validation.

---

## 13. Project Objective

The main objective of SentimentAI is to transform unstructured customer feedback into meaningful analytical insights and intelligent product recommendations.

By combining Machine Learning, Full Stack Development, Natural Language Processing and Data Analytics, the platform provides a unified solution for understanding customer opinions and evaluating product performance.

---

## 14. License

This project is developed for educational and academic purposes.
