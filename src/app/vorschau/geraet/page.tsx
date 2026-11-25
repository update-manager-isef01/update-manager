// Vorschau der Seite eines Geräts (Entwurf #geraet): die FRITZ!Box von „Familie Berger“, noch nie geprüft.
// Achtung: Die Formulare sind echt. Die Beispiel-ID gibt es in der Datenbank aber nicht, deshalb ändert sich nichts.
import type { Metadata } from "next";
import { fritzbox, ichId, kopfOffen, mitglieder, standOffen, verlauf } from "@/app/vorschau/beispiel";
import { nurLokal } from "@/app/vorschau/nur-lokal";
import EintragAnsicht from "@/components/ansichten/EintragAnsicht";

export const metadata: Metadata = { title: "Vorschau: Gerät" };

export default function VorschauGeraet() {
    nurLokal(); // auf Vercel: 404

    return (
        <EintragAnsicht
            kopf={kopfOffen}
            stand={standOffen}
            eintrag={fritzbox}
            mitglieder={mitglieder}
            ichId={ichId}
            verlauf={verlauf}
        />
    );
}
