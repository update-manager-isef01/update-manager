// DESIGN: Die Leuchte, ein kleines Quadrat für den Zustand eines Geräts.
// Sie zeigt den Zustand dreifach: Farbe, Form (voll, schraffiert, hohl) und Zeichen. Das Wort steht immer daneben.
import type { Stufe } from "@/lib/typen";
import { cn } from "@/lib/utils";

// Der Typ für die vier Zustände steht in typen.ts. Hier wird er weitergereicht,
// damit Bausteine ihn auch aus "@/components/ui/Leuchte" holen können.
export type { Stufe };

// Klassen je Zustand. Die Leuchte selbst (leuchte, leuchte-gut, ...) steht in globals.css.
// "achtung" ist der alte Name für "faellig" und gilt weiter.
const ZUSTAND = {
    gut: "bg-gut leuchte-gut",
    faellig: "bg-white leuchte-faellig",
    achtung: "bg-white leuchte-faellig",
    frage: "bg-white leuchte-frage",
    warnung: "bg-warnung leuchte-warnung",
    info: "bg-white leuchte-info",
    aus: "bg-transparent leuchte-aus",
};

// Drei Größen: s = 20 px (Status), m = 22 px (Hinweis, Legende), l = 48 / 68 px (Lage „alles aktuell“).
// --glyph ist die Größe des Zeichens in der Leuchte.
const GROESSE = {
    s: "size-5 rounded-[4px] [--glyph:0.8rem]",
    m: "size-[22px] rounded-[5px]",
    l: "size-12 rounded-md [--glyph:1.75rem] lg:size-[4.25rem] lg:rounded-lg lg:[--glyph:2.5rem]",
};

type LeuchteProps = {
    art: Stufe | "achtung" | "info" | "aus";
    groesse?: "s" | "m" | "l";
    className?: string;
};

// aria-hidden: Die Leuchte ist nur Bild. Den Zustand sagt immer ein Wort daneben.
export function Leuchte({ art, groesse = "s", className }: LeuchteProps) {
    return (
        <span
            aria-hidden="true"
            className={cn("leuchte inline-block shrink-0", ZUSTAND[art], GROESSE[groesse], className)}
        />
    );
}
