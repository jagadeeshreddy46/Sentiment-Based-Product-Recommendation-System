# Changelog

## 2026-12-29 — Public-access foundation (Phase 1)
- Removed login, signup, JWT route registration and role-based frontend route guards from the active application flow.
- Made dashboard, prediction, upload, business insights, product catalogue and recommendation routes publicly accessible.
- Removed bearer-token handling and authentication response interceptors from the frontend API client.
- Updated the navigation sidebar to show the public workspace and removed account/logout controls.
- Limited review uploads to CSV/XLSX files up to 10 MB and made product name a required upload column.
- Kept existing database model tables and records intact; no destructive database migration was performed.

## Next phases
- Demo dataset lifecycle and upload batches.
- Dataset filters, live dashboard updates, model evaluation and aspect insights.
- Automated tests, Docker and deployment documentation.


## Consolidated workspace update — 2026-12-29

- Restored signup/login and JWT-backed protected workspace access.
- Removed admin-only navigation and role-specific route handling; every authenticated user can access all workspace sections.
- Added idempotent first-run demo seeding (18 products, 648 reviews).
- Added dataset status endpoint and a demo-data notice in the workspace shell.
- First successful upload atomically replaces demo reviews; subsequent uploads append.
- Hardened upload text normalization and case-insensitive column matching.
- Added a 10 MB CSV/XLSX upload note and refreshed upload guidance.


## Recommendation quality update

- Require at least five reviews before a product qualifies for ranked recommendations; low-volume products remain in the catalogue.
- Rebalanced ranking toward Bayesian rating and sentiment quality, with a smaller evidence-volume contribution.
- Changed the evidence indicator to an asymptotic sample-size measure so it no longer misleadingly reports 100% for products with 20+ reviews.
- Added a negative-feedback penalty and clearer explanations for products with majority-negative feedback.
- Added a backup-first migration script that merges only exact normalized product-name duplicates while preserving review records.


## 2026-12-29 – Analytics and evaluation upgrade
- Added measured sentiment model evaluation API and UI with class metrics and confusion matrix.
- Added category/product business analytics, rating-sentiment mismatch review, monthly trend and negative complaint keyword signals.
- Added CSV export actions for key business insight tables.
- Removed the unconfigured Power BI embed placeholder.
- Documented benchmark size and methodology limitations.


## Consolidated improvements – 2026-12-29
- Kept the dashboard to six key charts with full-dataset slicers, clickable chart filtering, reset and CSV export.
- Improved sentiment phrase handling, negation, mixed-feedback treatment and fallback behaviour; expanded generic-word filtering.
- Added manual-review duplicate-name candidates and two-product comparison in the catalogue.
- Preserved the honest small-benchmark caveat on Model Performance; no fabricated accuracy claims or synthetic evaluation labels were added.

## Final quality pass
- Added high-precision phrase overrides for common positive and negative review constructions observed in dashboard examples (e.g. "exactly what I needed", "would recommend", "quality control needs improvement").
- Added regression tests using representative reviews from the supplied dashboard screenshots, including mixed feedback.
- Kept balanced positive/negative evidence Neutral; ratings are not used as text-sentiment evidence.
- No model accuracy claims or synthetic ground-truth labels were introduced.
