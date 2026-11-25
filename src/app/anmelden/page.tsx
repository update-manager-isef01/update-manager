// Seite /anmelden: dieselbe Seite wie die Startseite (/), mit dem Formular „Anmelden“ in der Platte.
// Die Logik (Supabase, Weiterleitung) steht jetzt in src/components/AnmeldenFormular.tsx.
import type { Metadata } from "next";
import { SchmaleSeite } from "@/components/ui/SchmaleSeite";
import AnmeldenFormular from "@/components/AnmeldenFormular";

// Titel im Browser-Tab: „Anmelden – Update-Manager“.
export const metadata: Metadata = { title: "Anmelden" };

// Der Satz unter der Überschrift.
const EINLEITUNG =
    "Trage ein, was du zu Hause benutzt. Die App sagt dir, wenn ein Update wichtig ist, " +
    "und erklärt Schritt für Schritt, was zu tun ist.";

export default function Anmelden() {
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
