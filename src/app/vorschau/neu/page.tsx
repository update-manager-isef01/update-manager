// Vorschau „Neu eintragen“ (Entwurf #neu) mit den Mitgliedern von „Familie Berger“.
// Das Formular wird in der Vorschau nicht abgeschickt (siehe VorschauRahmen.tsx).
import type { Metadata } from "next";
import { ichId, kopfOffen, mitglieder, standOffen } from "@/app/vorschau/beispiel";
import { nurLokal } from "@/app/vorschau/nur-lokal";
import NeuAnsicht from "@/components/ansichten/NeuAnsicht";

export const metadata: Metadata = { title: "Vorschau: Neu eintragen" };

export default function VorschauNeu() {
    nurLokal(); // auf Vercel: 404

    return (
        <NeuAnsicht
            kopf={kopfOffen}
            mitglieder={mitglieder}
            ichId={ichId}
            geraete={standOffen.eintraege.filter((e) => e.art === "geraet")}
        />
    );
}
