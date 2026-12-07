// DESIGN: Das Aussehen aller Knöpfe an einer Stelle. Genutzt von Knopf (KnopfClient.tsx),
// KnopfLink und Zurueck (Knopf.tsx). Die Grundform kommt aus button.tsx (21st.dev).

// Unsere Arten von Knöpfen und die passende Variante der 21st.dev-Komponente.
export const VARIANTE = { haupt: "default", neben: "outline", gefahr: "destructive", leise: "ghost" } as const;

export type Art = keyof typeof VARIANTE;

// Größe für alle Knöpfe: mindestens 56 px hoch, gut zu treffen und gut zu lesen.
// Ein langer Text bricht in eine zweite Zeile um, statt über den Rand zu laufen, z. B. bei 320 px
// Breite, großer Schrift oder weiten Textabständen (WCAG 1.4.12). Dafür ersetzen h-auto und
// whitespace-normal die feste Höhe und das nowrap der Kopie; min-h-14 hält die 56 px.
// Fokus: 3 px Tinte mit Abstand. Beim Drücken rutscht der Knopf 1 px nach unten.
export const GROESSE = [
    "h-auto min-h-14 gap-2.5 rounded-lg px-6 py-3 text-center text-base leading-snug font-semibold whitespace-normal",
    "transition-colors duration-150 [&_svg]:size-[22px]",
    "active:translate-y-px focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-tinte",
].join(" ");

// Farben je Art. Alles ist Tinte; nur „gefahr“ (Endgültig löschen) ist rot.
// shadow-none: keine Schatten (Regel R3).
export const ART = {
    haupt: "bg-tinte text-white shadow-none hover:bg-tinte-hover",
    neben: "border-2 border-tinte bg-transparent text-tinte shadow-none hover:bg-flaeche hover:text-tinte",
    gefahr: "border-2 border-warnung bg-transparent text-warnung shadow-none hover:bg-warnung hover:text-white",
    // Leise Knöpfe (Zurück, Abmelden): mindestens 44 px hoch.
    leise: "min-h-11 px-3 py-2 text-sm text-tinte-2 hover:bg-flaeche hover:text-tinte [&_svg]:size-5",
};

export const BREIT = "w-full sm:w-auto"; // Formulare: mobil volle Breite
// Immer die ganze Breite der Zelle (z. B. „Anmelden“). h-full: Stehen zwei Knöpfe nebeneinander und
// bricht bei einem der Text um, bleiben beide trotzdem gleich hoch.
export const VOLL = "h-full w-full";
