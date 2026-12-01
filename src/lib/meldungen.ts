// Texte für die Rückmeldungen nach einer Aktion.
// Die Aktion schickt nur ein Kürzel in der Adresse mit (?meldung=gespeichert),
// hier wird daraus ein ganzer Satz.
const TEXTE: Record<string, { art: "gut" | "warnung"; text: string }> = {
    gespeichert: { art: "gut", text: "Gespeichert." },
    geloescht: { art: "gut", text: "Der Eintrag wurde gelöscht." },
    "nicht-gefunden": { art: "warnung", text: "Diesen Eintrag gibt es nicht mehr. Vielleicht wurde er gelöscht." },
    geprueft: { art: "gut", text: "Danke! Die Prüfung ist eingetragen." },
    eingabe: { art: "warnung", text: "Bitte fülle Art, Hersteller und Name aus." },
    fehler: { art: "warnung", text: "Das hat nicht geklappt. Bitte versuche es noch einmal." },
    rolle: { art: "gut", text: "Erledigt. Jetzt verwaltet die andere Person den Haushalt." },
    "rolle-zuerst": {
        art: "warnung",
        text: "Gib zuerst die Verwaltung des Haushalts an ein anderes Mitglied ab.",
    },
    // Nach einer Antwort auf eine Warnung (Übersicht).
    erledigt: { art: "gut", text: "Erledigt. Die Warnung ist geschlossen, die Prüfung ist eingetragen." },
    "trifft-nicht-zu": {
        art: "gut",
        text: "Notiert: Die Meldung betrifft diesen Eintrag nicht. Die Prüfung ist eingetragen.",
    },
    // Nach „Haushalt löschen“ (Seite „Haushalt einrichten“).
    "haushalt-geloescht": { art: "gut", text: "Der Haushalt ist gelöscht, mit allen Einträgen." },
};

export function meldungText(kuerzel: string | string[] | undefined) {
    const schluessel = String(kuerzel ?? "");

    // Nur die Kürzel aus der Liste oben zählen. Ohne diese Prüfung fände TEXTE["constructor"] etwas,
    // das jedes Objekt von Haus aus hat, und die Seite zeigte einen leeren Hinweis.
    if (!Object.hasOwn(TEXTE, schluessel)) {
        return undefined;
    }
    return TEXTE[schluessel];
}
