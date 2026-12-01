// DESIGN: Rahmen für Seiten ohne Navigation: Start, Anmelden, Konto anlegen und Haushalt einrichten.
// Ohne Server-Code und ohne async, damit auch Client-Komponenten (Formulare) ihn nutzen können.
import AbmeldenKnopf from "@/components/AbmeldenKnopf";
import { Haushaltsleiste } from "@/components/ui/Haushaltsleiste";
import { Platte } from "@/components/ui/Karte";
import { Leuchte } from "@/components/ui/Leuchte";
import { Marke } from "@/components/ui/Marke";
import type { Stufe } from "@/lib/typen";
import { cn } from "@/lib/utils";

// Die Legende unter der Beispiel-Leiste: die drei Zustände aus MS 1 (F7) in Worten.
const LEGENDE: { stufe: Stufe; wort: string; text: string }[] = [
    {
        stufe: "gut",
        wort: "Nichts offen",
        text: "Kein offener Hinweis des BSI, keine Prüfung fällig. Über die neueste Version sagt das nichts.",
    },
    { stufe: "faellig", wort: "Prüfung fällig", text: "Schau nach, ob es ein Update gibt." },
    {
        stufe: "warnung",
        wort: "Warnung",
        text: "Möglicherweise betroffen. Die App zeigt dir, wie du es prüfst und was zu tun ist.",
    },
];

// „So zeigt dir die App deinen Haushalt“: Beispiel-Leiste mit Legende, schon vor der Anmeldung.
function Beispiel({ className }: { className?: string }) {
    return (
        <figure className={className}>
            <figcaption className="border-t-2 border-tinte pt-3 font-display text-2xl font-semibold">
                So zeigt dir die App deinen Haushalt
            </figcaption>
            <div className="mt-5">
                <Haushaltsleiste beispiel />
            </div>
            {/* Je Zustand: Leuchte und Wort (dt), darunter eingerückt der Satz (dd). */}
            <dl className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                {LEGENDE.map((eintrag) => (
                    <div key={eintrag.stufe} className="grid grid-cols-[22px_minmax(0,1fr)] gap-x-3">
                        <dt className="col-span-2 flex items-start gap-3 font-bold">
                            <Leuchte art={eintrag.stufe} groesse="m" className="mt-0.5" />
                            {eintrag.wort}
                        </dt>
                        <dd className="col-start-2 text-sm text-tinte-2">{eintrag.text}</dd>
                    </div>
                ))}
            </dl>
        </figure>
    );
}

type SchmaleSeiteProps = {
    titel: string; // H1
    einleitung?: React.ReactNode; // Satz unter der H1
    platteTitel?: string; // gesetzt: children liegen in einer Platte mit dieser Überschrift (H2)
    beispiel?: boolean; // Beispiel-Leiste mit Legende (Start, Anmelden, Konto anlegen)
    abmelden?: boolean; // angemeldet, aber noch ohne Haushalt: Abmelden-Knopf im Kopf, Leuchte aus
    children: React.ReactNode;
};

export function SchmaleSeite({
    titel,
    einleitung,
    platteTitel,
    beispiel = false,
    abmelden = false,
    children,
}: SchmaleSeiteProps) {
    return (
        <div className="flex flex-1 flex-col">
            <header className="border-b border-linie bg-white">
                {/* min-h und flex-wrap: Bei sehr großer Schrift rutscht „Abmelden“ in eine zweite Zeile,
                    statt über den Rand zu laufen. */}
                <div className="rand flex min-h-16 flex-wrap items-center gap-4 lg:min-h-[4.5rem]">
                    {abmelden ? (
                        // Noch kein Haushalt: Die Leuchte ist aus, die Marke ist kein Link.
                        <Marke stufe="aus" />
                    ) : (
                        // Start, Anmelden, Konto anlegen: grüne Leuchte, Link zur Startseite.
                        <Marke stufe="gut" href="/" />
                    )}
                    {abmelden && (
                        <div className="ml-auto">
                            <AbmeldenKnopf className="-mr-3" />
                        </div>
                    )}
                </div>
            </header>

            <main className={cn("rand flex-1 pb-16 lg:pb-24 lg:pt-14", platteTitel ? "pt-6" : "pt-8")}>
                {platteTitel ? (
                    // Ab 1024 px: links H1 und Beispiel (7 Spalten), rechts die Platte (5 Spalten).
                    // Mobil in Lesereihenfolge: H1, Einleitung, Formular, dann das Beispiel.
                    <div className="lg:grid lg:grid-cols-12 lg:gap-x-10">
                        <div className="lg:col-span-7 lg:row-start-1">
                            <h1 className="font-display text-[2.375rem] font-semibold leading-none tracking-[-0.015em] sm:text-6xl lg:text-7xl">
                                {titel}
                            </h1>
                            {einleitung && (
                                <p className="mt-4 max-w-[30em] text-base text-tinte-2 lg:mt-6 lg:text-lg">{einleitung}</p>
                            )}
                        </div>

                        <Platte
                            titelId="schmale-seite-platte"
                            className="mt-7 p-5 sm:p-7 lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:mt-1 lg:self-start"
                        >
                            <h2 id="schmale-seite-platte" className="font-display text-3xl font-semibold leading-tight">
                                {platteTitel}
                            </h2>
                            <div className="mt-5">{children}</div>
                        </Platte>

                        {beispiel && <Beispiel className="mt-12 lg:col-span-7 lg:row-start-2 lg:mt-14" />}
                    </div>
                ) : (
                    // Ohne Platte (Haushalt einrichten): H1 und Einleitung, darunter der Inhalt in voller Breite.
                    <>
                        <h1 className="font-display text-[2.5rem] font-semibold leading-[1.02] tracking-[-0.012em] sm:text-5xl lg:text-6xl">
                            {titel}
                        </h1>
                        {einleitung && (
                            <p className="mt-3 max-w-[34em] text-base text-tinte-2 lg:mt-4 lg:text-lg">{einleitung}</p>
                        )}
                        <div className="mt-8 flex flex-col gap-6 lg:mt-10">{children}</div>
                        {beispiel && <Beispiel className="mt-12 lg:mt-14" />}
                    </>
                )}
            </main>
        </div>
    );
}
