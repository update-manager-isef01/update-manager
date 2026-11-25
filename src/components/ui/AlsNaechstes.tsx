// DESIGN: Die Platte „Als Nächstes“ auf der Übersicht: die wichtigste Aufgabe mit Gerät, Erklärung,
// Schritten und Knopf. Ab 1024 px stehen die Schritte rechts in einer eigenen Spalte.
import { Platte } from "@/components/ui/Karte";
import { Schritte } from "@/components/ui/Schritte";
import { mitZahlen } from "@/components/ui/Zahl";
import type { Stufe } from "@/lib/typen";
import { cn } from "@/lib/utils";

type AlsNaechstesProps = {
    stufe: Stufe; // Farbe des Balkens oben (flach: des Streifens links)
    status?: React.ReactNode; // z. B. <Status art="warnung">Warnung · Risiko hoch</Status>
    symbol?: React.ReactNode; // Piktogramm l (48 px), z. B. <EintragSymbol ... groesse="l" />
    titel: string; // Gerätename, „Betrifft dich das?“ oder „Nichts zu tun.“
    unterzeile?: React.ReactNode; // z. B. „Browser, Version 132.0“
    erklaerung: React.ReactNode;
    schritte?: { titel?: string; liste: string[] };
    rechts?: React.ReactNode; // statt Schritten, z. B. „Was passiert dann?“ oder der Abgleich
    aktion?: React.ReactNode; // Formular mit Knopf
    anlage?: React.ReactNode; // <Anlage ... />
    flach?: boolean; // weitere Warnung unter „Weitere Aufgaben“: ohne Platte, Streifen links, Linie unten
};

// Flacher Block: 4-px-Streifen links in der Farbe des Zustands, Haarlinie unten.
const FLACH = "relative border-b border-linie py-5 pl-5 before:absolute before:inset-y-5 before:left-0 before:w-1 before:rounded-full";
const STREIFEN: Record<Stufe, string> = {
    gut: "before:bg-gut",
    faellig: "before:bg-faellig-marke",
    frage: "before:bg-frage",
    warnung: "before:bg-warnung",
};

// Ein Text bekommt seine Ziffern in der Ziffernschrift. Fertige Elemente bleiben, wie sie sind.
function mitZiffern(inhalt: React.ReactNode) {
    return typeof inhalt === "string" ? mitZahlen(inhalt) : inhalt;
}

export function AlsNaechstes({
    stufe,
    status,
    symbol,
    titel,
    unterzeile,
    erklaerung,
    schritte,
    rechts,
    aktion,
    anlage,
    flach = false,
}: AlsNaechstesProps) {
    // Ein Text wird ein Absatz; fertige Elemente (z. B. zwei Absätze) bleiben, wie sie sind.
    const erklaerungInhalt = typeof erklaerung === "string" ? <p>{mitZahlen(erklaerung)}</p> : erklaerung;

    // Weitere Warnungen: derselbe Inhalt, aber ohne Platte und in einer Spalte.
    // Der Titel ist hier eine H3, weil der Block unter der H2 „Weitere Aufgaben“ steht.
    if (flach) {
        return (
            <div className={cn(FLACH, STREIFEN[stufe])}>
                {status && <div className="flex">{status}</div>}
                <div className={symbol ? "mt-3 flex items-center gap-4" : "mt-2"}>
                    {symbol}
                    <div className="min-w-0">
                        <h3 className="font-display text-2xl font-semibold leading-tight">{titel}</h3>
                        {unterzeile && <p className="text-sm text-tinte-2">{mitZiffern(unterzeile)}</p>}
                    </div>
                </div>
                <div className="mt-4 max-w-[36em]">{erklaerungInhalt}</div>
                {schritte && (
                    <div className="mt-5">
                        <Schritte titel={schritte.titel} schritte={schritte.liste} ebene={4} />
                    </div>
                )}
                {rechts && <div className="mt-5">{rechts}</div>}
                {aktion && <div className="mt-6">{aktion}</div>}
                {anlage && <div className="mt-6">{anlage}</div>}
            </div>
        );
    }

    // Gibt es eine rechte Spalte? Sonst ist der erste Teil so breit wie die ganze Platte.
    const mitRechts = Boolean(schritte || rechts);

    // Die Reihenfolge im Code ist die Lesereihenfolge (Erklärung, Schritte, Knopf, Anlage).
    // Ab 1024 px ordnet nur das Raster (12 Spalten) die Teile an.
    return (
        <Platte balken={stufe} titelId="als-naechstes-titel">
            <div className="p-5 sm:p-7 lg:grid lg:grid-cols-12 lg:gap-x-10">
                {/* 1. Was zu tun ist und warum */}
                <div className={cn("lg:row-start-1", mitRechts ? "lg:col-span-7" : "lg:col-span-12")}>
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                        <p className="text-sm font-semibold text-tinte-2">Als Nächstes</p>
                        {status}
                    </div>
                    <div className={symbol ? "mt-4 flex items-center gap-4" : "mt-2"}>
                        {symbol}
                        <div className="min-w-0">
                            <h2
                                id="als-naechstes-titel"
                                className="font-display text-2xl font-semibold leading-tight lg:text-[1.875rem]"
                            >
                                {titel}
                            </h2>
                            {unterzeile && <p className="text-sm text-tinte-2">{mitZiffern(unterzeile)}</p>}
                        </div>
                    </div>
                    <div className="mt-4 max-w-[36em]">{erklaerungInhalt}</div>
                </div>

                {/* 2. Schritte oder anderer Inhalt: ab 1024 px rechts, mit senkrechter Haarlinie */}
                {mitRechts && (
                    <div
                        className={cn(
                            "lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:border-l lg:border-linie lg:pl-10",
                            // Anderer Inhalt bekommt mobil eine Haarlinie darüber, die Schritte haben ihre eigene.
                            schritte ? "mt-5" : "mt-6 border-t border-linie pt-5 lg:border-t-0 lg:pt-0"
                        )}
                    >
                        {schritte ? <Schritte titel={schritte.titel} schritte={schritte.liste} /> : rechts}
                    </div>
                )}

                {/* 3. Der Knopf, ab 1024 px unter der Erklärung */}
                {aktion && <div className="mt-6 lg:col-span-7 lg:row-start-2 lg:self-start">{aktion}</div>}

                {/* 4. Die Anlage über die ganze Breite */}
                {anlage && <div className="mt-6 lg:col-span-12">{anlage}</div>}
            </div>
        </Platte>
    );
}
