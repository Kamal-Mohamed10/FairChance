-- FairChance initial schema (PRD §8). Apply with `supabase db push` or the SQL editor.
-- Every user-owned table has Row Level Security; only the owner can read or write.
-- Legal source tables are read-only to the public and written only by reviewers
-- through the service role (never from the browser).

create extension if not exists "pgcrypto";

-- ───────────────────────── User-owned data ─────────────────────────

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  preferred_language text not null default 'en',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_context (
  user_id uuid primary key references auth.users (id) on delete cascade,
  jurisdiction text not null default 'unknown' check (jurisdiction in ('nyc', 'nys_other', 'outside_ny', 'unknown')),
  employment_status text not null default 'unknown' check (employment_status in ('job_seeker', 'current_employee', 'unknown')),
  hiring_stage text not null default 'unknown',
  -- Coarse category only. Never offense names, docket numbers or dates.
  record_category text check (record_category in ('conviction', 'pending_case', 'favorable_termination', 'acd', 'youthful_offender', 'violation', 'sealed', 'not_sure')),
  consent_store_context boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.incidents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  occurred_at date,
  employer_name text check (char_length(employer_name) <= 200),
  job_title text check (char_length(job_title) <= 200),
  stage text not null,
  what_was_asked text not null default '' check (char_length(what_was_asked) <= 5000),
  narrative text not null default '' check (char_length(narrative) <= 10000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index incidents_user_id_idx on public.incidents (user_id);

alter table public.profiles enable row level security;
alter table public.user_context enable row level security;
alter table public.incidents enable row level security;

create policy "profiles: owner all" on public.profiles for all to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "user_context: owner all" on public.user_context for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "incidents: owner select" on public.incidents for select to authenticated using (user_id = auth.uid());
create policy "incidents: owner insert" on public.incidents for insert to authenticated with check (user_id = auth.uid());
create policy "incidents: owner update" on public.incidents for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "incidents: owner delete" on public.incidents for delete to authenticated using (user_id = auth.uid());

-- ───────────────────────── Legal source register ─────────────────────────

create table public.legal_sources (
  id text primary key,
  title text not null,
  publisher text not null,
  source_type text not null check (source_type in ('statute', 'regulation', 'official_guidance', 'secondary')),
  canonical_url text not null,
  jurisdiction text not null check (jurisdiction in ('nys', 'nyc', 'federal')),
  citation_label text not null,
  effective_from date,
  effective_to date,
  last_checked_at timestamptz not null,
  content_hash text,
  approval_status text not null default 'pending_counsel_review' check (approval_status in ('approved', 'pending_counsel_review', 'unavailable', 'retired')),
  reviewer text
);

create table public.legal_source_versions (
  id uuid primary key default gen_random_uuid(),
  source_id text not null references public.legal_sources (id),
  version_date date not null,
  captured_text text not null,
  content_hash text not null,
  change_summary text,
  approved_by text,
  approved_at timestamptz
);

create table public.legal_chunks (
  id text primary key,
  source_version_id uuid not null references public.legal_source_versions (id),
  section_label text not null,
  heading text not null,
  text text not null,
  start_locator text,
  end_locator text,
  metadata jsonb not null default '{}'
);

create table public.legal_rules (
  id uuid primary key default gen_random_uuid(),
  rule_key text unique not null,
  jurisdiction text[] not null,
  topic text[] not null,
  stage text[],
  rule_summary text not null,
  applicability_conditions jsonb not null default '{}',
  exception_conditions jsonb not null default '{}',
  source_ids text[] not null,
  review_status text not null default 'pending_counsel_review'
);

create table public.resources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  jurisdiction text not null,
  phone text,
  url text not null,
  verified_at date not null,
  notes text
);

alter table public.legal_sources enable row level security;
alter table public.legal_source_versions enable row level security;
alter table public.legal_chunks enable row level security;
alter table public.legal_rules enable row level security;
alter table public.resources enable row level security;

-- Public, read-only. No insert/update/delete policies: only the service role (server-side reviewers) can write.
create policy "legal_sources: public read" on public.legal_sources for select to anon, authenticated using (true);
create policy "legal_source_versions: public read" on public.legal_source_versions for select to anon, authenticated using (true);
create policy "legal_chunks: public read" on public.legal_chunks for select to anon, authenticated using (true);
create policy "legal_rules: public read" on public.legal_rules for select to anon, authenticated using (true);
create policy "resources: public read" on public.resources for select to anon, authenticated using (true);

-- ───────────────────────── Q&A provenance & audit ─────────────────────────
-- Retention-limited. MVP does not store question text; these exist for a future,
-- consented "save this answer" feature and for citation provenance.

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade,
  question_text text not null,
  jurisdiction_context jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create table public.answers (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions (id) on delete cascade,
  answer_text text not null,
  model_version text not null,
  prompt_version text not null,
  verification_status text not null,
  created_at timestamptz not null default now()
);
create table public.answer_citations (
  id uuid primary key default gen_random_uuid(),
  answer_id uuid not null references public.answers (id) on delete cascade,
  source_id text not null references public.legal_sources (id),
  source_version_id uuid references public.legal_source_versions (id),
  pinpoint text not null,
  quoted_excerpt text not null,
  support_status text not null check (support_status in ('supported', 'partially_supported', 'unsupported'))
);
create table public.audit_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  actor_id uuid,
  entity_type text not null,
  entity_id text,
  created_at timestamptz not null default now(),
  metadata jsonb not null default '{}'
);

alter table public.questions enable row level security;
alter table public.answers enable row level security;
alter table public.answer_citations enable row level security;
alter table public.audit_events enable row level security;

create policy "questions: owner all" on public.questions for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "answers: owner read" on public.answers for select to authenticated using (exists (select 1 from public.questions q where q.id = question_id and q.user_id = auth.uid()));
create policy "answer_citations: owner read" on public.answer_citations for select to authenticated using (
  exists (select 1 from public.answers a join public.questions q on q.id = a.question_id where a.id = answer_id and q.user_id = auth.uid())
);
-- audit_events: no policies, so no client access. Written by the service role only.
