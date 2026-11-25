// Seite „Geräte und Programme“: lädt den Stand des Haushalts. Das Aussehen steckt in BestandAnsicht.
import type { Metadata } from "next";
import { holeHaushalt, holeStand, kopfVon } from "@/lib/haushalt";
import { meldungText } from "@/lib/meldungen";
import BestandAnsicht from "@/components/ansichten/BestandAnsicht";

export const metadata: Metadata = { title: "Geräte und Programme" };

export default async function BestandSeite(props: PageProps<"/bestand">) {
    const haushalt = await holeHaushalt();
    const anfrage = await props.searchParams;

    // Alle Einträge und alle offenen Warnungen (sichere und unsichere), dazu die Leuchte jedes Eintrags.
    // Die Regeln in der Datenbank liefern nur den eigenen Haushalt.
    const stand = await holeStand();

    return (
        <BestandAnsicht kopf={kopfVon(haushalt, stand)} stand={stand} meldung={meldungText(anfrage.meldung)} />
    );
}
