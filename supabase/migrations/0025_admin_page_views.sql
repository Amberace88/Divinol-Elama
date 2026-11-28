-- Darbību žurnāls: katra admina lapas atvēršana (kur gāja, ko skatījās) + ierīce/IP katrai pieslēgšanās reizei.
-- Redzams tikai is_audit_viewer(); ierakstīt var tikai caur audit_page_view() (pats admins par sevi).
create table if not exists public.admin_page_views (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor_id uuid not null,
  actor_email text,
  path text not null,
  title text,
  visit_id bigint references public.audit_log(id) on delete set null
);
create index if not exists admin_page_views_actor_at on public.admin_page_views (actor_id, at desc);
create index if not exists admin_page_views_visit on public.admin_page_views (visit_id);
alter table public.admin_page_views enable row level security;
drop policy if exists "page views audit read" on public.admin_page_views;
create policy "page views audit read" on public.admin_page_views for select using (public.is_audit_viewer());

-- one call per page open: starts a new "visit" (session) after 30 min of silence, then records the page
create or replace function public.audit_page_view(p_path text, p_title text default null, p_ua text default null, p_ip text default null, p_country text default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_email text;
  v_visit bigint;
  v_last timestamptz;
begin
  if v_uid is null or not public.is_admin() then return; end if;
  v_email := coalesce(auth.jwt()->>'email', (select email from public.profiles where id = v_uid));
  select max(at) into v_last from public.admin_page_views where actor_id = v_uid;
  select id into v_visit from public.audit_log where actor_id = v_uid and action = 'VISIT' order by at desc limit 1;
  if v_visit is null or v_last is null or v_last < now() - interval '30 minutes' then
    insert into public.audit_log (actor_id, actor_email, table_name, action, label, changes)
    values (v_uid, v_email, 'admin', 'VISIT', 'Atvēra administrāciju',
            jsonb_strip_nulls(jsonb_build_object('path', left(coalesce(p_path, ''), 300), 'ua', left(p_ua, 400), 'ip', left(p_ip, 64), 'country', left(p_country, 8))))
    returning id into v_visit;
  end if;
  insert into public.admin_page_views (actor_id, actor_email, path, title, visit_id)
  values (v_uid, v_email, left(coalesce(p_path, ''), 300), left(p_title, 200), v_visit);
end $$;
revoke execute on function public.audit_page_view(text, text, text, text, text) from public, anon;
grant execute on function public.audit_page_view(text, text, text, text, text) to authenticated;
