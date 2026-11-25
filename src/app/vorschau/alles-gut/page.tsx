// Vorschau der Übersicht, wenn alles aktuell ist (Familie Berger, Stand 15.11.2026):
// keine Warnung, keine Rückfrage, nichts fällig. Die nächste Prüfung ist Windows 11 am 27.11.2026.
import type { Metadata } from "next";
import { kopfAllesGut, standAllesGut } from "@/app/vorschau/beispiel";
import { nurLokal } from "@/app/vorschau/nur-lokal";
import UebersichtAnsicht from "@/components/ansichten/UebersichtAnsicht";

export const metadata: Metadata = { title: "Vorschau: Alles aktuell" };

export default function VorschauAllesGut() {
    nurLokal(); // auf Vercel: 404

    return <UebersichtAnsicht kopf={kopfAllesGut} stand={standAllesGut} />;
}
