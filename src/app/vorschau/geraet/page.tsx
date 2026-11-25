// Vorschau der Seite eines Geräts oder Programms (Entwurf #geraet) mit den Daten von „Familie Berger“.
// Ohne Angabe zeigt sie die FRITZ!Box (noch nie geprüft). Mit ?id=... zeigt sie einen anderen Eintrag,
// zum Beispiel /vorschau/geraet?id=e-drucker. So führen auch die Zeilen der Listen an die richtige Stelle.
import type { Metadata } from "next";
import { fritzbox, ichId, kopfOffen, mitglieder, standGross, standOffen, verlauf } from "@/app/vorschau/beispiel";
import { nurLokal } from "@/app/vorschau/nur-lokal";
import EintragAnsicht from "@/components/ansichten/EintragAnsicht";

export const metadata: Metadata = { title: "Vorschau: Gerät" };

export default async function VorschauGeraet(props: PageProps<"/vorschau/geraet">) {
    nurLokal(); // auf Vercel: 404

    // Der gewünschte Eintrag: zuerst bei den sechs von „Familie Berger“ gesucht, dann im großen Haushalt
    // (Vorschau „Übersicht mit vielen Einträgen“). Fehlt die id oder gibt es sie nicht: die FRITZ!Box.
    const { id } = await props.searchParams;
    const ausKlein = standOffen.eintraege.find((e) => e.id === id);
    const ausGross = standGross.eintraege.find((e) => e.id === id);
    const eintrag = ausKlein ?? ausGross ?? fritzbox;

    return (
        <EintragAnsicht
            kopf={kopfOffen}
            // Der Stand, zu dem der Eintrag gehört: Daraus kommen seine Leuchte und seine Warnung.
            stand={ausKlein || !ausGross ? standOffen : standGross}
            eintrag={eintrag}
            mitglieder={mitglieder}
            ichId={ichId}
            // Einen Verlauf gibt es in den Beispieldaten nur für die FRITZ!Box.
            verlauf={eintrag.id === fritzbox.id ? verlauf : []}
        />
    );
}
