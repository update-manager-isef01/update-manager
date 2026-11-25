// DESIGN: Die Geräte-Piktogramme (eigene Zeichnungen, 48er-Raster) mit eingebauter Lampe,
// dazu symbolName() für die Wahl der Zeichnung und das Symbol „Übersicht“ für die Navigation.
import type { Stufe } from "@/lib/typen";
import { cn } from "@/lib/utils";

// Alle Zeichnungen mit Namen.
export type PiktogrammName =
    | "router"
    | "handy"
    | "tablet"
    | "laptop"
    | "computer"
    | "fernseher"
    | "drucker"
    | "konsole"
    | "browser"
    | "programm"
    | "geraet";

// Die Linien jeder Zeichnung. Farbe und Strich (1,5 px in jeder Größe) kommen aus der
// Klasse "piktogramm" in globals.css, deshalb stehen hier nur die Formen.
const FORMEN: Record<PiktogrammName, React.ReactNode> = {
    router: (
        <>
            <path d="M14 23 11.5 9.5" />
            <path d="M34 23 36.5 9.5" />
            <rect x="5" y="23" width="38" height="14" rx="3.5" />
            <path d="M11 37v3.5M37 37v3.5M24.5 30h1.5M29.5 30h1.5M34.5 30h3" />
        </>
    ),
    handy: (
        <>
            <rect x="13.5" y="4.5" width="21" height="39" rx="4.5" />
            <path d="M21.5 9.5h5M20 38.5h8" />
        </>
    ),
    tablet: (
        <>
            <rect x="4" y="8.5" width="40" height="31" rx="4" />
            <rect x="9.5" y="12.5" width="29" height="23" rx="1.5" />
        </>
    ),
    laptop: (
        <>
            <rect x="9" y="9" width="30" height="21.5" rx="2.5" />
            <rect x="12" y="12" width="24" height="13.5" rx="1" />
            <path d="M4.5 33.5h39l-1.6 3a2 2 0 0 1-1.77 1.07H7.87A2 2 0 0 1 6.1 36.5z" />
        </>
    ),
    computer: (
        <>
            <rect x="5" y="7" width="38" height="26" rx="3" />
            <path d="M5 28h38M24 33v6.5M16 40.5h16" />
        </>
    ),
    fernseher: (
        <>
            <rect x="4" y="8" width="40" height="27" rx="2.5" />
            <path d="M4 31h40M13 35l-2.5 5M35 35l2.5 5" />
        </>
    ),
    drucker: (
        <>
            <path d="M14 18V8.5A1.5 1.5 0 0 1 15.5 7H30l4 4v7" />
            <rect x="5" y="18" width="38" height="16" rx="3.5" />
            <path d="M13 34v6.5a1.5 1.5 0 0 0 1.5 1.5h19a1.5 1.5 0 0 0 1.5-1.5V34M18.5 38h11M10 25h11" />
        </>
    ),
    konsole: (
        <>
            <path d="M15 15h18a9 9 0 0 1 9 9v3a8 8 0 0 1-14.6 4.5L26.6 30h-5.2l-.8 1.5A8 8 0 0 1 6 27v-3a9 9 0 0 1 9-9z" />
            <path d="M14 21v7M10.5 24.5h7" />
            <circle cx="33" cy="22.5" r="1.4" />
            <circle cx="36.5" cy="26" r="1.4" />
        </>
    ),
    browser: (
        <>
            <rect x="4" y="7" width="40" height="34" rx="3.5" />
            <path d="M4 15h40" />
            <rect x="13" y="9.5" width="26" height="3" rx="1.5" />
            <circle cx="24" cy="28" r="7.5" />
            <path d="M16.5 28h15M24 20.5c2.2 2.1 3.3 4.6 3.3 7.5s-1.1 5.4-3.3 7.5c-2.2-2.1-3.3-4.6-3.3-7.5s1.1-5.4 3.3-7.5z" />
        </>
    ),
    programm: (
        <>
            <rect x="5" y="8" width="38" height="32" rx="3.5" />
            <path d="M5 15h38M26 21.5h12M26 25.5h8M10 34h28" />
            <rect x="10" y="20" width="12" height="9" rx="1.5" />
        </>
    ),
    geraet: (
        <>
            <rect x="9" y="8" width="30" height="32" rx="6" />
            <circle cx="24" cy="21" r="7" />
            <circle cx="24" cy="21" r="2.25" />
        </>
    ),
};

// Wo die Lampe in jeder Zeichnung sitzt (ein kleines Rechteck, wie die LED am echten Gerät).
const LAMPE: Record<PiktogrammName, { x: number; y: number; breite: number; hoehe: number; rundung: number }> = {
    router: { x: 9.5, y: 28.4, breite: 7, hoehe: 3.2, rundung: 1.6 },
    handy: { x: 28.5, y: 8.2, breite: 3.4, hoehe: 2.6, rundung: 1.3 },
    tablet: { x: 5.6, y: 22, breite: 2.4, hoehe: 4, rundung: 1.2 },
    laptop: { x: 22, y: 26.9, breite: 4, hoehe: 2, rundung: 1 },
    computer: { x: 34, y: 29.6, breite: 5, hoehe: 2.2, rundung: 1.1 },
    fernseher: { x: 21.5, y: 32.1, breite: 5, hoehe: 1.9, rundung: 0.95 },
    drucker: { x: 32.5, y: 23.4, breite: 5.5, hoehe: 3.2, rundung: 1.6 },
    konsole: { x: 21.2, y: 18.2, breite: 5.6, hoehe: 2.6, rundung: 1.3 },
    browser: { x: 7.2, y: 9.6, breite: 3.4, hoehe: 2.8, rundung: 1.2 },
    programm: { x: 8.5, y: 10.3, breite: 5, hoehe: 2.6, rundung: 1.3 },
    geraet: { x: 21.4, y: 32, breite: 5.2, hoehe: 2.6, rundung: 1.3 },
};

// Farbe der Lampe je Zustand. Die Lampe ist nur Schmuck: der Zustand steht immer als Wort daneben.
const LAMPE_FARBE: Record<Stufe, string> = {
    gut: "[--lampe:var(--gut)]",
    faellig: "[--lampe:var(--faellig-marke)]",
    frage: "[--lampe:#fff] [--lampe-rand:var(--frage)]",
    warnung: "[--lampe:var(--warnung)]",
};

type PiktogrammProps = {
    name: PiktogrammName;
    stufe?: Stufe;
    className?: string;
};

// Ein Piktogramm. Die Größe kommt über className (Standard 40 px), z. B. "size-12".
// Ohne stufe bleibt die Lampe aus (keine Füllung, kein Rand).
export function Piktogramm({ name, stufe, className }: PiktogrammProps) {
    const lampe = LAMPE[name];
    return (
        <svg
            viewBox="0 0 48 48"
            aria-hidden="true"
            className={cn("piktogramm size-10 shrink-0 text-tinte", stufe && LAMPE_FARBE[stufe], className)}
        >
            {FORMEN[name]}
            <rect
                x={lampe.x}
                y={lampe.y}
                width={lampe.breite}
                height={lampe.hoehe}
                rx={lampe.rundung}
                style={{ fill: "var(--lampe, none)", stroke: "var(--lampe-rand, none)" }}
            />
        </svg>
    );
}

// Wählt die Zeichnung nach der Art des Eintrags ("Router", "Handy", "Browser", ...).
// Passt nichts, entscheidet art: ein Programm oder ein allgemeines Gerät.
export function symbolName(art: string, typ: string): PiktogrammName {
    const t = typ.toLowerCase();
    if (t.includes("router")) return "router";
    if (t.includes("handy") || t.includes("smartphone")) return "handy";
    if (t.includes("tablet")) return "tablet";
    if (t.includes("laptop")) return "laptop";
    if (t.includes("computer") || t.includes("betriebssystem")) return "computer";
    if (t.includes("fernseher") || t.includes("tv")) return "fernseher";
    if (t.includes("drucker")) return "drucker";
    if (t.includes("konsole")) return "konsole";
    if (t.includes("browser")) return "browser";
    return art === "anwendung" ? "programm" : "geraet";
}

// Symbol für „Übersicht“ in der Navigation: drei Leuchten nebeneinander, wie die Haushaltsleiste.
// Nimmt dieselben Angaben wie die Symbole von lucide-react (z. B. className="size-6").
export function LeisteSymbol(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg
            width={24}
            height={24}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinejoin="round"
            aria-hidden="true"
            {...props}
        >
            <rect x="2.5" y="8" width="5" height="8" rx="1.25" />
            <rect x="9.5" y="8" width="5" height="8" rx="1.25" />
            <rect x="16.5" y="8" width="5" height="8" rx="1.25" />
        </svg>
    );
}
