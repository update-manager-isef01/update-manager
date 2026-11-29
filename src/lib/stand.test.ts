// Automatische Tests für den Stand des Haushalts (Leuchten, Aufgaben, Sätze). Start: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import {
    aufgaben,
    berechneStand,
    eintragSatz,
    haushaltsStufe,
    kurzname,
    lagebericht,
    lagesatz,
    naechstePruefung,
    stufeVon,
    titelBereinigt,
    zahlwort,
} from "./stand.ts";
import type { Eintrag, Stufe, Warnung } from "./typen.ts";

// Alle Tests rechnen mit demselben Tag, damit immer dasselbe herauskommt.
const STICHTAG = "2026-11-15";

// Ein Eintrag, der am Stichtag aktuell ist. "felder" überschreibt einzelne Werte.
function eintrag(id: string, felder: Partial<Eintrag> = {}): Eintrag {
    return {
        id: id,
        household_id: "h",
        art: "geraet",
        typ: "Router",
        hersteller: "Hersteller",
        modell: "Modell " + id,
        version: "",
        auto_update: false,
        pruef_intervall_tage: 30,
        zuletzt_geprueft_am: "2026-11-10",
        erinnert_am: null,
        zustaendig: null,
        ...felder,
    };
}

// Eine offene, sichere Warnung zu einem Eintrag.
function warnung(id: string, eintragId: string, felder: Partial<Warnung> = {}): Warnung {
    return {
        id: id,
        household_id: "h",
        eintrag_id: eintragId,
        meldung_id: "WID-SEC-2026-" + id,
        titel: "[NEU] [hoch] Produkt: Schwachstelle",
        link: "https://example.org",
        risiko: "hoch",
        sicher: true,
        status: "offen",
        ...felder,
    };
}

// Der Haushalt aus dem Entwurf (Familie Berger), sortiert nach Hersteller.
function familieBerger() {
    const eintraege = [
        eintrag("fritzbox", { hersteller: "AVM", modell: "FRITZ!Box 7590", version: "8.02", zuletzt_geprueft_am: null }),
        eintrag("drucker", { typ: "Drucker", hersteller: "HP", modell: "DeskJet 2720", pruef_intervall_tage: 90, zuletzt_geprueft_am: "2026-08-02" }),
        eintrag("windows", { art: "anwendung", typ: "Betriebssystem", hersteller: "Microsoft", modell: "Windows 11", version: "24H2", zuletzt_geprueft_am: "2026-10-28" }),
        eintrag("firefox", { art: "anwendung", typ: "Browser", hersteller: "Mozilla", modell: "Firefox", version: "132.0", pruef_intervall_tage: 90, zuletzt_geprueft_am: "2026-10-12" }),
        eintrag("handy", { typ: "Handy", hersteller: "Samsung", modell: "Galaxy S23", version: "Android 14", auto_update: true, zuletzt_geprueft_am: "2026-11-01" }),
        eintrag("fernseher", { typ: "Fernseher", hersteller: "Samsung", modell: "Smart TV", pruef_intervall_tage: 90, zuletzt_geprueft_am: "2026-11-03" }),
    ];
    const warnungen = [
        warnung("4515", "firefox", { risiko: "hoch", sicher: true }),
        warnung("4467", "fernseher", { risiko: "mittel", sicher: false }),
    ];
    return berechneStand(eintraege, warnungen, STICHTAG);
}

// Kurzform der Aufgaben zum Vergleichen: "art:eintrag".
function kurz(stand: ReturnType<typeof berechneStand>) {
    return aufgaben(stand).map((aufgabe) => `${aufgabe.art}:${aufgabe.eintrag.id}`);
}

test("Leuchte: Warnung vor Rückfrage vor fälliger Prüfung vor aktuell", () => {
    const faellig = eintrag("1", { zuletzt_geprueft_am: null });

    assert.equal(stufeVon(eintrag("1"), [], STICHTAG), "gut");
    assert.equal(stufeVon(faellig, [], STICHTAG), "faellig");
    assert.equal(stufeVon(faellig, [warnung("a", "1", { sicher: false })], STICHTAG), "frage");
    assert.equal(
        stufeVon(faellig, [warnung("a", "1", { sicher: false }), warnung("b", "1")], STICHTAG),
        "warnung"
    );
    // Eine Warnung zu einem anderen Eintrag ändert nichts.
    assert.equal(stufeVon(eintrag("1"), [warnung("a", "2")], STICHTAG), "gut");
});

test("Erledigte und ausgeblendete Warnungen zählen nicht", () => {
    const stand = berechneStand(
        [eintrag("1")],
        [
            warnung("a", "1", { status: "erledigt" }),
            warnung("b", "1", { status: "betrifft_nicht", sicher: false }),
        ],
        STICHTAG
    );
    assert.equal(stand.stufen.get("1"), "gut");
    assert.equal(stand.warnungen.length, 0);
    assert.equal(lagesatz(stand), "Alles ist aktuell.");
});

test("Leuchte des Haushalts: die dringendste Stufe, ohne Einträge aus", () => {
    assert.equal(haushaltsStufe(new Map<string, Stufe>()), "aus");
    assert.equal(haushaltsStufe(new Map<string, Stufe>([["1", "gut"], ["2", "gut"]])), "gut");
    assert.equal(
        haushaltsStufe(new Map<string, Stufe>([["1", "gut"], ["2", "frage"], ["3", "faellig"]])),
        "frage"
    );
    assert.equal(haushaltsStufe(familieBerger().stufen), "warnung");
});

test("Leerer Haushalt: Leuchte aus, keine Aufgaben, Einladung zum Eintragen", () => {
    const stand = berechneStand([], [], STICHTAG);
    assert.equal(stand.haushaltStufe, "aus");
    assert.deepEqual(aufgaben(stand), []);
    assert.equal(lagesatz(stand), "Trag dein erstes Gerät ein.");
    assert.equal(
        lagebericht(stand),
        "Dann behält die App für dich im Blick, ob es Updates gibt und ob das BSI vor einer Sicherheitslücke warnt."
    );
    assert.equal(naechstePruefung(stand.eintraege), null);
});

test("Alles aktuell: grüne Leuchte, keine Aufgaben, ruhiger Lagebericht", () => {
    const stand = berechneStand(
        [eintrag("1"), eintrag("2"), eintrag("3"), eintrag("4"), eintrag("5"), eintrag("6")],
        [],
        STICHTAG
    );
    assert.equal(stand.haushaltStufe, "gut");
    assert.deepEqual(aufgaben(stand), []);
    assert.equal(lagesatz(stand), "Alles ist aktuell.");
    assert.equal(
        lagebericht(stand),
        "Für alle 6 Geräte und Programme gibt es keinen offenen Hinweis und keine fällige Prüfung. " +
            "Ob überall die neueste Version installiert ist, kann die App nicht sehen. Sie schaut jeden Tag nach, ob das BSI vor neuen Lücken warnt."
    );
});

test("Familie Berger: Sätze und Aufgaben wie im Entwurf", () => {
    const stand = familieBerger();
    assert.equal(lagesatz(stand), "Firefox ist möglicherweise betroffen.");
    assert.equal(
        lagebericht(stand),
        "2 von 6 Geräten und Programmen sind aktuell. " +
            "Eine Frage wartet auf dich, und zwei Prüfungen sind fällig."
    );
    assert.deepEqual(kurz(stand), [
        "warnung:firefox",
        "frage:fernseher",
        "faellig:fritzbox",
        "faellig:drucker",
    ]);
});

test("Aktuell zählt keinen Eintrag mit offener Rückfrage", () => {
    const stand = berechneStand(
        [eintrag("1"), eintrag("2")],
        [warnung("a", "2", { sicher: false })],
        STICHTAG
    );
    assert.equal(stand.stufen.get("2"), "frage");
    assert.equal(lagesatz(stand), "Eine Frage wartet auf dich.");
    // Einzahl: "1 von 2 ... ist aktuell". Die Frage steht schon in der Überschrift.
    assert.equal(lagebericht(stand), "1 von 2 Geräten und Programmen ist aktuell.");
});

test("Lagesatz: Einzahl und Mehrzahl, das Wichtigste zuerst", () => {
    const eins = eintrag("1", { modell: "FRITZ!Box 7590" });
    const zwei = eintrag("2", { modell: "Firefox" });
    const nieGeprueft = { zuletzt_geprueft_am: null };

    // Warnungen
    assert.equal(
        lagesatz(berechneStand([eins, zwei], [warnung("a", "2")], STICHTAG)),
        "Firefox ist möglicherweise betroffen."
    );
    assert.equal(
        lagesatz(berechneStand([eins, zwei], [warnung("a", "1"), warnung("b", "2")], STICHTAG)),
        "Zwei Warnungen sind offen."
    );
    // Rückfragen
    assert.equal(
        lagesatz(
            berechneStand(
                [eins, zwei],
                [warnung("a", "1", { sicher: false }), warnung("b", "2", { sicher: false })],
                STICHTAG
            )
        ),
        "Zwei Fragen warten auf dich."
    );
    // Fällige Prüfungen
    assert.equal(
        lagesatz(berechneStand([{ ...eins, ...nieGeprueft }, zwei], [], STICHTAG)),
        "FRITZ!Box 7590 wartet auf eine Prüfung."
    );
    assert.equal(
        lagesatz(berechneStand([{ ...eins, ...nieGeprueft }, { ...zwei, ...nieGeprueft }], [], STICHTAG)),
        "Zwei Prüfungen sind fällig."
    );
});

test("Lagebericht nennt nur, was die Überschrift nicht nennt", () => {
    // Warnung (in der Überschrift) und eine fällige Prüfung (im Lagebericht).
    const stand = berechneStand(
        [eintrag("1", { modell: "Firefox" }), eintrag("2", { zuletzt_geprueft_am: null }), eintrag("3")],
        [warnung("a", "1")],
        STICHTAG
    );
    assert.equal(lagesatz(stand), "Firefox ist möglicherweise betroffen.");
    assert.equal(
        lagebericht(stand),
        "1 von 3 Geräten und Programmen ist aktuell. Eine Prüfung ist fällig."
    );

    // Nur fällige Prüfungen: Die stehen schon in der Überschrift.
    const nurPruefungen = berechneStand(
        [eintrag("1", { zuletzt_geprueft_am: null }), eintrag("2", { zuletzt_geprueft_am: null })],
        [],
        STICHTAG
    );
    assert.equal(lagesatz(nurPruefungen), "Zwei Prüfungen sind fällig.");
    assert.equal(lagebericht(nurPruefungen), "0 von 2 Geräten und Programmen sind aktuell.");
});

test("Nur ein Eintrag: kein „1 von 1“", () => {
    const aktuell = berechneStand([eintrag("1", { modell: "Firefox" })], [], STICHTAG);
    assert.equal(
        lagebericht(aktuell),
        "Für Firefox gibt es keinen offenen Hinweis und keine fällige Prüfung. " +
            "Ob überall die neueste Version installiert ist, kann die App nicht sehen. Sie schaut jeden Tag nach, ob das BSI vor neuen Lücken warnt."
    );

    // Satz 1 fällt weg. Die Rückfrage zum selben Eintrag ist keine eigene Aufgabe
    // (das Update erledigt sie mit), also bleibt der Lagebericht leer.
    const mitWarnung = berechneStand(
        [eintrag("1", { modell: "Firefox" })],
        [warnung("a", "1"), warnung("b", "1", { sicher: false })],
        STICHTAG
    );
    assert.equal(lagesatz(mitWarnung), "Firefox ist möglicherweise betroffen.");
    assert.equal(lagebericht(mitWarnung), "");
});

test("Aufgaben: Warnungen nach Risiko, dann Rückfragen, dann fällige Prüfungen", () => {
    const eintraege = [
        eintrag("router"),
        eintrag("handy"),
        eintrag("tablet"),
        eintrag("nas"),
        eintrag("kamera"),
        eintrag("konsole"),
        eintrag("drucker", { zuletzt_geprueft_am: "2026-01-10" }),
        eintrag("fernseher", { zuletzt_geprueft_am: null }),
        eintrag("laptop", { zuletzt_geprueft_am: "2025-12-01" }),
    ];
    // Reihenfolge wie aus der Datenbank: die neueste Warnung zuerst. Jede gehört zu einem
    // anderen Eintrag (pro Eintrag gibt es nur eine Aufgabe, siehe nächster Test).
    const warnungen = [
        warnung("neu-hoch", "router", { risiko: "hoch" }),
        warnung("frage-neu", "kamera", { sicher: false }),
        warnung("alt-kritisch", "handy", { risiko: "kritisch" }),
        warnung("alt-hoch", "tablet", { risiko: "Hoch" }),
        warnung("niedrig", "nas", { risiko: "niedrig" }),
        warnung("frage-alt", "konsole", { sicher: false }),
    ];
    const liste = aufgaben(berechneStand(eintraege, warnungen, STICHTAG));

    assert.deepEqual(
        liste.map((aufgabe) => (aufgabe.art === "faellig" ? aufgabe.eintrag.id : aufgabe.warnung.id)),
        [
            "alt-kritisch", // kritisch vor hoch, auch wenn älter
            "neu-hoch", // gleiches Risiko: die neueste zuerst
            "alt-hoch",
            "niedrig",
            "frage-neu",
            "frage-alt",
            "fernseher", // nie geprüft zuerst
            "laptop", // dann die älteste Prüfung
            "drucker",
        ]
    );
    assert.equal(liste[0].art, "warnung");
});

test("Aufgaben: pro Eintrag nur eine, die erste in der Reihenfolge", () => {
    // Chrome hat über die Wochen drei Warnungen und eine Rückfrage gesammelt,
    // der Router zwei Rückfragen. Reihenfolge wie aus der Datenbank: die neueste zuerst.
    const stand = berechneStand(
        [eintrag("chrome", { modell: "Chrome" }), eintrag("router")],
        [
            warnung("neu", "chrome"),
            warnung("frage", "chrome", { sicher: false }),
            warnung("mitte", "chrome"),
            warnung("alt", "chrome"),
            warnung("router-neu", "router", { sicher: false }),
            warnung("router-alt", "router", { sicher: false }),
        ],
        STICHTAG
    );
    assert.deepEqual(
        aufgaben(stand).map((aufgabe) => (aufgabe.art === "faellig" ? aufgabe.eintrag.id : aufgabe.warnung.id)),
        ["neu", "router-neu"]
    );
    assert.equal(lagesatz(stand), "Chrome ist möglicherweise betroffen.");
    assert.equal(
        lagebericht(stand),
        "0 von 2 Geräten und Programmen sind aktuell. Eine Frage wartet auf dich."
    );
});

test("Fällige Prüfung bei einem Eintrag mit Warnung steht nicht doppelt da", () => {
    const stand = berechneStand(
        [eintrag("1", { zuletzt_geprueft_am: null }), eintrag("2")],
        [warnung("a", "1")],
        STICHTAG
    );
    assert.deepEqual(kurz(stand), ["warnung:1"]);
    assert.equal(lagebericht(stand), "1 von 2 Geräten und Programmen ist aktuell.");
});

test("Satz zu einem Eintrag", () => {
    assert.equal(
        eintragSatz(eintrag("1", { typ: "Router", version: "8.02", zuletzt_geprueft_am: null })),
        "Router, Version 8.02. Noch nie geprüft."
    );
    assert.equal(
        eintragSatz(eintrag("2", { typ: "Drucker", zuletzt_geprueft_am: "2026-08-02" })),
        "Drucker. Zuletzt geprüft am 02.08.2026."
    );
    assert.equal(
        eintragSatz(
            eintrag("3", {
                typ: "Handy",
                version: "Android 14",
                auto_update: true,
                zuletzt_geprueft_am: "2026-11-01",
            })
        ),
        "Handy, Version Android 14. Aktualisiert sich von selbst. Zuletzt geprüft am 01.11.2026."
    );
});

test("Kurzname ist das Modell", () => {
    assert.equal(kurzname(eintrag("1", { hersteller: "AVM", modell: "FRITZ!Box 7590" })), "FRITZ!Box 7590");
    assert.equal(kurzname(eintrag("2", { hersteller: "HP", modell: " " })), "HP");
});

test("Zahlen bis zwölf als Wort", () => {
    assert.equal(zahlwort(1, { gross: true, weiblich: true }), "Eine");
    assert.equal(zahlwort(1), "ein");
    assert.equal(zahlwort(2), "zwei");
    assert.equal(zahlwort(3, { gross: true }), "Drei");
    assert.equal(zahlwort(12), "zwölf");
    assert.equal(zahlwort(13, { gross: true }), "13");
});

test("Titel ohne Marken am Anfang", () => {
    assert.equal(
        titelBereinigt("[UPDATE] [hoch] Mozilla Firefox und Thunderbird: Mehrere Schwachstellen"),
        "Mozilla Firefox und Thunderbird: Mehrere Schwachstellen"
    );
    assert.equal(titelBereinigt("[NEU]Samsung SmartThings: Schwachstelle"), "Samsung SmartThings: Schwachstelle");
    // Klammern mitten im Titel bleiben stehen.
    assert.equal(titelBereinigt("Foo [Bar]: Lücke"), "Foo [Bar]: Lücke");
    // Nur Marken: Der Titel bleibt, wie er war.
    assert.equal(titelBereinigt("[NEU] [hoch]"), "[NEU] [hoch]");
});

test("Nächste Prüfung: das früheste Datum, nie geprüfte zählen nicht", () => {
    const windows = eintrag("windows", { zuletzt_geprueft_am: "2026-10-28", pruef_intervall_tage: 30 });
    const handy = eintrag("handy", { zuletzt_geprueft_am: "2026-11-01", pruef_intervall_tage: 30 });
    const neu = eintrag("neu", { zuletzt_geprueft_am: null });

    const naechste = naechstePruefung([handy, neu, windows]);
    assert.equal(naechste?.datum, "27.11.2026");
    assert.equal(naechste?.eintrag.id, "windows");

    // Über den Jahreswechsel und mit 90 Tagen.
    const drucker = eintrag("drucker", { zuletzt_geprueft_am: "2026-11-10", pruef_intervall_tage: 90 });
    assert.equal(naechstePruefung([drucker])?.datum, "08.02.2027");

    assert.equal(naechstePruefung([neu]), null);
});
