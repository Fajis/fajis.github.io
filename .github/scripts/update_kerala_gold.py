#!/usr/bin/env python3
"""Fetch daily Kerala gold rates and update assets/data/kerala-gold.json."""

from __future__ import annotations

import html as html_lib
import json
import os
import re
import sys
import urllib.request
from datetime import datetime, timezone, timedelta

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT_PATH = os.path.join(ROOT, "assets", "data", "kerala-gold.json")
PONN_URL = "https://ponn.in/kerala_gold_rate_today.json"
GOODRETURNS_URL = "https://www.goodreturns.in/gold-rates/kerala.html"
KERALAGOLD_URL = "https://www.keralagold.com/"
IST = timezone(timedelta(hours=5, minutes=30))


def fetch_text(url: str, timeout: int = 15) -> str:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": (
                "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
                "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
            )
        },
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read().decode("utf-8", errors="replace")


def fetch_from_ponn() -> dict | None:
    try:
        data = json.loads(fetch_text(PONN_URL))
        rates = data.get("rates") or {}
        k22 = rates.get("k22") or {}
        k24 = rates.get("k24") or {}
        k18 = rates.get("k18") or {}
        if int(k22.get("per_pavan", 0)) > 10000 and int(k24.get("per_gram", 0)) > 1000:
            return {
                "rate_date": data.get("rate_date") or datetime.now(IST).strftime("%Y-%m-%d"),
                "updated_at": data.get("updated_at") or datetime.now(IST).isoformat(timespec="seconds"),
                "source": "ponn.in",
                "rates": {
                    "k24": {"per_gram": int(k24["per_gram"]), "per_pavan": int(k24["per_pavan"])},
                    "k22": {"per_gram": int(k22["per_gram"]), "per_pavan": int(k22["per_pavan"])},
                    "k18": {"per_gram": int(k18["per_gram"]), "per_pavan": int(k18["per_pavan"])},
                },
            }
    except Exception as exc:
        print(f"ponn.in fetch failed: {exc}", file=sys.stderr)
    return None


def fetch_from_goodreturns() -> dict | None:
    try:
        raw = html_lib.unescape(fetch_text(GOODRETURNS_URL))
        k24_m = re.search(r"₹\s*([\d,]+)\s*</strong>\s*per gram for 24 karat", raw, re.I)
        k22_m = re.search(r"₹\s*([\d,]+)\s*</strong>\s*per gram for 22 karat", raw, re.I)
        k18_m = re.search(r"₹\s*([\d,]+)\s*</strong>\s*per gram for 18 karat", raw, re.I)
        if not (k24_m and k22_m and k18_m):
            return None
        k24_g = int(k24_m.group(1).replace(",", ""))
        k22_g = int(k22_m.group(1).replace(",", ""))
        k18_g = int(k18_m.group(1).replace(",", ""))
        if k22_g <= 1000 or k24_g <= 1000:
            return None
        return {
            "rate_date": datetime.now(IST).strftime("%Y-%m-%d"),
            "updated_at": datetime.now(IST).isoformat(timespec="seconds"),
            "source": "goodreturns.in",
            "rates": {
                "k24": {"per_gram": k24_g, "per_pavan": k24_g * 8},
                "k22": {"per_gram": k22_g, "per_pavan": k22_g * 8},
                "k18": {"per_gram": k18_g, "per_pavan": k18_g * 8},
            },
        }
    except Exception as exc:
        print(f"goodreturns.in fetch failed: {exc}", file=sys.stderr)
    return None


def fetch_from_keralagold() -> dict | None:
    try:
        html = fetch_text(KERALAGOLD_URL)
        pavan_match = re.search(r"1\s*Pavan\s*\(8\s*Grams\).*?Rs\.?\s*([\d,]+)", html, re.I | re.S)
        gram_match = re.search(r"1\s*Gram.*?Rs\.?\s*([\d,]+)", html, re.I | re.S)
        if not (pavan_match and gram_match):
            return None
        k22_pavan = int(pavan_match.group(1).replace(",", ""))
        k22_gram = int(gram_match.group(1).replace(",", ""))
        if k22_pavan <= 10000 or k22_gram <= 1000:
            return None
        k24_gram = round(k22_gram * (24 / 22))
        k18_gram = round(k22_gram * (18 / 22))
        return {
            "rate_date": datetime.now(IST).strftime("%Y-%m-%d"),
            "updated_at": datetime.now(IST).isoformat(timespec="seconds"),
            "source": "keralagold.com",
            "rates": {
                "k24": {"per_gram": k24_gram, "per_pavan": k24_gram * 8},
                "k22": {"per_gram": k22_gram, "per_pavan": k22_pavan},
                "k18": {"per_gram": k18_gram, "per_pavan": k18_gram * 8},
            },
        }
    except Exception as exc:
        print(f"keralagold.com fetch failed: {exc}", file=sys.stderr)
    return None


def main() -> int:
    latest = fetch_from_ponn() or fetch_from_goodreturns() or fetch_from_keralagold()
    if not latest:
        print("All sources failed; keeping existing file.", file=sys.stderr)
        return 1

    existing = {}
    if os.path.exists(OUT_PATH):
        with open(OUT_PATH, "r", encoding="utf-8") as f:
            existing = json.load(f)

    history = [
        entry for entry in (existing.get("history") or [])
        if entry.get("date") != latest["rate_date"]
    ]
    history.append({
        "date": latest["rate_date"],
        "k24_gram": latest["rates"]["k24"]["per_gram"],
        "k22_gram": latest["rates"]["k22"]["per_gram"],
        "k22_pavan": latest["rates"]["k22"]["per_pavan"],
        "k18_gram": latest["rates"]["k18"]["per_gram"],
    })
    history.sort(key=lambda x: x["date"])

    payload = {
        "schema_version": 1,
        "currency": "INR",
        "region": "Kerala",
        "grams_per_pavan": 8,
        "rate_date": latest["rate_date"],
        "updated_at": latest["updated_at"],
        "source": latest["source"],
        "rates": latest["rates"],
        "history": history,
    }

    if existing.get("rates") == payload["rates"] and existing.get("rate_date") == payload["rate_date"]:
        print("No rate change; skipping write.")
        return 0

    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2)
        f.write("\n")

    print(f"Updated {OUT_PATH} for {payload['rate_date']} (22K pavan: {payload['rates']['k22']['per_pavan']})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
