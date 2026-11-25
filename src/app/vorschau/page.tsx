// Startseite der Vorschau: alle Seiten der App mit den Beispieldaten von „Familie Berger“.
// Die Seiten darunter benutzen dieselben Ansichten wie die echte App, nur die Daten sind andere.

import type { Metadata } from "next";
import { nurLokal } from "@/app/vorschau/nur-lokal";
import { Karte } from "@/components/ui/Karte";
import { Liste, ListenZeile } from "@/components/ui/Liste";
import { SchmaleSeite } from "@/components/ui/SchmaleSeite";
import { Spalten } from "@/components/ui/Spalten";

export const metadata: Metadata = { title: "Vorschau" };

// Seiten des angemeldeten Bereichs, gefüllt mit Beispieldaten.
const VORSCHAUEN = [
    {
        href: "/vorschau/uebersicht",
        titel: "Übersicht mit offener Warnung",
        text: "Eine Warnung, eine Rückfrage und zwei fällige Prüfungen.",
    },
    { href: "/vorschau/alles-gut", titel: "Übersicht, alles aktuell", text: "Keine Aufgabe ist offen." },
    {
        href: "/vorschau/leer",
        titel: "Übersicht, noch nichts eingetragen",
        text: "Ein neuer Haushalt ohne Geräte.",
    },
    {
        href: "/vorschau/viele",
        titel: "Übersicht mit vielen Einträgen",
        text: "Ein großer Haushalt mit 20 Geräten und Programmen.",
    },
    { href: "/vorschau/bestand", titel: "Geräte und Programme", text: "Die Liste mit allen sechs Einträgen." },
    { href: "/vorschau/geraet", titel: "Seite eines Geräts", text: "Die FRITZ!Box mit Prüfung, Angaben und Verlauf." },
    {
        href: "/vorschau/geraet?id=e-viele-kamera",
        titel: "Seite eines Geräts mit langem Namen",
        text: "Die Überwachungskamera aus dem großen Haushalt, mit Warnung.",
    },
    { href: "/vorschau/neu", titel: "Neu eintragen", text: "Das Formular für ein neues Gerät oder Programm." },
    { href: "/vorschau/haushalt", titel: "Haushalt", text: "Mitglieder, Einladungscode und der eigene Name." },
    { href: "/vorschau/mails", titel: "E-Mails", text: "Warnung und Erinnerung, so wie sie verschickt werden." },
    {
        href: "/vorschau/einrichten",
        titel: "Haushalt einrichten",
        text: "Haushalt anlegen oder mit einem Code beitreten.",
    },
];

// Die echten öffentlichen Seiten. Sie brauchen keine Anmeldung.
const OEFFENTLICH = [
    { href: "/", titel: "Startseite" },
    { href: "/anmelden", titel: "Anmelden" },
    { href: "/registrieren", titel: "Konto anlegen" },
];

export default function VorschauStart() {
    nurLokal(); // auf Vercel: 404

    return (
        <SchmaleSeite
            titel="Vorschau"
            einleitung="Alle Seiten der App mit den Beispieldaten von „Familie Berger“, Stand 15.11.2026. Eine Anmeldung ist nicht nötig."
        >
            <Spalten
                links={
                    <Karte titel="Angemeldeter Bereich">
                        <Liste>
                            {VORSCHAUEN.map((seite) => (
                                <ListenZeile key={seite.href} href={seite.href} titel={seite.titel} text={seite.text} />
                            ))}
                        </Liste>
                    </Karte>
                }
                rechts={
                    <Karte titel="Öffentliche Seiten">
                        <Liste>
                            {OEFFENTLICH.map((seite) => (
                                <ListenZeile key={seite.href} href={seite.href} titel={seite.titel} />
                            ))}
                        </Liste>
                    </Karte>
                }
            />
        </SchmaleSeite>
    );
}
