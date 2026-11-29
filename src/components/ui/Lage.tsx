// DESIGN: Der Lagesatz als H1 der Übersicht („Firefox ist möglicherweise betroffen.“) mit dem Lagebericht darunter.
// Ist alles aktuell, steht vor der H1 eine große grüne Leuchte.
import { Leuchte } from "@/components/ui/Leuchte";
import { mitZahlen } from "@/components/ui/Zahl";
import { cn } from "@/lib/utils";

const H1 = "max-w-[20em] font-display text-[2.5rem] font-semibold leading-[1.02] tracking-[-0.012em] sm:text-5xl lg:text-6xl";

// Der Lagebericht. Ist alles aktuell, steht er etwas luftiger und schmaler (wie im Entwurf):
// 44em hält die zwei Zeilen etwa gleich lang statt einer langen und einer ganz kurzen.
const SATZ = "text-base text-tinte-2 lg:text-lg";
const SATZ_ABSTAND = "mt-3 max-w-[56em]";
const SATZ_ABSTAND_GUT = "mt-4 max-w-[44em] lg:mt-5";

type LageProps = {
    titel: string; // aus lagesatz()
    satz?: React.ReactNode; // aus lagebericht(); ein Text bekommt seine Ziffern automatisch in der Ziffernschrift
    gut?: boolean; // alles aktuell: große grüne Leuchte vor der H1
};

export function Lage({ titel, satz, gut = false }: LageProps) {
    return (
        <div>
            {gut ? (
                <div className="flex items-center gap-4 lg:gap-5">
                    <Leuchte art="gut" groesse="l" />
                    <h1 className={H1}>{titel}</h1>
                </div>
            ) : (
                <h1 className={H1}>{titel}</h1>
            )}
            {satz && (
                <p className={cn(SATZ, gut ? SATZ_ABSTAND_GUT : SATZ_ABSTAND)}>
                    {typeof satz === "string" ? mitZahlen(satz) : satz}
                </p>
            )}
        </div>
    );
}
