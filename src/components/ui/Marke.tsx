// DESIGN: Die Wortmarke „Update-Manager“. Im Bindestrich sitzt die Leuchte des ganzen Haushalts:
// grün, wenn alles aktuell ist, sonst im Zustand des wichtigsten Punkts, grau ohne Einträge.
import Link from "next/link";
import type { Stufe } from "@/lib/typen";
import { cn } from "@/lib/utils";

// Der Bindestrich als kleine Leuchte. Ist alles aktuell, bleibt er ein grüner Strich
// ([--glyph:0px]: so schmal passt kein Zeichen hinein). Ist etwas offen, wird er zu einem kleinen
// Quadrat mit derselben Form und demselben Zeichen wie überall in der App: schraffiert (fällig),
// hohl mit „?“ (Rückfrage), rot mit „!“ (Warnung). So zeigt nicht nur die Farbe den Zustand (Regel R2).
const QUADRAT = "mx-[0.1em] h-[0.5em] w-[0.5em] rounded-[3px]";
const STRICH: Record<Stufe | "aus", string> = {
    gut: "leuchte leuchte-gut bg-gut [--glyph:0px]",
    faellig: cn("leuchte leuchte-faellig bg-white [--streifen:2px]", QUADRAT),
    frage: cn("leuchte leuchte-frage bg-white [--glyph:0.42em]", QUADRAT),
    warnung: cn("leuchte leuchte-warnung bg-warnung [--glyph:0.42em]", QUADRAT),
    aus: "bg-rahmen",
};

// Der Zustand des Haushalts in Worten. Er steht im Namen des Links, damit auch Screenreader ihn hören.
const STAND: Record<Stufe, string> = {
    gut: "alles aktuell",
    faellig: "Prüfung fällig",
    frage: "Rückfrage offen",
    warnung: "Warnung",
};

// 44 px hoch, damit der Link gut zu treffen ist.
const WORTMARKE =
    "inline-flex h-11 shrink-0 items-center font-display text-[1.375rem] font-semibold tracking-[-0.01em] text-tinte lg:text-2xl";

type MarkeProps = {
    stufe: Stufe | "aus";
    href?: string; // mit href ist die Marke ein Link (z. B. "/dashboard"), ohne href nur Schrift
};

export function Marke({ stufe, href }: MarkeProps) {
    const inhalt = (
        <>
            Update
            {/* Erst der Strich, dann die Form je Zustand: tailwind-merge ersetzt Höhe, Breite und Radius. */}
            <span
                aria-hidden="true"
                className={cn(
                    "mx-[0.06em] inline-block h-[0.2em] w-[0.6em] rounded-[2px] align-middle",
                    STRICH[stufe]
                )}
            />
            {/* Unsichtbarer Bindestrich: Screenreader lesen „Update-Manager“ statt „UpdateManager“. */}
            <span className="sr-only">-</span>
            Manager
        </>
    );

    if (!href) {
        return <span className={WORTMARKE}>{inhalt}</span>;
    }

    // Der Name des Links sagt, wohin er führt, und zur Übersicht auch den Zustand des Haushalts,
    // z. B. „Update-Manager, zur Übersicht, Stand: Warnung“.
    // Auf der Startseite ist die grüne Leuchte nur Schmuck, dort steht kein Zustand.
    let name = "Update-Manager, Startseite";
    if (href !== "/") {
        name = "Update-Manager, zur Übersicht";
        if (stufe !== "aus") {
            name = name + ", Stand: " + STAND[stufe];
        }
    }

    return (
        <Link href={href} aria-label={name} className={WORTMARKE}>
            {inhalt}
        </Link>
    );
}
