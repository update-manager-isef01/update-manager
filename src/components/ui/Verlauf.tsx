// DESIGN: Der Verlauf eines Eintrags als Zeitleiste: Datum links, rechts eine Linie in Tinte
// mit einer Marke je Eintrag, dazu was passiert ist und ggf. die Versionen („7.57 → 8.02“).
import { mitZahlen, Zahl } from "@/components/ui/Zahl";

// Eine Zeile, schon fürs Lesen aufbereitet (anders als VerlaufZeile in typen.ts, der Zeile aus der Datenbank).
type Zeile = {
    id: string;
    datum: string; // schon fürs Lesen formatiert, z. B. „15.10.2026“ (datumDeutsch)
    text: string; // z. B. „Version geändert“
    von?: string; // alte Version
    nach?: string; // neue Version
};

export function Verlauf({ zeilen }: { zeilen: Zeile[] }) {
    if (zeilen.length === 0) {
        return <p className="text-tinte-2">Noch keine Einträge.</p>;
    }

    return (
        <ol role="list">
            {zeilen.map((zeile) => (
                <li
                    key={zeile.id}
                    className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-4 sm:grid-cols-[7.5rem_minmax(0,1fr)]"
                >
                    <p className="zahl pt-px text-right">{zeile.datum}</p>
                    <div className="relative border-l-2 border-tinte pb-2 pl-5">
                        <span aria-hidden="true" className="absolute -left-[7px] top-2 size-3 rounded-[2px] bg-tinte" />
                        <p className="font-semibold">{mitZahlen(zeile.text)}</p>
                        {/* Versionen nur zeigen, wenn sich die Version wirklich geändert hat. */}
                        {zeile.nach && zeile.nach !== zeile.von && (
                            <p className="text-sm text-tinte-2">
                                {zeile.von ? <Zahl>{zeile.von}</Zahl> : "unbekannt"}{" "}
                                {/* Der Pfeil ist nur Bild; vorgelesen wird „7.57 auf 8.02“. */}
                                <span aria-hidden="true">→</span>
                                <span className="sr-only">auf</span> <Zahl>{zeile.nach}</Zahl>
                            </p>
                        )}
                    </div>
                </li>
            ))}
        </ol>
    );
}
