-- VarsityOffer coach database v1 schema (Supabase / Postgres)
-- Public data only: college programs and their published staff contacts.
-- No athlete or family data lives in these tables.

create type division as enum ('D1', 'D2');
create type verified_by as enum ('machine', 'human');
create type email_type as enum ('personal_work', 'team_inbox', 'not_published', 'check');

create table programs (
  id text primary key,                         -- e.g. 'fiu-msoc'
  school text not null,
  sport text not null default 'mens_soccer',
  division division not null,
  conference text not null,
  city text not null,
  state char(2) not null,
  season_year int not null,
  record text,                                  -- overall W-L-T as shown on source
  conference_record text,
  record_source_url text,
  staff_page_url text not null,
  questionnaire_url text,
  camp_url text,
  notes text,
  active boolean not null default true,         -- never delete; mark inactive if sport dropped
  last_checked date not null,
  verified_by verified_by not null default 'machine',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table coaches (
  id bigint generated always as identity primary key,
  program_id text not null references programs(id) on delete cascade,
  name text not null,
  role text not null,
  is_recruiting_contact boolean not null default false,
  email text check (email is null or email ~* '^[^@\s]+@[^@\s]+\.[a-z]{2,}$'),
  email_type email_type not null default 'not_published',
  phone text,
  source_url text not null,
  active boolean not null default true,
  last_checked date not null,
  verified_by verified_by not null default 'machine',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Rule: institutional addresses only. Block common personal domains at the database level.
  constraint no_personal_email check (
    email is null or email !~* '@(gmail|yahoo|hotmail|outlook|icloud|aol)\.com$'
  )
);
create index coaches_program_idx on coaches(program_id);

create table staff_changes (
  id bigint generated always as identity primary key,
  program_id text not null references programs(id) on delete cascade,
  changed_on date not null,
  summary text not null,
  source_url text not null,
  created_at timestamptz not null default now()
);
create index staff_changes_program_idx on staff_changes(program_id, changed_on desc);

-- Freshness badge: Fresh <= 30 days, Check 31-90, Stale > 90.
create view program_freshness as
select p.*,
  (current_date - p.last_checked) as days_since_check,
  case when current_date - p.last_checked <= 30 then 'fresh'
       when current_date - p.last_checked <= 90 then 'check'
       else 'stale' end as freshness
from programs p;

-- Row level security: anyone may read; only the service role (admin scripts) may write.
alter table programs enable row level security;
alter table coaches enable row level security;
alter table staff_changes enable row level security;
create policy "public read programs" on programs for select using (true);
create policy "public read coaches" on coaches for select using (true);
create policy "public read staff changes" on staff_changes for select using (true);
