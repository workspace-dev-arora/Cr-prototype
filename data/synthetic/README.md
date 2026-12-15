# Synthetic Data Fixtures

Per Section 4.3 of the SHIFTGUARD Master Documentation v3.0, the hackathon MVP uses **synthetic demo data only** (60–90 days of daily income/expense history for three personas).

- **No real PII:** All phone numbers, names, and amounts are fictional.
- **Integer paise:** Monetary values are generated in integer paise (`amount_paise`).
- **Deterministic seed:** Run `python data/synthetic/generate_synthetic_data.py` to generate reproducible JSON fixtures under `data/synthetic/generated/` (git-ignored) or validate with `--check`.
