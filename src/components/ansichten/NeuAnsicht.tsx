// ANSICHT: „Neu eintragen“ (/bestand/neu, Entwurf #neu): das Formular für ein neues Gerät oder Programm.
// Sie lädt selbst nichts. Alle Daten kommen von src/app/bestand/neu/page.tsx oder aus der Vorschau.
import EintragFormular from "@/components/EintragFormular";
import Seite from "@/components/ui/Seite";
import type { Kopf } from "@/lib/stand";
import type { Eintrag, Mitglied } from "@/lib/typen";

type NeuAnsichtProps = {
    kopf: Kopf; // „Anna · Familie Berger“ und die Leuchte der Wortmarke
    mitglieder: Mitglied[]; // für „Wer kümmert sich darum?“
    ichId: string; // user_id der angemeldeten Person: Sie bekommt die dunkle Initiale und „(du)“
    geraete?: Eintrag[]; // F5: Geräte, denen ein Programm zugeordnet werden kann
};

export default function NeuAnsicht({ kopf, mitglieder, ichId, geraete = [] }: NeuAnsichtProps) {
    return (
        <Seite
            kopf={kopf}
            zurueck={{ href: "/bestand", text: "Geräte und Programme" }}
            titel="Neu eintragen"
            titelSchmal
            untertitel="Trag ein Gerät oder ein Programm ein. Die App behält es dann für dich im Blick."
        >
            {/* Ab 1024 px nimmt das Formular nur 2/3 der Breite ein (ab 1280 px 7/12), so bleiben die Zeilen kurz.
                titelSchmal gibt dem Titel darüber dieselbe Breite: Titel und Formular bilden eine Spalte. */}
            <div className="lg:w-2/3 xl:w-7/12">
                <EintragFormular mitglieder={mitglieder} ichId={ichId} geraete={geraete} neu />
            </div>
        </Seite>
    );
}
