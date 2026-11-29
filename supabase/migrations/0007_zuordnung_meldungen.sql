-- F5: Ein Programm lässt sich einem Gerät zuordnen (zum Beispiel Firefox auf dem Laptop).
-- F6: Die Meldungen des BSI werden gespeichert. Neue Einträge prüft die App sofort gegen diese Liste.

-- 1. Zuordnung: geraet_id zeigt auf einen anderen Eintrag desselben Haushalts.
--    Wird das Gerät gelöscht, bleibt das Programm und verliert nur die Zuordnung.
alter table public.eintraege
    add column geraet_id uuid references public.eintraege (id) on delete set null;

-- Das Gerät muss ein Gerät aus demselben Haushalt sein, und ein Eintrag gehört nicht zu sich selbst.
-- Ein Trigger, weil eine check-Regel nicht in andere Zeilen schauen kann.
create or replace function public.geraet_pruefen()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    if new.geraet_id is null then
        return new;
    end if;
    if new.geraet_id = new.id or not exists (
        select 1 from public.eintraege g
        where g.id = new.geraet_id and g.household_id = new.household_id and g.art = 'geraet'
    ) then
        raise exception 'Dieses Gerät gibt es in deinem Haushalt nicht';
    end if;
    return new;
end;
$$;

create trigger geraet_pruefen
    before insert or update of geraet_id on public.eintraege
    for each row execute function public.geraet_pruefen();

-- 2. Gespeicherte Meldungen des BSI. Öffentliche Daten: Angemeldete dürfen lesen,
--    schreiben darf nur der tägliche Abruf (service_role, umgeht RLS).
create table public.meldungen (
    id text primary key,                -- Kennung des BSI, z. B. WID-TW-2026-0380
    titel text not null,
    link text not null default '',
    risiko text not null default '',
    datum timestamptz,
    gespeichert_am timestamptz not null default now()
);

alter table public.meldungen enable row level security;

create policy "Meldungen lesen"
    on public.meldungen
    for select
    to authenticated
    using (true);

grant select on public.meldungen to authenticated;
grant all on public.meldungen to service_role;
