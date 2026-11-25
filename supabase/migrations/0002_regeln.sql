create function public.mein_haushalt()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
    select household_id
    from public.household_members
    where user_id = (select auth.uid());
$$;

create policy "Eigenen Haushalt sehen"
    on public.households
    for select
    to authenticated
    using (id = public.mein_haushalt());

create policy "Mitglieder des eigenen Haushalts sehen"
    on public.household_members
    for select
    to authenticated
    using (household_id = public.mein_haushalt());

create policy "Codes des eigenen Haushalts sehen"
    on public.invite_codes
    for select
    to authenticated
    using (household_id = public.mein_haushalt());
