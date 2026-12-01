// DESIGN: Abschnitte und Flächen: Karte (Abschnitt mit Kopflinie, kein Kasten), Platte (die eine
// weiße Fläche pro Bildschirm), Hinweis (Rückmeldung), Status (Leuchte und Wort) und alte Kennzahlen.
import { useId } from "react";
import { Alert } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { Leuchte, type Stufe } from "@/components/ui/Leuchte";
import { mitZahlen } from "@/components/ui/Zahl";
import { cn } from "@/lib/utils";

// Der Typ für die vier Zustände ist auch über "@/components/ui/Karte" erreichbar.
export type { Stufe };

// ---------------------------------------------------------------------------
// Karte: ein flacher Abschnitt. Oben eine 2-px-Linie in Tinte, darunter die Überschrift (H2).
// ---------------------------------------------------------------------------

type KarteProps = {
    titel?: string;
    zaehler?: React.ReactNode; // rechts neben der Überschrift, z. B. „3 offen“
    id?: string; // id des Abschnitts, z. B. für einen Sprunglink
    schmal?: boolean; // ab 1024 px nur 7 von 12 Spalten breit (z. B. „Eintrag löschen“)
    children: React.ReactNode;
};

export function Karte({ titel, zaehler, id, schmal = false, children }: KarteProps) {
    // useId erzeugt eine eindeutige ID. Damit nennt die Überschrift den Abschnitt,
    // auch wenn eine Seite mehrere Karten hat.
    const titelId = useId();

    return (
        <section
            id={id}
            aria-labelledby={titel ? titelId : undefined}
            className={schmal ? "lg:w-7/12" : undefined}
        >
            {titel && (
                <div className="flex items-baseline justify-between gap-4 border-t-2 border-tinte pt-3">
                    <h2 id={titelId} className="font-display text-2xl font-semibold lg:text-3xl">
                        {titel}
                    </h2>
                    {zaehler && (
                        <p className="shrink-0 text-sm text-tinte-2">
                            {typeof zaehler === "string" ? mitZahlen(zaehler) : zaehler}
                        </p>
                    )}
                </div>
            )}
            <div className={cn("flex flex-col gap-4", titel && "mt-4")}>{children}</div>
        </section>
    );
}

// ---------------------------------------------------------------------------
// Platte: die eine weiße Fläche pro Bildschirm, dort wo gehandelt wird (Card von 21st.dev).
// Oben optional ein 6-px-Balken im Zustand der Aufgabe.
// ---------------------------------------------------------------------------

const BALKEN: Record<Stufe, string> = {
    gut: "bg-gut",
    faellig: "bg-white leuchte-faellig [--streifen:4px]",
    frage: "bg-frage",
    warnung: "bg-warnung",
};

type PlatteProps = {
    balken?: Stufe;
    titelId?: string; // id der Überschrift in der Platte: dann ist die Platte ein benannter Bereich
    className?: string; // z. B. Innenabstand "p-5 sm:p-7" oder die Lage im Raster
    children: React.ReactNode;
};

export function Platte({ balken, titelId, className, children }: PlatteProps) {
    // shadow-none: keine Schatten (Regel R3). Rand und Weiß bringt die Card mit.
    return (
        <Card
            role={titelId ? "region" : undefined}
            aria-labelledby={titelId}
            className={cn("relative overflow-hidden rounded-lg shadow-none", className)}
        >
            {balken && <div aria-hidden="true" className={cn("h-1.5", BALKEN[balken])} />}
            {children}
        </Card>
    );
}

// ---------------------------------------------------------------------------
// Hinweis: Rückmeldung nach einer Aktion, ganz oben auf der Seite (Alert von 21st.dev).
// ---------------------------------------------------------------------------

const HINWEIS = "flex items-start gap-3 rounded-lg px-4 py-3 text-sm text-tinte motion-safe:animate-einblenden";

type HinweisProps = {
    art: "gut" | "info" | "warnung" | "achtung";
    aktion?: React.ReactNode; // ein Link unter dem Text, z. B. „Zur Übersicht“
    children: React.ReactNode;
};

export function Hinweis({ art, aktion, children }: HinweisProps) {
    // „achtung“ ist der alte Name und wird wie „info“ gezeigt.
    const zustand = art === "achtung" ? "info" : art;
    const istWarnung = zustand === "warnung";

    // Ein Fehler wird sofort vorgelesen (role="alert"), alles andere höflich (role="status").
    return (
        <Alert
            role={istWarnung ? "alert" : "status"}
            className={cn(HINWEIS, istWarnung ? "border-warnung/30 bg-warnung-hell" : "border-linie bg-white")}
        >
            <Leuchte art={zustand} groesse="m" className="mt-px" />
            <div className="min-w-0 flex-1">
                {typeof children === "string" ? mitZahlen(children) : children}
                {aktion && <div className="mt-1">{aktion}</div>}
            </div>
        </Alert>
    );
}

// ---------------------------------------------------------------------------
// Status: Leuchte und Wort, keine Pille. Ohne children steht das Standardwort da.
// ---------------------------------------------------------------------------

const STATUS_FARBE: Record<Stufe, string> = {
    gut: "text-gut",
    faellig: "text-faellig",
    frage: "text-frage",
    warnung: "text-warnung",
};

const STATUS_WORT: Record<Stufe, string> = {
    gut: "Nichts offen",
    faellig: "Prüfung fällig",
    frage: "Rückfrage offen",
    warnung: "Warnung",
};

type StatusProps = {
    art: Stufe | "achtung"; // „achtung“ ist der alte Name für „faellig“
    children?: React.ReactNode;
};

export function Status({ art, children }: StatusProps) {
    const stufe = art === "achtung" ? "faellig" : art;
    return (
        <span className={cn("inline-flex items-center gap-2 text-sm font-bold", STATUS_FARBE[stufe])}>
            <Leuchte art={stufe} groesse="s" />
            {children ?? STATUS_WORT[stufe]}
        </span>
    );
}

// ---------------------------------------------------------------------------
// Kennzahl und Kacheln: nur noch Rückfallebene, auf keiner Seite mehr benutzt.
// ---------------------------------------------------------------------------

type KennzahlProps = {
    wert: string;
    text: string;
    art: Stufe | "achtung";
};

export function Kennzahl({ wert, text, art }: KennzahlProps) {
    const stufe = art === "achtung" ? "faellig" : art;
    return (
        <div className="flex items-start gap-3">
            <Leuchte art={stufe} groesse="m" className="mt-2" />
            <div>
                <p className="font-display text-4xl font-semibold leading-none">{wert}</p>
                <p className="mt-1 text-sm text-tinte-2">{text}</p>
            </div>
        </div>
    );
}

// Kennzahlen nebeneinander (am Handy untereinander), getrennt durch Haarlinien.
export function Kacheln({ children }: { children: React.ReactNode }) {
    return (
        <div className="grid gap-6 border-y border-linie py-5 sm:grid-cols-3 sm:divide-x sm:divide-linie [&>*]:sm:px-6">
            {children}
        </div>
    );
}
