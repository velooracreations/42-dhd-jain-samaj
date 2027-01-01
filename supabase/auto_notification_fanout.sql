-- ==============================================================================
-- 42 DHD JAIN CHOKHLA PANCH — AUTOMATIC IN-PORTAL NOTIFICATION FAN-OUT
-- Safe & idempotent: run once in Supabase SQL Editor (gjldldvmhhfjprxfayti)
--
-- Features:
--   1. When Admin approves an Invitation  -> notifies all opted-in active users
--   2. When Admin approves Shok Sandesh   -> notifies all opted-in active users
--   3. When Admin publishes an Event      -> notifies all opted-in active users
--   4. When Admin publishes a News Post   -> notifies all opted-in active users
--   5. Adds 'baby_shower' to public.invitations category check constraint
--
-- Security:
--   - All trigger functions live in the unexposed `private` schema (per Supabase best practices).
--   - Strictly respects `notification_preferences.in_app_enabled` and `categories` JSONB flags.
--   - Duplicate-guarded: only fires when status transitions INTO 'approved' / 'published'.
-- ==============================================================================

begin;

-- 0. Ensure 'baby_shower' is allowed in invitations.category check constraint
do $$
begin
  alter table public.invitations drop constraint if exists invitations_category_check;
  alter table public.invitations
    add constraint invitations_category_check
    check (category in (
      'marriage', 'engagement', 'birthday', 'baby_shower',
      'anniversary', 'religious', 'housewarming',
      'community_gathering', 'other'
    ));
end $$;

-- 1. Shared private fan-out helper (never exposed on public REST API)
create or replace function private.fanout_in_app_notification(
  p_category text,
  p_title_en text,
  p_title_gu text,
  p_body_en text,
  p_body_gu text,
  p_action_url text
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer := 0;
begin
  insert into public.notifications (
    user_id, category, title_en, title_gu, body_en, body_gu, action_url, is_read
  )
  select
    u.id,
    p_category,
    p_title_en,
    p_title_gu,
    p_body_en,
    p_body_gu,
    p_action_url,
    false
  from public.users u
  left join public.notification_preferences np on np.user_id = u.id
  where u.is_active = true
    and coalesce(np.in_app_enabled, true) = true
    and coalesce((np.categories ->> p_category)::boolean, true) = true;

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke execute on function private.fanout_in_app_notification(text, text, text, text, text, text) from public, anon, authenticated;

-- 2. Invitation Approved -> Fan out to opted-in members
create or replace function private.trg_fanout_invitation_approved()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'approved' and (tg_op = 'INSERT' or old.status is distinct from 'approved') then
    perform private.fanout_in_app_notification(
      'invitation',
      'New Invitation: ' || new.title_en,
      'નવું આમંત્રણ: ' || coalesce(new.title_gu, new.title_en),
      'From ' || new.host_name || ' · ' || to_char(new.event_date, 'DD Mon YYYY') || ' · ' || new.venue,
      new.host_name || ' પરિવાર તરફથી · ' || to_char(new.event_date, 'DD Mon YYYY') || ' · ' || new.venue,
      '/invitations/' || new.slug
    );
  end if;
  return new;
end;
$$;

drop trigger if exists trg_invitations_fanout on public.invitations;
create trigger trg_invitations_fanout
after insert or update of status on public.invitations
for each row execute function private.trg_fanout_invitation_approved();

-- 3. Shok Sandesh Approved -> Fan out dignified notice to opted-in members
create or replace function private.trg_fanout_shok_approved()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'approved' and (tg_op = 'INSERT' or old.status is distinct from 'approved') then
    perform private.fanout_in_app_notification(
      'death_notice',
      'Shok Sandesh: ' || new.deceased_name_en,
      'શોક સંદેશ: ' || coalesce(new.deceased_name_gu, new.deceased_name_en),
      new.family_name || ' · Passing: ' || to_char(new.date_of_passing, 'DD Mon YYYY'),
      new.family_name || ' · દુઃખદ અવસાન: ' || to_char(new.date_of_passing, 'DD Mon YYYY'),
      '/shok-sandesh/' || new.slug
    );
  end if;
  return new;
end;
$$;

drop trigger if exists trg_shok_fanout on public.death_announcements;
create trigger trg_shok_fanout
after insert or update of status on public.death_announcements
for each row execute function private.trg_fanout_shok_approved();

-- 4. Event Published -> Fan out to opted-in members
create or replace function private.trg_fanout_event_published()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'published' and (tg_op = 'INSERT' or old.status is distinct from 'published') then
    perform private.fanout_in_app_notification(
      'event',
      'New Event: ' || new.title_en,
      'નવો કાર્યક્રમ: ' || coalesce(new.title_gu, new.title_en),
      to_char(new.event_date, 'DD Mon YYYY') || ' · ' || new.venue,
      to_char(new.event_date, 'DD Mon YYYY') || ' · ' || new.venue,
      '/events'
    );
  end if;
  return new;
end;
$$;

drop trigger if exists trg_events_fanout on public.events;
create trigger trg_events_fanout
after insert or update of status on public.events
for each row execute function private.trg_fanout_event_published();

-- 5. News Announcement Published -> Fan out to opted-in members
create or replace function private.trg_fanout_news_published()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'published' and (tg_op = 'INSERT' or old.status is distinct from 'published') then
    perform private.fanout_in_app_notification(
      'announcement',
      'Samaj Update: ' || new.title_en,
      'સમાજ અપડેટ: ' || coalesce(new.title_gu, new.title_en),
      coalesce(new.summary_en, 'A new community announcement has been published.'),
      coalesce(new.summary_gu, new.summary_en, 'સમાજની નવી જાહેરાત પ્રકાશિત કરવામાં આવી છે.'),
      '/news'
    );
  end if;
  return new;
end;
$$;

drop trigger if exists trg_news_fanout on public.news_articles;
create trigger trg_news_fanout
after insert or update of status on public.news_articles
for each row execute function private.trg_fanout_news_published();

commit;

-- Verify triggers installed
select event_object_table as table_name, trigger_name
from information_schema.triggers
where trigger_schema = 'public'
  and trigger_name in ('trg_invitations_fanout', 'trg_shok_fanout', 'trg_events_fanout', 'trg_news_fanout')
order by event_object_table;
