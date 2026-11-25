// Seite /haushalt: lädt Mitglieder und Einladungscode und gibt alles an die Ansicht weiter.
// Das Aussehen steckt ganz in HaushaltAnsicht.
import type { Metadata } from "next";
import { holeHaushalt, holeMitglieder, holeStand, kopfVon } from "@/lib/haushalt";
import { meldungText } from "@/lib/meldungen";
import HaushaltAnsicht from "@/components/ansichten/HaushaltAnsicht";

export const metadata: Metadata = { title: "Haushalt" };

export default async function HaushaltSeite(props: PageProps<"/haushalt">) {
    // Wer nicht angemeldet ist oder keinen Haushalt hat, wird hier weitergeleitet.
    // haushaltName (für die Überschrift) und anzeigename bringt holeHaushalt() schon mit.
    const haushalt = await holeHaushalt();
    const { supabase, user } = haushalt;
    const anfrage = await props.searchParams;

    // Für den Kopf der Seite: die Leuchte der Wortmarke.
    const stand = await holeStand();

    // Die Regeln in der Datenbank liefern automatisch nur den eigenen Haushalt.
    const { data: einladung, error } = await supabase.from("invite_codes").select("code").maybeSingle();

    // Ein Fehler der Datenbank heißt nicht „kein Code“. Dann lieber die Fehlerseite als ein leerer Code.
    if (error) {
        throw new Error("Der Einladungscode konnte nicht geladen werden: " + error.message);
    }

    const mitglieder = await holeMitglieder();

    return (
        <HaushaltAnsicht
            kopf={kopfVon(haushalt, stand)}
            haushaltName={haushalt.haushaltName}
            einladungscode={einladung?.code ?? "–"}
            mitglieder={mitglieder}
            ichId={user.id}
            meldung={meldungText(anfrage.meldung)}
        />
    );
}
