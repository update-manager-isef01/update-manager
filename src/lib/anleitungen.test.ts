// Automatische Tests für die Anleitungen (Überschrift über den Schritten). Start: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { schritteTitel } from "./anleitungen.ts";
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
});
