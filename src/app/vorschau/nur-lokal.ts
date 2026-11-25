// Die Vorschau gibt es nur auf dem eigenen Rechner, nie auf Vercel.
// Das Layout und jede Vorschau-Seite rufen nurLokal() als Erstes auf.
import { notFound } from "next/navigation";

// Vercel setzt die Umgebungsvariable VERCEL. Dort zeigt notFound() die Seite „nicht gefunden“ (404).
// Warum auch in jeder Seite? Next.js baut Layout und Seite gleichzeitig. Eine Prüfung nur im Layout
// hält die Seite nicht auf: Ihr Inhalt stünde sonst trotzdem in der Antwort (siehe Next.js-Doku,
// „Layouts and auth checks“).
export function nurLokal() {
    if (process.env.VERCEL) {
        notFound();
    }
}
