// DESIGN: Der Rahmen jeder Seite im angemeldeten Bereich: Kopfleiste, Titel, Inhalt, Tab-Leiste.
// Seite lädt selbst keine Daten. Name, Haushalt und Leuchte der Wortmarke kommen über "kopf".
import AbmeldenKnopf from "@/components/AbmeldenKnopf";
import { Zurueck } from "@/components/ui/Knopf";
import { Marke } from "@/components/ui/Marke";
import { NavigationOben, NavigationUnten } from "@/components/ui/Navigation";
import { mitZahlen } from "@/components/ui/Zahl";
import type { Kopf } from "@/lib/stand";
import { cn } from "@/lib/utils";

// Rahmen für Seiten ohne Navigation (Start, Anmelden, Konto anlegen, Haushalt einrichten).
// Er steht in einer eigenen Datei und wird hier nur weitergereicht.
export { SchmaleSeite } from "@/components/ui/SchmaleSeite";

const H1 = "font-display text-4xl font-semibold leading-[1.04] tracking-[-0.01em] lg:text-5xl";

type SeiteProps = {
    titel?: string; // H1; fehlt auf der Übersicht (dort ist der Lagesatz die H1)
    titelSchmal?: boolean; // ab 1024 px ist der Titelblock nur 2/3 breit (ab 1280 px 7/12), wie das Formular darunter
    untertitel?: string; // Satz unter der H1
    unterzeile?: React.ReactNode; // Statuszeile unter der H1 (Seite eines Geräts)
    aktion?: React.ReactNode; // ab 640 px rechts neben der H1, mobil darunter in voller Breite
    zurueck?: { href: string; text: string }; // leiser Zurück-Link über der H1
    hinweis?: React.ReactNode; // <Hinweis> ganz oben, vor dem Titel
    kopf?: Kopf; // „Anna · Familie Berger“ und die Leuchte der Wortmarke
    children: React.ReactNode;
};

export default function Seite({
    titel,
    titelSchmal = false,
    untertitel,
    unterzeile,
    aktion,
    zurueck,
    hinweis,
    kopf,
    children,
}: SeiteProps) {
    // Abstand zwischen Kopfleiste und Inhalt, je nach Seite wie im Entwurf:
    // - Übersicht ohne Rückmeldung (kein Titel, kein Hinweis): viel Luft über dem Lagesatz.
    // - Unterseite mit Zurück-Link: wenig, der 44 px hohe Link bringt selbst Luft mit.
    // - sonst, auch immer mit Hinweis ganz oben: der normale Abstand.
    let abstandOben = "pt-5 lg:pt-8";
    if (!titel && !hinweis) {
        abstandOben = "pt-8 lg:pt-14";
    } else if (zurueck && !hinweis) {
        abstandOben = "pt-4 lg:pt-6";
    }

    // Abstand zwischen Titel und Inhalt: auf Unterseiten mit Zurück-Link immer 32 px (kompakter),
    // sonst 32 px, ab 1024 px 48 px. Ohne Titel beginnt der Inhalt direkt.
    let abstandInhalt = "";
    if (titel) {
        abstandInhalt = zurueck ? "mt-8" : "mt-8 lg:mt-12";
    }

    return (
        <div className="flex min-h-screen flex-col">
            {/* niedrig:static: In einem sehr niedrigen Fenster klebt die Kopfleiste nicht (siehe globals.css). */}
            <header className="sticky top-0 z-30 border-b border-linie bg-white niedrig:static">
                {/* gap-4: Mindestabstand am Handy, damit auch bei 320 px nichts seitlich übersteht.
                    min-h und flex-wrap: Bei sehr großer Schrift rutscht „Abmelden“ in eine zweite Zeile,
                    statt über den Rand zu laufen. */}
                <div className="rand flex min-h-16 flex-wrap items-center gap-4 lg:min-h-[4.5rem] lg:gap-8">
                    {/* Ohne kopf bleibt die Leuchte der Wortmarke aus (grau) und kein Name steht da. */}
                    <Marke stufe={kopf ? kopf.stufe : "aus"} href="/dashboard" />
                    <NavigationOben />
                    <div className="ml-auto flex items-center">
                        {/* max-w und truncate: Sehr lange Namen werden mit „…“ gekürzt, statt die Kopfleiste
                            in eine zweite Zeile zu drücken. */}
                        {kopf && (
                            <span className="hidden max-w-[24rem] truncate pr-4 text-sm text-tinte-2 xl:block">
                                {[kopf.name, kopf.haushalt].filter(Boolean).join(" · ")}
                            </span>
                        )}
                        <AbmeldenKnopf className="-mr-3" />
                    </div>
                </div>
            </header>

            <main className={cn("rand flex-1 pb-16 lg:pb-24", abstandOben)}>
                {hinweis && <div className="mb-6 lg:mb-8">{hinweis}</div>}

                {zurueck && <Zurueck href={zurueck.href}>{zurueck.text}</Zurueck>}

                {titel && (
                    // Mit aktion: Titel links, Knopf rechts (ab 640 px), unten bündig.
                    // titelSchmal: Titel und Formular darunter bilden ab 1024 px eine gemeinsame Spalte.
                    <div
                        className={cn(
                            aktion && "flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between",
                            titelSchmal && "lg:w-2/3 xl:w-7/12"
                        )}
                    >
                        <div>
                            <h1 className={cn(H1, zurueck && "mt-2")}>{titel}</h1>
                            {untertitel && <p className="mt-2 text-base text-tinte-2 lg:text-lg">{mitZahlen(untertitel)}</p>}
                            {/* [&>*]:min-w-0: Jeder Teil darf schmaler werden als sein längstes Wort. So bricht
                                eine sehr lange Angabe um, statt über den Rand zu laufen. */}
                            {unterzeile && (
                                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-tinte-2 [&>*]:min-w-0">
                                    {unterzeile}
                                </div>
                            )}
                        </div>
                        {aktion && <div className="shrink-0">{aktion}</div>}
                    </div>
                )}

                {/* Große Blöcke stehen 56 px (ab 1024 px 80 px) auseinander. */}
                <div className={cn("flex flex-col gap-14 lg:gap-20", abstandInhalt)}>{children}</div>
            </main>

            {/* Letztes Kind: So klebt die Tab-Leiste beim Scrollen am unteren Rand (sticky). */}
            <NavigationUnten />
        </div>
    );
}
