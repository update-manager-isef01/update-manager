// Automatische Tests für die Anleitungen (Schritte, ihre Überschrift und die Sicherheitstipps). Start: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { schritte, schritteTitel, sicherheitstipps } from "./anleitungen.ts";
import type { Eintrag } from "./typen.ts";

// Ein Eintrag mit der Art (typ), um die es im Test geht.
function eintrag(typ: string): Eintrag {
    return {
        id: "1",
        household_id: "h",
        art: "geraet",
        typ: typ,
        hersteller: "Hersteller",
        modell: "Modell",
        version: "",
        auto_update: false,
        pruef_intervall_tage: 30,
        zuletzt_geprueft_am: null,
        erinnert_am: null,
        zustaendig: null,
    };
}

test("Schritte: „beim“ nur bei Arten, zu denen es passt", () => {
    assert.equal(schritteTitel(eintrag("Router")), "So geht’s beim Router");
    assert.equal(schritteTitel(eintrag(" Betriebssystem ")), "So geht’s beim Betriebssystem");
    // „beim Spielkonsole“ oder „beim App“ wäre falsch: dann nur „So geht’s“.
    assert.equal(schritteTitel(eintrag("Spielkonsole")), "So geht’s");
    assert.equal(schritteTitel(eintrag("App")), "So geht’s");
    assert.equal(schritteTitel(eintrag("Smartwatch")), "So geht’s");
    // Klein getippt: In der Überschrift steht trotzdem die richtige Schreibweise.
    assert.equal(schritteTitel(eintrag("router")), "So geht’s beim Router");
});

test("Schritte passen zur Art", () => {
    assert.equal(schritte(eintrag("Router"))[0].startsWith("Öffne die Oberfläche deines Routers"), true);
    assert.equal(schritte(eintrag("Handy"))[0], "Öffne die Einstellungen.");

    // Eine App wird im Store aktualisiert, nicht über ein Menü „Hilfe“.
    const app: Eintrag = { ...eintrag("App"), art: "anwendung" };
    assert.equal(schritte(app)[0].includes("App Store"), true);

    // Ein Programm bekommt die Schritte für Programme, auch wenn es als Gerät eingetragen ist.
    assert.equal(schritte({ ...eintrag("Programm"), art: "anwendung" })[0], "Öffne das Programm.");
    assert.equal(schritte(eintrag("Browser"))[0], "Öffne das Programm.");

    // Unbekannte Art eines Geräts: allgemeine Schritte.
    assert.equal(schritte(eintrag("Spielkonsole"))[0].startsWith("Schau in den Einstellungen"), true);
});

// MS 1 (F13): „Die Anwendung zeigt Sicherheitstipps je Gerätetyp, z. B. ‚Router: Standardpasswort ändern‘.“
test("Sicherheitstipps: Der Router bekommt den Tipp aus MS 1 (F13)", () => {
    const router = sicherheitstipps(eintrag("Router"));
    assert.equal(router.titel, "Sicherheitstipps für Router");
    assert.equal(router.tipps[0].startsWith("Ändere das Standardpasswort"), true);
    // Klein getippt oder mit Zusatz: dieselben Tipps.
    assert.deepEqual(sicherheitstipps(eintrag("router")), router);
    assert.deepEqual(sicherheitstipps(eintrag("WLAN-Router")), router);
});

test("Sicherheitstipps: Jede Art aus dem Formular hat eigene Tipps, zwei bis drei je Art (F13)", () => {
    // Die Vorschläge im Feld „Art“ (EintragFormular) und die Überschrift, die dazu gehört.
    const arten: [string, string][] = [
        ["Router", "Sicherheitstipps für Router"],
        ["Handy", "Sicherheitstipps für Handys und Tablets"],
        ["Tablet", "Sicherheitstipps für Handys und Tablets"],
        ["Computer", "Sicherheitstipps für Computer und Laptops"],
        ["Laptop", "Sicherheitstipps für Computer und Laptops"],
        ["Fernseher", "Sicherheitstipps für Fernseher"],
        ["Drucker", "Sicherheitstipps für Drucker"],
        ["Smart-Home-Gerät", "Sicherheitstipps für Smart-Home-Geräte"],
        ["Betriebssystem", "Sicherheitstipps für Betriebssysteme"],
        ["Browser", "Sicherheitstipps für Browser"],
        ["App", "Sicherheitstipps für Apps"],
    ];
    for (const [typ, titel] of arten) {
        const ergebnis = sicherheitstipps(eintrag(typ));
        assert.equal(ergebnis.titel, titel);
        assert.equal(ergebnis.tipps.length >= 2 && ergebnis.tipps.length <= 3, true, typ);
    }
    // Verschiedene Arten bekommen verschiedene Tipps.
    assert.notDeepEqual(sicherheitstipps(eintrag("Router")).tipps, sicherheitstipps(eintrag("Handy")).tipps);
    assert.notDeepEqual(sicherheitstipps(eintrag("Browser")).tipps, sicherheitstipps(eintrag("Betriebssystem")).tipps);

    // „Smart-TV“ ist ein Fernseher, kein Smart-Home-Gerät.
    assert.equal(sicherheitstipps(eintrag("Smart-TV")).titel, "Sicherheitstipps für Fernseher");

    // Andere Arten gehen nicht leer aus: allgemeine Tipps für Geräte und für Programme.
    assert.equal(sicherheitstipps(eintrag("Spielkonsole")).titel, "Sicherheitstipps für Geräte");
    assert.equal(sicherheitstipps(eintrag("Spielkonsole")).tipps.length, 3);
    assert.equal(sicherheitstipps({ ...eintrag("Programm"), art: "anwendung" }).titel, "Sicherheitstipps für Programme");
    assert.equal(sicherheitstipps({ ...eintrag("Messenger"), art: "anwendung" }).titel, "Sicherheitstipps für Programme");
});
