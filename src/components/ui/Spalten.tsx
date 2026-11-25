// DESIGN: Zwei Spalten ab 1024 px im 12er-Raster (7 | 5), darunter untereinander in Lesereihenfolge.
// Ohne rechte Spalte nimmt die linke die ganze Breite ein.
type SpaltenProps = {
    links: React.ReactNode; // mehrere Blöcke in einer Spalte stehen 48 px auseinander (z. B. Platte und Verlauf)
    rechts?: React.ReactNode;
};

export function Spalten({ links, rechts }: SpaltenProps) {
    return (
        <div className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-10">
            <div className={rechts ? "flex flex-col gap-12 lg:col-span-7" : "flex flex-col gap-12 lg:col-span-12"}>
                {links}
            </div>
            {rechts && <div className="mt-14 flex flex-col gap-12 lg:col-span-5 lg:mt-0">{rechts}</div>}
        </div>
    );
}
