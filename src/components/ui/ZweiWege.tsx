// DESIGN: Zwei Wege auf einer Platte, getrennt durch „oder“ (Haushalt anlegen oder beitreten).
// Ab 1024 px nebeneinander mit senkrechter Linie, darunter untereinander mit waagrechter Linie.
import { Platte } from "@/components/ui/Karte";

type ZweiWegeProps = {
    links: React.ReactNode; // erster Weg mit Überschrift (H2) und Formular
    rechts: React.ReactNode; // zweiter Weg
};

export function ZweiWege({ links, rechts }: ZweiWegeProps) {
    return (
        <Platte className="grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
            <div className="p-5 sm:p-8">{links}</div>

            {/* Das „oder“ sitzt auf einer Haarlinie. Nur Bild: Die zwei Überschriften sagen genug. */}
            <div aria-hidden="true" className="relative flex items-center justify-center px-5 lg:px-0">
                <span className="absolute inset-x-5 top-1/2 h-px bg-linie lg:inset-x-auto lg:inset-y-8 lg:left-1/2 lg:h-auto lg:w-px" />
                <span className="relative bg-white px-3 py-2 text-sm font-semibold text-tinte-2">oder</span>
            </div>

            <div className="p-5 sm:p-8">{rechts}</div>
        </Platte>
    );
}
