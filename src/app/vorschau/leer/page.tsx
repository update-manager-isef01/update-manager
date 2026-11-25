// Vorschau der Übersicht für einen Haushalt ohne Einträge (Familie Berger, noch nichts eingetragen).
// Die Leuchte der Wortmarke ist aus (grau).
import type { Metadata } from "next";
import { kopfLeer, standLeer } from "@/app/vorschau/beispiel";
import { nurLokal } from "@/app/vorschau/nur-lokal";
import UebersichtAnsicht from "@/components/ansichten/UebersichtAnsicht";

export const metadata: Metadata = { title: "Vorschau: Noch nichts eingetragen" };

export default function VorschauLeer() {
    nurLokal(); // auf Vercel: 404

    return <UebersichtAnsicht kopf={kopfLeer} stand={standLeer} />;
}
