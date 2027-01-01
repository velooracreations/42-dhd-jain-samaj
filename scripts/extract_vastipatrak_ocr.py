#!/usr/bin/env python3
"""
Privacy-Safe Local Vastipatrak OCR & Family Tree Extractor
---------------------------------------------------------
Extracts structured Gujarati/English family records and inferred
multi-generation family_relationships edges from:
  E:\\42 DHD Jain Chokhla Panch\\42 Samaj Vastipatrak FINAL Data.pdf

SECURITY GUARANTEE:
- Writes ALL outputs strictly to ./local-data/ (which is in .gitignore).
- NEVER commits, pushes, or exposes real community PII to GitHub or Vercel.
- Uses GEMINI_API_KEY from your local environment (never hardcoded).

Usage (PowerShell):
  1. Test rendering 1 page locally (no API call):
       py scripts/extract_vastipatrak_ocr.py --start 16 --end 16 --dry-run-render

  2. Pilot extract 1 page (set GEMINI_API_KEY first):
       $env:GEMINI_API_KEY="YOUR_KEY"
       py scripts/extract_vastipatrak_ocr.py --start 16 --end 16

  3. Full batch (resumable — skips already-cached pages):
       py scripts/extract_vastipatrak_ocr.py --start 10 --end 334
"""

from __future__ import annotations

import argparse
import csv
import json
import os
import re
import subprocess
import sys
import uuid
from pathlib import Path
from typing import Any

DEFAULT_PDF = r"E:\42 DHD Jain Chokhla Panch\42 Samaj Vastipatrak FINAL Data.pdf"
ROOT_DIR = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT_DIR / "local-data"
PAGES_IMG_DIR = OUT_DIR / "page_images"
PAGES_JSON_DIR = OUT_DIR / "pages_json"

CSV_HEADERS = [
    "family_code",
    "zone_slug",
    "sub_area",
    "full_name_en",
    "full_name_gu",
    "relation_gu",
    "relation_role",
    "gender",
    "blood_group",
    "dob",
    "education",
    "marital_status",
    "mobile",
    "email",
    "occupation",
    "business_address",
    "residential_address",
    "native_village",
    "gotra",
    "sasara_details",
    "source_page",
]

EXTRACTION_PROMPT = """
You are extracting structured community directory records from a scanned page of the
Gujarati Vastipatrak (42 Dasha Hummad Digambar Jain Chokhala Panch Mumukshu Samaj).

Read the ENTIRE page carefully and return ONLY valid JSON matching this schema:
{
  "page_zone_header": "exact Gujarati zone/area header banner at top right, e.g. બોડકદેવ-અમદાવાદ",
  "families": [
    {
      "family_code": "string e.g. 37",
      "residential_address": "full Gujarati residential address",
      "email": "email if present else empty string",
      "native_village": "મૂળ વતન in Gujarati",
      "gotra": "ગોત્ર in Gujarati",
      "sasara_details": "સસરાનું પૂરું નામ / ગોત્ર / વતન for head if present",
      "members": [
        {
          "full_name_gu": "exact Gujarati name",
          "full_name_en": "clean English transliteration of name",
          "relation_gu": "exact Gujarati relation e.g. પોતે, પત્ની, માતા, પિતા, પુત્ર, પુત્રી, પુત્રવધૂ, પૌત્ર, પૌત્રી",
          "relation_role": "one of: head, spouse, father, mother, son, daughter, daughter_in_law, son_in_law, grandson, granddaughter, brother, sister, other",
          "gender": "male | female | other",
          "blood_group": "A+ | A- | B+ | B- | AB+ | AB- | O+ | O- | unknown",
          "dob": "as printed e.g. Feb-64",
          "education": "as printed",
          "marital_status": "single | engaged | married | widowed | divorced",
          "mobile": "digits only if present else empty string",
          "occupation": "Gujarati or English",
          "business_address": "full business address if present",
          "sasara_details": "row-level સસરા column if present"
        }
      ]
    }
  ]
}

Rules:
- If the page is a cover, advertisement, index, or non-family page, return {"page_zone_header": "", "families": []}.
- Keep EVERY family and EVERY member row accurate — do NOT guess or fabricate missing phone numbers or emails.
- Normalize marital status: અવિવાહિત -> single, વિવાહિત/પરિણીત -> married, સગાઈ -> engaged, વિધુર/વિધવા -> widowed, છૂટાછેડા -> divorced.
""".strip()

ZONE_MAP = {
    "અમદાવાદ": "ahmedabad",
    "મુંબઈ": "mumbai",
    "હિંમતનગર": "himmatnagar",
    "તલોદ": "talod",
    "દહેગામ": "dehgam-rakhiyal",
    "રખીયાલ": "dehgam-rakhiyal",
    "વડોદરા": "vadodara",
    "વાપી": "vapi",
    "સુરત": "surat",
    "પુણે": "pune",
}


def detect_zone_slug(header_text: str) -> str:
    for gu_key, slug in ZONE_MAP.items():
        if gu_key in (header_text or ""):
            return slug
    return "others-zone"


def render_page_windows_pdf(pdf_path: str, page_1based: int, out_png: Path, width: int = 1800) -> bool:
    """Renders a single PDF page using built-in Windows.Data.Pdf via PowerShell (zero native deps)."""
    out_png.parent.mkdir(parents=True, exist_ok=True)
    ps_script = f"""
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {{ $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' }})[0]
Function Await($t, $rt) {{ $n = $asTaskGeneric.MakeGenericMethod($rt).Invoke($null, @($t)); $n.Wait(-1) | Out-Null; $n.Result }}
Function AwaitAction($t) {{ $m = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {{ $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction' }})[0]; $n = $m.Invoke($null, @($t)); $n.Wait(-1) | Out-Null }}
[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime] | Out-Null
[Windows.Data.Pdf.PdfDocument,Windows.Data.Pdf,ContentType=WindowsRuntime] | Out-Null
[Windows.Storage.Streams.InMemoryRandomAccessStream,Windows.Storage.Streams,ContentType=WindowsRuntime] | Out-Null
$file = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync('{pdf_path.replace("'", "''")}')) ([Windows.Storage.StorageFile])
$pdf = Await ([Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync($file)) ([Windows.Data.Pdf.PdfDocument])
$idx = {page_1based - 1}
if ($idx -lt 0 -or $idx -ge $pdf.PageCount) {{ throw "Page out of range: {page_1based} / $($pdf.PageCount)" }}
$page = $pdf.GetPage($idx)
$stream = New-Object Windows.Storage.Streams.InMemoryRandomAccessStream
$opts = New-Object Windows.Data.Pdf.PdfPageRenderOptions
$opts.DestinationWidth = {width}
AwaitAction ($page.RenderToStreamAsync($stream, $opts))
$reader = New-Object Windows.Storage.Streams.DataReader($stream.GetInputStreamAt(0))
[void](Await ($reader.LoadAsync([uint32]$stream.Size)) ([uint32]))
$bytes = New-Object byte[] $stream.Size
$reader.ReadBytes($bytes)
[System.IO.File]::WriteAllBytes('{str(out_png).replace("'", "''")}', $bytes)
"""
    proc = subprocess.run(
        ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", ps_script],
        capture_output=True,
        text=True,
    )
    if not out_png.exists() or out_png.stat().st_size == 0:
        print(f"  [ERROR] Failed to render page {page_1based}: {proc.stderr.strip()}", file=sys.stderr)
        return False
    return True


def ocr_page_with_gemini(image_path: Path, model_name: str, api_key: str) -> dict[str, Any]:
    from google import genai
    from google.genai import types

    client = genai.Client(api_key=api_key)
    img_bytes = image_path.read_bytes()
    response = client.models.generate_content(
        model=model_name,
        contents=[
            EXTRACTION_PROMPT,
            types.Part.from_bytes(data=img_bytes, mime_type="image/png"),
        ],
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            temperature=0.0,
        ),
    )
    text = (response.text or "").strip()
    text = re.sub(r"^```json\s*|\s*```$", "", text, flags=re.IGNORECASE).strip()
    return json.loads(text)


def infer_family_edges(members: list[dict[str, Any]]) -> list[tuple[int, int, str]]:
    """
    Infers accurate multi-generation (up to 4-gen!) family tree edges
    (idx_a, idx_b, relation) within one Vastipatrak family block.
    Handles real Gujarati Vastipatrak ordering such as:
      Head -> Spouse -> Son -> DIL -> Grandson -> DIL -> Great-Granddaughter
    """
    edges: list[tuple[int, int, str]] = []
    seen: set[tuple[int, int, str]] = set()

    def add(a: int, b: int, rel: str) -> None:
        if a < 0 or b < 0 or a == b:
            return
        key = (a, b, rel)
        if key not in seen:
            seen.add(key)
            edges.append(key)

    heads = [i for i, m in enumerate(members) if m.get("relation_role") == "head"]
    head_idx = heads[0] if heads else (0 if members else -1)
    if head_idx == -1:
        return edges

    spouses = [i for i, m in enumerate(members) if m.get("relation_role") == "spouse"]
    primary_spouse = spouses[0] if spouses else -1
    for sp in spouses:
        add(head_idx, sp, "spouse")

    last_son = -1
    last_son_spouse = -1
    last_grandson = -1
    last_grandson_spouse = -1

    for i, m in enumerate(members):
        role = m.get("relation_role", "other")
        if role in ("father", "mother"):
            add(i, head_idx, "parent_child")
        elif role in ("son", "daughter"):
            add(head_idx, i, "parent_child")
            if primary_spouse != -1:
                add(primary_spouse, i, "parent_child")
            if role == "son":
                last_son = i
                last_son_spouse = -1
        elif role == "daughter_in_law":
            # Pair with immediately preceding row if it was a grandson or son
            prev_role = members[i - 1].get("relation_role") if i > 0 else None
            if prev_role == "grandson":
                add(i - 1, i, "spouse")
                last_grandson = i - 1
                last_grandson_spouse = i
            elif prev_role == "son":
                add(i - 1, i, "spouse")
                last_son = i - 1
                last_son_spouse = i
            elif last_grandson != -1 and last_grandson_spouse == -1:
                add(last_grandson, i, "spouse")
                last_grandson_spouse = i
            elif last_son != -1:
                add(last_son, i, "spouse")
                last_son_spouse = i
        elif role in ("grandson", "granddaughter"):
            # If a grandson + spouse pair already preceded this row, link as 4th-gen child!
            if last_grandson != -1 and last_grandson_spouse != -1 and i > last_grandson_spouse:
                add(last_grandson, i, "parent_child")
                add(last_grandson_spouse, i, "parent_child")
            elif last_son != -1:
                add(last_son, i, "parent_child")
                if last_son_spouse != -1:
                    add(last_son_spouse, i, "parent_child")
            if role == "grandson":
                last_grandson = i
                last_grandson_spouse = -1

    return edges


def sql_str(val: str | None) -> str:
    if not val:
        return "NULL"
    return "'" + val.replace("'", "''") + "'"


def export_combined_outputs(json_files: list[Path]) -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    csv_path = OUT_DIR / "vastipatrak_members.csv"
    sql_path = OUT_DIR / "vastipatrak_supabase_seed.sql"

    csv_rows: list[dict[str, str]] = []
    sql_lines: list[str] = [
        "-- PRIVATE LOCAL SUPABASE IMPORT FILE (DO NOT COMMIT TO GITHUB!)",
        "-- Run inside Supabase SQL Editor for gjldldvmhhfjprxfayti AFTER schema.sql/rls.sql/seed_public_metadata.sql",
        "BEGIN;",
    ]

    fam_count = 0
    member_count = 0
    edge_count = 0

    for jf in sorted(json_files):
        m_page = re.search(r"page_(\d+)\.json", jf.name)
        page_num = m_page.group(1) if m_page else "?"
        data = json.loads(jf.read_text(encoding="utf-8"))
        zone_slug = detect_zone_slug(data.get("page_zone_header", ""))
        sub_area = (data.get("page_zone_header") or "").strip()

        for fam in data.get("families", []):
            raw_code = str(fam.get("family_code", "")).strip() or f"P{page_num}-{fam_count + 1}"
            fam_code = f"VP-{raw_code}" if not raw_code.upper().startswith("VP-") else raw_code
            members = fam.get("members", [])
            if not members:
                continue

            fam_uuid = str(uuid.uuid5(uuid.NAMESPACE_DNS, f"42dhd.family.{fam_code}.{page_num}"))
            head = next((m for m in members if m.get("relation_role") == "head"), members[0])
            fam_count += 1

            sql_lines.append(
                f"INSERT INTO public.families (id, family_code, head_name_en, head_name_gu, zone_id, sub_area, native_village_gu, residential_address, family_email, sasara_full_name, verification_status, visibility_scope) "
                f"VALUES ({sql_str(fam_uuid)}, {sql_str(fam_code)}, {sql_str(head.get('full_name_en') or head.get('full_name_gu'))}, {sql_str(head.get('full_name_gu'))}, "
                f"(SELECT id FROM public.zones WHERE slug = {sql_str(zone_slug)} LIMIT 1), {sql_str(sub_area)}, {sql_str(fam.get('native_village'))}, "
                f"{sql_str(fam.get('residential_address'))}, {sql_str(fam.get('email'))}, {sql_str(fam.get('sasara_details'))}, 'pending', 'members_only') "
                f"ON CONFLICT (family_code) DO NOTHING;"
            )

            member_uuids: list[str] = []
            for idx, mem in enumerate(members):
                member_count += 1
                m_code = f"{fam_code}-M{idx + 1:02d}"
                m_uuid = str(uuid.uuid5(uuid.NAMESPACE_DNS, f"42dhd.member.{m_code}"))
                member_uuids.append(m_uuid)

                bg = mem.get("blood_group") or "unknown"
                if bg not in {"A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"}:
                    bg = "unknown"
                ms = mem.get("marital_status") or "single"
                if ms not in {"single", "engaged", "married", "widowed", "divorced"}:
                    ms = "single"
                gender = mem.get("gender") or "other"
                if gender not in {"male", "female", "other"}:
                    gender = "other"

                csv_rows.append(
                    {
                        "family_code": fam_code,
                        "zone_slug": zone_slug,
                        "sub_area": sub_area,
                        "full_name_en": mem.get("full_name_en", ""),
                        "full_name_gu": mem.get("full_name_gu", ""),
                        "relation_gu": mem.get("relation_gu", ""),
                        "relation_role": mem.get("relation_role", "other"),
                        "gender": gender,
                        "blood_group": bg,
                        "dob": mem.get("dob", ""),
                        "education": mem.get("education", ""),
                        "marital_status": ms,
                        "mobile": re.sub(r"\D+", "", str(mem.get("mobile", ""))),
                        "email": fam.get("email", ""),
                        "occupation": mem.get("occupation", ""),
                        "business_address": mem.get("business_address", ""),
                        "residential_address": fam.get("residential_address", ""),
                        "native_village": fam.get("native_village", ""),
                        "gotra": fam.get("gotra", ""),
                        "sasara_details": mem.get("sasara_details") or fam.get("sasara_details", ""),
                        "source_page": page_num,
                    }
                )

                sql_lines.append(
                    f"INSERT INTO public.member_profiles (id, member_code, family_id, full_name_en, full_name_gu, gender, dob_precision, marital_status, blood_group, education, occupation_type, business_address, native_village, mobile_number, email, residential_address, status) "
                    f"VALUES ({sql_str(m_uuid)}, {sql_str(m_code)}, (SELECT id FROM public.families WHERE family_code = {sql_str(fam_code)} LIMIT 1), "
                    f"{sql_str(mem.get('full_name_en') or mem.get('full_name_gu'))}, {sql_str(mem.get('full_name_gu'))}, {sql_str(gender)}, 'month_year', "
                    f"{sql_str(ms)}::public.marital_status_enum, {sql_str(bg)}::public.blood_group_enum, {sql_str(mem.get('education'))}, {sql_str(mem.get('occupation'))}, "
                    f"{sql_str(mem.get('business_address'))}, {sql_str(fam.get('native_village'))}, {sql_str(re.sub(r'\\D+', '', str(mem.get('mobile', ''))) or None)}, "
                    f"{sql_str(fam.get('email'))}, {sql_str(fam.get('residential_address'))}, 'pending') "
                    f"ON CONFLICT (member_code) DO NOTHING;"
                )

                sql_lines.append(
                    f"INSERT INTO public.family_members (family_id, member_id, relation_to_head_en, relation_to_head_gu, is_head, sort_order) "
                    f"VALUES ((SELECT id FROM public.families WHERE family_code = {sql_str(fam_code)} LIMIT 1), "
                    f"(SELECT id FROM public.member_profiles WHERE member_code = {sql_str(m_code)} LIMIT 1), "
                    f"{sql_str(mem.get('relation_role', 'member'))}, {sql_str(mem.get('relation_gu'))}, {str(mem.get('relation_role') == 'head').lower()}, {idx + 1}) "
                    f"ON CONFLICT (family_id, member_id) DO NOTHING;"
                )

            for a_idx, b_idx, rel in infer_family_edges(members):
                edge_count += 1
                a_code = f"{fam_code}-M{a_idx + 1:02d}"
                b_code = f"{fam_code}-M{b_idx + 1:02d}"
                sql_lines.append(
                    f"INSERT INTO public.family_relationships (person_a_id, person_b_id, relation, approval_status) "
                    f"VALUES ((SELECT id FROM public.member_profiles WHERE member_code = {sql_str(a_code)} LIMIT 1), "
                    f"(SELECT id FROM public.member_profiles WHERE member_code = {sql_str(b_code)} LIMIT 1), "
                    f"{sql_str(rel)}::public.relation_type, 'pending') "
                    f"ON CONFLICT DO NOTHING;"
                )

    sql_lines.append("COMMIT;")

    with csv_path.open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=CSV_HEADERS)
        writer.writeheader()
        writer.writerows(csv_rows)

    sql_path.write_text("\n".join(sql_lines) + "\n", encoding="utf-8")
    print(f"\n[DONE] Exported {fam_count} families, {member_count} members, {edge_count} inferred family-tree edges.")
    print(f"  -> CSV (Admin Importer): {csv_path}")
    print(f"  -> SQL (Supabase RLS):   {sql_path}")
    print("  (Both stay strictly inside local-data/, ignored by git.)")


def main() -> None:
    parser = argparse.ArgumentParser(description="Local Privacy-Safe Vastipatrak OCR Extractor")
    parser.add_argument("--pdf", default=DEFAULT_PDF, help="Path to Vastipatrak PDF")
    parser.add_argument("--start", type=int, default=16, help="1-based start page")
    parser.add_argument("--end", type=int, default=16, help="1-based end page (inclusive)")
    parser.add_argument("--width", type=int, default=1800, help="Render width in pixels")
    parser.add_argument("--model", default="gemini-2.5-flash", help="Gemini Vision model name")
    parser.add_argument("--dry-run-render", action="store_true", help="Render PNGs only, skip OCR API call")
    parser.add_argument("--export-only", action="store_true", help="Rebuild CSV/SQL from cached JSON files only")
    args = parser.parse_args()

    PAGES_IMG_DIR.mkdir(parents=True, exist_ok=True)
    PAGES_JSON_DIR.mkdir(parents=True, exist_ok=True)

    if args.export_only:
        export_combined_outputs(list(PAGES_JSON_DIR.glob("page_*.json")))
        return

    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not args.dry_run_render and not api_key:
        print("Missing GEMINI_API_KEY env var. Set it in PowerShell first:\n  $env:GEMINI_API_KEY=\"YOUR_KEY\"", file=sys.stderr)
        sys.exit(1)

    for p in range(args.start, args.end + 1):
        json_file = PAGES_JSON_DIR / f"page_{p:03d}.json"
        if not args.dry_run_render and json_file.exists():
            print(f"[SKIP] Page {p} already cached: {json_file.name}")
            continue

        png_file = PAGES_IMG_DIR / f"page_{p:03d}.png"
        print(f"[RENDER] Page {p} ...")
        if not render_page_windows_pdf(args.pdf, p, png_file, width=args.width):
            continue

        if args.dry_run_render:
            print(f"  -> Rendered {png_file} ({png_file.stat().st_size // 1024} KB)")
            continue

        print(f"[OCR] Page {p} via {args.model} ...")
        parsed = ocr_page_with_gemini(png_file, args.model, api_key)
        json_file.write_text(json.dumps(parsed, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"  -> Saved {len(parsed.get('families', []))} families to {json_file.name}")

    cached = list(PAGES_JSON_DIR.glob("page_*.json"))
    if cached and not args.dry_run_render:
        export_combined_outputs(cached)


if __name__ == "__main__":
    main()
