-- Enable the uuid-ossp extension for unique identifiers
create extension if not exists "uuid-ossp";

-- 1. LINKS TABLE
create table public.links (
  id uuid default uuid_generate_v4() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  user_id uuid references auth.users(id) on delete cascade,
  long_url text not null,
  short_key text unique not null,
  title text,
  clicks_count bigint default 0,
  version int default 1 -- For Optimistic Locking
);

-- 2. CLICKS TABLE (Analytics)
create table public.clicks (
  id uuid default uuid_generate_v4() primary key,
  link_id uuid references public.links(id) on delete cascade,
  short_key text not null,
  country text default 'Unknown',
  city text default 'Unknown',
  ip_address text,
  user_agent text,
  clicked_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. RLS POLICIES (Security)
alter table public.links enable row level security;

create policy "Users can manage their own links" 
on public.links for all 
using (auth.uid() = user_id);

-- 4. RLS for clicks table
alter table public.clicks enable row level security;

create policy "Users can view clicks for their links" 
on public.clicks for select
using (
  exists (
    select 1 from public.links 
    where links.id = clicks.link_id 
    and links.user_id = auth.uid()
  )
);

-- 5. Function to increment click count
create or replace function increment_click_count(row_id uuid)
returns void as $$
begin
  update public.links
  set clicks_count = clicks_count + 1
  where id = row_id;
end;
$$ language plpgsql security definer set search_path = '';

-- 6. PERFORMANCE OPTIMIZATION: Indexes for faster lookups
-- Primary lookup index (already unique)
create index idx_links_short_key on public.links(short_key);

-- User-based queries (dashboard)
create index idx_links_user_id on public.links(user_id);
create index idx_links_user_created on public.links(user_id, created_at desc);

-- Click analytics indexes
create index idx_clicks_link_id on public.clicks(link_id);
create index idx_clicks_clicked_at on public.clicks(clicked_at);
-- Composite index for time-range queries (dashboard analytics)
create index idx_clicks_link_clicked_at on public.clicks(link_id, clicked_at desc);
-- Country-based analytics
create index idx_clicks_country on public.clicks(country) where country is not null;
