-- Data kurikulum (identitas modul, CP, profil lulusan, TP per pertemuan,
-- dan keterkaitan TP dengan materi / E-LKPD / kuis / peta).
-- Satu baris (id = 'utama') berisi seluruh data dalam kolom jsonb.
-- Bila baris belum ada, web memakai data bawaan di src/lib/kurikulum.ts.

create table if not exists public.kurikulum (
  id text primary key default 'utama' check (id = 'utama'),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.kurikulum enable row level security;

drop policy if exists "Kurikulum dibaca publik" on public.kurikulum;
create policy "Kurikulum dibaca publik" on public.kurikulum
  for select to anon, authenticated using (true);

drop policy if exists "Kurikulum diatur admin" on public.kurikulum;
create policy "Kurikulum diatur admin" on public.kurikulum
  for all to authenticated
  using ((select public.quiz_is_admin()))
  with check ((select public.quiz_is_admin()));
