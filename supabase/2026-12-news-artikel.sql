-- Aracle: Artikel zu den News
-- Titelbild, Gestaltung und Bausteine für aracle.ch/news. Discord bekommt weiterhin Titel und Text.
-- Einmal im Supabase SQL-Editor ausführen. Ohne die Spalte läuft alles wie bisher weiter.
-- Lesen und Schreiben regeln die bestehenden Regeln der Tabelle.

alter table public.news_posts add column if not exists article jsonb;

alter table public.news_posts drop constraint if exists news_posts_article_check;
alter table public.news_posts add constraint news_posts_article_check
  check (article is null or (jsonb_typeof(article) = 'object' and octet_length(article::text) <= 200000));

notify pgrst, 'reload schema';
