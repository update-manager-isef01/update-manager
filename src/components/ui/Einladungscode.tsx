// DESIGN: Der Einladungscode des Haushalts in einzelnen Zellen, je vier Zeichen in einer Gruppe.
// Screenreader lesen ihn Zeichen für Zeichen vor („K, 7, Q, 2, ...“).
const ZELLE = [
    "flex h-12 w-8 items-center justify-center rounded-md bg-grund font-display text-2xl font-semibold",
    "shadow-[inset_0_0_0_1.5px_var(--rahmen)] sm:h-14 sm:w-11 sm:text-[1.75rem]",
].join(" ");

export function Einladungscode({ code }: { code: string }) {
    const zeichen = code.trim().split("");

    // In Vierergruppen teilen, damit man den Code leichter abschreiben kann.
    const gruppen: string[][] = [];
    for (let i = 0; i < zeichen.length; i += 4) {
        gruppen.push(zeichen.slice(i, i + 4));
    }

    return (
        <p
            role="img"
            aria-label={"Einladungscode: " + zeichen.join(", ")}
            className="flex flex-wrap gap-2.5 sm:gap-3"
        >
            {gruppen.map((gruppe, g) => (
                <span key={g} aria-hidden="true" className="flex gap-1 sm:gap-1.5">
                    {gruppe.map((z, i) => (
                        <span key={i} className={ZELLE}>
                            {z}
                        </span>
                    ))}
                </span>
            ))}
        </p>
    );
}
