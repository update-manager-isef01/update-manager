-- Konto und Haushalt löschen (F11), Admin-Rolle übertragen.
-- Wie haushalt_anlegen: Funktionen mit „security definer“. Sie prüfen selbst, wer aufruft und was diese
-- Person darf. Direkt löschen dürfen Nutzende in households und household_members nichts (keine Regel dafür).

-- 1. Admin-Rolle an ein anderes Mitglied desselben Haushalts übertragen.
--    Danach ist die aufrufende Person normales Mitglied.
create or replace function public.rolle_uebertragen(neuer_admin uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
    mein_haushalt_id uuid;
begin
    if (select auth.uid()) is null then
        raise exception 'Nicht angemeldet';
    end if;

    select household_id into mein_haushalt_id
    from public.household_members
    where user_id = (select auth.uid()) and role = 'admin';

    if mein_haushalt_id is null then
        raise exception 'Nur wer den Haushalt verwaltet, kann die Rolle abgeben';
    end if;

    if neuer_admin = (select auth.uid()) or not exists (
        select 1 from public.household_members
        where user_id = neuer_admin and household_id = mein_haushalt_id
    ) then
        raise exception 'Dieses Mitglied gibt es in deinem Haushalt nicht';
    end if;

    update public.household_members set role = 'admin'
    where user_id = neuer_admin and household_id = mein_haushalt_id;

    update public.household_members set role = 'member'
    where user_id = (select auth.uid());
end;
$$;

-- 2. Haushalt löschen: nur der Admin. Mitglieder, Einladungscode, Einträge, Verlauf und Warnungen
--    verschwinden mit (on delete cascade). Die Konten bleiben, alle können einen neuen Haushalt anlegen.
create or replace function public.haushalt_loeschen()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
    mein_haushalt_id uuid;
begin
    if (select auth.uid()) is null then
        raise exception 'Nicht angemeldet';
    end if;

    select household_id into mein_haushalt_id
    from public.household_members
    where user_id = (select auth.uid()) and role = 'admin';

    if mein_haushalt_id is null then
        raise exception 'Nur wer den Haushalt verwaltet, kann ihn löschen';
    end if;

    delete from public.households where id = mein_haushalt_id;
end;
$$;

-- 3. Eigenes Konto löschen.
--    Mitglied: Konto weg, Haushalt und Einträge bleiben für die anderen. Bei Einträgen, für die die
--    Person zuständig war, steht danach „alle“ (zustaendig: on delete set null).
--    Admin mit weiteren Mitgliedern: erst die Rolle übertragen, sonst hätte der Haushalt keinen Admin.
--    Admin allein: Der Haushalt mit allen Daten wird mitgelöscht.
create or replace function public.konto_loeschen()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
    ich uuid := (select auth.uid());
    mein_haushalt_id uuid;
    meine_rolle text;
begin
    if ich is null then
        raise exception 'Nicht angemeldet';
    end if;

    select household_id, role into mein_haushalt_id, meine_rolle
    from public.household_members
    where user_id = ich;

    if meine_rolle = 'admin' then
        if exists (
            select 1 from public.household_members
            where household_id = mein_haushalt_id and user_id <> ich
        ) then
            raise exception 'Gib zuerst die Admin-Rolle ab';
        end if;
        delete from public.households where id = mein_haushalt_id;
    end if;

    -- Die Mitgliedschaft verschwindet mit dem Konto (on delete cascade).
    delete from auth.users where id = ich;
end;
$$;

revoke execute on function public.rolle_uebertragen(uuid) from public, anon;
revoke execute on function public.haushalt_loeschen() from public, anon;
revoke execute on function public.konto_loeschen() from public, anon;
grant execute on function public.rolle_uebertragen(uuid) to authenticated;
grant execute on function public.haushalt_loeschen() to authenticated;
grant execute on function public.konto_loeschen() to authenticated;
