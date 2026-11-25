// Vorschau der Übersicht für einen großen Haushalt: 20 Geräte und Programme.
// Mit ?anzahl=... lässt sich die Zahl ändern (1 bis 30), z. B. /vorschau/viele?anzahl=12.
// Hier sieht man, wie die Haushaltsleiste mit vielen Leuchten aussieht und ob lange Namen
// wie „Überwachungskamera“ am Handy umbrechen.
import type { Metadata } from "next";
import { kopfOffen, standViele } from "@/app/vorschau/beispiel";
import { nurLokal } from "@/app/vorschau/nur-lokal";
import UebersichtAnsicht from "@/components/ansichten/UebersichtAnsicht";

export const metadata: Metadata = { title: "Vorschau: viele Einträge" };

export default async function VorschauViele(props: PageProps<"/vorschau/viele">) {
    nurLokal(); // auf Vercel: 404

    // Ohne Angabe (oder mit etwas anderem als einer Zahl) sind es 20.
    const { anzahl } = await props.searchParams;
    const stand = standViele(Number(anzahl) || 20);

    return <UebersichtAnsicht kopf={kopfOffen} stand={stand} />;
}
