// Vorschau „Geräte und Programme“ (Entwurf #bestand) mit den Beispieldaten von „Familie Berger“.
// Wie im Entwurf steht oben die Rückmeldung „Gespeichert.“
import type { Metadata } from "next";
import { kopfOffen, standOffen } from "@/app/vorschau/beispiel";
import { nurLokal } from "@/app/vorschau/nur-lokal";
import { meldungText } from "@/lib/meldungen";
import BestandAnsicht from "@/components/ansichten/BestandAnsicht";

export const metadata: Metadata = { title: "Vorschau: Geräte und Programme" };

export default function VorschauBestand() {
    nurLokal(); // auf Vercel: 404

    return <BestandAnsicht kopf={kopfOffen} stand={standOffen} meldung={meldungText("gespeichert")} />;
}
