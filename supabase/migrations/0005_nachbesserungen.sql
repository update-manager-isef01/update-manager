-- Nachbesserungen nach der Prüfung des Programms.
-- Wie die anderen Dateien im Supabase SQL Editor ausführen, nach 0004.

-- 1. Warnungen merken sich, wann die E-Mail dazu verschickt wurde.
--    So meldet der tägliche Abruf auch Warnungen, die der Knopf „Abgleich jetzt starten“
--    gefunden hat, und holt einen gescheiterten Versand am nächsten Tag nach.
alter table public.warnungen
    add column gemailt_am timestamptz;

-- 2. Texte in Einträgen sind höchstens 80 Zeichen lang, wie im Formular.
--    Bisher galt die Grenze nur in der App, nicht in der Datenbank.
alter table public.eintraege
    add constraint eintraege_textlaenge check (
        char_length(typ) <= 80
        and char_length(hersteller) <= 80
        and char_length(modell) <= 80
        and char_length(version) <= 80
    );

-- 3. Warnungen und Verlauf dürfen nur zu Einträgen des eigenen Haushalts gehören.
--    Bisher prüften die Regeln nur household_id, nicht eintrag_id.
--    Die Unterabfrage findet nur eigene Einträge, weil für eintraege dieselbe Regel gilt.
alter policy "Warnungen des eigenen Haushalts"
    on public.warnungen
    with check (
        household_id = public.mein_haushalt()
        and exists (select 1 from public.eintraege e where e.id = warnungen.eintrag_id)
    );

alter policy "Verlauf des eigenen Haushalts"
    on public.update_verlauf
    with check (
        household_id = public.mein_haushalt()
        and exists (select 1 from public.eintraege e where e.id = update_verlauf.eintrag_id)
    );

-- 4. Beitreten: Wer schon in einem Haushalt ist, erfährt das sofort.
--    Vorher ließ sich an der Fehlermeldung ablesen, ob es einen Code gibt, ohne beizutreten.
--    Im Code zählen nur Buchstaben und Ziffern: „3FA9 C1D2“ ist dasselbe wie „3FA9C1D2“.
create or replace function public.haushalt_beitreten(einladungscode text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
    ziel_id uuid;
begin
    if (select auth.uid()) is null then
        raise exception 'Nicht angemeldet';
    end if;

    if exists (select 1 from public.household_members where user_id = (select auth.uid())) then
        raise exception 'Du bist schon in einem Haushalt';
    end if;

    -- Nachschauen, zu welchem Haushalt der Code gehört.
    select household_id into ziel_id
    from public.invite_codes
    where code = upper(regexp_replace(einladungscode, '[^0-9A-Za-z]', '', 'g'));

    if ziel_id is null then
        raise exception 'Diesen Code gibt es nicht';
    end if;

    insert into public.household_members (household_id, user_id, role)
    values (ziel_id, auth.uid(), 'member');

    return ziel_id;
end;
$$;

-- 5. Anlegen: dieselbe Prüfung vorab, ein Name mit höchstens 60 Zeichen
--    und ein Einladungscode mit zwölf statt acht Zeichen (schwerer zu erraten).
--    Haushalte, die es schon gibt, behalten ihren Code.
create or replace function public.haushalt_anlegen(haushalt_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
    neue_id uuid;
begin
    if (select auth.uid()) is null then
        raise exception 'Nicht angemeldet';
    end if;

    if exists (select 1 from public.household_members where user_id = (select auth.uid())) then
        raise exception 'Du bist schon in einem Haushalt';
    end if;

    if trim(haushalt_name) = '' then
        raise exception 'Der Name fehlt';
    end if;

    if char_length(trim(haushalt_name)) > 60 then
        raise exception 'Der Name ist zu lang';
    end if;

    insert into public.households (name)
    values (trim(haushalt_name))
    returning id into neue_id;

    insert into public.household_members (household_id, user_id, role)
    values (neue_id, auth.uid(), 'admin');

    insert into public.invite_codes (code, household_id)
    values (upper(substr(md5(gen_random_uuid()::text), 1, 12)), neue_id);

    return neue_id;
end;
$$;

-- 6. Rechte für die Tabellen. In manchen Supabase-Projekten bekommen neue Tabellen sie nicht von
--    selbst, dann scheitert jede Abfrage mit „permission denied“. Doppelt vergeben schadet nicht.
--    Was jemand wirklich sehen und ändern darf, entscheiden weiter die Regeln (RLS).
grant select
    on public.households, public.household_members, public.invite_codes
    to authenticated;

grant select, insert, update, delete
    on public.eintraege, public.update_verlauf, public.warnungen
    to authenticated;

grant all
    on public.households, public.household_members, public.invite_codes,
       public.eintraege, public.update_verlauf, public.warnungen
    to service_role;

grant execute on function public.mein_haushalt() to authenticated;
