// Automatische Tests für Datum und Fälligkeit. Start: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { datumDeutsch, heute, tageSeit } from "./status.ts";

test("Heute ist der Tag in Deutschland, nicht der Tag in Weltzeit", () => {
    // 15.11. um 23:30 Uhr Weltzeit: In Deutschland (Winterzeit, eine Stunde voraus) ist schon der 16.11.
    assert.equal(heute(new Date("2026-11-15T23:30:00Z")), "2026-11-16");
    // 15.7. um 22:30 Uhr Weltzeit: In Deutschland (Sommerzeit, zwei Stunden voraus) ist schon der 16.7.
    assert.equal(heute(new Date("2026-07-15T22:30:00Z")), "2026-07-16");
    // Mittags ist es überall derselbe Tag.
    assert.equal(heute(new Date("2026-11-15T12:00:00Z")), "2026-11-15");
    // Ohne Angabe kommt ein Datum in der Form JJJJ-MM-TT heraus.
    assert.match(heute(), /^\d{4}-\d{2}-\d{2}$/);
});

test("Tage zwischen zwei Daten", () => {
    assert.equal(tageSeit("2026-11-15", "2026-11-15"), 0);
    assert.equal(tageSeit("2026-11-01", "2026-11-15"), 14);
    // Über die Zeitumstellung Ende Oktober hinweg bleibt es bei ganzen Tagen.
    assert.equal(tageSeit("2026-10-20", "2026-10-30"), 10);
});

test("Datum zum Lesen", () => {
    assert.equal(datumDeutsch(null), "noch nie");
    assert.equal(datumDeutsch("2026-11-15"), "15.11.2026");
    // Zeitpunkt aus dem Verlauf: vormittags derselbe Tag ...
    assert.equal(datumDeutsch("2026-10-15T09:30:00+00:00"), "15.10.2026");
    // ... spät abends in Weltzeit ist es in Deutschland schon der nächste Tag.
    assert.equal(datumDeutsch("2026-10-15T22:30:00+00:00"), "16.10.2026");
});
