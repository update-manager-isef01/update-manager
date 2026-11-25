// DESIGN: Eine nummerierte Anleitung („So geht’s“): große Ziffern links, je Schritt ein Satz,
// getrennt durch Haarlinien. Genutzt in „Als Nächstes“ und auf der Seite eines Geräts.
import { mitZahlen } from "@/components/ui/Zahl";

type SchritteProps = {
    titel?: string; // Überschrift, Standard „So geht’s“
    schritte: string[];
    ebene?: 3 | 4; // Ebene der Überschrift: H3 (Standard) oder H4 in einem Block, der selbst eine H3 hat
};

export function Schritte({ titel = "So geht’s", schritte, ebene = 3 }: SchritteProps) {
    const Ueberschrift = ebene === 4 ? "h4" : "h3";

    return (
        <div>
            <Ueberschrift className="text-base font-bold">{titel}</Ueberschrift>
            {/* role="list" und die Nummer aria-hidden: Screenreader zählen die Schritte selbst („1 von 3“). */}
            <ol role="list" className="mt-1.5 border-t border-linie">
                {schritte.map((schritt, index) => (
                    <li
                        key={index}
                        className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3 border-b border-linie py-2.5"
                    >
                        <span aria-hidden="true" className="font-display text-2xl font-semibold leading-[1.2] tabular-nums">
                            {index + 1}
                        </span>
                        <span>{mitZahlen(schritt)}</span>
                    </li>
                ))}
            </ol>
        </div>
    );
}
