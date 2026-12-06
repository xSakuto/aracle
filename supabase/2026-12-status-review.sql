-- Dezember 2026: Störungen erst nach Bestätigung öffentlich.
-- Einmal im Supabase SQL-Editor ausführen. Rein additiv.
--
-- Die Prüfung eröffnet eine Störung wie bisher, aber nur als Verdacht ("pending").
-- Im Dashboard unter Status & Alarm entscheidet ein Admin:
--   confirmed: echter Ausfall, zählt auf der Statusseite und in der Verfügbarkeit
--   rejected:  Fehlalarm (z. B. Netzwackler beim Prüfen), wird nirgends gezeigt
-- Solange nichts entschieden ist, bleibt die Statusseite grün.

alter table public.status_incidents
  add column if not exists review text not null default 'pending'
    check (review in ('pending', 'confirmed', 'rejected'));
alter table public.status_incidents add column if not exists reviewed_at timestamptz;

create index if not exists status_incidents_review_idx on public.status_incidents (review, started_at desc);
