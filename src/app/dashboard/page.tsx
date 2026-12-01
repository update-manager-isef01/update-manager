// Seite /dashboard (Übersicht): lädt Haushalt und Stand und gibt alles an die Ansicht weiter.
// Das Aussehen steckt ganz in UebersichtAnsicht.
import type { Metadata } from "next";
import { holeHaushalt, holeStand, kopfVon } from "@/lib/haushalt";
import UebersichtAnsicht from "@/components/ansichten/UebersichtAnsicht";

export const metadata: Metadata = { title: "Übersicht" };

export default async function Dashboard(props: PageProps<"/dashboard">) {
    // Wer nicht angemeldet ist oder keinen Haushalt hat, wird hier weitergeleitet.
    const haushalt = await holeHaushalt();

    // Alle Einträge und offenen Warnungen mit ihren Leuchten. Dank cache() nur einmal pro Seitenaufruf geladen.
    const stand = await holeStand();

    // Nach „Abgleich jetzt starten“ steht das Ergebnis in der Adresse: ?abgleich=ok&warnungen=1&fragen=0
    const anfrage = await props.searchParams;

    return (
        <UebersichtAnsicht
            kopf={kopfVon(haushalt, stand)}
            stand={stand}
            abgleich={anfrage.abgleich}
            neueWarnungen={anfrage.warnungen}
            neueFragen={anfrage.fragen}
            meldung={anfrage.meldung}
        />
    );
}
