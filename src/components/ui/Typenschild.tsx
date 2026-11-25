// DESIGN: Das Typenschild eines Geräts wie auf der Rückseite echter Geräte: Rahmen in Tinte,
// vier Nieten, großes Piktogramm und die Angaben als Liste (dl).
import { mitZahlen } from "@/components/ui/Zahl";

type TypenschildProps = {
    symbol: React.ReactNode; // großes Piktogramm, z. B. <EintragSymbol ... groesse="xl" />
    titel: string; // z. B. „FRITZ!Box 7590“
    unterzeile: string; // z. B. „AVM · Router“
    zeilen: { label: string; wert: React.ReactNode }[]; // ein Text bekommt seine Ziffern in der Ziffernschrift
};

// Der Rahmen ist ein Schatten nach innen (1,5 px Tinte); so zählt er nicht zur Breite.
const SCHILD = "relative rounded-lg bg-white p-5 shadow-[inset_0_0_0_1.5px_var(--tinte)] sm:p-6";

export function Typenschild({ symbol, titel, unterzeile, zeilen }: TypenschildProps) {
    return (
        <section aria-labelledby="typenschild-titel" className={SCHILD}>
            <span aria-hidden="true" className="niete left-2.5 top-2.5" />
            <span aria-hidden="true" className="niete right-2.5 top-2.5" />
            <span aria-hidden="true" className="niete bottom-2.5 left-2.5" />
            <span aria-hidden="true" className="niete bottom-2.5 right-2.5" />

            <div className="flex items-center gap-4 border-b border-tinte pb-4">
                {symbol}
                <div className="min-w-0">
                    <h2 id="typenschild-titel" className="text-sm font-semibold text-tinte-2">
                        Typenschild
                    </h2>
                    <p className="font-display text-2xl font-semibold leading-tight">{titel}</p>
                    <p className="text-sm text-tinte-2">{mitZahlen(unterzeile)}</p>
                </div>
            </div>

            <dl className="divide-y divide-linie">
                {zeilen.map((zeile) => (
                    <div key={zeile.label} className="flex items-baseline justify-between gap-4 py-3 last:pb-1">
                        <dt className="text-sm text-tinte-2">{zeile.label}</dt>
                        {/* min-w-0: Der Wert darf schmaler werden als sein längstes Wort. So bricht ein langer
                            Name („Überwachungskamera“) in der Zeile um, statt über den Rahmen zu ragen. */}
                        <dd className="min-w-0 text-right font-semibold">
                            {typeof zeile.wert === "string" ? mitZahlen(zeile.wert) : zeile.wert}
                        </dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}
