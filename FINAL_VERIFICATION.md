# Final verification notes

## Checks completed in this environment
- `python -m compileall -q app`: passed.
- `python -m pytest -q tests/test_ml_rules.py tests/test_demo_seed.py`: 6 passed.
- Sentiment regression cases cover positive recommendation wording, negative disappointment wording, mixed feedback and negation.
- Existing project retains the six-chart dashboard, interactive filters, CSV export, premium theme, authenticated workspace and upload/dataset flow as packaged.

## Checks not completed
- Full backend test collection is blocked in this environment because `python-jose` is not installed and package installation is unavailable (network/DNS unavailable).
- Frontend `npm ci` did not complete within the available execution window; production build and browser/device testing are therefore unverified.
- Live Neon/Render deployment, multi-user concurrency, and end-to-end upload flows cannot be verified from this offline project workspace.
- The included model evaluation benchmark remains small and rating-derived. It is a smoke test, not an independent human-labelled benchmark or a reliable real-world accuracy estimate.

## Before production deployment
1. Back up the database.
2. Install backend dependencies from `backend/requirements.txt` in a clean virtual environment.
3. Run the complete backend test suite.
4. Run `npm ci` and `npm run build` in `frontend/`.
5. Test uploads, demo replacement, append/deduplication, slicers, exports, product comparison and recommendations against a staging database.
6. Build a separately human-labelled evaluation set before publishing model accuracy as a performance claim.
