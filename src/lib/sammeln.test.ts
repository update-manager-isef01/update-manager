// Automatische Tests für F8: höchstens eine Mail pro Person und Tag. Start: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { verteile, type Punkt } from "./sammeln.ts";
import type { Eintrag } from "./typen";

function eintrag(id: string, zustaendig: string | null = null): Eintrag {
    return {
        id: id,
        household_id: "h",
        art: "anwendung",
        typ: "Browser",
        hersteller: "Hersteller",
        modell: "Modell " + id,
        version: "",
        auto_update: false,
        pruef_intervall_tage: 30,
        zuletzt_geprueft_am: null,
        erinnert_am: null,
        zustaendig: zustaendig,
    };
}

const MAIL_VON = new Map([
    ["anna", "anna@beispiel.de"],
    ["ben", "ben@beispiel.de"],
]);

test("Sammelmail: Prüfung fällt weg, wenn derselbe Eintrag eine Warnung hat (N18)", () => {
    const punkte: Punkt[] = [
        { art: "pruefung", eintrag: eintrag("chrome") },
        { art: "warnung", eintrag: eintrag("chrome") },
        { art: "pruefung", eintrag: eintrag("firefox") },
    ];
    const proPerson = verteile(punkte, MAIL_VON);

    assert.equal(proPerson.size, 2);
    assert.deepEqual(
        proPerson.get("anna@beispiel.de")?.map((p) => `${p.eintrag.id} ${p.art}`),
        ["chrome warnung", "firefox pruefung"]
    );
    // Warnungen stehen vorn.
    assert.equal(proPerson.get("ben@beispiel.de")?.[0].art, "warnung");
});

test("Sammelmail: Zuständige Person bekommt ihre Punkte allein, die anderen nicht", () => {
    const punkte: Punkt[] = [
        { art: "warnung", eintrag: eintrag("router", "ben") },
        { art: "pruefung", eintrag: eintrag("drucker") },
    ];
    const proPerson = verteile(punkte, MAIL_VON);

    assert.deepEqual(
        proPerson.get("anna@beispiel.de")?.map((p) => p.eintrag.id),
        ["drucker"]
    );
    assert.deepEqual(
        proPerson.get("ben@beispiel.de")?.map((p) => p.eintrag.id),
        ["router", "drucker"]
    );
});

test("Sammelmail: Zuständige Person ohne Adresse (Konto gelöscht) heißt: an alle", () => {
    const proPerson = verteile([{ art: "warnung", eintrag: eintrag("tv", "weg") }], MAIL_VON);
    assert.equal(proPerson.size, 2);
});

test("Sammelmail: nichts zu tun, keine Mail", () => {
    assert.equal(verteile([], MAIL_VON).size, 0);
});
