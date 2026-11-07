-- from.luve admin: run this ONCE in Supabase > SQL Editor > New query > Run
create table if not exists categories (
  slug text primary key,
  label text not null,
  blurb text default '',
  sort_order int default 0
);
create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category_slug text not null references categories(slug) on update cascade on delete restrict,
  description text default '',
  price integer,
  images text[] default '{}',
  variants text[] default '{}',
  in_stock boolean default true,
  featured boolean default false,
  visible boolean default true,
  sort_order int default 0,
  created_at timestamptz default now()
);
create table if not exists faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  sort_order int default 0
);
create table if not exists settings (key text primary key, value text);

alter table categories enable row level security;
alter table products   enable row level security;
alter table faqs       enable row level security;
alter table settings   enable row level security;

-- everyone can read the shop content
create policy "public read categories" on categories for select to anon, authenticated using (true);
create policy "public read faqs"       on faqs       for select to anon, authenticated using (true);
create policy "public read settings"   on settings   for select to anon, authenticated using (true);
create policy "public read visible products" on products for select to anon, authenticated using (visible);

-- only logged-in admins can change anything
create policy "admin all categories" on categories for all to authenticated using (true) with check (true);
create policy "admin all products"   on products   for all to authenticated using (true) with check (true);
create policy "admin all faqs"       on faqs       for all to authenticated using (true) with check (true);
create policy "admin all settings"   on settings   for all to authenticated using (true) with check (true);

create table if not exists social_links (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  url text not null,
  sort_order int default 0
);
alter table social_links enable row level security;
create policy "public read social_links" on social_links for select to anon, authenticated using (true);
create policy "admin all social_links" on social_links for all to authenticated using (true) with check (true);

-- photo storage
insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true) on conflict (id) do nothing;
create policy "admin upload photos" on storage.objects for insert to authenticated with check (bucket_id = 'product-images');
create policy "admin update photos" on storage.objects for update to authenticated using (bucket_id = 'product-images');
create policy "admin delete photos" on storage.objects for delete to authenticated using (bucket_id = 'product-images');
