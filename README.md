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

## SentimentAI consolidated update (December 2026)

- Restored email/password signup and login with JWT session restoration.
- All signed-in users can access the complete workspace: Dashboard, Predict Review, Upload Reviews, Business Insights, Product Catalogue and Recommendations. There is no Admin section or role-gated workspace navigation.
- A realistic starter dataset is seeded once when the database contains no reviews: 18 products across 5 categories and 648 sample reviews with positive, neutral and negative labels. Restarts do not reseed a populated database.
- The first successful non-empty review upload removes the starter demo reviews in the same database transaction; if processing fails, the demo dataset remains. Later uploads append and duplicate rows are skipped.
- Upload parsing accepts CSV/XLSX, enforces a 10 MB limit, tolerates common header casing/spacing, strips HTML/URLs/control characters, skips empty reviews and validates 1–5 integer ratings.
- Protected analytics and dataset-status APIs require a signed-in user.

### Local run

Backend (PowerShell):

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

Frontend (second PowerShell terminal):

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL (normally http://localhost:5173), create an account, and sign in. Configure `backend/.env` from `backend/.env.example` before using a hosted database. Never commit `.env` or production secrets.

### Dataset behavior

This release uses one shared workspace dataset for signed-in users: all authenticated accounts can use every workspace feature and see the active shared review analytics. The first successful upload replaces the starter demo dataset; subsequent uploads append. Do not deploy this shared mode if you require private per-user datasets—user_id-based data isolation is not part of this release.

### Verification notes

Backend source compilation and demo seed/upload behavior were checked during packaging. The local frontend production build could not be completed in the packaging environment because npm dependency installation timed out; run `npm ci` and `npm run build` locally or use the included GitHub Actions workflow to verify the frontend build.


## Recommendation ranking and product cleanup

- The recommendation list excludes products with fewer than **5 reviews** so very small samples do not dominate the ranking. Those products remain visible in the Product Catalogue.
- Ranking weights: Bayesian rating 35%, smoothed positive ratio 35%, sentiment balance 25%, and review-evidence coverage 5%.
- The displayed **Review evidence** indicator is a sample-size measure (`reviews / (reviews + 20)`), not a probability, model accuracy, or guarantee. It intentionally does not reach 100%.
- Products with at least 50% negative reviews receive an additional ranking penalty.
- To safely merge existing product rows whose names are the same apart from case, whitespace, or punctuation, stop the backend and run this from the `backend` folder:

  ```powershell
  python consolidate_products.py
  ```

  The script creates a timestamped database backup first and preserves all review rows. It does not merge semantically similar names such as `Laptop` and `NovaBook Pro`; those may be different products and should only be combined after manual verification. Products with fewer than five reviews are hidden only from recommendations, not deleted from the catalogue.


## December 2026 analytics and model-evaluation additions

- Added authenticated `GET /model/evaluation`, which measures the existing sentiment prediction pipeline against `sample_data/test_sentiment_dataset.csv`. It reports accuracy, macro precision/recall/F1, class metrics, class support and a confusion matrix. The included benchmark contains only 20 examples and labels are mapped from ratings (4–5 Positive, 3 Neutral, 1–2 Negative); treat results as a demonstration/smoke test, not a reliable real-world performance estimate. Replace it with a larger independently human-labelled holdout set before reporting academic model performance.
- Added authenticated `GET /insights/overview` with category/product performance, rating-sentiment mismatches, monthly trends and exploratory negative-review themes. Complaint/aspect theme counts are keyword-based and may overlap; they are not a trained aspect-based sentiment model.
- Added a Model Performance workspace page and CSV exports for category, product and rating/sentiment mismatch summaries.
- Disabled the Power BI embed placeholder when no real `POWERBI_EMBED_URL` is configured.

### Validation status for this package

Python source compilation and AST parsing passed during packaging. Frontend dependency installation timed out in the packaging environment, so a Vite production build could not be verified here. Run `npm ci` and `npm run build` locally after extracting the project. The model evaluation endpoint also needs the backend dependencies installed and should be exercised against your local database before presentation.


## Latest improvements

- Dashboard is intentionally limited to six decision-focused charts. Filters are applied to the full review-level dataset, not only the recent-review preview.
- Dashboard filters include today, 7/30/90 days, 12 months, all time, category, product, sentiment and rating. Filtered reviews can be exported as CSV. Sentiment, rating, category and product chart selections can be used to narrow the dashboard.
- The sentiment pipeline now uses conservative phrase-aware lexical evidence alongside the serialized classifier. Conflicting praise and complaints are left Neutral rather than being forced into a positive or negative class. This is still a hybrid heuristic, not a guarantee of human-level sentiment accuracy.
- Generic review-template terms are excluded from top-word analysis.
- Product catalogue supports side-by-side comparison of two products and a fuzzy-name duplicate-candidate report. Similarity candidates require manual review; products are never auto-merged.
- Recommendation scores are review-driven and non-personalized: no purchase history or individual preference profile is used.
- Model Performance continues to disclose the limitations of the small rating-derived demonstration benchmark. Do not cite it as representative model accuracy; use an independently human-labelled holdout dataset for formal evaluation.
