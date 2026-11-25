// Startseite der Vorschau: Links zu allen Seiten mit den Beispieldaten von „Familie Berger“.
// Bewusst ohne Gestaltung, sie ist nur ein Werkzeug zum Prüfen.

import type { Metadata } from "next";
import Link from "next/link";
import { nurLokal } from "@/app/vorschau/nur-lokal";

export const metadata: Metadata = { title: "Vorschau" };

// Seiten des angemeldeten Bereichs, gefüllt mit Beispieldaten.
const VORSCHAUEN = [
    { href: "/vorschau/uebersicht", text: "Übersicht mit offener Warnung" },
    { href: "/vorschau/alles-gut", text: "Übersicht, alles aktuell" },
    { href: "/vorschau/leer", text: "Übersicht, noch nichts eingetragen" },
    { href: "/vorschau/bestand", text: "Geräte und Programme" },
    { href: "/vorschau/geraet", text: "Gerät: AVM FRITZ!Box 7590" },
    { href: "/vorschau/neu", text: "Neu eintragen" },
    { href: "/vorschau/haushalt", text: "Haushalt" },
    { href: "/vorschau/einrichten", text: "Haushalt einrichten" },
];

// Die echten öffentlichen Seiten (brauchen keine Anmeldung).
const OEFFENTLICH = [
    { href: "/", text: "Startseite" },
    { href: "/anmelden", text: "Anmelden" },
    { href: "/registrieren", text: "Konto anlegen" },
];

export default function VorschauStart() {
    nurLokal(); // auf Vercel: 404

    return (
        <main>
            <h1>Vorschau</h1>
            <p>Alle Seiten mit den Beispieldaten von „Familie Berger“, Stand 15.11.2026.</p>

            <h2>Angemeldeter Bereich</h2>
            <ul>
                {VORSCHAUEN.map((seite) => (
                    <li key={seite.href}>
                        <Link href={seite.href}>{seite.text}</Link>
                    </li>
                ))}
            </ul>

            <h2>Öffentliche Seiten</h2>
            <ul>
                {OEFFENTLICH.map((seite) => (
                    <li key={seite.href}>
                        <Link href={seite.href}>{seite.text}</Link>
                    </li>
                ))}
            </ul>
        </main>
    );
}
