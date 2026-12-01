// F8: Wer bekommt heute welche Punkte? Daraus wird pro Person höchstens eine Mail.
// Ein Punkt ist eine neue Warnung oder eine fällige Prüfung zu einem Eintrag.
import type { Eintrag } from "./typen";

export type Punkt = { art: "warnung" | "pruefung"; eintrag: Eintrag };

// mailVon: user_id → E-Mail-Adresse aller Mitglieder des Haushalts.
// Ein Punkt geht an die zuständige Person, ist niemand zuständig (oder hat sie keine Adresse), an alle.
// Hat ein Eintrag eine Warnung, fällt seine fällige Prüfung weg (N18): Die Warnung sagt schon,
// was zu tun ist, sonst stünde derselbe Eintrag zweimal in der Mail.
// Ergebnis: E-Mail-Adresse → ihre Punkte, Warnungen zuerst.
export function verteile(punkte: Punkt[], mailVon: Map<string, string>) {
    const proPerson = new Map<string, Punkt[]>();
    const mitWarnung = new Set(punkte.filter((p) => p.art === "warnung").map((p) => p.eintrag.id));

    for (const punkt of punkte) {
        if (punkt.art === "pruefung" && mitWarnung.has(punkt.eintrag.id)) {
            continue;
        }
        const zustaendig = punkt.eintrag.zustaendig ? mailVon.get(punkt.eintrag.zustaendig) : undefined;
        const empfaenger = zustaendig ? [zustaendig] : [...mailVon.values()];

        for (const an of empfaenger) {
            const liste = proPerson.get(an) ?? [];
            liste.push(punkt);
            proPerson.set(an, liste);
        }
    }

    for (const liste of proPerson.values()) {
        liste.sort((a, b) => (a.art === b.art ? 0 : a.art === "warnung" ? -1 : 1));
    }
    return proPerson;
}
