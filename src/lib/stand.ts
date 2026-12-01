// Der Stand des Haushalts: Welche Leuchte hat jeder Eintrag, und was ist als Nächstes zu tun?
// Reine Rechnungen ohne Datenbank. Hier entstehen auch die Sätze für die Übersicht.
// Die Tests starten diese Datei direkt mit node, deshalb steht bei Importen die Endung ".ts".

import type { Eintrag, Stufe, Warnung } from "./typen";
import { datumDeutsch, heute, istFaellig } from "./status.ts";

// Alles, was die Seiten über den Haushalt wissen müssen.
export type Stand = {
    eintraege: Eintrag[];
    // Nur offene Warnungen: sichere (Warnung) und unsichere (Rückfrage).
    warnungen: Warnung[];
    // Die Leuchte jedes Eintrags, nachzuschlagen über die ID des Eintrags.
    stufen: Map<string, Stufe>;
    // Die Leuchte in der Wortmarke. "aus", solange nichts eingetragen ist.
    haushaltStufe: Stufe | "aus";
};

// Was der Kopf jeder Seite zeigt: "Anna · Familie Berger" und die Leuchte der Wortmarke.
export type Kopf = {
    name: string;
    haushalt: string;
    stufe: Stufe | "aus";
};

// Eine Aufgabe auf der Übersicht.
// Warnung und Rückfrage gehören zu einer Warnung aus der Datenbank,
// eine fällige Prüfung gehört nur zu einem Eintrag.
export type Aufgabe =
    | { art: "warnung" | "frage"; eintrag: Eintrag; warnung: Warnung }
    | { art: "faellig"; eintrag: Eintrag };

// ---------------------------------------------------------------------------
// Leuchten
// ---------------------------------------------------------------------------

// Die Stufen von "nichts zu tun" bis "sehr dringend".
// Diese Reihenfolge gilt überall: Leiste, Listen und die Leuchte der Wortmarke.
const DRINGLICHKEIT: Stufe[] = ["gut", "faellig", "frage", "warnung"];

// Wie dringend ist eine Stufe? 0 = aktuell, 1 = Prüfung fällig, 2 = Rückfrage, 3 = Warnung.
export function dringlichkeit(stufe: Stufe) {
    return DRINGLICHKEIT.indexOf(stufe);
}

// Die Leuchte eines Eintrags. Das Wichtigste gewinnt:
// Warnung vor Rückfrage vor fälliger Prüfung vor aktuell.
export function stufeVon(
    eintrag: Eintrag,
    warnungen: Warnung[],
    stichtag: string = heute()
): Stufe {
    // Nur die offenen Warnungen zu diesem Eintrag zählen.
    const eigene = warnungen.filter(
        (warnung) => warnung.eintrag_id === eintrag.id && warnung.status === "offen"
    );

    if (eigene.some((warnung) => warnung.sicher)) {
        return "warnung";
    }
    if (eigene.some((warnung) => !warnung.sicher)) {
        return "frage";
    }
    if (istFaellig(eintrag, stichtag)) {
        return "faellig";
    }
    return "gut";
}

// Die Leuchte des ganzen Haushalts: die dringendste Stufe aller Einträge.
// Ohne Einträge bleibt sie aus.
export function haushaltsStufe(stufen: Map<string, Stufe>): Stufe | "aus" {
    if (stufen.size === 0) {
        return "aus";
    }

    let ergebnis: Stufe = "gut";
    for (const stufe of stufen.values()) {
        if (dringlichkeit(stufe) > dringlichkeit(ergebnis)) {
            ergebnis = stufe;
        }
    }
    return ergebnis;
}

// Rechnet aus den geladenen Daten den Stand aus.
// stichtag: der Tag, für den gerechnet wird (sonst heute). Vorschau und Tests
// geben ein festes Datum mit, damit immer dasselbe herauskommt.
export function berechneStand(
    eintraege: Eintrag[],
    warnungen: Warnung[],
    stichtag: string = heute()
): Stand {
    // Nur offene Warnungen, die zu einem vorhandenen Eintrag gehören.
    const ids = new Set(eintraege.map((eintrag) => eintrag.id));
    const offene = warnungen.filter(
        (warnung) => warnung.status === "offen" && ids.has(warnung.eintrag_id)
    );

    const stufen = new Map<string, Stufe>();
    for (const eintrag of eintraege) {
        stufen.set(eintrag.id, stufeVon(eintrag, offene, stichtag));
    }

    return {
        eintraege: eintraege,
        warnungen: offene,
        stufen: stufen,
        haushaltStufe: haushaltsStufe(stufen),
    };
}

// ---------------------------------------------------------------------------
// Aufgaben
// ---------------------------------------------------------------------------

// Die Risiko-Stufen des BSI, die gefährlichste zuerst.
const RISIKEN = ["kritisch", "hoch", "mittel", "niedrig"];

// Platz eines Risikos in dieser Liste. Unbekannte Werte kommen ans Ende.
function risikoRang(risiko: string) {
    const rang = RISIKEN.indexOf(risiko.trim().toLowerCase());
    if (rang === -1) {
        return RISIKEN.length;
    }
    return rang;
}

// Vergleich für fällige Prüfungen: nie geprüft zuerst, dann die älteste Prüfung.
// Ein Datum wie "2026-08-02" lässt sich wie ein Wort vergleichen.
function nachLetzterPruefung(a: Eintrag, b: Eintrag) {
    const datumA = a.zuletzt_geprueft_am ?? ""; // "" = nie geprüft, steht vor jedem Datum
    const datumB = b.zuletzt_geprueft_am ?? "";
    if (datumA < datumB) {
        return -1;
    }
    if (datumA > datumB) {
        return 1;
    }
    return 0;
}

// Alle offenen Aufgaben, das Wichtigste zuerst. Die erste ist „Als Nächstes“.
//   1. Warnungen: nach Risiko (kritisch, hoch, mittel, niedrig), dann die neueste zuerst
//   2. Rückfragen: die neueste zuerst
//   3. Fällige Prüfungen: nie geprüft zuerst, dann die älteste Prüfung
// "Die neueste zuerst" ist die Reihenfolge, in der holeStand() die Warnungen lädt.
// sort() ändert bei gleichem Risiko nichts an dieser Reihenfolge.
// Pro Eintrag gibt es höchstens eine Aufgabe, und zwar die erste in dieser Reihenfolge.
// Über die Tage kommen zu einem Eintrag oft mehrere Meldungen zusammen (Chrome fast jede
// Woche). Ein Update schließt aber auch die älteren Lücken, also reicht eine Aufgabe.
export function aufgaben(stand: Stand): Aufgabe[] {
    const eintragNachId = new Map(stand.eintraege.map((eintrag) => [eintrag.id, eintrag]));
    const liste: Aufgabe[] = [];
    // IDs der Einträge, die schon eine Aufgabe in der Liste haben.
    const schonDabei = new Set<string>();

    // 1. Warnungen (filter macht eine neue Liste, sort ändert also nicht stand.warnungen)
    const sichere = stand.warnungen
        .filter((warnung) => warnung.sicher)
        .sort((a, b) => risikoRang(a.risiko) - risikoRang(b.risiko));

    for (const warnung of sichere) {
        const eintrag = eintragNachId.get(warnung.eintrag_id);
        if (eintrag && !schonDabei.has(eintrag.id)) {
            schonDabei.add(eintrag.id);
            liste.push({ art: "warnung", eintrag: eintrag, warnung: warnung });
        }
    }

    // 2. Rückfragen. Hat ein Eintrag schon eine Warnung, fällt seine Rückfrage weg:
    //    "Update ist eingespielt" erledigt sie mit (siehe warnungBeantworten in aktionen.ts).
    for (const warnung of stand.warnungen) {
        const eintrag = eintragNachId.get(warnung.eintrag_id);
        if (!warnung.sicher && eintrag && !schonDabei.has(eintrag.id)) {
            schonDabei.add(eintrag.id);
            liste.push({ art: "frage", eintrag: eintrag, warnung: warnung });
        }
    }

    // 3. Fällige Prüfungen. Hat ein Eintrag schon eine Warnung oder Rückfrage,
    //    ist seine Stufe nicht "faellig": Dann steht er oben schon einmal.
    const faellige = stand.eintraege
        .filter((eintrag) => stand.stufen.get(eintrag.id) === "faellig")
        .sort(nachLetzterPruefung);

    for (const eintrag of faellige) {
        liste.push({ art: "faellig", eintrag: eintrag });
    }

    return liste;
}

// ---------------------------------------------------------------------------
// Sätze (alles als Text; Ziffern macht die Oberfläche mit mitZahlen() schön)
// ---------------------------------------------------------------------------

const ZAHLWOERTER = [
    "null", "ein", "zwei", "drei", "vier", "fünf", "sechs",
    "sieben", "acht", "neun", "zehn", "elf", "zwölf",
];

// Erster Buchstabe groß, für den Anfang eines Satzes.
function grossAnfang(text: string) {
    return text.charAt(0).toUpperCase() + text.slice(1);
}

// Zahlen bis zwölf als Wort, größere als Ziffern: 2 -> "zwei", 13 -> "13".
// gross: großer Anfangsbuchstabe ("Zwei").
// weiblich: 1 wird zu "eine" ("eine Frage"), sonst zu "ein" ("ein Gerät").
export function zahlwort(
    n: number,
    optionen: { gross?: boolean; weiblich?: boolean } = {}
) {
    let wort = String(n);
    if (Number.isInteger(n) && n >= 0 && n <= 12) {
        wort = ZAHLWOERTER[n];
    }
    if (n === 1 && optionen.weiblich) {
        wort = "eine";
    }
    if (optionen.gross) {
        wort = grossAnfang(wort);
    }
    return wort;
}

// Kurzer Name für die Leiste und den Lagesatz: nur das Modell
// ("FRITZ!Box 7590", "Firefox"). Fehlt es, steht der Hersteller da.
export function kurzname(eintrag: Eintrag) {
    return eintrag.modell.trim() || eintrag.hersteller.trim();
}

// Ein Satz zu einem Eintrag für die Listen, zum Beispiel
//   "Router, Version 8.02. Noch nie geprüft."
//   "Handy, Version Android 14. Aktualisiert sich von selbst. Zuletzt geprüft am 01.11.2026."
export function eintragSatz(eintrag: Eintrag) {
    // Die Art ist Pflicht im Formular. Nur zur Sicherheit gibt es einen Ersatz.
    let satz = eintrag.typ.trim() || (eintrag.art === "anwendung" ? "Programm" : "Gerät");

    if (eintrag.version.trim()) {
        satz += `, Version ${eintrag.version.trim()}`;
    }
    satz += ".";

    if (eintrag.auto_update) {
        satz += " Aktualisiert sich von selbst.";
    }

    if (eintrag.zuletzt_geprueft_am) {
        satz += ` Zuletzt geprüft am ${datumDeutsch(eintrag.zuletzt_geprueft_am)}.`;
    } else {
        satz += " Noch nie geprüft.";
    }

    return satz;
}

// Die Überschrift (H1) der Übersicht: Was ist als Nächstes zu tun?
// Es zählt nur die wichtigste Art von Aufgaben: Warnungen, sonst Fragen, sonst Prüfungen.
export function lagesatz(stand: Stand) {
    if (stand.eintraege.length === 0) {
        return "Trag dein erstes Gerät ein.";
    }

    const liste = aufgaben(stand);
    const warnungen = liste.filter((aufgabe) => aufgabe.art === "warnung");
    const fragen = liste.filter((aufgabe) => aufgabe.art === "frage");
    const faellige = liste.filter((aufgabe) => aufgabe.art === "faellig");

    if (warnungen.length === 1) {
        return `${kurzname(warnungen[0].eintrag)} ist möglicherweise betroffen.`;
    }
    if (warnungen.length > 1) {
        return `${zahlwort(warnungen.length, { gross: true })} Warnungen sind offen.`;
    }
    if (fragen.length === 1) {
        return "Eine Frage wartet auf dich.";
    }
    if (fragen.length > 1) {
        return `${zahlwort(fragen.length, { gross: true })} Fragen warten auf dich.`;
    }
    if (faellige.length === 1) {
        return `${kurzname(faellige[0].eintrag)} wartet auf eine Prüfung.`;
    }
    if (faellige.length > 1) {
        return `${zahlwort(faellige.length, { gross: true })} Prüfungen sind fällig.`;
    }
    return "Nichts ist offen.";
}

// F7: Was Grün heißt und was nicht. Steht auf der Übersicht immer unter der Haushaltsleiste.
export const GRUEN_HINWEIS =
    "Grün heißt: Das BSI hat keine Lücke gemeldet, die die App deinem Eintrag zuordnen konnte, und keine Prüfung ist fällig. " +
    "Grün heißt nicht, dass die neueste Version installiert ist. Es kann auch sein, dass die App eine Meldung nicht zuordnen konnte, " +
    "zum Beispiel weil das BSI dein Gerät anders nennt.";

// Der Text unter der H1, zum Beispiel
//   "5 von 6 Geräten und Programmen ohne offenen Sicherheitshinweis. Zwei Prüfungen sind fällig."
// Satz 1 (F14): wie viele Einträge keine offene Warnung haben, wie im Beispiel aus MS 1.
// Satz 2: nur das, was der Lagesatz (H1) noch nicht nennt, verbunden mit ", und".
export function lagebericht(stand: Stand) {
    const gesamt = stand.eintraege.length;

    if (gesamt === 0) {
        return "Dann behält die App für dich im Blick, ob es Updates gibt und ob das BSI vor einer Sicherheitslücke warnt.";
    }

    const aktuell = stand.eintraege.filter(
        (eintrag) => stand.stufen.get(eintrag.id) === "gut"
    ).length;
    const ohneWarnung = stand.eintraege.filter(
        (eintrag) => !stand.warnungen.some((warnung) => warnung.eintrag_id === eintrag.id)
    ).length;

    // Alles grün: dann gibt es auch keine Aufgaben.
    if (aktuell === gesamt) {
        // Bewusst nicht „aktuell“: Die App kennt die neueste Version nicht (F7, siehe GRUEN_HINWEIS).
        const wer =
            gesamt === 1 ? kurzname(stand.eintraege[0]) : `alle ${gesamt} Geräte und Programme`;
        return `Für ${wer} gibt es keinen offenen Hinweis und keine fällige Prüfung. Die App schaut jeden Tag nach, ob das BSI vor neuen Lücken warnt.`;
    }

    // Satz 1. Bei nur einem Eintrag fällt er weg: Den nennt der Lagesatz schon.
    let satz1 = "";
    if (gesamt > 1) {
        satz1 = `${ohneWarnung} von ${gesamt} Geräten und Programmen ohne offenen Sicherheitshinweis.`;
    }

    // Satz 2
    const liste = aufgaben(stand);
    const warnungen = liste.filter((aufgabe) => aufgabe.art === "warnung").length;
    const fragen = liste.filter((aufgabe) => aufgabe.art === "frage").length;
    const faellige = liste.filter((aufgabe) => aufgabe.art === "faellig").length;

    const teile: string[] = [];
    // Fragen nennt der Lagesatz nur, wenn es keine Warnung gibt.
    if (warnungen > 0 && fragen > 0) {
        teile.push(
            fragen === 1
                ? "eine Frage wartet auf dich"
                : `${zahlwort(fragen)} Fragen warten auf dich`
        );
    }
    // Prüfungen nennt der Lagesatz nur, wenn es weder Warnung noch Frage gibt.
    if ((warnungen > 0 || fragen > 0) && faellige > 0) {
        teile.push(
            faellige === 1
                ? "eine Prüfung ist fällig"
                : `${zahlwort(faellige)} Prüfungen sind fällig`
        );
    }

    let satz2 = "";
    if (teile.length > 0) {
        satz2 = grossAnfang(teile.join(", und ")) + ".";
    }

    return [satz1, satz2].filter((satz) => satz !== "").join(" ");
}

// Entfernt die Marken am Anfang eines BSI-Titels:
// "[UPDATE] [hoch] Mozilla Firefox: Mehrere Schwachstellen" -> "Mozilla Firefox: Mehrere Schwachstellen".
export function titelBereinigt(titel: string) {
    let rest = titel.trim();

    while (rest.startsWith("[")) {
        const ende = rest.indexOf("]");
        if (ende === -1) {
            break;
        }
        rest = rest.slice(ende + 1).trim();
    }

    // Besteht der Titel nur aus Marken, bleibt er, wie er war.
    return rest || titel.trim();
}

// ---------------------------------------------------------------------------
// Nächste Prüfung
// ---------------------------------------------------------------------------

const TAG_IN_MS = 24 * 60 * 60 * 1000;

// Datum auf Deutsch in deutscher Zeit, zum Beispiel "27.11.2026".
const DATUM_DEUTSCH = new Intl.DateTimeFormat("de-DE", {
    timeZone: "Europe/Berlin",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
});

// Wann ist die nächste Prüfung fällig, und bei welchem Eintrag?
// Nächste Prüfung = letzte Prüfung + Intervall. Zurück kommt das früheste Datum,
// zum Beispiel { datum: "27.11.2026", eintrag: Windows 11 }, oder null.
// Einträge, die noch nie geprüft wurden, sind schon fällig und zählen hier nicht.
export function naechstePruefung(
    eintraege: Eintrag[]
): { datum: string; eintrag: Eintrag } | null {
    let naechste: { zeit: number; eintrag: Eintrag } | null = null;

    for (const eintrag of eintraege) {
        if (!eintrag.zuletzt_geprueft_am) {
            continue;
        }

        // Mittags (UTC) gerechnet: So verschiebt die Zeitumstellung den Tag nicht.
        const geprueft = new Date(`${eintrag.zuletzt_geprueft_am.slice(0, 10)}T12:00:00Z`);
        const zeit = geprueft.getTime() + eintrag.pruef_intervall_tage * TAG_IN_MS;

        if (naechste === null || zeit < naechste.zeit) {
            naechste = { zeit: zeit, eintrag: eintrag };
        }
    }

    if (naechste === null) {
        return null;
    }

    return {
        datum: DATUM_DEUTSCH.format(new Date(naechste.zeit)),
        eintrag: naechste.eintrag,
    };
}
