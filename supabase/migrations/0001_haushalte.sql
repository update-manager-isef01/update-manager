create table public.households (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    created_at timestamptz not null default now()
);

create table public.household_members (
    household_id uuid not null references public.households (id) on delete cascade,
    user_id uuid not null unique references auth.users (id) on delete cascade,
    role text not null check (role in ('admin', 'member')),
    joined_at timestamptz not null default now(),
    primary key (household_id, user_id)
);

create table public.invite_codes (
    code text primary key,
    household_id uuid not null references public.households (id) on delete cascade,
    created_at timestamptz not null default now()
);

alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.invite_codes enable row level security;