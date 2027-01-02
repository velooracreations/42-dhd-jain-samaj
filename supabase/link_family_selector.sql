-- ==============================================================================
-- 42 DHD JAIN CHOKHLA PANCH — SELF-SERVICE FAMILY ID SEARCH & LINK
-- Run ONCE in a brand-new Supabase SQL Editor tab (project: gjldldvmhhfjprxfayti)
--
-- Lets VERIFIED members search households by FAM-#### / name / city (minimal info,
-- zero phone/email/address exposed) and link themselves + auto-link Family Tree!
-- ==============================================================================

-- 1. Minimal verified-member family search (zero PII leaked!)
create or replace function public.member_search_families(p_query text default '')
returns table (
  family_id uuid,
  family_code text,
  head_name_en text,
  current_city text,
  native_village text
)
language plpgsql
security definer
stable
set search_path = ''
as $$
declare
  v_q text := lower(trim(coalesce(p_query, '')));
begin
  if not private.is_verified_member() then
    raise exception 'Only verified members can search households.';
  end if;

  return query
  select
    f.id as family_id,
    f.family_code,
    f.head_name_en,
    coalesce(f.current_city, '') as current_city,
    coalesce(f.native_village_en, '') as native_village
  from public.families f
  where f.verification_status = 'verified'
    and (
      v_q = ''
      or lower(f.family_code) like '%' || v_q || '%'
      or lower(f.head_name_en) like '%' || v_q || '%'
      or lower(coalesce(f.current_city, '')) like '%' || v_q || '%'
      or lower(coalesce(f.native_village_en, '')) like '%' || v_q || '%'
    )
  order by
    case when lower(f.family_code) = v_q then 0 when lower(f.family_code) like v_q || '%' then 1 else 2 end,
    f.family_code asc
  limit 15;
end;
$$;

revoke execute on function public.member_search_families(text) from public, anon;
grant execute on function public.member_search_families(text) to authenticated;

-- 2. Link caller's own verified profile to a known FAM-#### household + auto-link Family Tree
create or replace function public.member_link_own_family(
  p_family_id uuid,
  p_relation text default 'Family Member'
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_me public.member_profiles%rowtype;
  v_target_fam public.families%rowtype;
  v_old_fam_id uuid;
  v_old_fam_code text;
  v_rel text := coalesce(nullif(trim(p_relation), ''), 'Family Member');
  v_is_head boolean := (lower(v_rel) in ('head', 'self'));
  v_new_code text;
begin
  if v_uid is null then
    raise exception 'Authentication required.';
  end if;

  select * into v_me from public.member_profiles where user_id = v_uid limit 1;
  if not found then
    raise exception 'Member profile not found.';
  end if;

  if v_me.status <> 'verified' and not private.is_admin() then
    raise exception 'Your account must be verified before linking a Family ID.';
  end if;

  select * into v_target_fam from public.families where id = p_family_id;
  if not found then
    raise exception 'Selected Family ID not found.';
  end if;

  v_old_fam_id := v_me.family_id;
  if v_old_fam_id is not null then
    select family_code into v_old_fam_code from public.families where id = v_old_fam_id;
  end if;

  -- Upgrade temporary REG-* member_code -> permanent DIR-M-/DIR-F-/DIR-U- if still REG-*
  v_new_code := case
    when v_me.member_code like 'DIR-%' then v_me.member_code
    else private.next_dir_member_code_by_gender(v_me.gender)
  end;

  update public.member_profiles
  set family_id = p_family_id,
      member_code = v_new_code,
      updated_at = now()
  where id = v_me.id;

  delete from public.family_members where member_id = v_me.id and family_id <> p_family_id;
  insert into public.family_members (family_id, member_id, relation_to_head_en, is_head, sort_order)
  values (p_family_id, v_me.id, v_rel, v_is_head, case when v_is_head then 1 else 2 end)
  on conflict (family_id, member_id) do update
    set relation_to_head_en = excluded.relation_to_head_en,
        is_head = excluded.is_head;

  -- Auto-link Family Tree edge if helper exists
  begin
    perform private.auto_link_family_tree_edge(p_family_id, v_me.id, v_rel, v_uid);
  exception when undefined_function then
    null;
  end;

  -- Clean up empty temporary REG-* family row
  if v_old_fam_id is not null
     and v_old_fam_id <> p_family_id
     and coalesce(v_old_fam_code, '') like 'REG-%'
     and not exists (select 1 from public.member_profiles where family_id = v_old_fam_id) then
    delete from public.families where id = v_old_fam_id;
  end if;

  insert into public.audit_logs (actor_user_id, actor_role, action, target_table, target_id, summary)
  values (
    v_uid,
    'member',
    'FAMILY_SELF_LINK',
    'families',
    p_family_id::text,
    format('Linked %s (%s) to family %s as %s', v_me.full_name_en, v_new_code, v_target_fam.family_code, v_rel)
  );

  return jsonb_build_object(
    'ok', true,
    'family_code', v_target_fam.family_code,
    'member_code', v_new_code
  );
end;
$$;

revoke execute on function public.member_link_own_family(uuid, text) from public, anon;
grant execute on function public.member_link_own_family(uuid, text) to authenticated;

notify pgrst, 'reload schema';
