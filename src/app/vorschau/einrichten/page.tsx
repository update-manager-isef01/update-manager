// Vorschau der Seite „Haushalt einrichten“: zeigt die echte Komponente, ohne die Anmeldung zu prüfen.
// Die Formulare werden in der Vorschau nicht abgeschickt (siehe VorschauRahmen.tsx).
import type { Metadata } from "next";
import { nurLokal } from "@/app/vorschau/nur-lokal";
import HaushaltEinrichten from "@/components/HaushaltEinrichten";

export const metadata: Metadata = { title: "Vorschau: Haushalt einrichten" };

export default function VorschauEinrichten() {
    nurLokal(); // auf Vercel: 404

    return <HaushaltEinrichten />;
}
