import type { Eintrag } from "./typen";

// Das Datum in Deutschland im Format der Datenbank (JJJJ-MM-TT). Schweden schreibt das Datum genau so,
// deshalb "sv-SE". Der Server rechnet in Weltzeit (UTC): Ohne die Zeitzone wäre in Deutschland
// nach Mitternacht noch ein bis zwei Stunden lang „gestern“.
const DATUM_DATENBANK = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" });

// Das Datum zum Lesen, zum Beispiel "15.11.2026", ebenfalls in deutscher Zeit.
const DATUM_LESEN = new Intl.DateTimeFormat("de-DE", {
    timeZone: "Europe/Berlin",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
});

// Heutiges Datum in Deutschland als Text, zum Beispiel "2026-11-15".
// jetzt: nur für Tests, sonst der aktuelle Zeitpunkt.
export function heute(jetzt: Date = new Date()) {
    return DATUM_DATENBANK.format(jetzt);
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

    // Ein Zeitpunkt mit Uhrzeit, z. B. "2026-10-15T22:30:00+00:00" im Verlauf: In Deutschland ist
    // dann schon der 16.10. Deshalb wird er in deutsche Zeit umgerechnet.
    if (datum.includes("T")) {
        return DATUM_LESEN.format(new Date(datum));
    }

    const [jahr, monat, tag] = datum.slice(0, 10).split("-");
    return `${tag}.${monat}.${jahr}`;
}
