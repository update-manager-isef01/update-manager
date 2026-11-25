// DESIGN: Der obere Teil der Übersicht in fester Reihenfolge: Lagesatz, Haushaltsleiste, Platte „Als Nächstes“.
// Die drei Teile kommen fertig von außen; hier stehen nur die Abstände.
type UebersichtObenProps = {
    lage: React.ReactNode; // <Lage ... />
    leiste: React.ReactNode; // <Haushaltsleiste ... />
    naechstes: React.ReactNode; // <AlsNaechstes ... />
    ruhig?: boolean; // alles aktuell: mehr Luft zwischen den Teilen, die Seite wirkt ruhiger (wie im Entwurf)
};

export function UebersichtOben({ lage, leiste, naechstes, ruhig = false }: UebersichtObenProps) {
    return (
        <div>
            {lage}
            <div className={ruhig ? "mt-7 lg:mt-10" : "mt-6 lg:mt-8"}>{leiste}</div>
            <div className={ruhig ? "mt-10 lg:mt-12" : "mt-8"}>{naechstes}</div>
        </div>
    );
}
