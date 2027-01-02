#!/usr/bin/env python3
"""
Privacy-safe converter for the community member Excel directory into:
  - local-data/actual_members_cleaned.csv
  - local-data/actual_members_supabase_seed.sql (single-transaction idempotent seed)
  - local-data/actual_members_quality_report.md (counts & flagged row numbers only)

ZERO personal data is stored in this script or committed to GitHub.
All outputs are written strictly inside .gitignore'd `local-data/`.
"""

from __future__ import annotations

import csv
import hashlib
import re
import sys
import zipfile
import xml.etree.ElementTree as ET
from collections import Counter
from pathlib import Path

DEFAULT_XLSX = Path(r"E:\42 DHD Jain Chokhla Panch\All Family Address.xlsx")
REPO_ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = REPO_ROOT / "local-data"

NS = {"s": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}


def read_xlsx_rows(xlsx_path: Path) -> list[dict[str, str]]:
    with zipfile.ZipFile(xlsx_path) as z:
        shared: list[str] = []
        if "xl/sharedStrings.xml" in z.namelist():
            root = ET.fromstring(z.read("xl/sharedStrings.xml"))
            for si in root.findall("s:si", NS):
                shared.append(
                    "".join(
                        t.text or ""
                        for t in si.iter(
                            "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}t"
                        )
                    )
                )
        ws = ET.fromstring(z.read("xl/worksheets/sheet1.xml"))
        rows: list[dict[str, str]] = []
        for r in ws.findall(".//s:sheetData/s:row", NS):
            row_map: dict[str, str] = {}
            for c in r.findall("s:c", NS):
                ref = c.attrib.get("r", "")
                m = re.match(r"([A-Z]+)", ref)
                if not m:
                    continue
                col = m.group(1)
                cell_type = c.attrib.get("t")
                v = c.find("s:v", NS)
                val = ""
                if v is not None and v.text is not None:
                    val = shared[int(v.text)] if cell_type == "s" else v.text
                row_map[col] = val.strip()
            rows.append(row_map)
        return rows


def clean_val(val: str | None) -> str:
    if val is None:
        return ""
    s = re.sub(r"\s+", " ", str(val)).strip()
    if s.upper() in {"NA", "N/A", "NULL", "-"}:
        return ""
    return s


def normalize_name(name: str) -> str:
    s = clean_val(name)
    if not s:
        return ""
    # Preserve Gujarati or mixed intentional abbreviations (e.g. DR., JP)
    if any("\u0A80" <= ch <= "\u0AFF" for ch in s):
        return s
    parts = []
    for tok in s.split(" "):
        low = tok.lower()
        if low in {"dr.", "dr"}:
            parts.append("Dr.")
        elif low == "(jp)":
            parts.append("(JP)")
        elif tok.isupper() or tok.islower() or (len(tok) > 2 and any(c.isupper() for c in tok[1:])):
            # Title-case ALL CAPS / mixed typo casing like "JITendRA"
            parts.append(tok[:1].upper() + tok[1:].lower())
        else:
            parts.append(tok)
    return " ".join(parts)


def normalize_mobile(raw: str) -> tuple[str, str]:
    """Return (primary_display_mobile, extra_note_if_multiple)."""
    s = clean_val(raw)
    if not s:
        return "", ""
    # Split multiple numbers separated by / or ,
    parts = [p.strip() for p in re.split(r"[/,]", s) if p.strip()]
    primary = re.sub(r"\s+", "", parts[0])
    extra = ", ".join(re.sub(r"\s+", "", p) for p in parts[1:]) if len(parts) > 1 else ""
    if re.fullmatch(r"\d{10}", primary):
        return f"+91 {primary[:5]} {primary[5:]}", extra
    if re.fullmatch(r"91\d{10}", primary):
        digits = primary[2:]
        return f"+91 {digits[:5]} {digits[5:]}", extra
    if primary.startswith("+"):
        return primary, extra
    return primary, extra


def hash_mobile(mobile: str) -> str:
    digits = re.sub(r"\D+", "", mobile)
    if len(digits) < 7:
        return ""
    return hashlib.sha256(digits.encode("utf-8")).hexdigest()


def infer_zone_slug(city: str, area: str, state: str, country: str) -> str:
    c = city.lower()
    a = area.lower()
    st = state.lower()
    co = country.lower()

    if co and co != "india":
        return "others-zone"
    if any(k in c for k in ["mumbai", "bhayandar", "bhayander", "bhiwandi", "vasai", "nalasopara", "virar", "mira road"]):
        return "mumbai"
    if "ahmedabad" in c or "ahmdabad" in c:
        return "ahmedabad"
    if "himmatnagar" in c or "himatnagar" in c or "gadhoda" in c:
        return "himmatnagar"
    if "talod" in c or "ranasan" in c:
        return "talod"
    if "dehgam" in c or "rakhiyal" in c or "rakhiyal" in a:
        return "dehgam-rakhiyal"
    if "vadodara" in c or "baroda" in c:
        return "vadodara"
    if "vapi" in c or "bhilad" in c:
        return "vapi"
    if "surat" in c or "udhna" in c:
        return "surat"
    if "pune" in c:
        return "pune"
    if st and "maharashtra" in st and any(k in a for k in ["borivali", "boriwali", "dahisar", "malad", "kandivali", "bhayandar"]):
        return "mumbai"
    return "others-zone"


def sql_str(val: str | None) -> str:
    if not val:
        return "NULL"
    return "'" + val.replace("'", "''") + "'"


def main() -> int:
    xlsx_path = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_XLSX
    if not xlsx_path.exists():
        print(f"ERROR: Source Excel file not found: {xlsx_path}", file=sys.stderr)
        return 1

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    raw_rows = read_xlsx_rows(xlsx_path)
    if len(raw_rows) < 2:
        print("ERROR: Excel sheet has no data rows.", file=sys.stderr)
        return 1

    cleaned: list[dict[str, str]] = []
    skipped_blank: list[int] = []
    flagged_test_or_short: list[str] = []
    flagged_missing_addr: list[int] = []
    flagged_missing_mobile: list[int] = []
    multi_mobile_rows: list[int] = []
    zone_counts: Counter[str] = Counter()
    mobile_counts: Counter[str] = Counter()

    for idx, r in enumerate(raw_rows[1:], start=1):
        sr_no_raw = clean_val(r.get("A"))
        sr_no = int(float(sr_no_raw)) if sr_no_raw and sr_no_raw.replace(".", "", 1).isdigit() else idx
        name_raw = clean_val(r.get("B"))
        if not name_raw:
            skipped_blank.append(sr_no)
            continue

        name = normalize_name(name_raw)
        mobile_primary, mobile_extra = normalize_mobile(r.get("C", ""))
        address = clean_val(r.get("D"))
        pincode_raw = clean_val(r.get("E"))
        # Strip trailing ".0" from numeric Excel pincodes
        pincode = pincode_raw[:-2] if pincode_raw.endswith(".0") and pincode_raw[:-2].isdigit() else pincode_raw
        area = clean_val(r.get("F"))
        city = clean_val(r.get("G"))
        state = clean_val(r.get("H"))
        country = clean_val(r.get("I")) or "INDIA"

        if mobile_extra:
            multi_mobile_rows.append(sr_no)
        if not mobile_primary:
            flagged_missing_mobile.append(sr_no)
        else:
            mobile_counts[re.sub(r"\D+", "", mobile_primary)] += 1
        if not address:
            flagged_missing_addr.append(sr_no)
        if address.lower() == "sweet home" or pincode == "388888" or re.sub(r"\D+", "", mobile_primary) in {"987654321", "0015029479"}:
            flagged_test_or_short.append(f"Row {sr_no}: suspicious test/incomplete placeholder")

        # Keep full postal address composed cleanly
        full_addr_parts = [p for p in [address, area, city, state, pincode, country if country.upper() != "INDIA" else ""] if p]
        full_address = ", ".join(full_addr_parts)

        zone_slug = infer_zone_slug(city, area, state, country)
        zone_counts[zone_slug] += 1

        # Unique stable code derived from Excel serial number (idempotent re-runs!)
        fam_code = f"DIR-F{sr_no:04d}"
        mem_code = f"DIR-M{sr_no:04d}"

        cleaned.append({
            "sr_no": str(sr_no),
            "family_code": fam_code,
            "member_code": mem_code,
            "full_name_en": name,
            "mobile_number": mobile_primary,
            "mobile_alt": mobile_extra,
            "mobile_hash": hash_mobile(mobile_primary),
            "street_address": address,
            "full_address": full_address,
            "area_name": area,
            "city": city.title() if city else "",
            "state": state.title() if state else "Gujarat",
            "country": country.title() if country else "India",
            "pincode": pincode,
            "zone_slug": zone_slug,
        })

    # Write cleaned CSV (local-data/ ONLY)
    csv_path = OUT_DIR / "actual_members_cleaned.csv"
    with csv_path.open("w", newline="", encoding="utf-8-sig") as f:
        writer = csv.DictWriter(
            f,
            fieldnames=[
                "sr_no", "family_code", "member_code", "full_name_en",
                "mobile_number", "mobile_alt", "mobile_hash", "street_address",
                "full_address", "area_name", "city", "state", "country",
                "pincode", "zone_slug",
            ],
        )
        writer.writeheader()
        writer.writerows(cleaned)

    # Write compact, idempotent Supabase SQL seed (local-data/ ONLY)
    # Using set-based CTEs keeps the entire 1,004-row seed compact (~300 KB) for Supabase SQL Editor.
    sql_path = OUT_DIR / "actual_members_supabase_seed.sql"
    lines: list[str] = [
        "-- ============================================================================",
        "-- 42 DHD JAIN CHOKHLA PANCH — ACTUAL DIRECTORY SEED (PRIVATE LOCAL FILE)",
        "-- DO NOT COMMIT THIS FILE TO GITHUB OR DEPLOY TO VERCEL.",
        f"-- Source rows parsed: {len(cleaned)} (skipped blank rows: {len(skipped_blank)})",
        "-- Run inside Supabase SQL Editor for project: gjldldvmhhfjprxfayti",
        "-- Safe to re-run (idempotent via ON CONFLICT on family_code / member_code).",
        "-- Default privacy: phone = 'private', address = 'members_only' (DPDP safe).",
        "-- ============================================================================",
        "",
        "begin;",
        "",
        "create temp table _dir_import (",
        "  family_code text primary key,",
        "  member_code text not null,",
        "  full_name_en text not null,",
        "  zone_slug text not null,",
        "  sub_area text,",
        "  full_address text,",
        "  city text,",
        "  state_full text,",
        "  pincode text,",
        "  mobile_number text,",
        "  mobile_hash text",
        ") on commit drop;",
        "",
    ]

    # Insert in clean 250-row batches for fast parsing in Supabase SQL Editor
    batch_size = 250
    for start in range(0, len(cleaned), batch_size):
        chunk = cleaned[start : start + batch_size]
        lines.append(
            "insert into _dir_import (family_code, member_code, full_name_en, zone_slug, sub_area, full_address, city, state_full, pincode, mobile_number, mobile_hash) values"
        )
        tuple_lines = []
        for row in chunk:
            state_full = row["state"] if row["country"].lower() == "india" else f"{row['state']}, {row['country']}"
            city_val = row["city"] or row["area_name"] or ""
            tuple_lines.append(
                f"  ({sql_str(row['family_code'])},{sql_str(row['member_code'])},{sql_str(row['full_name_en'])},{sql_str(row['zone_slug'])},{sql_str(row['area_name'])},{sql_str(row['full_address'] or None)},{sql_str(city_val)},{sql_str(state_full)},{sql_str(row['pincode'])},{sql_str(row['mobile_number'])},{sql_str(row['mobile_hash'])})"
            )
        lines.append(",\n".join(tuple_lines) + ";")
        lines.append("")

    lines.extend([
        "insert into public.families (",
        "  family_code, head_name_en, zone_id, sub_area, residential_address,",
        "  current_city, current_state, pincode, family_phone, verification_status, visibility_scope",
        ")",
        "select",
        "  d.family_code, d.full_name_en, z.id, d.sub_area, d.full_address,",
        "  d.city, d.state_full, d.pincode, d.mobile_number, 'verified', 'members_only'",
        "from _dir_import d",
        "left join public.zones z on z.slug = d.zone_slug",
        "on conflict (family_code) do update set",
        "  head_name_en = excluded.head_name_en,",
        "  zone_id = excluded.zone_id,",
        "  sub_area = excluded.sub_area,",
        "  residential_address = excluded.residential_address,",
        "  current_city = excluded.current_city,",
        "  current_state = excluded.current_state,",
        "  pincode = excluded.pincode,",
        "  family_phone = excluded.family_phone,",
        "  updated_at = now();",
        "",
        "insert into public.member_profiles (",
        "  member_code, family_id, full_name_en, marital_status, blood_group,",
        "  current_city, mobile_number, mobile_hash, residential_address, privacy_settings, status",
        ")",
        "select",
        "  d.member_code, f.id, d.full_name_en, 'married', 'unknown',",
        "  d.city, d.mobile_number, d.mobile_hash, d.full_address,",
        "  '{\"phone\":\"private\",\"email\":\"members_only\",\"address\":\"members_only\",\"photo\":\"members_only\",\"blood_group\":\"members_only\"}'::jsonb,",
        "  'verified'",
        "from _dir_import d",
        "join public.families f on f.family_code = d.family_code",
        "on conflict (member_code) do update set",
        "  family_id = excluded.family_id,",
        "  full_name_en = excluded.full_name_en,",
        "  current_city = excluded.current_city,",
        "  mobile_number = excluded.mobile_number,",
        "  mobile_hash = excluded.mobile_hash,",
        "  residential_address = excluded.residential_address,",
        "  updated_at = now();",
        "",
        "insert into public.family_members (family_id, member_id, relation_to_head_en, is_head, sort_order)",
        "select f.id, mp.id, 'Head', true, 1",
        "from _dir_import d",
        "join public.families f on f.family_code = d.family_code",
        "join public.member_profiles mp on mp.member_code = d.member_code",
        "on conflict (family_id, member_id) do nothing;",
        "",
        "commit;",
        "",
        "-- Verification query (run after commit):",
        "-- select z.slug, count(*) as families from public.families f join public.zones z on z.id = f.zone_id group by z.slug order by families desc;",
    ])

    sql_path.write_text("\n".join(lines), encoding="utf-8")

    # Write aggregate-only quality report (no PII)
    dup_phones = sum(1 for c in mobile_counts.values() if c > 1)
    report_lines = [
        "# Actual Member Directory — Import Quality Report",
        "",
        f"- **Valid rows prepared:** {len(cleaned)}",
        f"- **Skipped blank-name rows:** {len(skipped_blank)} (Sr. No.: {skipped_blank})",
        f"- **Rows missing mobile number:** {len(flagged_missing_mobile)} (Sr. No.: {flagged_missing_mobile})",
        f"- **Rows missing street address:** {len(flagged_missing_addr)} (Sr. No.: {flagged_missing_addr})",
        f"- **Rows with multiple mobiles split:** {len(multi_mobile_rows)} (Sr. No.: {multi_mobile_rows})",
        f"- **Duplicate primary mobile numbers:** {dup_phones} distinct numbers shared across multiple rows (often same family).",
        f"- **Placeholder/test-looking rows to review in Admin:** {flagged_test_or_short}",
        "",
        "## Zone Mapping Breakdown",
        "",
    ]
    for zslug, cnt in zone_counts.most_common():
        report_lines.append(f"- `{zslug}`: **{cnt}** families")
    report_path = OUT_DIR / "actual_members_quality_report.md"
    report_path.write_text("\n".join(report_lines), encoding="utf-8")

    # Print aggregate summary ONLY (zero personal data printed to logs)
    print(f"Prepared {len(cleaned)} records (skipped {len(skipped_blank)} blank rows).")
    print(f"CSV: {csv_path} ({csv_path.stat().st_size:,} bytes)")
    print(f"SQL: {sql_path} ({sql_path.stat().st_size:,} bytes)")
    print(f"Report: {report_path}")
    print("Zones:", dict(zone_counts.most_common()))
    print(f"Missing mobile: {len(flagged_missing_mobile)}, Missing address: {len(flagged_missing_addr)}, Multi-mobile: {len(multi_mobile_rows)}, Shared phones: {dup_phones}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
