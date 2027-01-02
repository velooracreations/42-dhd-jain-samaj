-- ==============================================================================
-- 42 DHD JAIN CHOKHLA PANCH — SELF-SERVICE PROFILE & FAMILY MEMBER MANAGEMENT
-- Run ONCE in a brand-new Supabase SQL Editor tab (project: gjldldvmhhfjprxfayti)
--
-- Provides 3 secure SECURITY DEFINER RPCs scoped strictly to auth.uid() & own FAM-####:
--   1. member_get_own_family_bundle() -> reads own full profile, family & relatives
--   2. member_update_own_profile(p_payload jsonb) -> updates own details (fires DIR-M/F sync!)
--   3. member_upsert_family_member(p_payload jsonb) -> adds/edits Spouse, Children, Father,
--      Mother, Grandfather, Grandmother, etc. inside own household & auto-links Family Tree!
-- ==============================================================================

-- 1. Read own profile + linked household + all relatives inside same family_id
create or replace function public.member_get_own_family_bundle()
returns jsonb
language plpgsql
security definer
stable
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_me public.member_profiles%rowtype;
  v_fam public.families%rowtype;
  v_gotra_name text := '';
  v_fam_gotra_name text := '';
  v_members jsonb := '[]'::jsonb;
begin
  if v_uid is null then
    raise exception 'Authentication required.';
  end if;

  select * into v_me from public.member_profiles where user_id = v_uid limit 1;
  if not found then
    return jsonb_build_object('profile', null, 'family', null, 'members', '[]'::jsonb);
  end if;

  if v_me.gotra_id is not null then
    select name_en into v_gotra_name from public.gotra_records where id = v_me.gotra_id;
  end if;

  if v_me.family_id is not null then
    select * into v_fam from public.families where id = v_me.family_id limit 1;
    if v_fam.gotra_id is not null then
      select name_en into v_fam_gotra_name from public.gotra_records where id = v_fam.gotra_id;
    end if;

    select coalesce(jsonb_agg(row_data order by sort_ord asc, created_at asc), '[]'::jsonb)
      into v_members
    from (
      select
        coalesce(fm.sort_order, 10) as sort_ord,
        mp.created_at,
        jsonb_build_object(
          'id', mp.id,
          'member_code', mp.member_code,
          'full_name_en', mp.full_name_en,
          'full_name_gu', coalesce(mp.full_name_gu, ''),
          'gender', coalesce(mp.gender, ''),
          'dob', coalesce(mp.dob::text, ''),
          'blood_group', coalesce(mp.blood_group::text, 'unknown'),
          'marital_status', coalesce(mp.marital_status::text, 'single'),
          'education', coalesce(mp.education, ''),
          'occupation_type', coalesce(mp.occupation_type, ''),
          'business_name', coalesce(mp.business_name, ''),
          'business_address', coalesce(mp.business_address, ''),
          'mobile_number', coalesce(mp.mobile_number, ''),
          'email', coalesce(mp.email, ''),
          'residential_address', coalesce(mp.residential_address, ''),
          'native_village', coalesce(mp.native_village, ''),
          'current_city', coalesce(mp.current_city, ''),
          'father_name', coalesce(mp.father_name, ''),
          'mother_name', coalesce(mp.mother_name, ''),
          'spouse_name', coalesce(mp.spouse_name, ''),
          'gotra', coalesce((select g.name_en from public.gotra_records g where g.id = mp.gotra_id), ''),
          'photo_url', coalesce(mp.photo_url, ''),
          'relation_to_head', coalesce(fm.relation_to_head_en, case when fm.is_head then 'Head' else 'Family Member' end),
          'is_head', coalesce(fm.is_head, false),
          'is_self', (mp.id = v_me.id),
          'status', mp.status::text
        ) as row_data
      from public.member_profiles mp
      left join public.family_members fm on fm.family_id = v_me.family_id and fm.member_id = mp.id
      where mp.family_id = v_me.family_id
    ) s;
  end if;

  return jsonb_build_object(
    'profile', jsonb_build_object(
      'id', v_me.id,
      'member_code', v_me.member_code,
      'family_id', v_me.family_id,
      'full_name_en', v_me.full_name_en,
      'full_name_gu', coalesce(v_me.full_name_gu, ''),
      'gender', coalesce(v_me.gender, ''),
      'dob', coalesce(v_me.dob::text, ''),
      'blood_group', coalesce(v_me.blood_group::text, 'unknown'),
      'marital_status', coalesce(v_me.marital_status::text, 'single'),
      'education', coalesce(v_me.education, ''),
      'occupation_type', coalesce(v_me.occupation_type, ''),
      'business_name', coalesce(v_me.business_name, ''),
      'business_address', coalesce(v_me.business_address, ''),
      'mobile_number', coalesce(v_me.mobile_number, ''),
      'email', coalesce(v_me.email, ''),
      'residential_address', coalesce(v_me.residential_address, ''),
      'native_village', coalesce(v_me.native_village, ''),
      'current_city', coalesce(v_me.current_city, ''),
      'father_name', coalesce(v_me.father_name, ''),
      'mother_name', coalesce(v_me.mother_name, ''),
      'spouse_name', coalesce(v_me.spouse_name, ''),
      'gotra', coalesce(v_gotra_name, ''),
      'photo_url', coalesce(v_me.photo_url, ''),
      'status', v_me.status::text
    ),
    'family', case when v_fam.id is not null then jsonb_build_object(
      'id', v_fam.id,
      'family_code', v_fam.family_code,
      'head_name_en', v_fam.head_name_en,
      'gotra', coalesce(v_fam_gotra_name, ''),
      'native_village', coalesce(v_fam.native_village_en, ''),
      'current_city', coalesce(v_fam.current_city, ''),
      'sub_area', coalesce(v_fam.sub_area, ''),
      'residential_address', coalesce(v_fam.residential_address, ''),
      'qr_token', coalesce(v_fam.qr_token, '')
    ) else null end,
    'members', v_members
  );
end;
$$;

revoke execute on function public.member_get_own_family_bundle() from public, anon;
grant execute on function public.member_get_own_family_bundle() to authenticated;

-- 2. Update caller's own profile details safely (never modifies role/status/user_id)
create or replace function public.member_update_own_profile(p_payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_me public.member_profiles%rowtype;
  v_gotra_id uuid;
  v_gender text;
  v_dob date;
  v_blood public.blood_group_enum := 'unknown';
  v_marital public.marital_status_enum := 'single';
  v_raw_blood text;
  v_raw_marital text;
  v_digits text;
  v_mobile_hash text;
  v_new_code text;
begin
  if v_uid is null then
    raise exception 'Authentication required.';
  end if;

  select * into v_me from public.member_profiles where user_id = v_uid limit 1;
  if not found then
    raise exception 'Member profile not found.';
  end if;

  v_gender := lower(trim(coalesce(p_payload->>'gender', '')));
  if v_gender not in ('male', 'female', 'other') then
    v_gender := v_me.gender;
  end if;

  begin
    if nullif(trim(coalesce(p_payload->>'dob', '')), '') is not null then
      v_dob := (p_payload->>'dob')::date;
    else
      v_dob := v_me.dob;
    end if;
  exception when others then
    v_dob := v_me.dob;
  end;

  v_raw_blood := trim(coalesce(p_payload->>'blood_group', ''));
  if v_raw_blood in ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'unknown') then
    v_blood := v_raw_blood::public.blood_group_enum;
  else
    v_blood := v_me.blood_group;
  end if;

  v_raw_marital := lower(trim(coalesce(p_payload->>'marital_status', '')));
  if v_raw_marital in ('single', 'engaged', 'married', 'widowed', 'divorced') then
    v_marital := v_raw_marital::public.marital_status_enum;
  else
    v_marital := v_me.marital_status;
  end if;

  if nullif(trim(coalesce(p_payload->>'gotra', '')), '') is not null then
    select id into v_gotra_id from public.gotra_records where lower(trim(name_en)) = lower(trim(p_payload->>'gotra')) limit 1;
  else
    v_gotra_id := v_me.gotra_id;
  end if;

  v_digits := regexp_replace(coalesce(p_payload->>'mobile_number', v_me.mobile_number, ''), '\D', '', 'g');
  if length(v_digits) >= 7 then
    begin
      v_mobile_hash := encode(extensions.digest(v_digits, 'sha256'), 'hex');
    exception when others then
      v_mobile_hash := v_me.mobile_hash;
    end;
  else
    v_mobile_hash := v_me.mobile_hash;
  end if;

  update public.member_profiles
  set full_name_en = coalesce(nullif(trim(p_payload->>'full_name_en'), ''), full_name_en),
      full_name_gu = nullif(trim(coalesce(p_payload->>'full_name_gu', full_name_gu, '')), ''),
      gender = v_gender,
      dob = v_dob,
      blood_group = v_blood,
      marital_status = v_marital,
      education = nullif(trim(coalesce(p_payload->>'education', '')), ''),
      occupation_type = nullif(trim(coalesce(p_payload->>'occupation_type', '')), ''),
      business_name = nullif(trim(coalesce(p_payload->>'business_name', '')), ''),
      business_address = nullif(trim(coalesce(p_payload->>'business_address', '')), ''),
      mobile_number = nullif(trim(coalesce(p_payload->>'mobile_number', '')), ''),
      mobile_hash = v_mobile_hash,
      residential_address = nullif(trim(coalesce(p_payload->>'residential_address', '')), ''),
      native_village = nullif(trim(coalesce(p_payload->>'native_village', '')), ''),
      current_city = nullif(trim(coalesce(p_payload->>'current_city', '')), ''),
      father_name = nullif(trim(coalesce(p_payload->>'father_name', '')), ''),
      mother_name = nullif(trim(coalesce(p_payload->>'mother_name', '')), ''),
      spouse_name = nullif(trim(coalesce(p_payload->>'spouse_name', '')), ''),
      photo_url = case
        when p_payload ? 'photo_url' then
          case
            when trim(coalesce(p_payload->>'photo_url', '')) = '' then null
            when (p_payload->>'photo_url') ~ '^(https://|data:image/(jpeg|jpg|png|webp);base64,)'
                 and length(p_payload->>'photo_url') <= 350000 then p_payload->>'photo_url'
            else photo_url
          end
        else photo_url
      end,
      gotra_id = v_gotra_id,
      updated_at = now()
  where id = v_me.id
  returning member_code into v_new_code;

  -- Keep linked family address/gotra/native refreshed if present
  if v_me.family_id is not null then
    update public.families
    set native_village_en = coalesce(nullif(trim(p_payload->>'native_village'), ''), native_village_en),
        current_city = coalesce(nullif(trim(p_payload->>'current_city'), ''), current_city),
        residential_address = coalesce(nullif(trim(p_payload->>'residential_address'), ''), residential_address),
        gotra_id = coalesce(v_gotra_id, gotra_id),
        updated_at = now()
    where id = v_me.family_id;
  end if;

  insert into public.audit_logs (actor_user_id, actor_role, action, target_table, target_id, summary)
  values (v_uid, 'member', 'PROFILE_UPDATE', 'member_profiles', v_me.id::text, format('Member updated own profile (%s)', v_new_code));

  return jsonb_build_object('ok', true, 'member_code', v_new_code);
end;
$$;

revoke execute on function public.member_update_own_profile(jsonb) from public, anon;
grant execute on function public.member_update_own_profile(jsonb) to authenticated;

-- 3. Add or edit a relative inside caller's own FAM-#### household + auto-link Family Tree!
create or replace function public.member_upsert_family_member(p_payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_me public.member_profiles%rowtype;
  v_target_id uuid;
  v_existing public.member_profiles%rowtype;
  v_fam_id uuid;
  v_full_name text := trim(coalesce(p_payload->>'full_name_en', ''));
  v_relation text := coalesce(nullif(trim(p_payload->>'relation_to_head'), ''), 'Family Member');
  v_gender text;
  v_dob date;
  v_blood public.blood_group_enum := 'unknown';
  v_marital public.marital_status_enum := 'single';
  v_gotra_id uuid;
  v_digits text;
  v_mobile_hash text;
  v_member_code text;
  v_sort smallint := 5;
  v_is_admin boolean := private.is_admin();
  v_head_id uuid;
  v_father_id uuid;
  v_rel_lower text := lower(v_relation);
begin
  if v_uid is null then
    raise exception 'Authentication required.';
  end if;

  if v_full_name = '' then
    raise exception 'Full name is required.';
  end if;

  select * into v_me from public.member_profiles where user_id = v_uid limit 1;
  if not found then
    raise exception 'Member profile not found.';
  end if;

  v_fam_id := v_me.family_id;
  if v_fam_id is null then
    raise exception 'No family ID is linked to your account yet. Please contact Admin.';
  end if;

  v_gender := lower(trim(coalesce(p_payload->>'gender', '')));
  if v_gender not in ('male', 'female', 'other') then
    v_gender := case
      when v_rel_lower in ('son', 'father', 'grandfather', 'grandson', 'brother', 'son-in-law', 'husband') then 'male'
      when v_rel_lower in ('daughter', 'mother', 'grandmother', 'granddaughter', 'sister', 'daughter-in-law', 'wife') then 'female'
      else 'other'
    end;
  end if;

  begin
    if nullif(trim(coalesce(p_payload->>'dob', '')), '') is not null then
      v_dob := (p_payload->>'dob')::date;
    end if;
  exception when others then
    v_dob := null;
  end;

  if trim(coalesce(p_payload->>'blood_group', '')) in ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'unknown') then
    v_blood := trim(p_payload->>'blood_group')::public.blood_group_enum;
  end if;

  if lower(trim(coalesce(p_payload->>'marital_status', ''))) in ('single', 'engaged', 'married', 'widowed', 'divorced') then
    v_marital := lower(trim(p_payload->>'marital_status'))::public.marital_status_enum;
  end if;

  if nullif(trim(coalesce(p_payload->>'gotra', '')), '') is not null then
    select id into v_gotra_id from public.gotra_records where lower(trim(name_en)) = lower(trim(p_payload->>'gotra')) limit 1;
  else
    v_gotra_id := v_me.gotra_id;
  end if;

  v_digits := regexp_replace(coalesce(p_payload->>'mobile_number', ''), '\D', '', 'g');
  if length(v_digits) >= 7 then
    begin
      v_mobile_hash := encode(extensions.digest(v_digits, 'sha256'), 'hex');
    exception when others then
      v_mobile_hash := null;
    end;
  end if;

  v_sort := case
    when v_rel_lower = 'head' then 1
    when v_rel_lower in ('spouse', 'wife', 'husband') then 2
    when v_rel_lower in ('father', 'mother') then 3
    when v_rel_lower in ('grandfather', 'grandmother') then 4
    when v_rel_lower in ('son', 'daughter', 'daughter-in-law', 'son-in-law') then 5
    when v_rel_lower in ('grandson', 'granddaughter') then 6
    else 7
  end;

  -- Check if editing an existing family member
  if nullif(trim(coalesce(p_payload->>'id', '')), '') is not null then
    v_target_id := (p_payload->>'id')::uuid;
    select * into v_existing from public.member_profiles where id = v_target_id;
    if not found then
      raise exception 'Family member record not found.';
    end if;
    if v_existing.family_id <> v_fam_id and not v_is_admin then
      raise exception 'Access denied: you can only edit members inside your own family.';
    end if;

    update public.member_profiles
    set full_name_en = v_full_name,
        full_name_gu = nullif(trim(coalesce(p_payload->>'full_name_gu', '')), ''),
        gender = v_gender,
        dob = v_dob,
        blood_group = v_blood,
        marital_status = v_marital,
        education = nullif(trim(coalesce(p_payload->>'education', '')), ''),
        occupation_type = nullif(trim(coalesce(p_payload->>'occupation_type', '')), ''),
        business_name = nullif(trim(coalesce(p_payload->>'business_name', '')), ''),
        business_address = nullif(trim(coalesce(p_payload->>'business_address', '')), ''),
        mobile_number = nullif(trim(coalesce(p_payload->>'mobile_number', '')), ''),
        mobile_hash = coalesce(v_mobile_hash, mobile_hash),
        residential_address = nullif(trim(coalesce(p_payload->>'residential_address', '')), ''),
        native_village = nullif(trim(coalesce(p_payload->>'native_village', '')), ''),
        current_city = nullif(trim(coalesce(p_payload->>'current_city', v_me.current_city, '')), ''),
        photo_url = case
          when p_payload ? 'photo_url' then
            case
              when trim(coalesce(p_payload->>'photo_url', '')) = '' then null
              when (p_payload->>'photo_url') ~ '^(https://|data:image/(jpeg|jpg|png|webp);base64,)'
                   and length(p_payload->>'photo_url') <= 350000 then p_payload->>'photo_url'
              else photo_url
            end
          else photo_url
        end,
        gotra_id = v_gotra_id,
        updated_at = now()
    where id = v_target_id
    returning member_code into v_member_code;
  else
    -- Insert new family member with permanent gender-based DIR-M-/DIR-F-/DIR-U- ID
    v_member_code := private.next_dir_member_code_by_gender(v_gender);
    insert into public.member_profiles (
      member_code, family_id, full_name_en, full_name_gu, gender, dob,
      blood_group, marital_status, education, occupation_type, business_name,
      business_address, mobile_number, mobile_hash, residential_address,
      native_village, current_city, photo_url, gotra_id, status, verified_by, verified_at, privacy_settings
    ) values (
      v_member_code, v_fam_id, v_full_name,
      nullif(trim(coalesce(p_payload->>'full_name_gu', '')), ''),
      v_gender, v_dob, v_blood, v_marital,
      nullif(trim(coalesce(p_payload->>'education', '')), ''),
      nullif(trim(coalesce(p_payload->>'occupation_type', '')), ''),
      nullif(trim(coalesce(p_payload->>'business_name', '')), ''),
      nullif(trim(coalesce(p_payload->>'business_address', '')), ''),
      nullif(trim(coalesce(p_payload->>'mobile_number', '')), ''),
      v_mobile_hash,
      coalesce(nullif(trim(coalesce(p_payload->>'residential_address', '')), ''), v_me.residential_address),
      coalesce(nullif(trim(coalesce(p_payload->>'native_village', '')), ''), v_me.native_village),
      coalesce(nullif(trim(coalesce(p_payload->>'current_city', '')), ''), v_me.current_city),
      case
        when (p_payload->>'photo_url') ~ '^(https://|data:image/(jpeg|jpg|png|webp);base64,)'
             and length(p_payload->>'photo_url') <= 350000 then p_payload->>'photo_url'
        else null
      end,
      v_gotra_id,
      case when v_me.status = 'verified' or v_is_admin then 'verified'::public.member_status else 'pending'::public.member_status end,
      v_uid,
      now(),
      '{"phone":"private","email":"members_only","address":"members_only","photo":"members_only","blood_group":"members_only"}'::jsonb
    )
    returning id into v_target_id;
  end if;

  -- Upsert family_members link
  insert into public.family_members (family_id, member_id, relation_to_head_en, is_head, sort_order)
  values (v_fam_id, v_target_id, v_relation, (v_rel_lower = 'head'), v_sort)
  on conflict (family_id, member_id) do update
    set relation_to_head_en = excluded.relation_to_head_en,
        sort_order = excluded.sort_order;

  -- Auto-link Family Tree edges across Spouse, Children, Parents & Grandparents!
  select fm.member_id into v_head_id
  from public.family_members fm
  where fm.family_id = v_fam_id and fm.member_id <> v_target_id
  order by fm.is_head desc, fm.sort_order asc, fm.joined_at asc
  limit 1;

  if v_head_id is not null then
    begin
      if v_rel_lower in ('spouse', 'wife', 'husband') then
        insert into public.family_relationships (person_a_id, person_b_id, relation, approval_status, created_by, approved_by)
        values (v_head_id, v_target_id, 'spouse', 'approved', v_uid, v_uid)
        on conflict (person_a_id, person_b_id, relation) do nothing;
      elsif v_rel_lower in ('son', 'daughter', 'child') then
        insert into public.family_relationships (person_a_id, person_b_id, relation, approval_status, created_by, approved_by)
        values (v_head_id, v_target_id, 'parent_child', 'approved', v_uid, v_uid)
        on conflict (person_a_id, person_b_id, relation) do nothing;
      elsif v_rel_lower in ('father', 'mother', 'parent') then
        insert into public.family_relationships (person_a_id, person_b_id, relation, approval_status, created_by, approved_by)
        values (v_target_id, v_head_id, 'parent_child', 'approved', v_uid, v_uid)
        on conflict (person_a_id, person_b_id, relation) do nothing;
      elsif v_rel_lower in ('grandfather', 'grandmother') then
        -- Link Grandparent -> Father (if present) or Mother (if present), else above head
        select fm.member_id into v_father_id
        from public.family_members fm
        where fm.family_id = v_fam_id
          and lower(fm.relation_to_head_en) in ('father', 'mother')
          and fm.member_id <> v_target_id
        order by case when lower(fm.relation_to_head_en) = 'father' then 0 else 1 end
        limit 1;
        insert into public.family_relationships (person_a_id, person_b_id, relation, approval_status, created_by, approved_by)
        values (v_target_id, coalesce(v_father_id, v_head_id), 'parent_child', 'approved', v_uid, v_uid)
        on conflict (person_a_id, person_b_id, relation) do nothing;
      end if;
    exception when others then
      null;
    end;
  end if;

  insert into public.audit_logs (actor_user_id, actor_role, action, target_table, target_id, summary)
  values (
    v_uid,
    case when v_is_admin then 'admin' else 'member' end,
    'FAMILY_MEMBER_UPSERT',
    'member_profiles',
    v_target_id::text,
    format('%s (%s) saved as %s in household', v_full_name, v_member_code, v_relation)
  );

  return jsonb_build_object('ok', true, 'id', v_target_id, 'member_code', v_member_code);
end;
$$;

revoke execute on function public.member_upsert_family_member(jsonb) from public, anon;
grant execute on function public.member_upsert_family_member(jsonb) to authenticated;

notify pgrst, 'reload schema';
