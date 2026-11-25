import type { Eintrag } from "./typen";

// Heutiges Datum als Text, zum Beispiel "2026-11-15".
export function heute() {
    return new Date().toISOString().slice(0, 10);
}

// Wie viele Tage liegen zwischen einem Datum und heute?
export function tageSeit(datum: string, stichtag: string = heute()) {
    const unterschied = new Date(stichtag).getTime() - new Date(datum).getTime();
    return Math.floor(unterschied / (1000 * 60 * 60 * 24));
}

// Eine Prüfung ist fällig, wenn noch nie geprüft wurde
// oder die letzte Prüfung länger her ist als das Intervall.
export function istFaellig(eintrag: Eintrag, stichtag: string = heute()) {
    if (!eintrag.zuletzt_geprueft_am) {
        return true;
    }
    return tageSeit(eintrag.zuletzt_geprueft_am, stichtag) >= eintrag.pruef_intervall_tage;
}

// Datum für die Anzeige: "2026-11-15" wird zu "15.11.2026".
export function datumDeutsch(datum: string | null) {
    if (!datum) {
        return "noch nie";
    }
    const [jahr, monat, tag] = datum.slice(0, 10).split("-");
    return `${tag}.${monat}.${jahr}`;
}
