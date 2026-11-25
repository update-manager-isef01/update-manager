// Startseite (/): ein Satz zur App, rechts die Platte zum Anmelden, darunter ein Beispiel der Leuchten.
// Dieselbe Seite wie /anmelden. Das Aussehen kommt aus SchmaleSeite, das Formular aus AnmeldenFormular.
import { SchmaleSeite } from "@/components/ui/SchmaleSeite";
import AnmeldenFormular from "@/components/AnmeldenFormular";
import { weiterWennAngemeldet } from "@/lib/haushalt";

// Der Satz unter der Überschrift.
const EINLEITUNG =
    "Trage ein, was du zu Hause benutzt. Die App sagt dir, wenn ein Update wichtig ist, " +
    "und erklärt Schritt für Schritt, was zu tun ist.";

export default async function Startseite() {
    // Wer schon angemeldet ist, kommt gleich zur Übersicht.
    await weiterWennAngemeldet();

    return (
        <SchmaleSeite
            titel="Alle Geräte im Haushalt aktuell halten."
            einleitung={EINLEITUNG}
            platteTitel="Anmelden"
            beispiel
        >
            <AnmeldenFormular />
        </SchmaleSeite>
    );
}
