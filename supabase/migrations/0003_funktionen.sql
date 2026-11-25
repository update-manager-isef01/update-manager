-- Schreiben läuft nur über diese zwei Funktionen.
-- Die App darf nicht selbst in die Tabellen schreiben (keine insert-Regeln).
-- So entscheidet die Datenbank, wer Admin wird, und nicht der Browser.

-- Legt einen Haushalt an. Wer anlegt, wird Admin. Erzeugt einen Einladungscode.
create function public.haushalt_anlegen(haushalt_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
    neue_id uuid;
begin
    -- Erst prüfen, dann schreiben.
    if (select auth.uid()) is null then
        raise exception 'Nicht angemeldet';
    end if;

    if trim(haushalt_name) = '' then
        raise exception 'Der Name fehlt';
    end if;

    -- Haushalt anlegen und die neue ID merken.
    insert into public.households (name)
    values (trim(haushalt_name))
    returning id into neue_id;

    -- Den angemeldeten Nutzer als Admin eintragen.
    insert into public.household_members (household_id, user_id, role)
    values (neue_id, auth.uid(), 'admin');

    -- Zufälligen Einladungscode aus acht Zeichen erzeugen.
    insert into public.invite_codes (code, household_id)
    values (upper(substr(md5(gen_random_uuid()::text), 1, 8)), neue_id);

    return neue_id;
end;
$$;

-- Tritt einem Haushalt per Einladungscode bei. Wer beitritt, wird Mitglied.
create function public.haushalt_beitreten(einladungscode text)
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

    -- Nachschauen, zu welchem Haushalt der Code gehört.
    select household_id into ziel_id
    from public.invite_codes
    where code = upper(trim(einladungscode));

    if ziel_id is null then
        raise exception 'Diesen Code gibt es nicht';
    end if;

    -- user_id ist in der Tabelle unique: Ein zweiter Haushalt scheitert hier.
    insert into public.household_members (household_id, user_id, role)
    values (ziel_id, auth.uid(), 'member');

    return ziel_id;
end;
$$;

-- Nur angemeldete Nutzer dürfen die Funktionen aufrufen.
revoke execute on function public.haushalt_anlegen(text) from public, anon;
revoke execute on function public.haushalt_beitreten(text) from public, anon;
grant execute on function public.haushalt_anlegen(text) to authenticated;
grant execute on function public.haushalt_beitreten(text) to authenticated;
