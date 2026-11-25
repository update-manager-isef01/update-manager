// Seite /registrieren: aufgebaut wie die Startseite, in der Platte das Formular „Konto anlegen“.
// Die Logik (Supabase, Weiterleitung) steht jetzt in src/components/RegistrierenFormular.tsx.
import type { Metadata } from "next";
import { SchmaleSeite } from "@/components/ui/SchmaleSeite";
import RegistrierenFormular from "@/components/RegistrierenFormular";
import { weiterWennAngemeldet } from "@/lib/haushalt";

// Titel im Browser-Tab: „Konto anlegen – Update-Manager“.
export const metadata: Metadata = { title: "Konto anlegen" };

// Der Satz unter der Überschrift.
const EINLEITUNG =
    "Trage ein, was du zu Hause benutzt. Die App sagt dir, wenn ein Update wichtig ist, " +
    "und erklärt Schritt für Schritt, was zu tun ist.";

export default async function Registrieren() {
    // Wer schon angemeldet ist, kommt gleich zur Übersicht.
    await weiterWennAngemeldet();

    return (
        <SchmaleSeite
            titel="Alle Geräte im Haushalt aktuell halten."
            einleitung={EINLEITUNG}
            platteTitel="Konto anlegen"
            beispiel
        >
            <RegistrierenFormular />
        </SchmaleSeite>
    );
}
