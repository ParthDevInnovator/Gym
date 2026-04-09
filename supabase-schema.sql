-- ============================================================
-- GymPass - Supabase Database Schema
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- 1. USERS TABLE
create table if not exists public.users (
  id uuid references auth.users(id) on delete cascade primary key,
  name text not null,
  email text not null unique,
  role text not null default 'user' check (role in ('user', 'owner', 'admin')),
  created_at timestamptz default now()
);

-- 2. GYMS TABLE
create table if not exists public.gyms (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  location text not null,
  "pricePerDay" numeric not null check ("pricePerDay" > 0),
  description text,
  "ownerId" uuid references public.users(id) on delete cascade not null,
  "isApproved" boolean default false,
  created_at timestamptz default now()
);

-- 3. BOOKINGS TABLE
create table if not exists public.bookings (
  id uuid default gen_random_uuid() primary key,
  "userId" uuid references public.users(id) on delete cascade not null,
  "gymId" uuid references public.gyms(id) on delete cascade not null,
  date date not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'rejected')),
  created_at timestamptz default now()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

alter table public.users enable row level security;
alter table public.gyms enable row level security;
alter table public.bookings enable row level security;

-- USERS policies
create policy "Users can read all profiles"
  on public.users for select using (true);

create policy "Users can insert their own profile"
  on public.users for insert with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.users for update using (auth.uid() = id);

-- GYMS policies
create policy "Anyone can view approved gyms"
  on public.gyms for select using (
    "isApproved" = true
    or "ownerId" = auth.uid()
    or exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

create policy "Owners can insert gyms"
  on public.gyms for insert with check (
    "ownerId" = auth.uid()
    and exists (select 1 from public.users where id = auth.uid() and role in ('owner', 'admin'))
  );

create policy "Owners and admins can update gyms"
  on public.gyms for update using (
    "ownerId" = auth.uid()
    or exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

-- BOOKINGS policies
create policy "Users can view their own bookings"
  on public.bookings for select using (
    "userId" = auth.uid()
    or exists (
      select 1 from public.gyms g
      where g.id = "gymId" and g."ownerId" = auth.uid()
    )
    or exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

create policy "Users can insert bookings"
  on public.bookings for insert with check (
    "userId" = auth.uid()
    and exists (select 1 from public.users where id = auth.uid() and role = 'user')
  );

create policy "Owners can update booking status"
  on public.bookings for update using (
    exists (
      select 1 from public.gyms g
      where g.id = "gymId" and g."ownerId" = auth.uid()
    )
    or exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

-- ============================================================
-- OPTIONAL: Create a test admin user
-- After signing up with an email, run this to make yourself admin:
-- UPDATE public.users SET role = 'admin' WHERE email = 'your@email.com';
-- ============================================================
