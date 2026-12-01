// DESIGN: Die Haushaltsleiste, der Kern der Übersicht: jedes Gerät und Programm als eigene Leuchte
// in einer Reihe (Partition Bar von 21st.dev), sortiert von „aktuell“ bis „Warnung“.
"use client";

// Warum "use client": PartitionBar zählt seine Segmente (Children) und rechnet daraus die Breiten.
// Als Client-Komponente entstehen die Segmente direkt hier, so zählt PartitionBar sicher richtig.

import PartitionBar, {
    PartitionBarSegment,
    PartitionBarSegmentTitle,
    PartitionBarSegmentValue,
} from "@/components/ui/partition-bar";
import { dringlichkeit } from "@/lib/stand";
import type { Stufe } from "@/lib/typen";
import { cn } from "@/lib/utils";

// Aussehen eines Segments je Zustand (die Leuchte selbst steht in globals.css).
// bg-*: damit tailwind-merge das bg-primary der Kopie entfernt.
const SEGMENT: Record<Stufe, string> = {
    gut: "bg-gut leuchte-gut",
    faellig: "bg-white leuchte-faellig",
    frage: "bg-white leuchte-frage",
    warnung: "bg-warnung leuchte-warnung",
};

// Wort und Farbe unter jedem Segment.
const WERT: Record<Stufe, [string, string]> = {
    gut: ["nichts offen", "text-gut"],
    faellig: ["fällig", "text-faellig"],
    frage: ["Rückfrage", "text-frage"],
    warnung: ["Warnung", "font-bold text-warnung"],
};

// Beim Laden füllt sich ein Segment nach dem anderen, je 60 ms später (höchstens 300 ms).
const VERZOEGERUNG = [
    "",
    "[animation-delay:60ms]",
    "[animation-delay:120ms]",
    "[animation-delay:180ms]",
    "[animation-delay:240ms]",
    "[animation-delay:300ms]",
];

// Die Beispiel-Leiste auf der Startseite (feste Einträge, nur zum Erklären).
const BEISPIEL: { name: string; stufe: Stufe }[] = [
    { name: "Router", stufe: "gut" },
    { name: "Handy", stufe: "gut" },
    { name: "Laptop", stufe: "gut" },
    { name: "Drucker", stufe: "faellig" },
    { name: "Fernseher", stufe: "gut" },
    { name: "Browser", stufe: "warnung" },
];

// Die Platzhalter im leeren Haushalt.
const PLATZHALTER = ["Router", "Handy", "Computer", "Fernseher", "Drucker", "Browser"];

// Leer und Beispiel: Unter 640 px sind die Namen ausgeblendet. Die Kopie lässt unter der Leiste trotzdem
// 8 px Platz (mt-2 über den Namen); -mb-2 gleicht das aus, so ist die Leiste dort nur 44 px hoch.
const OHNE_NAMEN = "max-sm:-mb-2";

// Zwischen den Segmenten liegt eine Fuge von 4 px (ab 1024 px 8 px). gap ist 0, weil die Kopie
// gap in die Breite einrechnet; deshalb ist jedes Segment außer dem letzten um die Fuge schmaler.
function fuge(index: number, anzahl: number) {
    return index < anzahl - 1 ? "w-[calc(100%-4px)] lg:w-[calc(100%-8px)]" : "";
}

type HaushaltsleisteProps = {
    eintraege?: { id: string; name: string; stufe: Stufe }[]; // name = kurzname(eintrag), z. B. „FRITZ!Box 7590“
    animiert?: boolean; // nur auf der Übersicht: Die Leiste füllt sich einmal beim Laden
    leer?: boolean; // leerer Haushalt: sechs gestrichelte Platzhalter mit Unterschrift
    beispiel?: boolean; // Startseite: feste Beispiel-Leiste
};

export function Haushaltsleiste({ eintraege = [], animiert = false, leer = false, beispiel = false }: HaushaltsleisteProps) {
    // Leerer Haushalt: nur Bild (aria-hidden), die Unterschrift erklärt es.
    if (leer) {
        return (
            <figure>
                <PartitionBar gap={0} size="sm" className={cn("text-xs", OHNE_NAMEN)} aria-hidden="true">
                    {PLATZHALTER.map((name, index) => (
                        <PartitionBarSegment
                            key={name}
                            num={1}
                            alignment="left"
                            className={cn(
                                "leuchte h-11 shrink-0 rounded-md bg-transparent leuchte-aus lg:h-14",
                                fuge(index, PLATZHALTER.length)
                            )}
                        >
                            <PartitionBarSegmentTitle className="text-xs font-normal leading-snug text-tinte-3 max-sm:hidden">
                                {name}
                            </PartitionBarSegmentTitle>
                        </PartitionBarSegment>
                    ))}
                </PartitionBar>
                <figcaption className="mt-3 max-w-[34em] text-sm text-tinte-2">
                    Hier bekommt jedes Gerät und jedes Programm seine eigene Leuchte. Grün heißt: kein offener Hinweis und keine fällige Prüfung.
                </figcaption>
            </figure>
        );
    }

    // Beispiel auf der Startseite: nur Bild. Die Legende daneben erklärt die vier Zustände.
    if (beispiel) {
        return (
            <PartitionBar gap={0} size="sm" className={cn("text-xs", OHNE_NAMEN)} aria-hidden="true">
                {BEISPIEL.map((e, index) => (
                    <PartitionBarSegment
                        key={e.name}
                        num={1}
                        alignment="left"
                        className={cn(
                            "leuchte h-11 shrink-0 rounded-md lg:h-12 [--glyph:1.25rem] lg:[--streifen:4px]",
                            fuge(index, BEISPIEL.length),
                            SEGMENT[e.stufe]
                        )}
                    >
                        <PartitionBarSegmentTitle className="text-xs font-bold leading-snug max-sm:hidden">
                            {e.name}
                        </PartitionBarSegmentTitle>
                    </PartitionBarSegment>
                ))}
            </PartitionBar>
        );
    }

    // Reihenfolge von links nach rechts: nichts offen, fällig, (alte Rückfrage), Warnung; bei gleichem Zustand nach Name.
    // Rot steht so am rechten Ende, direkt über der Platte „Als Nächstes“.
    // [...eintraege]: sort() ändert die Liste selbst, deshalb wird eine Kopie sortiert.
    const sortiert = [...eintraege].sort((a, b) => {
        const unterschied = dringlichkeit(a.stufe) - dringlichkeit(b.stufe);
        if (unterschied !== 0) {
            return unterschied;
        }
        return a.name.localeCompare(b.name, "de");
    });
    const anzahl = sortiert.length;

    // Namen und Wörter unter den Segmenten: nur dort sichtbar, wo eine Spalte mindestens rund 96 px breit
    // ist. So viel braucht ein üblicher Name aus einem Wort („Thunderbird“, „PlayStation“).
    // Bis 6 Einträge ab 640 px, bis 9 ab 1024 px, bis 12 ab 1280 px, bei noch mehr nie.
    // Für Screenreader stehen Name und Wort immer im Text (sr-only).
    // w-px: Die Kopie setzt w-fit, und das gewinnt im fertigen CSS gegen die Breite von sr-only.
    // Ohne w-px wären die versteckten Texte so breit wie ihr Inhalt und machten die Seite am Handy
    // breiter als das Fenster.
    let sichtbar = "sr-only w-px";
    if (anzahl <= 6) {
        sichtbar = "max-sm:sr-only";
    } else if (anzahl <= 9) {
        sichtbar = "max-lg:sr-only";
    } else if (anzahl <= 12) {
        sichtbar = "max-xl:sr-only";
    }

    // Größe des Zeichens (Haken, Ausrufezeichen, Fragezeichen) in den Segmenten. Das Zeichen zeigt den
    // Zustand auch ohne Farbe (Regel R2). Bei 9 bis 16 schmalen Segmenten ist es am Handy kleiner (14 px).
    // Erst über 16 Einträgen passt am Handy keins mehr hinein; dann sagt der Lagebericht die Zahlen.
    let zeichen = "[--glyph:1.25rem] lg:[--glyph:1.5rem]";
    if (anzahl > 16) {
        zeichen = "[--glyph:0px] lg:[--glyph:1.5rem]";
    } else if (anzahl > 8) {
        zeichen = "[--glyph:0.875rem] sm:[--glyph:1.25rem] lg:[--glyph:1.5rem]";
    }

    return (
        <figure>
            <figcaption className="sr-only">Stand der Geräte und Programme</figcaption>
            <PartitionBar gap={0} size="sm" className="text-xs" role="list">
                {sortiert.map((e, index) => (
                    <PartitionBarSegment
                        key={e.id}
                        num={1}
                        alignment="left"
                        className={cn(
                            "leuchte h-11 shrink-0 rounded-md lg:h-14",
                            fuge(index, anzahl),
                            SEGMENT[e.stufe],
                            zeichen,
                            "[--streifen:3px] lg:[--streifen:4px]",
                            // motion-safe: Wer weniger Bewegung eingestellt hat, sieht die Leiste sofort voll.
                            animiert && "origin-left motion-safe:animate-fuellen",
                            animiert && VERZOEGERUNG[Math.min(index, 5)]
                        )}
                    >
                        {/* wrap-anywhere: Ein sehr langer Name, der breiter ist als seine Spalte
                            („Überwachungskamera“), bricht in der eigenen Spalte um, statt über dem Namen
                            daneben zu liegen. */}
                        <PartitionBarSegmentTitle
                            className={cn(
                                "pr-1.5 font-display text-[1.0625rem] font-semibold leading-tight text-tinte wrap-anywhere",
                                sichtbar
                            )}
                        >
                            {e.name}
                        </PartitionBarSegmentTitle>
                        <PartitionBarSegmentValue className={cn("text-xs leading-snug", WERT[e.stufe][1], sichtbar)}>
                            {WERT[e.stufe][0]}
                        </PartitionBarSegmentValue>
                    </PartitionBarSegment>
                ))}
            </PartitionBar>
        </figure>
    );
}
