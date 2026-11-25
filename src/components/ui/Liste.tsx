// DESIGN: Listen mit anklickbaren Zeilen (Piktogramm, Name, Zustand, Satz) und das Piktogramm je Eintrag.
// Zeilen sind durch Haarlinien getrennt; es gibt keine Kästen.
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Stufe } from "@/components/ui/Leuchte";
import { Piktogramm, symbolName } from "@/components/ui/Piktogramme";
import { mitZahlen } from "@/components/ui/Zahl";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// EintragSymbol: das Piktogramm eines Eintrags, die Lampe darin zeigt den Zustand.
// ---------------------------------------------------------------------------

// s 32 px, m 40 px (Standard), l 48 px, xl 80 / 96 px (Typenschild, dort mit etwas kräftigerer Linie).
const SYMBOL_GROESSE = {
    s: "size-8",
    m: "size-10",
    l: "size-12",
    xl: "size-20 lg:size-24 [--strich:1.75]",
};

type EintragSymbolProps = {
    art: string;
    typ: string;
    stufe?: Stufe; // ohne stufe bleibt die Lampe aus
    groesse?: "s" | "m" | "l" | "xl";
};

export function EintragSymbol({ art, typ, stufe, groesse = "m" }: EintragSymbolProps) {
    return <Piktogramm name={symbolName(art, typ)} stufe={stufe} className={SYMBOL_GROESSE[groesse]} />;
}

// ---------------------------------------------------------------------------
// Liste und ListenZeile
// ---------------------------------------------------------------------------

type ListeProps = {
    linieOben?: boolean; // Haarlinie über der ersten Zeile
    children: React.ReactNode;
};

// role="list": Ohne Aufzählungszeichen lesen manche Screenreader die Liste sonst nicht als Liste vor.
export function Liste({ linieOben = false, children }: ListeProps) {
    return (
        <ul role="list" className={linieOben ? "border-t border-linie" : undefined}>
            {children}
        </ul>
    );
}

// Die Zeile ist ein großer Link (mindestens 72 px hoch). -mx-3 und px-3: Die Hover-Fläche
// reicht etwas über den Text hinaus, der Text bleibt bündig mit dem Rest der Seite.
const ZEILE = [
    "group relative -mx-3 grid items-start gap-x-4 rounded-lg px-3 py-4",
    "transition-colors duration-150 hover:bg-flaeche active:bg-flaeche focus-visible:outline-offset-0",
].join(" ");

// Warnung: ein 4-px-Streifen in Rot links neben dem Inhalt. Unter 1024 px liegt er im linken Innenabstand
// der Zeile (weiter links wäre er am Handy halb abgeschnitten), ab 1024 px links außerhalb der Zeile.
const WARNSTREIFEN = [
    "before:absolute before:left-0.5 before:inset-y-4 before:w-1 before:rounded-full before:bg-warnung",
    "lg:before:-left-2.5",
].join(" ");

type ListenZeileProps = {
    href: string;
    symbol?: React.ReactNode; // z. B. <EintragSymbol ... />
    titel: string;
    status?: React.ReactNode; // z. B. <Status art="faellig" />
    rechts?: React.ReactNode; // alter Name für status
    text?: string; // Satz in Klartext, z. B. aus eintragSatz()
    warnung?: boolean; // roter Streifen links
};

export function ListenZeile({ href, symbol, titel, status, rechts, text, warnung = false }: ListenZeileProps) {
    const zustand = status ?? rechts;

    return (
        <li className="border-b border-linie">
            <Link
                href={href}
                className={cn(
                    ZEILE,
                    // Spalten: Symbol, Text (darf umbrechen), Pfeil. Ohne Symbol fällt die erste Spalte weg.
                    symbol ? "grid-cols-[auto_minmax(0,1fr)_auto]" : "grid-cols-[minmax(0,1fr)_auto]",
                    warnung && WARNSTREIFEN
                )}
            >
                {symbol && <span className="mt-0.5 flex">{symbol}</span>}
                <span className="min-w-0">
                    <span className="block font-display text-xl font-semibold leading-tight decoration-2 underline-offset-4 group-hover:underline">
                        {titel}
                    </span>
                    {zustand && <span className="mt-1 flex">{zustand}</span>}
                    {text && <span className="mt-0.5 block text-sm text-tinte-2">{mitZahlen(text)}</span>}
                </span>
                <ChevronRight
                    aria-hidden="true"
                    className="mt-1 size-6 text-tinte-3 transition-transform duration-150 group-hover:translate-x-[3px]"
                />
            </Link>
        </li>
    );
}
