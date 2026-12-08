// Automatische Tests für den BSI-Abgleich. Start: npm test
// Viele Titel stammen aus dem Bürger-CERT-Feed des BSI (abgerufen am 25.11.2026). Die Gegenbeispiele sind ausgedacht.
import { test } from "node:test";
import assert from "node:assert/strict";
import { findeTreffer, produktAusTitel } from "./abgleich.ts";
import { istSeiteDesBsi, leseMeldungen } from "./bsi.ts";
import { istFaellig } from "./status.ts";
import type { Eintrag, Meldung } from "./typen.ts";

function eintrag(hersteller: string, modell: string, typ: string = "Router", id: string = "1"): Eintrag {
    return {
        id: id,
        household_id: "h",
        art: "geraet",
        typ: typ,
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

// Dasselbe als Programm statt als Gerät.
function programm(hersteller: string, modell: string, typ: string = "Programm"): Eintrag {
    return { ...eintrag(hersteller, modell, typ), art: "anwendung" };
}

function meldung(titel: string, datum: string = "2026-11-01T00:00:00.000Z", id: string = "WID-1"): Meldung {
    return { id: id, titel: titel, link: "https://example.org", risiko: "", datum: datum };
}

// Kurzform: Gibt es einen Treffer, und ist er sicher?
function ergebnis(e: Eintrag, titel: string) {
    const treffer = findeTreffer([e], [meldung(titel)]);
    if (treffer.length === 0) {
        return "keiner";
    }
    return treffer[0].sicher ? "sicher" : "unsicher";
}

// --- Grundregeln ---

test("Produktname wird aus dem Titel geholt (mit und ohne Marken)", () => {
    assert.equal(produktAusTitel("Mozilla Firefox: Mehrere Schwachstellen"), "Mozilla Firefox");
    assert.equal(produktAusTitel("[NEU] [hoch] Mozilla Firefox: Mehrere Schwachstellen"), "Mozilla Firefox");
});

test("Hersteller und Modell passen: sicherer Treffer", () => {
    assert.equal(ergebnis(eintrag("Mozilla", "Firefox", "Browser"), "Mozilla Firefox: Mehrere Schwachstellen"), "sicher");
});

test("Erstes Wort des Modells und Hersteller passen: sicherer Treffer", () => {
    assert.equal(ergebnis(eintrag("AVM", "FRITZ!Box 7590"), "AVM FRITZ!Box: Mehrere Schwachstellen"), "sicher");
});

test("Nur das ganze Modell passt: Treffer nur, wenn der Titel mit dem Modell beginnt", () => {
    // „WhatsApp“ von Meta: Das BSI nennt den Hersteller nicht.
    assert.equal(ergebnis(programm("Meta", "WhatsApp"), "WhatsApp: Schwachstelle ermöglicht Codeausführung"), "sicher");
    // Ein anderer Hersteller steht davor: nicht dein Gerät (Q5).
    assert.equal(ergebnis(eintrag("Samsung", "Smart TV", "Fernseher"), "LG Smart TV: Mehrere Schwachstellen"), "keiner");
    assert.equal(ergebnis(eintrag("Unbekannt", "Firefox", "Browser"), "Mozilla Firefox: Mehrere Schwachstellen"), "keiner");
});

test("Alle Treffer sind Rot („möglicherweise betroffen“), es gibt keine unsicheren mehr (F7)", () => {
    const treffer = findeTreffer([eintrag("Dell", "XPS 13", "Laptop")], [meldung("Dell BIOS: Mehrere Schwachstellen")]);
    assert.equal(treffer.length, 1);
    assert.equal(treffer[0].sicher, true);
});

// --- Q5: kein Treffer bei einem anderen Produkt ---

test("Anderes Modell derselben Reihe: kein Treffer", () => {
    assert.equal(ergebnis(eintrag("AVM", "FRITZ!Box 7590"), "AVM FRITZ!Box 7490: Schwachstelle"), "keiner");
    assert.equal(ergebnis(eintrag("Samsung", "Galaxy S23", "Handy"), "Samsung Galaxy Watch: Mehrere Schwachstellen"), "keiner");
    assert.equal(ergebnis(eintrag("Google", "Pixel 8", "Handy"), "Google Pixel Watch: Schwachstelle"), "keiner");
    assert.equal(ergebnis(eintrag("Amazon", "Echo Dot", "Smart-Home-Gerät"), "Amazon Echo Show: Schwachstelle"), "keiner");
    assert.equal(ergebnis(programm("Microsoft", "Windows 11", "Betriebssystem"), "Microsoft Windows Server: Schwachstelle"), "keiner");
});

test("Dieselbe Reihe ohne Modellnummer oder mit dem eigenen Modell: Treffer", () => {
    const fritzbox = eintrag("AVM", "FRITZ!Box 7590");
    assert.equal(ergebnis(fritzbox, "AVM FRITZ!Box 7590: Schwachstelle"), "sicher");
    assert.equal(ergebnis(fritzbox, "AVM FRITZ!Box, FRITZ!Repeater: Mehrere Schwachstellen"), "sicher");
    assert.equal(ergebnis(eintrag("Samsung", "Galaxy S23", "Handy"), "Samsung Galaxy S23 Ultra: Schwachstelle"), "sicher");
});

test("Eigenes Modell hinten in einer Aufzählung: Treffer (N20)", () => {
    assert.equal(ergebnis(eintrag("AVM", "FRITZ!Box 7590"), "AVM FRITZ!Box 7490 und 7590: Schwachstelle"), "sicher");
    assert.equal(ergebnis(eintrag("AVM", "FRITZ!Box 7590"), "AVM FRITZ!Box 7490, 7530 und 7590: Schwachstelle"), "sicher");
    assert.equal(ergebnis(programm("Microsoft", "Windows 11", "Betriebssystem"), "Microsoft Windows 10 und 11: Schwachstelle"), "sicher");
    // Steht das eigene Modell nicht drin, bleibt es beim Nein.
    assert.equal(ergebnis(eintrag("AVM", "FRITZ!Box 7590"), "AVM FRITZ!Box 7490 und 7530: Schwachstelle"), "keiner");
    assert.equal(ergebnis(programm("Microsoft", "Windows 11", "Betriebssystem"), "Microsoft Windows 10 und Windows Server: Schwachstelle"), "keiner");
});

test("Titel nennt ein bestimmtes Modell: Die Nummer entscheidet, „Pro“ und „Ultra“ nicht (N21)", () => {
    const iphone = eintrag("Apple", "iPhone 16 Pro", "Handy");
    const galaxy = eintrag("Samsung", "Galaxy S23 Ultra", "Handy");
    assert.equal(ergebnis(iphone, "Apple iPhone 15 Pro: Schwachstelle"), "keiner");
    assert.equal(ergebnis(eintrag("Google", "Pixel 8 Pro", "Handy"), "Google Pixel 9 Pro: Schwachstelle"), "keiner");
    assert.equal(ergebnis(galaxy, "Samsung Galaxy S24 Ultra: Schwachstelle"), "keiner");
    // Dieselbe Nummer bleibt ein Treffer, mit anderem Zusatz, ohne Zusatz oder in einer Aufzählung.
    assert.equal(ergebnis(iphone, "Apple iPhone 16: Schwachstelle"), "sicher");
    assert.equal(ergebnis(iphone, "Apple iPhone 15 Pro und 16 Pro: Schwachstelle"), "sicher");
    assert.equal(ergebnis(iphone, "Apple iPhone: Schwachstelle"), "sicher");
    assert.equal(ergebnis(galaxy, "Samsung Galaxy S23, S23+ und S23 Ultra: Schwachstelle"), "sicher");
});

test("Ein Wort zwischen Reihe und Nummer ändert nichts: Die Nummer entscheidet", () => {
    const echo = eintrag("Amazon", "Echo Dot 5", "Smart-Home-Gerät");
    assert.equal(ergebnis(echo, "Amazon Echo Dot 4: Schwachstelle"), "keiner");
    assert.equal(ergebnis(echo, "Amazon Echo Dot (5. Generation): Schwachstelle"), "sicher");
    assert.equal(ergebnis(eintrag("Samsung", "Galaxy Tab S9", "Tablet"), "Samsung Galaxy Tab S8: Schwachstelle"), "keiner");
    assert.equal(ergebnis(eintrag("Apple", "iPhone 15", "Handy"), "Apple iPhone SE 3: Schwachstelle"), "keiner");
    assert.equal(ergebnis(eintrag("Microsoft", "Surface Pro 9", "Laptop"), "Microsoft Surface Laptop Go 3: Schwachstelle"), "keiner");
    assert.equal(ergebnis(programm("Microsoft", "Windows Server 2019", "Betriebssystem"), "Microsoft Windows Server 2022: Schwachstelle"), "keiner");
    // Eine Schwesterreihe ist ein anderes Produkt, in beide Richtungen.
    assert.equal(ergebnis(eintrag("Samsung", "Galaxy S23", "Handy"), "Samsung Galaxy Z Fold 5: Schwachstelle"), "keiner");
    assert.equal(ergebnis(eintrag("Samsung", "Galaxy Tab S9", "Tablet"), "Samsung Galaxy S9: Schwachstelle"), "keiner");
    // „5G“ ist keine Modellnummer: Es zählt die erste Nummer des Eintrags.
    assert.equal(ergebnis(eintrag("Samsung", "Galaxy A54 5G", "Handy"), "Samsung Galaxy S23 5G: Schwachstelle"), "keiner");
});

test("Eintrag ohne Modellnummer: Der Zusatz muss passen, ohne Zusatz passt jedes Modell der Reihe", () => {
    const macbook = eintrag("Apple", "MacBook Air", "Laptop");
    assert.equal(ergebnis(macbook, "Apple MacBook Pro 14: Schwachstelle"), "keiner");
    assert.equal(ergebnis(macbook, "Apple MacBook Air M2: Schwachstelle"), "sicher");
    assert.equal(ergebnis(eintrag("Microsoft", "Surface Pro", "Laptop"), "Microsoft Surface Laptop 5: Schwachstelle"), "keiner");
    assert.equal(ergebnis(eintrag("Amazon", "Echo Dot", "Smart-Home-Gerät"), "Amazon Echo Show 8: Schwachstelle"), "keiner");
    // Wer nur „FRITZ!Box“ einträgt, ist bei jedem Modell der Reihe möglicherweise betroffen.
    assert.equal(ergebnis(eintrag("AVM", "FRITZ!Box"), "AVM FRITZ!Box 7490: Schwachstelle"), "sicher");
    assert.equal(ergebnis(eintrag("AVM", "Fritz Box"), "AVM FRITZ!Box 7490: Schwachstelle"), "sicher");
    // Ein Zusatz ohne Nummer nennt kein bestimmtes Modell: möglicherweise betroffen.
    assert.equal(ergebnis(programm("Microsoft", "Windows 11", "Betriebssystem"), "Microsoft Windows Kernel: Schwachstelle"), "sicher");
    assert.equal(ergebnis(programm("Mozilla", "Firefox", "Browser"), "Mozilla Firefox ESR: Schwachstelle"), "sicher");
});

test("Hersteller mit Zusatz (Foundation, LLC, Inc.) oder als Hewlett-Packard geschrieben", () => {
    assert.equal(ergebnis(programm("Mozilla Foundation", "Firefox", "Browser"), "Mozilla Firefox: Mehrere Schwachstellen"), "sicher");
    assert.equal(ergebnis(programm("Google LLC", "Chrome", "Browser"), "Google Chrome: Mehrere Schwachstellen"), "sicher");
    assert.equal(ergebnis(eintrag("Apple Inc.", "iPhone 15", "Handy"), "Apple iOS und iPadOS: Mehrere Schwachstellen"), "sicher");
    assert.equal(ergebnis(eintrag("Hewlett-Packard", "LaserJet Pro", "Drucker"), "HP LaserJet: Mehrere Schwachstellen"), "sicher");
});

test("Office passt nicht auf Programme für Android oder iOS", () => {
    const office = programm("Microsoft", "Office 2021");
    assert.equal(ergebnis(office, "Microsoft Outlook für Android: Schwachstelle"), "keiner");
    assert.equal(ergebnis(office, "Microsoft Word für iOS: Schwachstelle"), "keiner");
    assert.equal(ergebnis(office, "Microsoft Outlook: Schwachstelle"), "sicher");
});

test("Edge und EdgeRouter, Office und LibreOffice werden nicht verwechselt", () => {
    assert.equal(ergebnis(programm("Microsoft", "Edge", "Browser"), "Ubiquiti EdgeRouter: Schwachstelle"), "keiner");
    assert.equal(ergebnis(programm("Microsoft", "Edge", "Browser"), "Ubiquiti Edge Router: Schwachstelle"), "keiner");
    assert.equal(ergebnis(programm("Microsoft", "Office 2021"), "LibreOffice: Schwachstelle"), "keiner");
});

test("Titel ohne Hersteller nennt nur das Produkt: Das erste Wort des Namens reicht", () => {
    assert.equal(ergebnis(programm("VideoLAN", "VLC media player"), "VLC: Mehrere Schwachstellen"), "sicher");
    assert.equal(ergebnis(programm("The Document Foundation", "LibreOffice 7.6"), "LibreOffice: Mehrere Schwachstellen"), "sicher");
    assert.equal(ergebnis(programm("GIMP Team", "GIMP 2.10"), "GIMP: Schwachstelle ermöglicht Denial of Service"), "sicher");
    assert.equal(ergebnis(programm("Igor Pavlov", "7-Zip 23"), "7-Zip: Schwachstelle ermöglicht Codeausführung"), "sicher");
    assert.equal(ergebnis(programm("Cisco Talos", "ClamAV 1.4"), "ClamAV und Cisco Secure Endpoint Connector: Mehrere Schwachstellen"), "sicher");
    // Steht im Titel mehr dahinter oder ein Hersteller davor, ist es ein anderes Produkt (Q5).
    assert.equal(ergebnis(programm("Apache", "Open Office"), "Open WebUI: Schwachstelle"), "keiner");
    assert.equal(ergebnis(programm("Unbekannt", "Firefox 130", "Browser"), "Mozilla Firefox: Mehrere Schwachstellen"), "keiner");
    // Die Meldung gilt nur für die Android-Version.
    assert.equal(ergebnis(programm("VideoLAN", "VLC media player"), "VLC für Android: Schwachstelle"), "keiner");
});

test("Nur das erste Wort passt, ohne Hersteller: kein Treffer", () => {
    // Früher passte "Smart" aus "Smart TV" auf diesen Router.
    assert.equal(ergebnis(eintrag("Samsung", "Smart TV", "Fernseher"), "Juniper Session Smart Router: Schwachstelle"), "keiner");
});

test("Nur der Hersteller passt: kein Treffer", () => {
    assert.equal(ergebnis(eintrag("Microsoft", "Surface Pro", "Laptop"), "Microsoft OneNote: Schwachstelle ermöglicht Codeausführung"), "keiner");
});

test("Teilwörter zählen nicht: Box passt nicht auf Xbox", () => {
    assert.equal(ergebnis(eintrag("Irgendwer", "Box"), "Microsoft Xbox: Schwachstelle"), "keiner");
});

test("Leerer Bestand: keine Treffer, kein Fehler", () => {
    assert.equal(findeTreffer([], [meldung("Google Chrome: Mehrere Schwachstellen")]).length, 0);
});

test("Hersteller steht noch einmal im Namen: Es zählt das Wort danach", () => {
    // Ohne diese Regel passte jede Meldung von Microsoft auf "Microsoft 365".
    const m365 = programm("Microsoft", "Microsoft 365");
    assert.equal(ergebnis(m365, "Microsoft Edge: Mehrere Schwachstellen"), "keiner");
    assert.equal(ergebnis(m365, "Microsoft 365 Apps: Mehrere Schwachstellen"), "sicher");

    const firefox = programm("Mozilla", "Mozilla Firefox", "Browser");
    assert.equal(ergebnis(firefox, "Mozilla Thunderbird: Mehrere Schwachstellen"), "keiner");
    assert.equal(ergebnis(firefox, "Mozilla Firefox: Mehrere Schwachstellen"), "sicher");

    assert.equal(ergebnis(eintrag("Apple", "Apple TV", "Fernseher"), "Apple Safari: Mehrere Schwachstellen"), "keiner");
    assert.equal(ergebnis(eintrag("Samsung", "Samsung QLED 55", "Fernseher"), "Samsung Exynos: Schwachstelle"), "keiner");
    // Steht als Name nur der Hersteller da, passt gar nichts.
    assert.equal(ergebnis(eintrag("Apple", "Apple", "Handy"), "Apple Safari: Mehrere Schwachstellen"), "keiner");
});

test("Hersteller mit zwei Buchstaben zählt (HP, LG)", () => {
    const drucker = eintrag("HP", "LaserJet Pro M404dn", "Drucker");
    assert.equal(ergebnis(drucker, "HP LaserJet: Mehrere Schwachstellen ermöglichen Codeausführung"), "sicher");
    assert.equal(ergebnis(eintrag("LG", "webOS TV", "Fernseher"), "LG webOS: Schwachstelle"), "sicher");
    // Auch bei den Suchbegriffen: ein Handy von LG passt auf "LG Android".
    assert.equal(ergebnis(eintrag("LG", "Velvet", "Handy"), "LG Android: Mehrere Schwachstellen"), "sicher");
    // Ein Buchstabe reicht nicht.
    assert.equal(ergebnis(eintrag("X", "LaserJet Pro", "Drucker"), "HP LaserJet: Mehrere Schwachstellen"), "keiner");
});

test("FRITZ!Box in jeder Schreibweise", () => {
    const titel = "AVM FRITZ!Box: Mehrere Schwachstellen";
    assert.equal(ergebnis(eintrag("AVM", "FRITZ!Box 7590"), titel), "sicher");
    assert.equal(ergebnis(eintrag("AVM", "Fritzbox 7590"), titel), "sicher");
    assert.equal(ergebnis(eintrag("AVM", "Fritz Box 7590"), titel), "sicher");
    assert.equal(ergebnis(eintrag("AVM", "Fritz-Box 7590"), titel), "sicher");
});

// --- Plattform-Zusätze: Meldungen nur für die iOS- oder Android-Version ---

test("Firefox am Computer passt nicht auf 'Firefox für iOS'", () => {
    const firefox = eintrag("Mozilla", "Firefox", "Browser");
    assert.equal(ergebnis(firefox, "Mozilla Firefox für iOS: Schwachstelle ermöglicht Täuschung"), "keiner");
    assert.equal(ergebnis(firefox, "Mozilla Firefox (iOS): Schwachstelle"), "keiner");
    assert.equal(ergebnis(firefox, "Mozilla Firefox iOS: Mehrere Schwachstellen"), "keiner");
});

test("VLC am Computer passt nicht auf 'VLC für Android', VLC für Android schon", () => {
    assert.equal(ergebnis(eintrag("VideoLAN", "VLC", "Programm"), "VLC für Android: Schwachstelle"), "keiner");
    assert.equal(ergebnis(eintrag("VideoLAN", "VLC für Android", "App"), "VLC für Android: Schwachstelle"), "sicher");
});

// --- Plattform in beide Richtungen (N24) ---

// Meldungen aus dem Bürger-CERT-Feed (abgerufen am 08.12.2026).
const FIREFOX_COMPUTER = meldung(
    "Mozilla Firefox, Firefox ESR und Thunderbird: Mehrere Schwachstellen",
    "2026-11-25T11:52:02.000Z",
    "WID-TW-2026-0380"
);
const FIREFOX_IOS = meldung("Mozilla Firefox für iOS: Mehrere Schwachstellen", "2026-11-10T13:02:03.000Z", "WID-TW-2026-0351");
const VLC_COMPUTER = meldung("VLC: Mehrere Schwachstellen ermöglichen Denial of Service", "2026-12-04T11:16:53.000Z", "WID-TW-2026-0393");
const VLC_ANDROID = meldung("VLC für Android: Schwachstelle ermöglicht Manipulation von Dateien", "2026-10-26T12:34:13.000Z", "WID-TW-2026-0329");

// Welche Meldung bekommt dieser Eintrag? undefined: keine.
function meldungFuer(id: string, eintraege: Eintrag[], meldungen: Meldung[]) {
    return findeTreffer(eintraege, meldungen).find((treffer) => treffer.eintrag_id === id)?.meldung.id;
}

test("Firefox für iOS bekommt die Meldung für iOS, nicht die zu Firefox am Computer (N24)", () => {
    const meldungen = [FIREFOX_COMPUTER, FIREFOX_IOS];
    // Die Plattform steht im Namen.
    assert.equal(meldungFuer("1", [programm("Mozilla", "Firefox für iOS", "App")], meldungen), "WID-TW-2026-0351");
    assert.equal(meldungFuer("1", [programm("Mozilla", "Firefox iOS", "Browser")], meldungen), "WID-TW-2026-0351");

    // Firefox als App auf dem iPhone (F5): Das Gerät sagt die Plattform.
    const iphone = eintrag("Apple", "iPhone 15", "Handy", "iphone");
    const aufIphone: Eintrag = { ...programm("Mozilla", "Firefox", "App"), id: "app", geraet_id: "iphone" };
    assert.equal(meldungFuer("app", [iphone, aufIphone], meldungen), "WID-TW-2026-0351");

    // Umgekehrt wie bisher (A12): Firefox auf dem Laptop bekommt nur die Meldung zum Computer.
    const laptop = eintrag("Dell", "XPS 13", "Laptop", "laptop");
    const aufLaptop: Eintrag = { ...programm("Mozilla", "Firefox", "Browser"), id: "fx", geraet_id: "laptop" };
    assert.equal(meldungFuer("fx", [laptop, aufLaptop], meldungen), "WID-TW-2026-0380");
    assert.equal(meldungFuer("fx", [laptop, aufLaptop], [FIREFOX_IOS]), undefined);
});

test("VLC auf dem Android-Handy bekommt 'VLC für Android', nicht die Meldung zum Computer (N24)", () => {
    const galaxy = eintrag("Samsung", "Galaxy S23", "Handy", "galaxy");
    const vlc: Eintrag = { ...programm("VideoLAN", "VLC", "App"), id: "vlc", geraet_id: "galaxy" };
    assert.equal(meldungFuer("vlc", [galaxy, vlc], [VLC_COMPUTER, VLC_ANDROID]), "WID-TW-2026-0329");
    assert.equal(meldungFuer("1", [programm("VideoLAN", "VLC für Android", "App")], [VLC_COMPUTER, VLC_ANDROID]), "WID-TW-2026-0329");
    // VLC am Computer: nur die Meldung ohne Plattform.
    assert.equal(meldungFuer("1", [programm("VideoLAN", "VLC media player")], [VLC_COMPUTER, VLC_ANDROID]), "WID-TW-2026-0393");
});

test("Ohne eigene Meldung für die Plattform gilt die Meldung ohne Plattform weiter (N24)", () => {
    // Zu WhatsApp nennt das BSI keine eigene iOS-Version: Die Meldung gilt auch für WhatsApp auf dem iPhone.
    const iphone = eintrag("Apple", "iPhone 15", "Handy", "iphone");
    const whatsapp: Eintrag = { ...programm("Meta", "WhatsApp", "App"), id: "wa", geraet_id: "iphone" };
    const titel = meldung("WhatsApp: Schwachstelle ermöglicht Codeausführung", "2026-11-01T00:00:00.000Z", "WID-WA");
    assert.equal(meldungFuer("wa", [iphone, whatsapp], [titel]), "WID-WA");
    // Das iPhone selbst bekommt die Meldungen zu Firefox nicht.
    assert.equal(meldungFuer("iphone", [iphone, whatsapp], [FIREFOX_COMPUTER, FIREFOX_IOS]), undefined);
});

// --- Modell mit und ohne Leerzeichen (N23) ---

test("'Vigor 2960' und 'Vigor2960' sind dasselbe Modell (N23)", () => {
    const modell = "DrayTek Vigor2960: Mehrere Schwachstellen";
    const reihe = "DrayTek Vigor: Mehrere Schwachstellen ermöglichen Codeausführung";
    for (const name of ["Vigor 2960", "Vigor2960"]) {
        assert.equal(ergebnis(eintrag("DrayTek", name), modell), "sicher", name);
        assert.equal(ergebnis(eintrag("DrayTek", name), "DrayTek Vigor 2960: Schwachstelle"), "sicher", name);
        // Die Meldung zur ganzen Reihe gilt für beide Schreibweisen.
        assert.equal(ergebnis(eintrag("DrayTek", name), reihe), "sicher", name);
    }
    // Ein anderes Modell der Reihe passt in keiner Schreibweise.
    for (const name of ["Vigor 2860", "Vigor2860"]) {
        assert.equal(ergebnis(eintrag("DrayTek", name), modell), "keiner", name);
        assert.equal(ergebnis(eintrag("DrayTek", name), "DrayTek Vigor 2960: Schwachstelle"), "keiner", name);
    }
});

test("Vigor 2960 bekommt die neuere Meldung zum Modell, nicht die ältere zur Reihe (N23)", () => {
    const meldungen = [
        meldung("DrayTek Vigor: Mehrere Schwachstellen ermöglichen Codeausführung", "2026-10-21T11:25:53.000Z", "WID-TW-2026-0326"),
        meldung("DrayTek Vigor2960: Mehrere Schwachstellen", "2026-11-19T12:07:02.000Z", "WID-TW-2026-0375"),
    ];
    assert.equal(meldungFuer("1", [eintrag("DrayTek", "Vigor 2960")], meldungen), "WID-TW-2026-0375");
    assert.equal(meldungFuer("1", [eintrag("DrayTek", "Vigor2960")], meldungen), "WID-TW-2026-0375");
});

test("Kurze Vorsilbe gehört zur Nummer: 'S 23' ist 'S23', aber nicht 'A23' (N23)", () => {
    assert.equal(ergebnis(eintrag("Samsung", "Galaxy S 23", "Handy"), "Samsung Galaxy S23 Ultra: Schwachstelle"), "sicher");
    assert.equal(ergebnis(eintrag("Samsung", "Galaxy S 24", "Handy"), "Samsung Galaxy S23 und S24: Schwachstelle"), "sicher");
    assert.equal(ergebnis(eintrag("Samsung", "Galaxy A 23", "Handy"), "Samsung Galaxy S23: Schwachstelle"), "keiner");
    assert.equal(ergebnis(eintrag("Samsung", "Galaxy A23", "Handy"), "Samsung Galaxy S23: Schwachstelle"), "keiner");
    assert.equal(ergebnis(eintrag("Synology", "DS 220+", "Speicher"), "Synology DS220+: Schwachstelle"), "sicher");
    assert.equal(ergebnis(eintrag("TP-Link", "Archer AX 55"), "TP-Link Archer AX21 und AX55: Schwachstelle"), "sicher");
    assert.equal(ergebnis(eintrag("TP-Link", "Archer AX 55"), "TP-Link Archer AX21: Schwachstelle"), "keiner");
    // Nur ganze Wörter: "Note 2" steht nicht in "Note 20".
    assert.equal(ergebnis(eintrag("Samsung", "Galaxy Note 2", "Handy"), "Samsung Galaxy Note 20: Schwachstelle"), "keiner");
    // Aufzählung mit demselben Zusatz vor jeder Nummer.
    const aufzaehlung = "Samsung Galaxy Note 20 und Note 10: Schwachstelle";
    assert.equal(ergebnis(eintrag("Samsung", "Galaxy Note 10", "Handy"), aufzaehlung), "sicher");
    assert.equal(ergebnis(eintrag("Samsung", "Galaxy Note10", "Handy"), aufzaehlung), "sicher");
    assert.equal(ergebnis(eintrag("Samsung", "Galaxy Note 9", "Handy"), aufzaehlung), "keiner");
});

// --- Suchbegriffe: Geräte, die das BSI beim Betriebssystem oder Patchday nennt ---

test("iPhone passt auf die Apple-iOS-Meldung, aber nicht auf Firefox für iOS", () => {
    const iphone = eintrag("Apple", "iPhone 15", "Handy");
    assert.equal(ergebnis(iphone, "Apple iOS, iPadOS und macOS: Mehrere Schwachstellen"), "sicher");
    assert.equal(ergebnis(iphone, "Mozilla Firefox für iOS: Schwachstelle"), "keiner");
});

test("MacBook passt auf die macOS-Meldung", () => {
    assert.equal(ergebnis(eintrag("Apple", "MacBook Air", "Laptop"), "Apple iOS, iPadOS, macOS Tahoe und Sequoia: Mehrere Schwachstellen"), "sicher");
});

test("Samsung-Handy passt auf 'Samsung Android' und auf den Android Patchday", () => {
    const galaxy = eintrag("Samsung", "Galaxy S23", "Handy");
    assert.equal(ergebnis(galaxy, "Samsung Android: Mehrere Schwachstellen"), "sicher");
    assert.equal(ergebnis(galaxy, "Android Patchday November 2026 (Google Android, Automotive OS and XR): Mehrere Schwachstellen"), "sicher");
    assert.equal(ergebnis(galaxy, "VLC für Android: Schwachstelle"), "keiner");
});

test("Pixel passt auf 'Pixel Patchday' und 'Google Android Pixel'", () => {
    const pixel = eintrag("Google", "Pixel 8", "Handy");
    assert.equal(ergebnis(pixel, "Pixel Patchday Oktober 2026: Mehrere Schwachstellen"), "sicher");
    assert.equal(ergebnis(pixel, "Google Android Pixel: Mehrere Schwachstellen"), "sicher");
});

test("Windows passt auf den Microsoft Patchday, Office auf Outlook und PowerPoint", () => {
    assert.equal(ergebnis(eintrag("Microsoft", "Windows 11", "Betriebssystem"), "Microsoft Patchday November 2026: Mehrere Schwachstellen"), "sicher");
    const office = eintrag("Microsoft", "Office 2021", "Programm");
    assert.equal(ergebnis(office, "Microsoft Outlook: Schwachstelle ermöglicht Codeausführung"), "sicher");
    assert.equal(ergebnis(office, "Microsoft PowerPoint: Mehrere Schwachstellen"), "sicher");
    assert.equal(ergebnis(office, "Microsoft Edge: Mehrere Schwachstellen"), "keiner");
});

test("Office, Mac und Windows nur, wenn das Produkt selbst gemeint ist", () => {
    const outlook = "Microsoft Outlook: Schwachstelle ermöglicht Codeausführung";
    const macos = "Apple macOS: Mehrere Schwachstellen";
    const patchday = "Microsoft Patchday November 2026: Mehrere Schwachstellen";

    // "Office" allein ist nicht Microsoft Office.
    assert.equal(ergebnis(programm("Apache", "Open Office"), outlook), "keiner");
    assert.equal(ergebnis(eintrag("HP", "Office Jet 3830", "Drucker"), outlook), "keiner");

    // Ein Programm "für Mac" oder "für Windows" ist nicht das Betriebssystem.
    const officeMac = programm("Microsoft", "Office 2021 für Mac");
    assert.equal(ergebnis(officeMac, outlook), "sicher");
    assert.equal(ergebnis(officeMac, macos), "keiner");
    assert.equal(ergebnis(programm("Apple", "iTunes für Windows"), patchday), "keiner");

    // Das Betriebssystem selbst passt, egal ob als Betriebssystem oder als Programm eingetragen.
    assert.equal(ergebnis(programm("Microsoft", "Windows 11", "Betriebssystem"), patchday), "sicher");
    assert.equal(ergebnis(programm("Microsoft", "Windows 11"), patchday), "sicher");
    assert.equal(ergebnis(programm("Microsoft", "Microsoft Windows 11"), patchday), "sicher");
    assert.equal(ergebnis(programm("Apple", "macOS Sequoia", "Betriebssystem"), macos), "sicher");
    // Auch wenn im Feld "Hersteller" noch einmal der Name des Systems steht.
    assert.equal(ergebnis(programm("Windows", "Windows 11"), patchday), "sicher");
    assert.equal(ergebnis(programm("macOS", "macOS Sequoia"), macos), "sicher");
    // "Windows" weiter hinten im Namen macht aus einem Programm kein Betriebssystem.
    assert.equal(ergebnis(programm("WhatsApp", "WhatsApp Windows"), patchday), "keiner");
});

test("Ein iPhone oder Windows-Tablet ist kein Android-Gerät", () => {
    const android = "Android Patchday November 2026 (Google Android, Automotive OS and XR): Mehrere Schwachstellen";
    // Tippfehler beim Hersteller: Am Namen ist das iPhone trotzdem zu erkennen.
    const iphone = eintrag("Appel", "iPhone 13", "Handy");
    assert.equal(ergebnis(iphone, android), "keiner");
    assert.equal(ergebnis(iphone, "Apple iOS und iPadOS: Mehrere Schwachstellen"), "sicher");
    assert.equal(ergebnis(eintrag("Microsoft", "Surface Go 3", "Tablet"), android), "keiner");
    // Das "Galaxy Book" ist ein Laptop mit Windows, das "Galaxy Tab" ein Android-Tablet.
    assert.equal(ergebnis(eintrag("Samsung", "Galaxy Book 4", "Laptop"), android), "keiner");
    assert.equal(ergebnis(eintrag("Samsung", "Galaxy Tab S9", "Tablet"), android), "sicher");
});

test("Synology-NAS passt auf DiskStation Manager", () => {
    assert.equal(ergebnis(eintrag("Synology", "DS220+", "Speicher"), "Synology DiskStation Manager: Mehrere Schwachstellen"), "sicher");
});

test("Dell-Laptop ist bei BIOS-Meldungen möglicherweise betroffen", () => {
    assert.equal(ergebnis(eintrag("Dell", "XPS 13", "Laptop"), "Dell BIOS: Mehrere Schwachstellen"), "sicher");
});

test("Browser 'Google Chrome / Microsoft Edge' trifft Chrome und Edge", () => {
    const titel = "Google Chrome / Microsoft Edge: Mehrere Schwachstellen";
    assert.equal(ergebnis(eintrag("Google", "Chrome", "Browser"), titel), "sicher");
    assert.equal(ergebnis(eintrag("Microsoft", "Edge", "Browser"), titel), "sicher");
});

// --- Pro Eintrag nur eine Meldung ---

test("Mehrere Meldungen zu Firefox: nur die neueste zählt", () => {
    const firefox = eintrag("Mozilla", "Firefox", "Browser");
    const treffer = findeTreffer(
        [firefox],
        [
            meldung("Mozilla Firefox: Mehrere Schwachstellen", "2026-10-02T09:00:00.000Z", "alt"),
            meldung("Mozilla Firefox und Thunderbird: Mehrere Schwachstellen", "2026-11-18T09:00:00.000Z", "neu"),
            meldung("Mozilla Firefox, Firefox ESR, und Thunderbird: Mehrere Schwachstellen", "2026-10-21T09:00:00.000Z", "mitte"),
        ]
    );
    assert.equal(treffer.length, 1);
    assert.equal(treffer[0].meldung.id, "neu");
});

test("Zwei Meldungen zum Dell-Laptop: die neueste zählt", () => {
    const dell = eintrag("Dell", "Chrome XPS", "Laptop");
    const treffer = findeTreffer(
        [dell],
        [
            meldung("Dell BIOS: Schwachstelle", "2026-11-20T09:00:00.000Z", "bios"),
            meldung("Dell Chrome XPS: Schwachstelle", "2026-11-01T09:00:00.000Z", "geraet"),
        ]
    );
    assert.equal(treffer.length, 1);
    assert.equal(treffer[0].meldung.id, "bios");
});

// --- Feed lesen ---

test("Bürger-CERT-Feed wird gelesen: Kennung aus <id>, Datum, kein Risiko", () => {
    const xml = `<rss><channel><item>
        <title>Mozilla Firefox und Thunderbird: Mehrere Schwachstellen</title>
        <link>https://wid.cert-bund.de/portal/wid/buergercert/details?uuid=7b037493-e220-4bc9-b305-fbe9bb538c58</link>
        <id>WID-TW-2026-0379</id>
        <description>Zeile eins&#xD;
&#xD;
Zeile zwei &amp; drei</description>
        <pubDate>Tue, 24 Nov 2026 12:37:00 GMT</pubDate>
    </item></channel></rss>`;
    const meldungen = leseMeldungen(xml);
    assert.equal(meldungen.length, 1);
    assert.equal(meldungen[0].id, "WID-TW-2026-0379");
    assert.equal(meldungen[0].titel, "Mozilla Firefox und Thunderbird: Mehrere Schwachstellen");
    assert.equal(meldungen[0].risiko, "");
    assert.equal(meldungen[0].datum, "2026-11-24T12:37:00.000Z");
});

test("Älterer Feed ohne <id>: Kennung aus dem Link, Risiko aus <category>", () => {
    const xml = `<rss><channel><item>
        <title>[NEU] [hoch] Foo &amp; Bar: Lücke</title>
        <link>https://wid.cert-bund.de/portal/wid/securityadvisory?name=WID-SEC-2026-0001</link>
        <category>hoch</category>
    </item></channel></rss>`;
    const meldungen = leseMeldungen(xml);
    assert.equal(meldungen[0].id, "WID-SEC-2026-0001");
    assert.equal(meldungen[0].titel, "[NEU] [hoch] Foo & Bar: Lücke");
    assert.equal(meldungen[0].risiko, "hoch");
    assert.equal(meldungen[0].datum, "");
});

test("Kaputter Feed: leere Liste statt Absturz", () => {
    assert.equal(leseMeldungen("das ist kein Feed").length, 0);
});

test("Nur Meldungen mit https-Link zählen", () => {
    const xml = `<rss><channel>
        <item><title>Foo: Lücke</title><link>javascript:alert(1)</link><id>A</id></item>
        <item><title>Bar: Lücke</title><link>http://example.org/b</link><id>B</id></item>
        <item><title>Baz: Lücke</title><link>https://wid.cert-bund.de/c</link><id>C</id></item>
    </channel></rss>`;
    const meldungen = leseMeldungen(xml);
    assert.equal(meldungen.length, 1);
    assert.equal(meldungen[0].id, "C");
});

test("Nur Adressen des BSI gelten als Meldung des BSI", () => {
    assert.equal(istSeiteDesBsi("https://wid.cert-bund.de/portal/wid/buergercert/details?uuid=1"), true);
    assert.equal(istSeiteDesBsi("https://www.bsi.bund.de/DE/Home/home_node.html"), true);
    // Sieht ähnlich aus, gehört aber jemand anderem.
    assert.equal(istSeiteDesBsi("https://wid.cert-bund.de.evil.example/x"), false);
    assert.equal(istSeiteDesBsi("https://evil.example/https://wid.cert-bund.de/"), false);
    assert.equal(istSeiteDesBsi("javascript:alert(1)"), false);
});

test("Titel in CDATA und Zeichen-Nummern, die es nicht gibt", () => {
    const xml = `<rss><channel>
        <item><title><![CDATA[Foo & Bar: Lücke]]></title><link>https://wid.cert-bund.de/a</link><id>A</id></item>
        <item><title>Baz&#x110000;&#99999999999;: Lücke</title><link>https://wid.cert-bund.de/b</link><id>B</id></item>
    </channel></rss>`;
    const meldungen = leseMeldungen(xml);
    assert.equal(meldungen[0].titel, "Foo & Bar: Lücke");
    assert.equal(meldungen[1].titel, "Baz: Lücke");
});

// --- Prüfung fällig ---

test("Prüfung fällig: nie geprüft oder Intervall abgelaufen", () => {
    const nie = eintrag("AVM", "FRITZ!Box");
    assert.equal(istFaellig(nie, "2026-11-15"), true);

    const frisch = { ...nie, zuletzt_geprueft_am: "2026-11-01" };
    assert.equal(istFaellig(frisch, "2026-11-15"), false);

    const alt = { ...nie, zuletzt_geprueft_am: "2026-10-01" };
    assert.equal(istFaellig(alt, "2026-11-15"), true);
});
