import type { Eintrag, Meldung } from "./typen";

// Ein Treffer: Diese Meldung passt zu diesem Eintrag.
export type Treffer = {
    eintrag_id: string;
    meldung: Meldung;
    sicher: boolean;
};

// Macht Text vergleichbar: Kleinbuchstaben, Sonderzeichen werden zu Leerzeichen.
// Die Leerzeichen am Rand sorgen dafür, dass nur ganze Wörter passen
// ("box" passt dann nicht auf "xbox").
// Das Ausrufezeichen fällt ersatzlos weg: So ist "FRITZ!Box" dasselbe Wort wie "Fritzbox".
function vereinfache(text: string) {
    const klein = text.toLowerCase().replace(/!/g, "").replace(/[^a-z0-9äöüß+#.]+/g, " ").trim();
    return " " + klein + " ";
}

// Holt den Produktnamen aus dem Titel einer BSI-Meldung.
// "Mozilla Firefox: Mehrere Schwachstellen" wird zu "Mozilla Firefox".
// Ältere Titel hatten Marken davor ("[NEU] [hoch] ..."), die werden entfernt.
export function produktAusTitel(titel: string) {
    const ohneMarken = titel.replace(/\[[^\]]*\]/g, "").trim();
    const doppelpunkt = ohneMarken.indexOf(":");
    if (doppelpunkt === -1) {
        return ohneMarken;
    }
    return ohneMarken.slice(0, doppelpunkt);
}

// Kommt das Wort (oder die Wortgruppe) als Ganzes im Text vor? Sehr kurze Wörter zählen nicht,
// sie stehen zu oft zufällig in einem Titel. mindestens: so viele Zeichen muss das Wort haben.
function enthaelt(text: string, wort: string, mindestens: number = 3) {
    const gesucht = vereinfache(wort);
    if (gesucht.trim().length < mindestens) {
        return false;
    }
    return vereinfache(text).includes(gesucht);
}

// Nennt der Eintrag (Hersteller, Modell oder Art) dieses Wort?
function nennt(eintrag: Eintrag, wort: string) {
    return vereinfache(`${eintrag.hersteller} ${eintrag.modell} ${eintrag.typ}`).includes(vereinfache(wort));
}

// Ist der Eintrag ein Handy oder Tablet?
function istMobil(eintrag: Eintrag) {
    return nennt(eintrag, "handy") || nennt(eintrag, "smartphone") || nennt(eintrag, "tablet");
}

// Ist der Eintrag ein Computer oder Laptop?
function istComputer(eintrag: Eintrag) {
    return nennt(eintrag, "computer") || nennt(eintrag, "laptop") || nennt(eintrag, "notebook");
}

// Ist der Eintrag ein Android-Gerät? Alles mit "Galaxy" oder "Pixel" im Namen, dazu Handys und
// Tablets, die erkennbar nichts anderes sind. Ein iPhone, iPad oder Windows-Tablet ist kein
// Android-Gerät, auch wenn beim Hersteller nicht "Apple" steht.
function istAndroid(eintrag: Eintrag) {
    // Ein Laptop wie das "Galaxy Book" läuft mit Windows und ist kein Android-Gerät.
    if ((nennt(eintrag, "galaxy") || nennt(eintrag, "pixel")) && !istComputer(eintrag)) {
        return true;
    }
    const anderesSystem = ["apple", "iphone", "ipad", "windows", "surface"].some((wort) => nennt(eintrag, wort));
    return istMobil(eintrag) && !anderesSystem;
}

// Meint der Eintrag das Betriebssystem selbst oder ein Gerät damit, und nicht ein Programm
// "für Windows" oder "für Mac"? Das gilt für Geräte, für die Art "Betriebssystem" und wenn
// der Name mit dem Wort beginnt ("Windows 11", "macOS Sequoia"), auch mit "Microsoft" oder
// "Apple" davor ("Microsoft Windows 11").
function meintSystem(eintrag: Eintrag, wort: string) {
    if (!nennt(eintrag, wort)) {
        return false;
    }
    if (eintrag.art === "geraet" || vereinfache(eintrag.typ).includes(" betriebssystem ")) {
        return true;
    }
    // Was im Feld "Hersteller" steht, spielt hier keine Rolle: "Windows 11" bleibt Windows, auch wenn
    // jemand als Hersteller "Windows" eingetragen hat. "WhatsApp Windows" beginnt dagegen nicht mit
    // dem Wort und ist ein Programm für Windows.
    const name = vereinfache(eintrag.modell);
    return [wort, "microsoft " + wort, "apple " + wort].some((anfang) => name.startsWith(vereinfache(anfang)));
}

// Ein zusätzlicher Suchbegriff für einen Eintrag.
// begriff: muss im Produktteil des Titels stehen.
// mit: muss zusätzlich drinstehen (meist der Hersteller), damit der Begriff eindeutig ist.
type Suchbegriff = { begriff: string; mit?: string; sicher: boolean };

// Das BSI nennt viele Geräte nicht beim Modellnamen, sondern beim Betriebssystem
// oder beim monatlichen Sammel-Update. Für ein iPhone heißt die Meldung zum Beispiel
// "Apple iOS, iPadOS und macOS", für Windows "Microsoft Patchday November 2026".
// Diese Liste übersetzt häufige Haushaltsgeräte in die Begriffe des BSI.
export function suchbegriffe(eintrag: Eintrag): Suchbegriff[] {
    const liste: Suchbegriff[] = [];
    const apple = nennt(eintrag, "apple");

    if (nennt(eintrag, "iphone") || (apple && istMobil(eintrag) && !nennt(eintrag, "ipad"))) {
        liste.push({ begriff: "iOS", mit: "Apple", sicher: true });
    }
    if (nennt(eintrag, "ipad") || (apple && nennt(eintrag, "tablet"))) {
        liste.push({ begriff: "iPadOS", mit: "Apple", sicher: true });
    }
    const mac = ["mac", "macbook", "imac", "macos"].some((wort) => meintSystem(eintrag, wort));
    if (mac || (apple && istComputer(eintrag))) {
        liste.push({ begriff: "macOS", mit: "Apple", sicher: true });
    }
    if (istAndroid(eintrag)) {
        // Das monatliche Android-Update gilt für alle Android-Geräte.
        liste.push({ begriff: "Android Patchday", sicher: true });
        // Dazu die Meldungen des Herstellers, z. B. "Samsung Android" oder "Google Android Pixel".
        // Ohne Hersteller nicht: Sonst passt "Android" auch auf "VLC für Android".
        if (eintrag.hersteller.trim()) {
            liste.push({ begriff: "Android", mit: eintrag.hersteller, sicher: true });
        }
    }
    if (nennt(eintrag, "pixel")) {
        liste.push({ begriff: "Pixel Patchday", sicher: true });
    }
    if (meintSystem(eintrag, "windows")) {
        liste.push({ begriff: "Microsoft Patchday", sicher: true });
    }
    // "Office" allein reicht nicht: Sonst bekäme auch "Open Office" oder ein "Office Jet"-Drucker
    // die Meldungen zu Word und Outlook.
    if ((nennt(eintrag, "office") && nennt(eintrag, "microsoft")) || nennt(eintrag, "microsoft 365")) {
        for (const programm of ["Word", "Excel", "PowerPoint", "Outlook", "OneNote"]) {
            liste.push({ begriff: programm, mit: "Microsoft", sicher: true });
        }
    }
    // Die FRITZ!Box wird oft anders geschrieben: "Fritzbox", "Fritz Box" oder "Fritz-Box".
    if (nennt(eintrag, "fritzbox") || (nennt(eintrag, "fritz") && nennt(eintrag, "box"))) {
        liste.push({ begriff: "FRITZ!Box", mit: "AVM", sicher: true });
    }
    if (nennt(eintrag, "synology")) {
        liste.push({ begriff: "DiskStation", mit: "Synology", sicher: true });
    }
    // BIOS- und Treiber-Meldungen gelten nur für manche Modelle: deshalb nur eine Rückfrage.
    if (nennt(eintrag, "dell") && istComputer(eintrag)) {
        liste.push({ begriff: "BIOS", mit: "Dell", sicher: false });
    }
    if (nennt(eintrag, "lenovo") && istComputer(eintrag)) {
        liste.push({ begriff: "Computer", mit: "Lenovo", sicher: false });
    }

    return liste;
}

// Gilt die Meldung nur für die iOS- oder Android-Version eines Programms?
// "Mozilla Firefox für iOS", "Mozilla Firefox (iOS)" oder "VLC für Android" geben "ios" bzw. "android" zurück.
function plattformZusatz(produkt: string) {
    const fund = produkt.trim().match(/(?:\bfür\s+|\bfor\s+|\(|\s)(ios|android)\)?$/i);
    return fund ? fund[1].toLowerCase() : null;
}

// Das erste Wort des Modells, z. B. "FRITZ!Box" aus "FRITZ!Box 7590".
// Steht vorn noch einmal der Hersteller ("Microsoft 365" von Microsoft, "Google Chrome" von Google),
// zählt das Wort danach. Sonst passte jede Meldung dieses Herstellers auf den Eintrag.
function erstesWort(eintrag: Eintrag) {
    const hersteller = eintrag.hersteller.trim().toLowerCase();
    let modell = eintrag.modell.trim();

    if (hersteller && modell.toLowerCase().startsWith(hersteller + " ")) {
        modell = modell.slice(hersteller.length).trim();
    }
    return modell.split(/\s+/)[0] ?? "";
}

// Prüft eine Meldung gegen einen Eintrag. Ergebnis: sicherer Treffer, unsicherer Treffer oder keiner.
// Regeln:
//   ganzes Modell passt und Hersteller passt          -> sicher (Warnung)
//   ganzes Modell passt, Hersteller nicht             -> unsicher (Rückfrage)
//   erstes Wort des Modells passt und Hersteller passt -> sicher ("FRITZ!Box" aus "FRITZ!Box 7590")
//   erstes Wort des Modells passt, Hersteller nicht    -> kein Treffer (sonst passt "Smart" aus
//                                                        "Smart TV" auf "Juniper Session Smart Router")
//   nur der Hersteller passt                           -> kein Treffer (zu viele Fehlalarme)
//   ein Suchbegriff aus suchbegriffe() passt           -> so sicher, wie die Liste es sagt
function pruefe(eintrag: Eintrag, produkt: string): "sicher" | "unsicher" | null {
    // Meldungen nur für die iOS- oder Android-Version passen nur, wenn der Eintrag diese Plattform nennt.
    const plattform = plattformZusatz(produkt);
    const plattformPasst = plattform === null || nennt(eintrag, plattform);

    // Steht als Modell nur noch einmal der Hersteller da ("Apple" von Apple), sagt der Eintrag zu wenig:
    // Dann gelten die Regeln mit dem Modell nicht, sonst passte jede Meldung dieses Herstellers.
    const modellIstHersteller = vereinfache(eintrag.modell) === vereinfache(eintrag.hersteller);

    if (plattformPasst && !modellIstHersteller) {
        // Beim Hersteller reichen zwei Buchstaben ("HP", "LG").
        const herstellerPasst = enthaelt(produkt, eintrag.hersteller, 2);

        if (enthaelt(produkt, eintrag.modell)) {
            return herstellerPasst ? "sicher" : "unsicher";
        }
        if (herstellerPasst && enthaelt(produkt, erstesWort(eintrag))) {
            return "sicher";
        }
    }

    let ergebnis: "sicher" | "unsicher" | null = null;
    for (const such of suchbegriffe(eintrag)) {
        // "mit" ist oft der Hersteller, und der darf auch nur zwei Buchstaben haben ("LG").
        const passt = enthaelt(produkt, such.begriff) && (!such.mit || enthaelt(produkt, such.mit, 2));
        if (passt && such.sicher) {
            return "sicher";
        }
        if (passt) {
            ergebnis = "unsicher";
        }
    }
    return ergebnis;
}

// Ein neues Update schließt auch alle älteren Lücken desselben Produkts.
// Deshalb zählt pro Eintrag nur eine Meldung: sichere vor unsicheren, dann die neueste.
function eineJeEintrag(treffer: Treffer[]) {
    const besteJeEintrag = new Map<string, Treffer>();

    for (const t of treffer) {
        const bisher = besteJeEintrag.get(t.eintrag_id);
        const besser =
            !bisher ||
            (t.sicher && !bisher.sicher) ||
            (t.sicher === bisher.sicher && t.meldung.datum > bisher.meldung.datum);
        if (besser) {
            besteJeEintrag.set(t.eintrag_id, t);
        }
    }

    return [...besteJeEintrag.values()];
}

// Vergleicht alle Einträge mit allen Meldungen und gibt pro Eintrag höchstens einen Treffer zurück.
export function findeTreffer(eintraege: Eintrag[], meldungen: Meldung[]) {
    const treffer: Treffer[] = [];

    for (const eintrag of eintraege) {
        for (const meldung of meldungen) {
            const ergebnis = pruefe(eintrag, produktAusTitel(meldung.titel));
            if (ergebnis) {
                treffer.push({ eintrag_id: eintrag.id, meldung: meldung, sicher: ergebnis === "sicher" });
            }
        }
    }

    return eineJeEintrag(treffer);
}
