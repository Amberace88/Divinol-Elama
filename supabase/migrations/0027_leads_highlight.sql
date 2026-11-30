-- Jauno kontaktu izcelšana + kategoriju secība grupēšanai
alter table public.leads add column if not exists highlight_until timestamptz;
alter table public.leads add column if not exists segment_rank smallint generated always as (case segment when 'wholesale' then 1 when 'forestdealer' then 2 when 'forestry' then 3 when 'industry' then 4 when 'fleet' then 5 when 'agri' then 6 when 'retail' then 7 when 'workshop' then 8 when 'marine' then 9 else 10 end) stored;
alter table public.leads add column if not exists next_followup_at timestamptz;
