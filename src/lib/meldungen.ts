// Texte für die Rückmeldungen nach einer Aktion.
// Die Aktion schickt nur ein Kürzel in der Adresse mit (?meldung=gespeichert),
// hier wird daraus ein ganzer Satz.
const TEXTE: Record<string, { art: "gut" | "warnung"; text: string }> = {
    gespeichert: { art: "gut", text: "Gespeichert." },
    geloescht: { art: "gut", text: "Der Eintrag wurde gelöscht." },
    geprueft: { art: "gut", text: "Danke! Die Prüfung ist eingetragen." },
    eingabe: { art: "warnung", text: "Bitte fülle Art, Hersteller und Name aus." },
    fehler: { art: "warnung", text: "Das hat nicht geklappt. Bitte versuche es noch einmal." },
};

export function meldungText(kuerzel: string | string[] | undefined) {
    return TEXTE[String(kuerzel ?? "")];
}
