// Seite /haushalt: lädt Mitglieder und Einladungscode und gibt alles an die Ansicht weiter.
// Das Aussehen steckt ganz in HaushaltAnsicht.
import type { Metadata } from "next";
import { holeHaushalt, holeStand, kopfVon } from "@/lib/haushalt";
import type { Mitglied } from "@/lib/typen";
import HaushaltAnsicht from "@/components/ansichten/HaushaltAnsicht";

export const metadata: Metadata = { title: "Haushalt" };

export default async function HaushaltSeite() {
    // Wer nicht angemeldet ist oder keinen Haushalt hat, wird hier weitergeleitet.
    // haushaltName (für die Überschrift) und anzeigename bringt holeHaushalt() schon mit.
    const haushalt = await holeHaushalt();
    const { supabase, user } = haushalt;

    // Für den Kopf der Seite: die Leuchte der Wortmarke.
    const stand = await holeStand();

    // Die Regeln in der Datenbank liefern automatisch nur den eigenen Haushalt.
    const { data: einladung } = await supabase.from("invite_codes").select("code").maybeSingle();
    const { data } = await supabase
        .from("household_members")
        .select("user_id, role, anzeigename")
        .order("joined_at");

    const mitglieder = (data ?? []) as Mitglied[];

    return (
        <HaushaltAnsicht
            kopf={kopfVon(haushalt, stand)}
            haushaltName={haushalt.haushaltName}
            einladungscode={einladung?.code ?? "–"}
            mitglieder={mitglieder}
            ichId={user.id}
        />
    );
}
