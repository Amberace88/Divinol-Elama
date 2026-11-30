-- Potenciālie klienti (B2B leads): vairumtirgotāji, auto detaļu veikali, servisi u.c., kam piedāvāt Divinol.
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  country text not null,                 -- ISO 2 (LV, EE, FI, SE, DK, NO, ES, PT, ...)
  city text,
  company text not null,
  segment text not null default 'retail',-- wholesale | retail | workshop | agri | industry | fleet | marine | other
  address text,
  phone text,
  email text,
  website text,
  contact_person text,
  reg_no text,
  description text,
  source_url text,
  status text not null default 'new' check (status in ('new','contacted','interested','offer','client','not_interested','invalid')),
  priority smallint not null default 2 check (priority between 1 and 3),
  notes text,
  contacted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (country, company)
);
create index if not exists leads_country_city on public.leads (country, city);
create index if not exists leads_status on public.leads (status);
alter table public.leads enable row level security;
drop policy if exists "leads admin" on public.leads;
create policy "leads admin" on public.leads for all using (public.is_admin()) with check (public.is_admin());

drop trigger if exists leads_updated on public.leads;
create or replace function public.leads_touch() returns trigger language plpgsql as $$ begin new.updated_at := now(); return new; end $$;
create trigger leads_updated before update on public.leads for each row execute function public.leads_touch();

-- darbību žurnāls
drop trigger if exists zz_audit on public.leads;
create trigger zz_audit after insert or update or delete on public.leads for each row execute function public.audit_capture();
