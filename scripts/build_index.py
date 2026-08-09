#!/usr/bin/env python3
"""
Regenerates /data/index.json from every /data/sites/KIB-*.json record.

This is the ONLY step required to make a newly-added KIB record show up on
the website's map, in search, and as a linkable site page. Run it every time
you add or edit a file in /data/sites/.

Usage:
    python3 scripts/build_index.py
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITES_DIR = ROOT / "data" / "sites"
INDEX_PATH = ROOT / "data" / "index.json"


def load_site(path: Path) -> dict:
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def build_search_text(site: dict) -> str:
    """Flatten the fields a user would plausibly search by into one lowercase blob."""
    parts = [
        site.get("id", ""),
        site.get("name", ""),
        site.get("official_name", ""),
        " ".join(site.get("alternative_names", [])),
        site.get("site_type", ""),
        site.get("location", {}).get("description", ""),
        site.get("location", {}).get("local_authority", ""),
        site.get("location", {}).get("region", ""),
        site.get("owner", ""),
        site.get("developer_operator", ""),
        site.get("current_status", ""),
    ]
    # Pull technology/asset names out of power_generation for tech search ("wind", "battery", "nuclear"...)
    gen = site.get("sections", {}).get("power_generation", {})
    for asset in gen.get("assets", []):
        parts.append(asset.get("technology", ""))
        parts.append(asset.get("asset", ""))
    # Pull grid voltage-type keywords ("400kV", "275kV") out of the grid narrative/facts
    grid = site.get("sections", {}).get("grid", {})
    parts.append(grid.get("narrative", ""))
    for fact in grid.get("facts", []):
        parts.append(fact.get("fact", ""))
    return " ".join(parts).lower()


def main() -> int:
    if not SITES_DIR.exists():
        print(f"No sites directory found at {SITES_DIR}", file=sys.stderr)
        return 1

    records = []
    for path in sorted(SITES_DIR.glob("KIB-*.json")):
        try:
            site = load_site(path)
        except json.JSONDecodeError as e:
            print(f"ERROR: {path.name} is not valid JSON: {e}", file=sys.stderr)
            return 1

        primary = site.get("coordinates", {}).get("primary", {}) or {}
        records.append({
            "id": site.get("id"),
            "name": site.get("name"),
            "official_name": site.get("official_name"),
            "site_type": site.get("site_type"),
            "region": site.get("location", {}).get("region"),
            "local_authority": site.get("location", {}).get("local_authority"),
            "current_status": site.get("current_status"),
            "overall_confidence": site.get("intelligence_summary", {}).get("overall_confidence"),
            "lat": primary.get("lat"),
            "lng": primary.get("lng"),
            "file": f"data/sites/{path.name}",
            "search_text": build_search_text(site),
        })

    index = {
        "generated_by": "scripts/build_index.py",
        "record_count": len(records),
        "sites": records,
    }

    with open(INDEX_PATH, "w", encoding="utf-8") as f:
        json.dump(index, f, indent=2, ensure_ascii=False)
        f.write("\n")

    print(f"Wrote {INDEX_PATH} with {len(records)} site record(s):")
    for r in records:
        coord_note = "" if (r["lat"] is not None and r["lng"] is not None) else "  [NO COORDINATES — will not appear on map]"
        print(f"  {r['id']}  {r['name']}{coord_note}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
