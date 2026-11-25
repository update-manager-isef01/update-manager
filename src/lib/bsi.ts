import type { Meldung } from "./typen";

// Öffentlicher Feed des BSI mit den technischen Sicherheitshinweisen für Verbraucher
// (Bürger-CERT, über das WID-Portal). Er enthält die letzten 100 Hinweise, rund zehn Wochen.
// Liste aller BSI-Feeds: https://www.bsi.bund.de/DE/Service-Navi/Abonnements/RSS/rss_node.html
const BSI_FEED = "https://wid.cert-bund.de/content/public/buergercert/rss";

// Führt diese Adresse zum BSI? Der Link einer Warnung steht in der Datenbank. Nur wenn er wirklich
// zum BSI führt, zeigt die App ihn als „Meldung des BSI ansehen“ und schreibt ihn in E-Mails.
export function istSeiteDesBsi(adresse: string) {
    return adresse.startsWith("https://wid.cert-bund.de/") || adresse.startsWith("https://www.bsi.bund.de/");
}

// Das Zeichen zu einer Nummer, z. B. 13 für einen Zeilenumbruch.
// Eine Nummer, die es nicht gibt (größer als 0x10FFFF), ergibt nichts statt eines Absturzes.
function zeichen(nummer: number) {
    if (nummer > 0x10ffff) {
        return "";
    }
    return String.fromCodePoint(nummer);
}

// Wandelt Sonderzeichen aus dem Feed zurück, z. B. "&amp;" in "&" und "&#xD;" in einen Zeilenumbruch.
// "&amp;" kommt zuletzt, sonst würde aus "&amp;lt;" fälschlich "<".
function entschluessle(text: string) {
    return text
        .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => zeichen(parseInt(hex, 16)))
        .replace(/&#(\d+);/g, (_, zahl: string) => zeichen(parseInt(zahl, 10)))
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&amp;/g, "&");
}

// Holt den Inhalt eines Feldes aus einem <item>-Block.
function feld(block: string, name: string) {
    const fund = block.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`));
    if (!fund) {
        return "";
    }
    const inhalt = fund[1].trim();

    // Manche Feeds verpacken Text in <![CDATA[ ... ]]>. Darin steht er schon im Klartext.
    const verpackt = inhalt.match(/^<!\[CDATA\[([\s\S]*)\]\]>$/);
    if (verpackt) {
        return verpackt[1].trim();
    }
    return entschluessle(inhalt);
}

// Macht aus dem Datum des Feeds ("Tue, 24 Nov 2026 12:37:00 GMT") einen ISO-Zeitpunkt.
function zuIso(text: string) {
    const zeitpunkt = Date.parse(text);
    if (Number.isNaN(zeitpunkt)) {
        return "";
    }
    return new Date(zeitpunkt).toISOString();
}

// Liest die Meldungen aus dem Text des Feeds.
export function leseMeldungen(xml: string) {
    const meldungen: Meldung[] = [];
    const bloecke = xml.split("<item>").slice(1);

    for (const block of bloecke) {
        const titel = feld(block, "title");
        const link = feld(block, "link");
        // Die Kennung steht im Feld <id>, z. B. "WID-TW-2026-0379".
        // Ältere BSI-Feeds hatten sie nur im Link ("...?name=WID-SEC-2026-4571").
        const id = feld(block, "id") || link.split("name=")[1] || link;

        // Nur Meldungen mit Titel und einer https-Adresse zählen. Der Link steht später als Verweis
        // in der App; etwas anderes als eine Web-Adresse (z. B. "javascript:...") darf dort nie landen.
        if (titel && link.startsWith("https://")) {
            meldungen.push({
                id: id,
                titel: titel,
                link: link,
                risiko: feld(block, "category"),
                datum: zuIso(feld(block, "pubDate")),
            });
        }
    }

    return meldungen;
}

// Ruft den Feed ab. Wirft einen Fehler, wenn das BSI nicht erreichbar ist.
export async function ladeMeldungen() {
    const antwort = await fetch(BSI_FEED, {
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
    });

    if (!antwort.ok) {
        throw new Error("Das BSI ist gerade nicht erreichbar.");
    }

    const meldungen = leseMeldungen(await antwort.text());

    // Der Feed enthält sonst immer 100 Meldungen. Keine einzige heißt: Die Antwort war kein Feed
    // (z. B. eine Wartungsseite). Das soll nicht wie "keine neuen Warnungen" aussehen.
    if (meldungen.length === 0) {
        throw new Error("Das BSI hat keine Meldungen geliefert.");
    }

    return meldungen;
}
