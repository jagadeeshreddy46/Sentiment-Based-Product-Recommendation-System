# SentimentAI – Sentiment-Based Product Recommendation System

> An AI-powered customer review analytics and product recommendation platform built using React, FastAPI, Python, and Machine Learning.

## 1. Project Overview

SentimentAI is a full-stack web application that analyzes customer reviews using Machine Learning and generates product recommendations based on customer sentiment, ratings, and review patterns.

The platform helps users understand customer feedback, identify product performance, and discover products based on review-based insights.

It combines **Full Stack Development, Machine Learning, Data Analytics, and Business Intelligence** into one integrated application.

## 2. Key Features

### 🔐 Authentication and Authorization
- User registration and login.
- JWT-based authentication.
- Role-based access control.
- Separate Admin and User permissions.

### 📊 Admin Dashboard
- Total customer reviews.
- Average product rating.
- Positive, Negative, and Neutral sentiment percentages.
- Rating distribution.
- Sentiment trends.
- Positive and negative review word analysis.
- Recent customer reviews.

### 🤖 Sentiment Prediction
- Predict sentiment from customer review text.
- Classify reviews into:
  - Positive
  - Negative
  - Neutral
- Display sentiment polarity scores.
- Machine Learning model integration.

### 📁 Review Upload
- Upload customer reviews using CSV and Excel files.
- Automatically classify uploaded reviews.
- Validate review data.
- Detect duplicate reviews.
- Match reviews with existing products.
- Add new products when necessary.

### 🛍️ Product Catalogue
- Browse available products.
- View product categories and brands.
- View average product ratings.
- Analyze positive and negative review percentages.
- View total review counts.

### 🎯 Product Recommendation Engine
- Sentiment-based product recommendations.
- Bayesian average rating calculation.
- Positive review ratio.
- Sentiment balance scoring.
- Review volume confidence.
- Weighted recommendation ranking.
- Top 5 and Top 10 recommendations.
- Category-based filtering.

### 📈 Business Insights
- Automated executive summary.
- Customer sentiment analysis.
- Product quality insights.
- Identification of common customer complaints.
- Rule-based business recommendations.

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Styling | Tailwind CSS |
| UI Components | React Icons, Framer Motion |
| Backend | Python, FastAPI |
| Database | SQLite |
| ORM | SQLAlchemy |
| Validation | Pydantic |
| Authentication | JWT Authentication |
| Machine Learning | Scikit-learn, Naive Bayes, TF-IDF |
| Data Processing | Pandas, NumPy |
| Data Visualization | Recharts |
| API Communication | Axios, REST APIs |
| Business Intelligence | Microsoft Power BI |
| Version Control | Git, GitHub |

## 4. System Architecture

```text
             React Frontend
                   |
              Axios API
                   |
                FastAPI
                   |
       +-----------+-----------+
       |           |           |
 Authentication  Review     Dashboard
                 Upload       APIs
       |           |           |
       +-----------+-----------+
                   |
          ML Sentiment Model
                   |
       TF-IDF + Naive Bayes
                   |
             SQLite Database
                   |
       +-----------+-----------+
       |           |           |
   Analytics   Recommendation  Business
   Dashboard      Engine       Insights
                   |
                Recharts
                   |
              Power BI
```

## 5. User Roles

### Admin
- Access the admin dashboard.
- Predict customer review sentiment.
- Upload customer reviews.
- View business insights.
- Access product catalogue.
- View product recommendations.

### User
- Access the user home page.
- Browse the product catalogue.
- View product recommendations.
- Use available customer-facing features.

## 6. Recommendation Methodology

SentimentAI uses a weighted recommendation scoring approach combining four factors:

| Factor | Weight |
|---|---:|
| Bayesian Average Rating | 40% |
| Positive Review Ratio | 30% |
| Sentiment Balance | 20% |
| Review Volume Confidence | 10% |
| **Total** | **100%** |

The recommendation engine ranks products using customer ratings, sentiment distribution, and review volume.

Bayesian rating helps reduce the impact of products with very few reviews, while review volume confidence considers the amount of available customer feedback.

## 7. Project Structure

```text
Sentiment based recommendation system/
│
├── backend/
│   ├── app/
│   │   ├── routers/
│   │   │   ├── auth.py
│   │   │   ├── dashboard.py
│   │   │   ├── products.py
│   │   │   ├── recommendations.py
│   │   │   ├── upload.py
│   │   │   └── ...
│   │   │
│   │   ├── services/
│   │   │   ├── ml_service.py
│   │   │   └── product_recommendation_service.py
│   │   │
│   │   ├── ml/
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── database.py
│   │   └── main.py
│   │
│   └── requirements.txt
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
│   └── index.html
│
├── .gitignore
└── README.md
```

## 8. Installation and Setup

### Prerequisites
- Python 3.10 or later.
- Node.js and npm.
- Git.

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd "Sentiment based recommendation system"
```

### Step 2: Backend Setup

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the backend:

```bash
python -m uvicorn app.main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

API Documentation:

```text
http://127.0.0.1:8000/docs
```

### Step 3: Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## 9. Testing

The following application features have undergone functional testing:

- User authentication.
- Admin dashboard.
- CSV review upload.
- Duplicate review detection.
- Sentiment prediction.
- Product catalogue.
- Product recommendations.
- Bayesian recommendation scoring.
- Review confidence calculation.
- Category filtering.
- Top 5 and Top 10 recommendation selection.
- Business insights generation.

## 10. Future Enhancements

- Deploy the application online.
- Migrate SQLite to PostgreSQL for production.
- Admin management for multiple authorized administrators.
- Improve sentiment classification accuracy.
- Add multilingual sentiment analysis.
- Enhance personalized recommendations.
- Improve interactive business analytics.

## 11. Project Objective

The main objective of SentimentAI is to convert unstructured customer feedback into meaningful insights and intelligent product recommendations.

By combining Machine Learning, Full Stack Development, and Data Analytics, the system helps users understand customer opinions and supports data-driven product evaluation.

## 12. License

This project is developed for educational and academic purposes.