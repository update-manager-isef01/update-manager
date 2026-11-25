// Vorschau „Neu eintragen“ (Entwurf #neu) mit den Mitgliedern von „Familie Berger“.
// Achtung: Das Formular ist echt. Wer angemeldet ist und speichert, legt einen echten Eintrag an.
import type { Metadata } from "next";
import { ichId, kopfOffen, mitglieder } from "@/app/vorschau/beispiel";
import { nurLokal } from "@/app/vorschau/nur-lokal";
import NeuAnsicht from "@/components/ansichten/NeuAnsicht";

export const metadata: Metadata = { title: "Vorschau: Neu eintragen" };

export default function VorschauNeu() {
    nurLokal(); // auf Vercel: 404

    return <NeuAnsicht kopf={kopfOffen} mitglieder={mitglieder} ichId={ichId} />;
}
