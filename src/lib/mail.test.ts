// Automatische Tests für den Namen eines Eintrags in E-Mails. Start: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { mailName } from "./mail.ts";
import { mailHtml } from "./mailvorlage.ts";

test("Name für E-Mails: normale Namen bleiben, wie sie sind", () => {
    assert.equal(mailName({ hersteller: "AVM", modell: "FRITZ!Box 7590" }), "AVM FRITZ!Box 7590");
    assert.equal(mailName({ hersteller: "Igor Pavlov", modell: "7-Zip" }), "Igor Pavlov 7-Zip");
    assert.equal(mailName({ hersteller: "Samsung", modell: "Galaxy S23+" }), "Samsung Galaxy S23+");
    assert.equal(mailName({ hersteller: "Mozilla", modell: "Firefox 132.0" }), "Mozilla Firefox 132.0");
    assert.equal(mailName({ hersteller: "Gerätebau Müller", modell: "Türöffner" }), "Gerätebau Müller Türöffner");
});

test("Name für E-Mails: kein Link, kein Zeilenumbruch, kein langer Text", () => {
    const name = mailName({
        hersteller: "Mozilla",
        modell: "Firefox: Update sofort laden unter https://evil.example/x?a=1",
    });
    assert.equal(name.includes("://"), false);
    assert.equal(name.includes("evil.example"), false);
    assert.equal(name.length <= 60, true);

    // Ein Zeilenumbruch im Betreff könnte der Mail fremde Kopfzeilen unterschieben.
    assert.equal(mailName({ hersteller: "A\nB", modell: "C\r\nD" }), "A B C D");
});

test("Vorlage: Text wird maskiert, Links nur mit https", () => {
    const html = mailHtml({
        art: "warnung",
        betreff: "Test",
        vorschau: "Test",
        titel: "<script>alert(1)</script> braucht ein Update.",
        text: "A & B",
        knopf: { text: "Zur Übersicht", adresse: "javascript:alert(1)" },
        quelle: "http://example.org",
    });
    assert.equal(html.includes("<script>"), false);
    assert.equal(html.includes("&lt;script&gt;"), true);
    assert.equal(html.includes("A &amp; B"), true);
    // Ein Link ohne https kommt gar nicht in die Mail.
    assert.equal(html.includes("javascript:"), false);
    assert.equal(html.includes("http://example.org"), false);
});
