// Der Rahmen um jede Vorschau-Seite. Die Vorschau zeigt die echten Ansichten, und deren Links und
// Formulare gehören zur echten App. Dieser Rahmen fängt beides ab:
//   - Links zu echten Seiten führen zur passenden Vorschau-Seite (z. B. /dashboard -> /vorschau/uebersicht).
//   - Formulare werden nicht abgeschickt. In der Vorschau wird nichts gespeichert.
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

// Die drei Vorschauen der Übersicht. Wer dort auf „Übersicht“ klickt, bleibt, wo er ist.
const UEBERSICHTEN = ["/vorschau/uebersicht", "/vorschau/alles-gut", "/vorschau/leer"];

// Übersetzt eine echte Adresse in die Adresse der Vorschau.
// null heißt: Der Link bleibt, wie er ist (Startseite, Anmelden, Konto anlegen, Meldung beim BSI).
function vorschauAdresse(href: string, hier: string) {
    const pfad = href.split("?")[0];

    if (pfad === "/dashboard") {
        return UEBERSICHTEN.includes(hier) ? hier : "/vorschau/uebersicht";
    }
    if (pfad === "/bestand") {
        return "/vorschau/bestand";
    }
    if (pfad === "/bestand/neu") {
        return "/vorschau/neu";
    }
    if (pfad.startsWith("/bestand/")) {
        // /bestand/e-drucker -> /vorschau/geraet?id=e-drucker
        return "/vorschau/geraet?id=" + pfad.slice("/bestand/".length);
    }
    if (pfad === "/haushalt") {
        return "/vorschau/haushalt";
    }
    return null;
}

export default function VorschauRahmen({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const hier = usePathname();
    // true, wenn gerade etwas abgefangen wurde. Dann erscheint kurz ein Hinweis.
    const [abgefangen, setAbgefangen] = useState(false);

    // Der Hinweis verschwindet nach vier Sekunden von selbst.
    useEffect(() => {
        if (!abgefangen) {
            return;
        }
        const uhr = setTimeout(() => setAbgefangen(false), 4000);
        return () => clearTimeout(uhr);
    }, [abgefangen]);

    // Läuft bei jedem Klick in der Vorschau, noch bevor der Link oder Knopf selbst reagiert.
    function beiKlick(event: React.MouseEvent<HTMLDivElement>) {
        const element = event.target as Element;

        // Der einzige Knopf in der Kopfleiste ist „Abmelden“. In der Vorschau meldet er niemanden ab.
        if (element.closest("header button")) {
            event.preventDefault();
            event.stopPropagation();
            setAbgefangen(true);
            return;
        }

        const link = element.closest("a");
        if (!link) {
            return;
        }
        const ziel = vorschauAdresse(link.getAttribute("href") ?? "", hier);
        if (ziel) {
            event.preventDefault();
            event.stopPropagation();
            router.push(ziel);
        }
    }

    // Läuft, bevor ein Formular abgeschickt wird: nichts senden, nur den Hinweis zeigen.
    function beiAbschicken(event: React.FormEvent<HTMLDivElement>) {
        event.preventDefault();
        event.stopPropagation();
        setAbgefangen(true);
    }

    return (
        <div onClickCapture={beiKlick} onSubmitCapture={beiAbschicken}>
            {/* Schmale Leiste über jeder Vorschau-Seite: sagt, wo man ist, und führt zurück zur Liste. */}
            <div className="bg-tinte text-xs text-white">
                <p className="rand flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-2">
                    <span>Vorschau mit Beispieldaten. Hier wird nichts gespeichert.</span>
                    {hier !== "/vorschau" && (
                        <Link
                            href="/vorschau"
                            className="font-bold underline underline-offset-4 focus-visible:outline-white"
                        >
                            Alle Vorschau-Seiten
                        </Link>
                    )}
                </p>
            </div>

            {children}

            {/* Die Hülle steht immer da, damit Screenreader den Hinweis vorlesen, sobald er erscheint. */}
            <div role="status">
                {abgefangen && (
                    <p className="fixed inset-x-4 bottom-24 z-40 mx-auto max-w-md rounded-lg bg-tinte px-4 py-3 text-center text-sm text-white motion-safe:animate-einblenden lg:bottom-8">
                        Das war nur die Vorschau. Es wurde nichts geändert.
                    </p>
                )}
            </div>
        </div>
    );
}
