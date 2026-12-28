# 42 DHD Jain Chokhla Panch — Digital Samaj Platform

> **"One Samaj. One Digital Platform. Generations Connected."**
> **Shree Betalis Dasha Hummad Digamber Jain Chokhla Panch Mumukshu Samaj Trust**
> *"UNITY - COOPERATION - GROWTH"*

## Designated Cloud Accounts
- **Vercel Deployment Account:** `42jainsetu@gmail.com` (User ID: `Tm8oNr70WXlSdERKO7LuJjFo`)
- **Supabase Project Account:** `42jainsetu@gmail.com` (Project Ref: `gjldldvmhhfjprxfayti`, Region: `ap-south-1`)

## Local Development
```bash
npm install
npm run dev
```

## Production Supabase Setup (Run in SQL Editor under `42jainsetu@gmail.com`)
1. Run `supabase/schema.sql` — creates all 31 relational tables, enums, constraints, and indexes.
2. Run `supabase/rls.sql` — creates `private` schema `SECURITY DEFINER` helpers, RLS policies on every table, privacy-masked RPCs, and storage bucket policies.
3. Run `supabase/seed_public_metadata.sql` — seeds verified public metadata only (10 official zones, 22 affiliated trusts/institutions from the Aug 2022 Vastipatrak Supplement, download categories, roles, and news categories — **zero private personal records**).
4. Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
5. Assign the initial `super_admin` role in `public.user_role_assignments` for the verified trust administrator account.

## Vercel Deployment (Under `42jainsetu@gmail.com`)
1. Import repository in Vercel connected to `42jainsetu@gmail.com`.
2. Add environment variables from `.env.example`.
3. `vercel.json` enforces SPA rewrites, security headers, and `X-Robots-Tag: noindex, nofollow` on private member, matrimonial, family tree, and admin routes.

## Data Privacy Notice
- Zero personal records from the printed Vastipatrak PDFs (`42 Samaj Vastipatrak FINAL Data.pdf` / `Vastipatrak Supplementry AUG 2022.pdf`) are bundled in source control.
- Bank account numbers printed in the Aug 2022 supplement remain gated behind the Admin **Public Bank Details** toggle until committee approval.
- Live homepage statistics compute exclusively from verified database records; historical 2022 printed book figures are explicitly labeled as historical reference only.
