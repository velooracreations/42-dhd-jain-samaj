# Vastipatrak Local OCR & Family Tree Import Guide

Because `42 Samaj Vastipatrak FINAL Data.pdf` is a **334-page image-based Gujarati PDF** containing **real community personal data**, extraction MUST happen locally and stay out of GitHub / Vercel public bundles.

All outputs save strictly into `local-data/` (protected by `.gitignore`).

## 1. Test Rendering 1 Page (No API Call)
```powershell
py scripts/extract_vastipatrak_ocr.py --start 16 --end 16 --dry-run-render
```

## 2. Extract a 1-Page Pilot (Verify Gujarati Accuracy First)
```powershell
$env:GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
py scripts/extract_vastipatrak_ocr.py --start 16 --end 16
```

This creates:
- `local-data/vastipatrak_members.csv` — upload directly inside **Admin Panel → CSV Importer** (automatically builds Family Tree edges!).
- `local-data/vastipatrak_supabase_seed.sql` — run privately inside **Supabase SQL Editor** (after `schema.sql`, `rls.sql`, and `seed_public_metadata.sql`).

## 3. Extract Remaining Pages (Resumable)
Already-cached pages in `local-data/pages_json/` are skipped automatically:
```powershell
py scripts/extract_vastipatrak_ocr.py --start 10 --end 50
py scripts/extract_vastipatrak_ocr.py --start 51 --end 100
# ...continue through page 334
```

To rebuild `vastipatrak_members.csv` and `vastipatrak_supabase_seed.sql` after manually correcting any OCR JSON file:
```powershell
py scripts/extract_vastipatrak_ocr.py --export-only
```
