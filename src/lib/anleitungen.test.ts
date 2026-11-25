// Automatische Tests für die Anleitungen (Überschrift über den Schritten). Start: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { schritte, schritteTitel } from "./anleitungen.ts";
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
