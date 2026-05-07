-- ============================================================
-- SmartOrderX — Supabase Schema
-- Run this in the Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- ────────────────────────────────────────────────────────────
-- ORDERS TABLE
-- ────────────────────────────────────────────────────────────
create table if not exists public.orders (
    id          uuid primary key default gen_random_uuid(),
    order_number text unique not null,
    part_name   text not null,
    material    text,
    quantity    integer,
    deadline    date,
    status      text not null default 'Received'
                    check (status in ('Received', 'In Review', 'Accepted', 'Cancelled')),
    created_by  uuid, -- removed auth.users reference
    created_at  timestamptz default now(),
    updated_at  timestamptz default now()
);

-- ────────────────────────────────────────────────────────────
-- QUALITY NOTES TABLE
-- ────────────────────────────────────────────────────────────
create table if not exists public.quality_notes (
    id          uuid primary key default gen_random_uuid(),
    order_id    uuid references public.orders(id) on delete cascade not null,
    note        text not null,
    created_by  uuid, -- removed auth.users reference
    created_at  timestamptz default now()
);

-- ────────────────────────────────────────────────────────────
-- STATUS HISTORY TABLE
-- ────────────────────────────────────────────────────────────
create table if not exists public.status_history (
    id          uuid primary key default gen_random_uuid(),
    order_id    uuid references public.orders(id) on delete cascade not null,
    old_status  text,
    new_status  text not null,
    changed_by  uuid, -- removed auth.users reference
    changed_at  timestamptz default now()
);

-- ────────────────────────────────────────────────────────────
-- AUTO-UPDATE updated_at trigger
-- ────────────────────────────────────────────────────────────
create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists orders_updated_at on public.orders;
create trigger orders_updated_at
    before update on public.orders
    for each row execute function public.handle_updated_at();

-- ────────────────────────────────────────────────────────────
-- ROW LEVEL SECURITY
-- ────────────────────────────────────────────────────────────
-- Disable RLS for development
alter table public.orders disable row level security;
alter table public.quality_notes disable row level security;
alter table public.status_history disable row level security;

-- Policies (optional if RLS is disabled)
drop policy if exists "orders_select" on public.orders;
drop policy if exists "orders_insert" on public.orders;
drop policy if exists "orders_update" on public.orders;
drop policy if exists "orders_delete" on public.orders;
