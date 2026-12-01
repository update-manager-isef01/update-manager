-- F8: Höchstens eine Mail pro Person und Tag, auch wenn der tägliche Abruf zweimal läuft
--     (Vercel startet einen Cron-Lauf gelegentlich doppelt, oder jemand löst ihn von Hand aus).
--     Der Abruf trägt das Datum vor dem Versand ein, und nur wenn dort noch nicht „heute“ stand.
alter table public.household_members
    add column letzte_mail_am date;

-- F7: Die Ampel kennt nur Grün, Gelb und Rot. Unsichere Treffer (bisher blau als „Rückfrage“) gibt es
--     nicht mehr. Offene alte Rückfragen werden gelöscht. Passt die Meldung nach den neuen Regeln des
--     Abgleichs noch, legt der nächste Abgleich sie als Warnung (Rot) wieder an.
delete from public.warnungen
where status = 'offen' and sicher = false;
