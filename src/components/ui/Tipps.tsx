// DESIGN: Sicherheitstipps (F13): eine kurze Liste fester Tipps, je Tipp ein Satz, getrennt durch
// Haarlinien wie bei den Schritten. Ohne Nummern, weil die Reihenfolge egal ist.
import { ShieldCheck } from "lucide-react";
import { mitZahlen } from "@/components/ui/Zahl";

type TippsProps = {
    tipps: string[];
};

export function Tipps({ tipps }: TippsProps) {
    // role="list": Safari liest eine Liste ohne Aufzählungszeichen sonst nicht als Liste vor.
    return (
        <ul role="list" className="border-t border-linie">
            {tipps.map((tipp) => (
                <li key={tipp} className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-3 border-b border-linie py-2.5">
                    <ShieldCheck aria-hidden="true" strokeWidth={1.75} className="mt-1 size-5 text-tinte-2" />
                    <span>{mitZahlen(tipp)}</span>
                </li>
            ))}
        </ul>
    );
}
