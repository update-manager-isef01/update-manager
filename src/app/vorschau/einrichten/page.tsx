// Vorschau der Seite „Haushalt einrichten“: zeigt die echte Komponente, ohne die Anmeldung zu prüfen.
// Achtung: Die Formulare sind echt. Ohne Anmeldung zeigt Absenden die Fehlermeldung (so lässt sie sich prüfen).
import type { Metadata } from "next";
import { nurLokal } from "@/app/vorschau/nur-lokal";
import HaushaltEinrichten from "@/components/HaushaltEinrichten";

export const metadata: Metadata = { title: "Vorschau: Haushalt einrichten" };

export default function VorschauEinrichten() {
    nurLokal(); // auf Vercel: 404

    return <HaushaltEinrichten />;
}
