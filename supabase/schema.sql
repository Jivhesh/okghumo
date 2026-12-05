-- Run once in a new Supabase project, before seed.sql.
begin;

create table public.operator (
  id smallint primary key default 1 check (id = 1),
  name text not null,
  location text not null,
  office_open time not null,
  office_close time not null,
  timezone text not null,
  typical_reply_minutes integer not null check (typical_reply_minutes > 0),
  rain_policy text not null,
  cancellation_policy text not null,
  check (office_open < office_close)
);

create table public.activities (
  id text primary key,
  name text not null unique,
  description text not null,
  price_inr integer not null check (price_inr >= 0),
  duration_minutes integer not null check (duration_minutes > 0),
  min_age integer not null check (min_age >= 0),
  max_age integer check (max_age >= min_age),
  min_weight_kg numeric check (min_weight_kg >= 0),
  max_weight_kg numeric check (max_weight_kg >= 0),
  notes text not null,
  check (max_weight_kg >= min_weight_kg)
);

create table public.slots (
  id uuid primary key default gen_random_uuid(),
  activity_id text not null references public.activities (id),
  slot_date date not null,
  start_time time not null,
  capacity integer not null check (capacity > 0),
  booked integer not null default 0 check (booked between 0 and capacity),
  unique (activity_id, slot_date, start_time)
);

create table public.customers (
  id text primary key,
  name text not null,
  preferences jsonb not null default '{}'::jsonb
    check (jsonb_typeof(preferences) = 'object')
);

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  customer_id text not null unique,
  source text not null check (source in ('chat', 'missed_call')),
  asked text,
  promised text,
  alternative_offered text,
  status text not null default 'open'
    check (status in ('answered', 'open', 'needs_owner', 'done')),
  needs_owner boolean not null default false,
  handoff_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint enquiries_customer_fk foreign key (customer_id)
    references public.customers (id) deferrable initially immediate
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries (id),
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create index slots_date_idx on public.slots (slot_date);
create index enquiries_created_idx on public.enquiries (created_at desc);
create index enquiries_owner_idx on public.enquiries (needs_owner, created_at desc);
create index messages_enquiry_idx on public.messages (enquiry_id, created_at);

create function public.touch_enquiry_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := statement_timestamp();
  return new;
end;
$$;

create trigger enquiries_set_updated_at before update on public.enquiries
for each row execute function public.touch_enquiry_updated_at();

alter table public.operator enable row level security;
alter table public.activities enable row level security;
alter table public.slots enable row level security;
alter table public.customers enable row level security;
alter table public.enquiries enable row level security;
alter table public.messages enable row level security;

revoke all privileges on table public.operator, public.activities, public.slots,
  public.customers, public.enquiries, public.messages from public, anon, authenticated;
grant select, insert, update, delete on table public.operator, public.activities,
  public.slots, public.customers, public.enquiries, public.messages to service_role;

commit;
