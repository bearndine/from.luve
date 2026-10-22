-- Only needed if you ALREADY ran the older schema.sql / seed.sql. Run once in SQL Editor.
create table if not exists social_links (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  url text not null,
  sort_order int default 0
);
alter table social_links enable row level security;
create policy "public read social_links" on social_links for select to anon, authenticated using (true);
create policy "admin all social_links" on social_links for all to authenticated using (true) with check (true);

insert into social_links (label,url,sort_order) values
('Instagram','https://instagram.com/from.luve',10),
('TikTok','https://tiktok.com/@from.luve',20);
('Threads','https://www.threads.com/@from.luve',30);
