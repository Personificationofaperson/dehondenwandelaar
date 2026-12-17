-- Klantenportaal De Hondenwandelaar.
-- Plak dit hele bestand in Supabase, onder SQL Editor, en klik op Run.

create table if not exists clients (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  naam text not null,
  telefoon text,
  uitgenodigd_op timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists intake_answers (
  client_id uuid not null references clients(id) on delete cascade,
  vraag_key text not null,
  antwoord text not null default '',
  ingevuld_door text not null default 'kimberly' check (ingevuld_door in ('kimberly','klant')),
  updated_at timestamptz not null default now(),
  primary key (client_id, vraag_key)
);

create table if not exists booking_requests (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  dag date not null,
  dienst text not null check (dienst in ('wandeling','dagpakket')),
  opmerking text,
  status text not null default 'wacht' check (status in ('wacht','goedgekeurd','afgekeurd')),
  calendar_event_id text,
  created_at timestamptz not null default now(),
  beslist_op timestamptz
);
create index if not exists booking_requests_dag_idx on booking_requests(dag);

alter table clients enable row level security;
alter table intake_answers enable row level security;
alter table booking_requests enable row level security;

-- Een klant ziet en wijzigt enkel de eigen gegevens.
create policy "klant leest eigen profiel" on clients for select using (id = auth.uid());
create policy "klant wijzigt eigen profiel" on clients for update using (id = auth.uid()) with check (id = auth.uid());

create policy "klant leest eigen antwoorden" on intake_answers for select using (client_id = auth.uid());
create policy "klant voegt eigen antwoorden toe" on intake_answers for insert
  with check (client_id = auth.uid() and ingevuld_door = 'klant');
create policy "klant wijzigt eigen antwoorden" on intake_answers for update
  using (client_id = auth.uid()) with check (client_id = auth.uid() and ingevuld_door = 'klant');

-- Aanvragen aanmaken gebeurt enkel via de site (die controleert de regel van een week vooraf).
create policy "klant leest eigen aanvragen" on booking_requests for select using (client_id = auth.uid());

-- Rechten: de site (server) mag alles, een ingelogde klant enkel wat hierboven door de regels wordt toegelaten.
grant usage on schema public to authenticated, service_role;
grant all on clients, intake_answers, booking_requests to service_role;
grant select, update on clients to authenticated;
grant select, insert, update on intake_answers to authenticated;
grant select on booking_requests to authenticated;

-- Prijs per afspraak, last-minute toeslag en afrekenstatus (teller per klant).
alter table booking_requests add column if not exists prijs integer;
alter table booking_requests add column if not exists toeslag integer not null default 0;
alter table booking_requests add column if not exists afgerekend boolean not null default false;

-- Tijdsloten: starttijd en duur per aanvraag, en extra uren die ik zelf vrijgeef.
alter table booking_requests add column if not exists starttijd text;
alter table booking_requests add column if not exists duur integer;
create table if not exists vrije_tijdsloten (
  id uuid primary key default gen_random_uuid(),
  dag date not null,
  van text not null,
  tot text not null,
  created_at timestamptz not null default now()
);
alter table vrije_tijdsloten enable row level security;

-- Gratis last-minute aanvragen per klant (zonder toeslag) en markering per aanvraag.
alter table clients add column if not exists gratis_last_minute integer not null default 2;
alter table booking_requests add column if not exists toeslag_gratis boolean not null default false;

-- Tegenvoorstel: ik stel een ander uur voor, de klant keurt het goed of af.
alter table booking_requests add column if not exists oorspronkelijke_tijd text;
alter table booking_requests drop constraint if exists booking_requests_status_check;
alter table booking_requests add constraint booking_requests_status_check check (status in ('wacht','goedgekeurd','afgekeurd','voorstel'));

-- Beschikbaarheid per dag: 'open' geeft extra uren vrij, 'dicht' sluit uren (ook de standaardavond).
alter table vrije_tijdsloten add column if not exists soort text not null default 'open';
alter table vrije_tijdsloten drop constraint if exists vrije_tijdsloten_soort_check;
alter table vrije_tijdsloten add constraint vrije_tijdsloten_soort_check check (soort in ('open','dicht'));

-- Welkomstmail: wordt een keer verstuurd bij de eerste keer inloggen.
alter table clients add column if not exists welkom_verstuurd_op timestamptz;

-- De server (service_role) moet de tabel kunnen lezen en schrijven.
grant select, insert, update, delete on table public.vrije_tijdsloten to service_role;
