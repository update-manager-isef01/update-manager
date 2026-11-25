// Vorschau der Seite „Haushalt“ (Familie Berger: Anna, Jonas und Helga, Code K7Q2M9XA). Angemeldet ist Anna.
// Achtung: Das Formular „Dein Name im Haushalt“ ist echt. Wer angemeldet ist und speichert, ändert seinen Namen.
import type { Metadata } from "next";
import { einladungscode, haushaltName, ichId, kopfOffen, mitglieder } from "@/app/vorschau/beispiel";
import { nurLokal } from "@/app/vorschau/nur-lokal";
import HaushaltAnsicht from "@/components/ansichten/HaushaltAnsicht";

export const metadata: Metadata = { title: "Vorschau: Haushalt" };

export default function VorschauHaushalt() {
    nurLokal(); // auf Vercel: 404

    return (
        <HaushaltAnsicht
            kopf={kopfOffen}
            haushaltName={haushaltName}
            einladungscode={einladungscode}
            mitglieder={mitglieder}
            ichId={ichId}
        />
    );
}
