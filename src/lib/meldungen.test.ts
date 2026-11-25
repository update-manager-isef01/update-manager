// Automatische Tests für die Rückmeldungen nach einer Aktion. Start: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { meldungText } from "./meldungen.ts";

test("Bekanntes Kürzel wird zu einem Satz", () => {
    assert.deepEqual(meldungText("gespeichert"), { art: "gut", text: "Gespeichert." });
    assert.equal(meldungText("fehler")?.art, "warnung");
});

test("Unbekanntes oder fehlendes Kürzel: keine Rückmeldung", () => {
    assert.equal(meldungText(undefined), undefined);
    assert.equal(meldungText(""), undefined);
    assert.equal(meldungText("gibt-es-nicht"), undefined);
    // Steht das Kürzel zweimal in der Adresse, kommt eine Liste an.
    assert.equal(meldungText(["gespeichert", "fehler"]), undefined);
    // Wörter, die jedes Objekt von Haus aus kennt, sind keine Kürzel.
    assert.equal(meldungText("constructor"), undefined);
    assert.equal(meldungText("toString"), undefined);
});
