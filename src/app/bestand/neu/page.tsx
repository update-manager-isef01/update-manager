// Seite „Neu eintragen“: lädt die Mitglieder für „Wer kümmert sich darum?“. Das Aussehen steckt in NeuAnsicht.
import type { Metadata } from "next";
import { holeHaushalt, holeMitglieder, holeStand, kopfVon } from "@/lib/haushalt";
import NeuAnsicht from "@/components/ansichten/NeuAnsicht";

export const metadata: Metadata = { title: "Neu eintragen" };

export default async function NeuerEintragSeite() {
    const haushalt = await holeHaushalt();

    // Für den Kopf der Seite: die Leuchte der Wortmarke.
    const stand = await holeStand();

    // In der Reihenfolge, in der sie beigetreten sind (wie auf der Seite „Haushalt“).
    const mitglieder = await holeMitglieder();

    return (
        <NeuAnsicht
            kopf={kopfVon(haushalt, stand)}
            mitglieder={mitglieder}
            ichId={haushalt.user.id}
            geraete={stand.eintraege.filter((e) => e.art === "geraet")}
        />
    );
}
