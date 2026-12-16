"""Deterministic synthetic 60-90 day ledger generator for SHIFTGUARD demo personas."""

from __future__ import annotations

import argparse
import json
import random
from datetime import date, timedelta
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
PERSONAS_FILE = BASE_DIR / "personas.json"
OUTPUT_DIR = BASE_DIR / "generated"


def generate_persona_series(
    persona: dict[str, object],
    end_date: date,
    rng: random.Random,
) -> dict[str, object]:
    """Generate deterministic daily income and expense entries in integer paise."""
    history_days = int(persona["history_days"])  # type: ignore[arg-type]
    base_income = int(persona["base_weekday_income_paise"])  # type: ignore[arg-type]
    weekend_mult = float(persona["weekend_multiplier"])  # type: ignore[arg-type]
    base_expense = int(persona["daily_variable_expense_paise"])  # type: ignore[arg-type]

    incomes: list[dict[str, object]] = []
    expenses: list[dict[str, object]] = []

    for offset in range(history_days, 0, -1):
        entry_day = end_date - timedelta(days=offset)
        is_weekend = entry_day.weekday() >= 5
        factor = weekend_mult if is_weekend else 1.0
        noise = rng.uniform(0.82, 1.18)

        # Occasional weather or rest-day dip (~10% of days)
        if rng.random() < 0.10:
            factor *= 0.55

        amount_paise = max(10000, int(round(base_income * factor * noise / 100) * 100))
        incomes.append(
            {
                "date": entry_day.isoformat(),
                "amount_paise": amount_paise,
                "platform": f"{persona['work_type']}_demo",
                "hours_worked": round(rng.uniform(6.0, 10.5), 1),
            }
        )

        expense_paise = max(5000, int(round(base_expense * rng.uniform(0.85, 1.25) / 100) * 100))
        expenses.append(
            {
                "date": entry_day.isoformat(),
                "amount_paise": expense_paise,
                "category": "fuel" if persona["work_type"] in ("delivery", "cab") else "other",
                "note": "synthetic daily operating cost",
            }
        )

    return {
        "persona": persona,
        "income_entries": incomes,
        "expense_entries": expenses,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate SHIFTGUARD synthetic persona data.")
    parser.add_argument(
        "--check",
        action="store_true",
        help="Validate persona config and dry-run generation without writing files.",
    )
    args = parser.parse_args()

    payload = json.loads(PERSONAS_FILE.read_text(encoding="utf-8"))
    rng = random.Random(20261216)
    anchor_date = date(2026, 12, 16)

    results = [generate_persona_series(p, anchor_date, rng) for p in payload["personas"]]
    for item in results:
        persona = item["persona"]
        min_days = 10 if persona.get("sparse_history_demo") else 60
        assert len(item["income_entries"]) >= min_days, "Unexpected synthetic history length"
        assert all(e["amount_paise"] > 0 for e in item["income_entries"])
        assert all(e["amount_paise"] > 0 for e in item["expense_entries"])
        if args.check:
            print(
                f"[OK] {persona['id']}: {len(item['income_entries'])} days generated (dry-run)"
            )

    if not args.check:
        OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
        for item in results:
            pid = item["persona"]["id"]
            out_path = OUTPUT_DIR / f"{pid}.json"
            out_path.write_text(json.dumps(item, indent=2), encoding="utf-8")
            print(f"Wrote {out_path}")


if __name__ == "__main__":
    main()
