// Vorschau der Seite eines Geräts oder Programms (Entwurf #geraet) mit den Daten von „Familie Berger“.
// Ohne Angabe zeigt sie die FRITZ!Box (noch nie geprüft). Mit ?id=... zeigt sie einen anderen Eintrag,
// zum Beispiel /vorschau/geraet?id=e-drucker. So führen auch die Zeilen der Listen an die richtige Stelle.
import type { Metadata } from "next";
import { fritzbox, ichId, kopfOffen, mitglieder, standOffen, verlauf } from "@/app/vorschau/beispiel";
import { nurLokal } from "@/app/vorschau/nur-lokal";
import EintragAnsicht from "@/components/ansichten/EintragAnsicht";

export const metadata: Metadata = { title: "Vorschau: Gerät" };

export default async function VorschauGeraet(props: PageProps<"/vorschau/geraet">) {
    nurLokal(); // auf Vercel: 404

    // Der gewünschte Eintrag. Fehlt die id oder gibt es sie nicht, bleibt es bei der FRITZ!Box.
    const { id } = await props.searchParams;
    const eintrag = standOffen.eintraege.find((e) => e.id === id) ?? fritzbox;

    return (
        <EintragAnsicht
            kopf={kopfOffen}
            stand={standOffen}
            eintrag={eintrag}
            mitglieder={mitglieder}
            ichId={ichId}
            // Einen Verlauf gibt es in den Beispieldaten nur für die FRITZ!Box.
            verlauf={eintrag.id === fritzbox.id ? verlauf : []}
        />
    );
}
