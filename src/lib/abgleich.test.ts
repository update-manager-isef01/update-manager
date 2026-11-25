// Automatische Tests für den BSI-Abgleich. Start: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { findeTreffer, produktAusTitel } from "./abgleich.ts";
import { leseMeldungen } from "./bsi.ts";
import { istFaellig } from "./status.ts";
import type { Eintrag, Meldung } from "./typen.ts";

function eintrag(hersteller: string, modell: string): Eintrag {
    return {
        id: "1",
        household_id: "h",
        art: "geraet",
        typ: "Router",
        hersteller: hersteller,
        modell: modell,
        version: "",
        auto_update: false,
        pruef_intervall_tage: 30,
        zuletzt_geprueft_am: null,
        erinnert_am: null,
        zustaendig: null,
    };
}

function meldung(titel: string): Meldung {
    return { id: "WID-1", titel: titel, link: "https://example.org", risiko: "hoch" };
}

test("Produktname wird aus dem Titel geholt", () => {
    assert.equal(
        produktAusTitel("[NEU] [hoch] Mozilla Firefox: Mehrere Schwachstellen"),
        "Mozilla Firefox"
    );
});

test("Hersteller und Modell passen: sicherer Treffer", () => {
    const treffer = findeTreffer(
        [eintrag("AVM", "FRITZ!Box 7590")],
        [meldung("[NEU] [hoch] AVM FRITZ!Box: Mehrere Schwachstellen")]
    );
    assert.equal(treffer.length, 1);
    assert.equal(treffer[0].sicher, true);
});

test("Nur das Modell passt: unsicherer Treffer (Rückfrage)", () => {
    const treffer = findeTreffer(
        [eintrag("Unbekannt", "Firefox")],
        [meldung("[NEU] [hoch] Mozilla Firefox: Mehrere Schwachstellen")]
    );
    assert.equal(treffer.length, 1);
    assert.equal(treffer[0].sicher, false);
});

test("Nur der Hersteller passt: kein Treffer (kein Fehlalarm)", () => {
    const treffer = findeTreffer(
        [eintrag("Microsoft", "Surface Pro")],
        [meldung("[NEU] [hoch] Microsoft OneNote: Schwachstelle")]
    );
    assert.equal(treffer.length, 0);
});

test("Teilwörter zählen nicht: Box passt nicht auf Xbox", () => {
    const treffer = findeTreffer(
        [eintrag("Irgendwer", "Box")],
        [meldung("[NEU] [mittel] Microsoft Xbox: Schwachstelle")]
    );
    assert.equal(treffer.length, 0);
});

test("Leerer Bestand: keine Treffer, kein Fehler", () => {
    assert.equal(findeTreffer([], [meldung("[NEU] [hoch] PostgreSQL: Lücke")]).length, 0);
});

test("Feed wird gelesen: Titel, Kennung, Risiko", () => {
    const xml = `<rss><channel><item>
        <title>[NEU] [hoch] Foo &amp; Bar: Lücke</title>
        <link>https://wid.cert-bund.de/portal/wid/securityadvisory?name=WID-SEC-2026-0001</link>
        <category>hoch</category>
    </item></channel></rss>`;
    const meldungen = leseMeldungen(xml);
    assert.equal(meldungen.length, 1);
    assert.equal(meldungen[0].id, "WID-SEC-2026-0001");
    assert.equal(meldungen[0].titel, "[NEU] [hoch] Foo & Bar: Lücke");
    assert.equal(meldungen[0].risiko, "hoch");
});

test("Kaputter Feed: leere Liste statt Absturz", () => {
    assert.equal(leseMeldungen("das ist kein Feed").length, 0);
});

test("Prüfung fällig: nie geprüft oder Intervall abgelaufen", () => {
    const nie = eintrag("AVM", "FRITZ!Box");
    assert.equal(istFaellig(nie, "2026-11-15"), true);

    const frisch = { ...nie, zuletzt_geprueft_am: "2026-11-01" };
    assert.equal(istFaellig(frisch, "2026-11-15"), false);

    const alt = { ...nie, zuletzt_geprueft_am: "2026-10-01" };
    assert.equal(istFaellig(alt, "2026-11-15"), true);
});
