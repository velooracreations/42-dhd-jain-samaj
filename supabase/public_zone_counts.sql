-- ==============================================================================
-- 42 DHD JAIN CHOKHLA PANCH — PUBLIC AGGREGATE ZONE COUNTS RPC
-- Returns ONLY non-PII aggregate family counts per official zone for the Home Page.
-- Safe to run once in Supabase SQL Editor for project gjldldvmhhfjprxfayti.
-- ==============================================================================

create or replace function public.get_public_zone_counts()
returns table (
  slug text,
  name_en text,
  name_gu text,
  live_families bigint,
  historical_2022_families integer
)
language sql
security definer
stable
set search_path = ''
as $$
  select
    z.slug,
    z.name_en,
    z.name_gu,
    count(f.id) filter (where f.verification_status = 'verified') as live_families,
    z.historical_2022_families
  from public.zones z
  left join public.families f on f.zone_id = z.id
  where z.is_active = true
  group by z.id, z.slug, z.name_en, z.name_gu, z.historical_2022_families
  order by live_families desc, z.historical_2022_families desc nulls last;
$$;

grant execute on function public.get_public_zone_counts() to anon, authenticated;
