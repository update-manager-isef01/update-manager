// DESIGN: Sichtbare Vorschläge unter einem Feld, z. B. „Router“, „Handy“, „Browser“.
// Ein Tipp auf eine Taste schreibt den Wert ins Feld und setzt den Fokus dorthin.
"use client";

const TASTE = [
    "inline-flex h-11 items-center rounded-md border-[1.5px] border-rahmen bg-white px-3.5 text-sm font-semibold",
    "text-tinte transition-colors duration-150 hover:border-tinte hover:bg-flaeche",
].join(" ");

type VorschlagTastenProps = {
    zielId: string; // id des Eingabefelds
    werte: string[];
    label: string; // Beschriftung des Felds, für den Namen der Gruppe
};

export function VorschlagTasten({ zielId, werte, label }: VorschlagTastenProps) {
    // Schreibt den Wert direkt ins Feld. Das klappt bei Feldern ohne React-Zustand
    // (mit defaultValue), wie im Formular für einen Eintrag.
    function uebernehmen(wert: string) {
        const feld = document.getElementById(zielId);
        if (feld instanceof HTMLInputElement) {
            feld.value = wert;
            feld.focus();
        }
    }

    return (
        <div role="group" aria-label={"Vorschläge für " + label} className="mt-1 flex flex-wrap gap-2">
            {werte.map((wert) => (
                <button key={wert} type="button" className={TASTE} onClick={() => uebernehmen(wert)}>
                    {wert}
                </button>
            ))}
        </div>
    );
}
