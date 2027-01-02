-- ==============================================================================
-- 42 DHD JAIN CHOKHLA PANCH — PRIVACY-SAFE DUPLICATE PREVENTION PATCH
-- Run once in Supabase SQL Editor for project: gjldldvmhhfjprxfayti
--
-- Features:
--   1. Safe partial unique index on (lower(trim(full_name_en)), mobile_hash)
--      -> Blocks exact same person + same phone while STILL allowing spouses /
--         family members with different names to share one household phone.
--   2. Public boolean-only RPC: public.check_registration_duplicate(...)
--      -> Zero PII leaked to anon/unauthenticated visitors! Returns booleans only.
--   3. Admin-only duplicate lookup RPC: public.admin_find_duplicate_candidates(...)
--      -> Restricted strictly to private.is_admin().
-- ==============================================================================

-- 1. Check whether any existing duplicate (name + mobile_hash) pairs exist before creating index
do $$
declare
  v_dups integer;
begin
  select count(*) into v_dups
  from (
    select lower(trim(full_name_en)) as nm, mobile_hash
    from public.member_profiles
    where mobile_hash is not null and mobile_hash <> ''
    group by 1, 2
    having count(*) > 1
  ) t;

  if v_dups = 0 then
    execute $idx$
      create unique index if not exists idx_member_unique_name_mobile
        on public.member_profiles (lower(trim(full_name_en)), mobile_hash)
        where mobile_hash is not null and mobile_hash <> ''
    $idx$;
    raise notice 'Created unique index idx_member_unique_name_mobile (0 pre-existing duplicates).';
  else
    raise notice 'Skipped unique index: found % pre-existing exact (name + mobile_hash) duplicate groups. Review them first.', v_dups;
  end if;
end $$;

-- 2. Helpful index for fast normalized family_code lookups
create index if not exists idx_families_code_upper
  on public.families (upper(trim(family_code)));

-- 3. Privacy-safe boolean-only duplicate checker for /register (ZERO PII exposed!)
create or replace function public.check_registration_duplicate(
  p_mobile text default null,
  p_full_name text default null,
  p_family_code text default null
)
returns jsonb
language plpgsql
security definer
stable
set search_path = ''
as $$
declare
  v_digits text := regexp_replace(coalesce(p_mobile, ''), '\D', '', 'g');
  v_last10 text;
  v_name text := lower(trim(coalesce(p_full_name, '')));
  v_fcode text := upper(trim(coalesce(p_family_code, '')));
  v_family_id uuid;
  v_mobile_exists boolean := false;
  v_exact_person boolean := false;
  v_family_valid boolean := false;
  v_similar_in_family boolean := false;
begin
  if length(v_digits) >= 10 then
    v_last10 := right(v_digits, 10);

    select exists (
      select 1
      from public.member_profiles mp
      where mp.mobile_number is not null
        and length(regexp_replace(mp.mobile_number, '\D', '', 'g')) >= 10
        and right(regexp_replace(mp.mobile_number, '\D', '', 'g'), 10) = v_last10
    ) into v_mobile_exists;

    if v_name <> '' then
      select exists (
        select 1
        from public.member_profiles mp
        where mp.mobile_number is not null
          and length(regexp_replace(mp.mobile_number, '\D', '', 'g')) >= 10
          and right(regexp_replace(mp.mobile_number, '\D', '', 'g'), 10) = v_last10
          and lower(trim(mp.full_name_en)) = v_name
      ) into v_exact_person;
    end if;
  end if;

  if v_fcode <> '' then
    select f.id into v_family_id
    from public.families f
    where upper(trim(f.family_code)) = v_fcode
    limit 1;

    v_family_valid := (v_family_id is not null);

    if v_family_valid and v_name <> '' then
      select exists (
        select 1
        from public.member_profiles mp
        where mp.family_id = v_family_id
          and lower(trim(mp.full_name_en)) = v_name
      ) into v_similar_in_family;
    end if;
  end if;

  return jsonb_build_object(
    'mobile_matches_existing', v_mobile_exists,
    'exact_person_exists', v_exact_person,
    'family_code_valid', v_family_valid,
    'similar_name_in_family', v_similar_in_family
  );
end;
$$;

grant execute on function public.check_registration_duplicate(text, text, text) to anon, authenticated;

-- 4. Admin-only helper to inspect matching candidate records (never accessible to anon/members)
create or replace function public.admin_find_duplicate_candidates(
  p_mobile text default null,
  p_full_name text default null
)
returns table (
  member_id uuid,
  member_code text,
  family_code text,
  full_name_en text,
  current_city text,
  match_reason text
)
language sql
security definer
stable
set search_path = ''
as $$
  with norm as (
    select
      case when length(regexp_replace(coalesce(p_mobile, ''), '\D', '', 'g')) >= 10
           then right(regexp_replace(coalesce(p_mobile, ''), '\D', '', 'g'), 10)
           else null end as last10,
      nullif(lower(trim(coalesce(p_full_name, ''))), '') as nm
  )
  select
    mp.id as member_id,
    mp.member_code,
    coalesce(f.family_code, '') as family_code,
    mp.full_name_en,
    coalesce(mp.current_city, '') as current_city,
    case
      when n.last10 is not null and n.nm is not null
           and right(regexp_replace(coalesce(mp.mobile_number, ''), '\D', '', 'g'), 10) = n.last10
           and lower(trim(mp.full_name_en)) = n.nm
        then 'exact_name_and_mobile'
      when n.last10 is not null
           and right(regexp_replace(coalesce(mp.mobile_number, ''), '\D', '', 'g'), 10) = n.last10
        then 'shared_mobile'
      else 'exact_name'
    end as match_reason
  from public.member_profiles mp
  left join public.families f on f.id = mp.family_id
  cross join norm n
  where private.is_admin()
    and (
      (n.last10 is not null and right(regexp_replace(coalesce(mp.mobile_number, ''), '\D', '', 'g'), 10) = n.last10)
      or (n.nm is not null and lower(trim(mp.full_name_en)) = n.nm)
    )
  order by match_reason, mp.member_code
  limit 25;
$$;

revoke execute on function public.admin_find_duplicate_candidates(text, text) from public, anon;
grant execute on function public.admin_find_duplicate_candidates(text, text) to authenticated;

notify pgrst, 'reload schema';
