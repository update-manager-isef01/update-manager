// Vorschau der Seite „Haushalt“ (Familie Berger: Anna, Jonas und Helga, Code 3FA9 C1D2 7B40). Angemeldet ist Anna.
// Das Formular „Dein Name im Haushalt“ wird in der Vorschau nicht abgeschickt (siehe VorschauRahmen.tsx).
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
