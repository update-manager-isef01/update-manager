// Vorschau der Übersicht mit offenen Aufgaben (Familie Berger, Stand 15.11.2026):
// Warnung zu Firefox, eine Rückfrage, zwei fällige Prüfungen. Oben die Rückmeldung nach einem Abgleich.
import type { Metadata } from "next";
import { kopfOffen, standOffen } from "@/app/vorschau/beispiel";
import { nurLokal } from "@/app/vorschau/nur-lokal";
import UebersichtAnsicht from "@/components/ansichten/UebersichtAnsicht";

export const metadata: Metadata = { title: "Vorschau: Übersicht" };

export default function VorschauUebersicht() {
    nurLokal(); // auf Vercel: 404

    // Wie nach einem Abgleich mit einer neuen Warnung: /dashboard?abgleich=ok&warnungen=1&fragen=0
    return (
        <UebersichtAnsicht
            kopf={kopfOffen}
            stand={standOffen}
            abgleich="ok"
            neueWarnungen="1"
            neueFragen="0"
        />
    );
}
