// Rahmen für alle Vorschau-Seiten (/vorschau/...): das Design mit Beispieldaten, ohne Anmeldung.
// Die Vorschau ist nur zum Prüfen auf dem eigenen Rechner gedacht.

import { nurLokal } from "@/app/vorschau/nur-lokal";

export default function VorschauLayout({ children }: LayoutProps<"/vorschau">) {
    // Auf Vercel gibt es die Vorschau nicht (404). Jede Seite prüft das noch einmal selbst, siehe nur-lokal.ts.
    nurLokal();

    return children;
}
