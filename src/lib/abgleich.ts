import type { Eintrag, Meldung } from "./typen";

// Ein Treffer: Diese Meldung passt zu diesem Eintrag.
// sicher ist immer true: MS 1 (F7) kennt nur Grün, Gelb und Rot. Jeder Treffer heißt
// „möglicherweise betroffen“ (Rot). Das Feld bleibt, weil die Tabelle warnungen es hat.
export type Treffer = {
    eintrag_id: string;
    meldung: Meldung;
    sicher: boolean;
};

// N23: Dasselbe Modell steht mal mit, mal ohne Leerzeichen da: "DrayTek Vigor2960" im Titel des BSI,
// "Vigor 2960" im Eintrag. Deshalb wird ein Wort aus mindestens drei Buchstaben, auf das direkt eine
// Nummer folgt, in Reihe und Nummer geteilt: "Vigor2960" -> "Vigor 2960", "iPhone16" -> "iPhone 16".
// Das gilt für Eintrag und Titel gleich. Kürzere Vorsilben bleiben an der Nummer, sie gehören zum
// Modell: "S23" ist ein anderes Handy als "A23", "DS220+" ein anderes NAS als "DS920+".
function trenneNummer(text: string) {
    return text.replace(/(^|[^a-z0-9äöüß])([a-zäöüß]{3,})(?=\d)/gi, "$1$2 ");
}

// Macht Text vergleichbar: Kleinbuchstaben, Sonderzeichen werden zu Leerzeichen.
// Die Leerzeichen am Rand sorgen dafür, dass nur ganze Wörter passen
// ("box" passt dann nicht auf "xbox").
// Das Ausrufezeichen fällt ersatzlos weg: So ist "FRITZ!Box" dasselbe Wort wie "Fritzbox".
function vereinfache(text: string) {
    const klein = text.toLowerCase().replace(/!/g, "").replace(/[^a-z0-9äöüß+#.]+/g, " ").trim();
    return " " + trenneNummer(klein) + " ";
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

// An welchem Wort des Titels beginnt das Modell? -1: Es steht nicht im Titel.
// Leerzeichen zwischen den Wörtern zählen nicht (N23): "DS 220+" steht in "Synology DS220+",
// "Galaxy S 23" in "Samsung Galaxy S23 Ultra". Es zählen nur ganze Wörter: "Note 2" steht nicht in "Note 20".
function stelleImTitel(text: string, modell: string) {
    const gesucht = vereinfache(modell).trim();
    if (gesucht.length < 3) {
        return -1;
    }
    const ohneLuecken = gesucht.replace(/ /g, "");
    const titel = vereinfache(text).trim().split(" ");
    for (let i = 0; i < titel.length; i++) {
        let zusammen = "";
        for (let j = i; j < titel.length && zusammen.length < ohneLuecken.length; j++) {
            zusammen += titel[j];
        }
        if (zusammen === ohneLuecken) {
            return i;
        }
    }
    return -1;
}

// Zusätze, die zum Firmennamen gehören, aber in Meldungen des BSI fehlen ("Mozilla Foundation" -> "Mozilla").
const FIRMENZUSAETZE = new Set([
    "gmbh", "ag", "se", "kg", "co", "co.", "inc", "inc.", "llc", "ltd", "ltd.", "limited", "corp", "corp.",
    "corporation", "incorporated", "foundation", "company", "plc", "electronics", "group", "&",
]);

// Der Hersteller so, wie das BSI ihn schreibt: ohne Zusätze wie GmbH, Inc. oder Foundation,
// und "Hewlett-Packard" heißt dort "HP".
export function herstellerKurz(hersteller: string) {
    const woerter = hersteller.trim().replace(/,/g, " ").split(/\s+/).filter(Boolean);
    while (woerter.length > 1 && FIRMENZUSAETZE.has(woerter[woerter.length - 1].toLowerCase())) {
        woerter.pop();
    }
    const name = woerter.join(" ");
    if (/^hewlett[\s-]*packard$/i.test(name)) {
        return "HP";
    }
    if (/^hewlett[\s-]*packard\s+enterprise$/i.test(name)) {
        return "HPE";
    }
    return name;
}

// Das Modell ohne den Hersteller davor: "Chrome" aus "Google Chrome" von Google.
function modellOhneHersteller(eintrag: Eintrag) {
    const modell = eintrag.modell.trim();

    for (const hersteller of [eintrag.hersteller.trim(), herstellerKurz(eintrag.hersteller)]) {
        if (hersteller && modell.toLowerCase().startsWith(hersteller.toLowerCase() + " ")) {
            return modell.slice(hersteller.length).trim();
        }
    }
    return modell;
}

// Wörter, die eine Schwesterreihe benennen ("Galaxy Watch" ist nicht das "Galaxy S23").
const ANDERE_REIHE = new Set(["watch", "server", "show", "buds", "tab", "book", "fold", "flip"]);
// Wörter, die eine Aufzählung fortsetzen können ("7490, 7530 und 7590").
const TRENNER = new Set([",", "und", "oder", "sowie"]);
// Wörter, nach denen der Titel von etwas anderem spricht ("Firefox für Android").
const ENDE = new Set(["für", "for", "mit", "von", "auf", "ios", "android"]);

// Zerlegt Text in Wörter wie vereinfache(), aber Komma, Schrägstrich und & bleiben als eigenes Wort ",".
// Ein Punkt am Wortende fällt weg ("5. Generation" -> "5"). Reihe und Nummer werden geteilt wie in vereinfache().
function woerter(text: string) {
    return text
        .toLowerCase()
        .replace(/!/g, "")
        .replace(/[,/&]/g, " , ")
        .replace(/[^a-z0-9äöüß+#., ]+/g, " ")
        .split(/\s+/)
        .map((teil) => teil.replace(/\.+$/, ""))
        .flatMap((teil) => trenneNummer(teil).split(" "))
        .filter(Boolean);
}

function hatZiffer(wort: string) {
    return /\d/.test(wort);
}

// Liest, welche Modelle der Titel hinter dem Namen der Reihe nennt. Jede Angabe ist eine Liste von Wörtern:
//   "AVM FRITZ!Box 7490, 7530 und 7590"       -> [7490] [7530] [7590]
//   "Samsung Galaxy S24 Ultra"                -> [s24 ultra]
//   "Microsoft Windows 10 und Windows Server" -> [10] [server]
//   "AVM FRITZ!Box, FRITZ!Repeater"           -> []  (keine Angabe: die ganze Reihe ist gemeint)
// Steht die Reihe nicht im Titel, kommt eine leere Liste zurück.
function modellangaben(titel: string[], reihe: string[]) {
    const angaben: string[][] = [];
    if (reihe.length === 0) {
        return angaben;
    }

    for (let i = 0; i + reihe.length <= titel.length; i++) {
        if (!reihe.every((teil, j) => titel[i + j] === teil)) {
            continue;
        }
        let angabe: string[] = [];
        let j = i + reihe.length;

        while (j < titel.length && !ENDE.has(titel[j])) {
            if (!TRENNER.has(titel[j])) {
                angabe.push(titel[j]);
                j++;
                continue;
            }
            // Nach "," oder "und" geht die Aufzählung nur weiter, wenn eine Nummer folgt ("7490 und 7590"),
            // auch mit demselben Zusatz davor ("Note 20 und Note 10", "Tab S9 und Tab S10").
            // Sonst beginnt ein anderes Produkt ("FRITZ!Box und FRITZ!Repeater").
            while (j < titel.length && TRENNER.has(titel[j])) {
                j++;
            }
            const zusatzWieder = titel[j] === angabe[0] && !hatZiffer(titel[j]) && hatZiffer(titel[j + 1] ?? "");
            if (j >= titel.length || !(hatZiffer(titel[j]) || zusatzWieder)) {
                break;
            }
            angaben.push(angabe);
            angabe = [];
        }
        angaben.push(angabe);
    }
    return angaben;
}

// Meint der Titel ein anderes Modell derselben Reihe als der Eintrag? (Q5: kein Eintrag eines anderen Produkts)
// Der Titel wird in Modellangaben zerlegt (siehe modellangaben), jede wird mit dem Eintrag verglichen:
//   1. Die Angabe nennt eine Schwesterreihe, die im Eintrag fehlt ("Galaxy Watch", "Windows Server"): anderes Modell.
//   2. Die Angabe nennt keine Nummer ("AVM FRITZ!Box", "Firefox ESR"): passt. Es ist kein bestimmtes Modell genannt.
//   3. Die Angabe nennt eine Nummer. Dann muss das eigene Modell darin wiederzuerkennen sein:
//      - an der eigenen Nummer ("7590", "16" aus "iPhone 16 Pro"). Zusätze wie "Pro" oder "Ultra" entscheiden nichts.
//      - hat der Eintrag keine Nummer, an seinem Zusatz ("Dot" aus "Echo Dot", "Air" aus "MacBook Air").
//      - sagt der Eintrag gar nichts Genaueres ("FRITZ!Box"), passt jede Angabe: „möglicherweise betroffen“.
// Passt eine einzige Angabe ("AVM FRITZ!Box 7490 und 7590" bei 7590), ist es kein anderes Modell.
function andereModellreihe(produkt: string, wort: string, eintrag: Eintrag) {
    const reihe = woerter(wort);
    const angaben = modellangaben(woerter(produkt), reihe);
    const eigeneWoerter = new Set(woerter(`${eintrag.modell} ${eintrag.typ}`));

    // Was der Eintrag über die Reihe hinaus sagt: "7590" aus "FRITZ!Box 7590", "16" und "pro" aus "iPhone 16 Pro".
    // Wer "Fritz Box" schreibt, meint die Reihe "FRITZ!Box": Teile des Reihennamens zählen nicht dazu.
    // Ein einzelner Buchstabe ist kein Teil davon: Das "a" aus "Galaxy A 54" gehört zum Modell.
    const reiheText = reihe.join("");
    const kennung = woerter(modellOhneHersteller(eintrag)).filter(
        (teil) => !(teil.length >= 3 && reiheText.includes(teil)) && !TRENNER.has(teil) && !ENDE.has(teil)
    );
    const eigeneNummer = kennung.find(hatZiffer);
    // N23: Eine kurze Vorsilbe gehört zur Nummer, auch wenn ein Leerzeichen dazwischen steht:
    // "Galaxy S 23" ist "S23", "Archer AX 21" ist "AX21".
    const eigeneNummern: string[] = [];
    if (eigeneNummer !== undefined) {
        eigeneNummern.push(eigeneNummer);
        const vorsilbe = kennung[kennung.indexOf(eigeneNummer) - 1] ?? "";
        if (/^[a-zäöüß]{1,2}$/.test(vorsilbe)) {
            eigeneNummern.push(vorsilbe + eigeneNummer);
        }
    }

    function passt(angabe: string[]) {
        if (angabe.some((teil) => ANDERE_REIHE.has(teil) && !eigeneWoerter.has(teil))) {
            return false;
        }
        const nummern = angabe.filter(hatZiffer);
        if (nummern.length === 0) {
            return true;
        }
        // Umgekehrt genauso: Der Eintrag ist eine Schwesterreihe ("Galaxy Tab S9"), die Angabe nicht ("Galaxy S9").
        if (kennung.some((teil) => ANDERE_REIHE.has(teil) && !angabe.includes(teil))) {
            return false;
        }
        if (eigeneNummer !== undefined) {
            return nummern.some((nummer) => eigeneNummern.includes(nummer));
        }
        return kennung.length === 0 || kennung.some((teil) => angabe.includes(teil));
    }

    return angaben.length > 0 && !angaben.some(passt);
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
// modellreihe: Der Begriff ist eine ganze Reihe (FRITZ!Box). Nennt der Titel ein anderes Modell der Reihe, passt er nicht.
type Suchbegriff = { begriff: string; mit?: string; modellreihe?: boolean };

// Das BSI nennt viele Geräte nicht beim Modellnamen, sondern beim Betriebssystem
// oder beim monatlichen Sammel-Update. Für ein iPhone heißt die Meldung zum Beispiel
// "Apple iOS, iPadOS und macOS", für Windows "Microsoft Patchday November 2026".
// Diese Liste übersetzt häufige Haushaltsgeräte in die Begriffe des BSI.
export function suchbegriffe(eintrag: Eintrag): Suchbegriff[] {
    const liste: Suchbegriff[] = [];
    const apple = nennt(eintrag, "apple");

    if (nennt(eintrag, "iphone") || (apple && istMobil(eintrag) && !nennt(eintrag, "ipad"))) {
        liste.push({ begriff: "iOS", mit: "Apple" });
    }
    if (nennt(eintrag, "ipad") || (apple && nennt(eintrag, "tablet"))) {
        liste.push({ begriff: "iPadOS", mit: "Apple" });
    }
    const mac = ["mac", "macbook", "imac", "macos"].some((wort) => meintSystem(eintrag, wort));
    if (mac || (apple && istComputer(eintrag))) {
        liste.push({ begriff: "macOS", mit: "Apple" });
    }
    if (istAndroid(eintrag)) {
        // Das monatliche Android-Update gilt für alle Android-Geräte.
        liste.push({ begriff: "Android Patchday" });
        // Dazu die Meldungen des Herstellers, z. B. "Samsung Android" oder "Google Android Pixel".
        // Ohne Hersteller nicht: Sonst passt "Android" auch auf "VLC für Android".
        if (eintrag.hersteller.trim()) {
            liste.push({ begriff: "Android", mit: herstellerKurz(eintrag.hersteller) });
        }
    }
    if (nennt(eintrag, "pixel")) {
        liste.push({ begriff: "Pixel Patchday" });
    }
    if (meintSystem(eintrag, "windows")) {
        liste.push({ begriff: "Microsoft Patchday" });
    }
    // "Office" allein reicht nicht: Sonst bekäme auch "Open Office" oder ein "Office Jet"-Drucker
    // die Meldungen zu Word und Outlook.
    if ((nennt(eintrag, "office") && nennt(eintrag, "microsoft")) || nennt(eintrag, "microsoft 365")) {
        for (const programm of ["Word", "Excel", "PowerPoint", "Outlook", "OneNote"]) {
            liste.push({ begriff: programm, mit: "Microsoft" });
        }
    }
    // Die FRITZ!Box wird oft anders geschrieben: "Fritzbox", "Fritz Box" oder "Fritz-Box".
    if (nennt(eintrag, "fritzbox") || (nennt(eintrag, "fritz") && nennt(eintrag, "box"))) {
        liste.push({ begriff: "FRITZ!Box", mit: "AVM", modellreihe: true });
    }
    if (nennt(eintrag, "synology")) {
        liste.push({ begriff: "DiskStation", mit: "Synology" });
    }
    // BIOS- und Treiber-Meldungen gelten nur für manche Modelle. Der Eintrag ist dann „möglicherweise betroffen“,
    // ob das eigene Modell genannt ist, steht in der Meldung (siehe Prüfanleitung).
    if (nennt(eintrag, "dell") && istComputer(eintrag)) {
        liste.push({ begriff: "BIOS", mit: "Dell" });
    }
    if (nennt(eintrag, "lenovo") && istComputer(eintrag)) {
        liste.push({ begriff: "Computer", mit: "Lenovo" });
    }

    return liste;
}

// Gilt die Meldung nur für die iOS- oder Android-Version eines Programms?
// "Mozilla Firefox für iOS", "Mozilla Firefox (iOS)" oder "VLC für Android" geben "ios" bzw. "android" zurück.
function plattformZusatz(produkt: string) {
    const fund = produkt.trim().match(/(?:\bfür\s+|\bfor\s+|\(|\s)(ios|android)\)?$/i);
    return fund ? fund[1].toLowerCase() : null;
}

// Läuft der Eintrag auf dieser Plattform? Ein Galaxy-Handy läuft auf Android, ein iPhone auf iOS,
// auch wenn das Wort selbst nicht im Eintrag steht. Ein Programm läuft auch dort, wo sein Gerät läuft
// (F5): Firefox auf dem iPhone ist Firefox für iOS.
function laeuftAuf(eintrag: Eintrag, plattform: string, geraet?: Eintrag): boolean {
    if (nennt(eintrag, plattform)) {
        return true;
    }
    if (eintrag.art === "anwendung" && geraet && laeuftAuf(geraet, plattform)) {
        return true;
    }
    if (plattform === "android") {
        return istAndroid(eintrag);
    }
    return nennt(eintrag, "iphone") || nennt(eintrag, "ipad") || (nennt(eintrag, "apple") && istMobil(eintrag));
}

// N24: Ist der Eintrag die iOS- oder Android-Version eines Programms? Das sagt sein Name ("Firefox für iOS")
// oder das Gerät, auf dem es läuft (Firefox auf dem iPhone). null: ein Programm am Computer, oder unbekannt.
function plattformVon(eintrag: Eintrag, geraet?: Eintrag) {
    const imNamen = plattformZusatz(eintrag.modell);
    if (imNamen !== null) {
        return imNamen;
    }
    if (eintrag.art !== "anwendung" || !geraet) {
        return null;
    }
    for (const plattform of ["ios", "android"]) {
        if (laeuftAuf(geraet, plattform)) {
            return plattform;
        }
    }
    return null;
}

// Das erste Wort des Modells, z. B. "FRITZ!Box" aus "FRITZ!Box 7590", "Vigor" aus "Vigor2960" (N23).
// Steht vorn noch einmal der Hersteller ("Microsoft 365" von Microsoft, "Google Chrome" von Google),
// zählt das Wort danach. Sonst passte jede Meldung dieses Herstellers auf den Eintrag.
function erstesWort(eintrag: Eintrag) {
    return trenneNummer(modellOhneHersteller(eintrag)).split(/\s+/)[0] ?? "";
}

// Nennt der Titel keinen Hersteller, sondern nur dieses Produkt? Das BSI schreibt manche Programme so:
// "VLC", "LibreOffice", "7-Zip", auch am Anfang einer Aufzählung ("ClamAV und Cisco Secure Endpoint Connector").
// Steht mehr dahinter ("Open WebUI" beim Wort "Open"), ist es ein anderes Produkt.
function titelNenntNur(produkt: string, wort: string) {
    const titel = woerter(produkt);
    const gesucht = woerter(wort);
    if (gesucht.length === 0 || !gesucht.every((teil, i) => titel[i] === teil)) {
        return false;
    }
    const danach = titel[gesucht.length];
    return danach === undefined || TRENNER.has(danach) || ENDE.has(danach);
}

// Prüft eine Meldung gegen einen Eintrag: Ist der Eintrag möglicherweise betroffen?
// Regeln (Hersteller ohne Zusätze wie GmbH oder Inc., siehe herstellerKurz):
//   ganzes Modell passt und Hersteller passt            -> Treffer
//   ganzes Modell passt, Hersteller nicht               -> Treffer nur, wenn der Titel mit dem Modell
//                                                          beginnt ("WhatsApp" von Meta). Sonst ist ein
//                                                          anderer Hersteller gemeint ("LG Smart TV").
//   erstes Wort des Modells passt und Hersteller passt  -> Treffer ("FRITZ!Box" aus "FRITZ!Box 7590"),
//                                                          außer der Titel nennt ein anderes Modell
//                                                          ("FRITZ!Box 7490", "Galaxy Watch", "Windows Server")
//   erstes Wort des Modells passt, Hersteller nicht      -> kein Treffer (sonst passt "Smart" aus
//                                                          "Smart TV" auf "Juniper Session Smart Router").
//                                                          Ausnahme: Der Titel nennt keinen Hersteller und nur
//                                                          dieses Produkt ("VLC" bei "VLC media player",
//                                                          "LibreOffice" bei "LibreOffice 7.6")
//   nur der Hersteller passt                             -> kein Treffer (zu viele Fehlalarme)
//   ein Suchbegriff aus suchbegriffe() passt             -> Treffer
// Gilt die Meldung nur für iOS oder Android ("Outlook für Android"), passt sie nur zu Einträgen auf dieser Plattform.
// Den umgekehrten Fall (Firefox für iOS und die Meldung zu Firefox am Computer) regelt findeTreffer().
// geraet: das Gerät, auf dem das Programm läuft (F5), falls eingetragen.
function pruefe(eintrag: Eintrag, produkt: string, geraet?: Eintrag): boolean {
    const plattform = plattformZusatz(produkt);
    if (plattform !== null && !laeuftAuf(eintrag, plattform, geraet)) {
        return false;
    }

    const hersteller = herstellerKurz(eintrag.hersteller);
    // Steht als Modell nur noch einmal der Hersteller da ("Apple" von Apple), sagt der Eintrag zu wenig:
    // Dann gelten die Regeln mit dem Modell nicht, sonst passte jede Meldung dieses Herstellers.
    const modell = vereinfache(eintrag.modell);
    const modellIstHersteller = modell === vereinfache(eintrag.hersteller) || modell === vereinfache(hersteller);

    if (!modellIstHersteller) {
        // Beim Hersteller reichen zwei Buchstaben ("HP", "LG").
        const herstellerPasst = enthaelt(produkt, hersteller, 2);

        // stelle 0: Der Titel beginnt mit dem Modell.
        const stelle = stelleImTitel(produkt, eintrag.modell);
        if (stelle >= 0 && (herstellerPasst || stelle === 0)) {
            return true;
        }
        const wort = erstesWort(eintrag);
        const wortReicht = herstellerPasst || titelNenntNur(produkt, wort);
        if (wortReicht && enthaelt(produkt, wort) && !andereModellreihe(produkt, wort, eintrag)) {
            return true;
        }
    }

    return suchbegriffe(eintrag).some(
        (such) =>
            enthaelt(produkt, such.begriff) &&
            // "mit" ist oft der Hersteller, und der darf auch nur zwei Buchstaben haben ("LG").
            (!such.mit || enthaelt(produkt, such.mit, 2)) &&
            !(such.modellreihe && andereModellreihe(produkt, such.begriff, eintrag))
    );
}

// Ein neues Update schließt auch alle älteren Lücken desselben Produkts.
// Deshalb zählt pro Eintrag nur eine Meldung: die neueste.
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
    const eintragNachId = new Map(eintraege.map((eintrag) => [eintrag.id, eintrag]));

    for (const eintrag of eintraege) {
        const geraet = eintrag.geraet_id ? eintragNachId.get(eintrag.geraet_id) : undefined;
        let passende = meldungen.filter((meldung) => pruefe(eintrag, produktAusTitel(meldung.titel), geraet));

        // N24: Die iOS- oder Android-Version eines Programms ("Firefox für iOS", Firefox auf dem iPhone).
        // Hat das BSI eigene Meldungen für diese Version ("Mozilla Firefox für iOS"), meinen seine Meldungen
        // ohne Plattform ("Mozilla Firefox") die Version am Computer. Dann zählen nur die eigenen.
        // Gibt es keine eigenen (z. B. bei WhatsApp), gilt die Meldung ohne Plattform weiter.
        const plattform = plattformVon(eintrag, geraet);
        if (plattform !== null) {
            const eigene = passende.filter((meldung) => plattformZusatz(produktAusTitel(meldung.titel)) === plattform);
            if (eigene.length > 0) {
                passende = eigene;
            }
        }

        for (const meldung of passende) {
            treffer.push({ eintrag_id: eintrag.id, meldung: meldung, sicher: true });
        }
    }

    return eineJeEintrag(treffer);
}
