-- Aracle: eigene Gestaltung der Teamprofile
-- Benutzertitel, Status, langer Text, Signatur, Banner, Farben, Konten und Abzeichen fürs Profil.
-- Einmal im Supabase SQL-Editor ausführen. Rein additiv, ohne die Spalte läuft alles wie bisher weiter.
-- Ändern kann das Feld nur die Person selbst oder ein Admin, das regeln die bestehenden Regeln der Tabelle.

alter table public.profiles add column if not exists page jsonb;

alter table public.profiles drop constraint if exists profiles_page_check;
alter table public.profiles add constraint profiles_page_check
  check (page is null or (jsonb_typeof(page) = 'object' and octet_length(page::text) <= 30000));

grant select (page) on public.profiles to anon;

notify pgrst, 'reload schema';
