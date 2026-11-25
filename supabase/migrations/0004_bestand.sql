-- Bestand (Geräte und Programme), Update-Verlauf und Warnungen.

-- 1. Anzeigename für die Mitgliederliste.
--    Nur ein frei gewählter Name, kein Nachname und keine Adresse nötig.
alter table public.household_members
    add column anzeigename text not null default 'Mitglied';

create function public.anzeigename_setzen(neuer_name text)
returns void
language sql
security definer
set search_path = ''
as $$
    update public.household_members
    set anzeigename = left(trim(neuer_name), 40)
    where user_id = (select auth.uid())
      and trim(neuer_name) <> '';
$$;

revoke execute on function public.anzeigename_setzen(text) from public, anon;
grant execute on function public.anzeigename_setzen(text) to authenticated;

-- 2. Einträge: ein Gerät oder ein Programm.
--    household_id wird automatisch mit dem eigenen Haushalt gefüllt.
create table public.eintraege (
    id uuid primary key default gen_random_uuid(),
    household_id uuid not null default public.mein_haushalt()
        references public.households (id) on delete cascade,
    art text not null check (art in ('geraet', 'anwendung')),
    typ text not null,
    hersteller text not null,
    modell text not null,
    version text not null default '',
    auto_update boolean not null default false,
    pruef_intervall_tage integer not null default 30
        check (pruef_intervall_tage between 1 and 365),
    zuletzt_geprueft_am date,
    erinnert_am date,
    zustaendig uuid references auth.users (id) on delete set null,
    created_at timestamptz not null default now()
);

-- 3. Verlauf: jede Prüfung und jedes Update eines Eintrags.
create table public.update_verlauf (
    id uuid primary key default gen_random_uuid(),
    household_id uuid not null default public.mein_haushalt()
        references public.households (id) on delete cascade,
    eintrag_id uuid not null references public.eintraege (id) on delete cascade,
    datum timestamptz not null default now(),
    alte_version text not null default '',
    neue_version text not null default '',
    notiz text not null default ''
);

-- 4. Warnungen: eine BSI-Meldung, die zu einem Eintrag passt.
--    sicher = false bedeutet: Die App fragt nach, ob es den Nutzer betrifft.
create table public.warnungen (
    id uuid primary key default gen_random_uuid(),
    household_id uuid not null default public.mein_haushalt()
        references public.households (id) on delete cascade,
    eintrag_id uuid not null references public.eintraege (id) on delete cascade,
    meldung_id text not null,
    titel text not null,
    link text not null,
    risiko text not null default '',
    sicher boolean not null default false,
    status text not null default 'offen'
        check (status in ('offen', 'betrifft_nicht', 'erledigt')),
    created_at timestamptz not null default now(),
    unique (eintrag_id, meldung_id)
);

-- 5. Regeln: Jeder liest und schreibt nur im eigenen Haushalt.
alter table public.eintraege enable row level security;
alter table public.update_verlauf enable row level security;
alter table public.warnungen enable row level security;

create policy "Einträge des eigenen Haushalts"
    on public.eintraege
    for all
    to authenticated
    using (household_id = public.mein_haushalt())
    with check (household_id = public.mein_haushalt());

create policy "Verlauf des eigenen Haushalts"
    on public.update_verlauf
    for all
    to authenticated
    using (household_id = public.mein_haushalt())
    with check (household_id = public.mein_haushalt());

create policy "Warnungen des eigenen Haushalts"
    on public.warnungen
    for all
    to authenticated
    using (household_id = public.mein_haushalt())
    with check (household_id = public.mein_haushalt());
