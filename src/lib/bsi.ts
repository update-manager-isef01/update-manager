import type { Meldung } from "./typen";

// Öffentlicher Feed des BSI mit den aktuellen Sicherheitshinweisen.
const BSI_FEED = "https://wid.cert-bund.de/content/public/securityAdvisory/rss";

// Wandelt Sonderzeichen aus dem Feed zurück ("&amp;" wird zu "&").
function entschluessle(text: string) {
    return text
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
    return entschluessle(fund[1].trim());
}

// Liest die Meldungen aus dem Text des Feeds.
export function leseMeldungen(xml: string) {
    const meldungen: Meldung[] = [];
    const bloecke = xml.split("<item>").slice(1);

    for (const block of bloecke) {
        const titel = feld(block, "title");
        const link = feld(block, "link");
        // Die Kennung steht am Ende des Links: "...?name=WID-SEC-2026-4571".
        const id = link.split("name=")[1] ?? link;

        if (titel && link) {
            meldungen.push({
                id: id,
                titel: titel,
                link: link,
                risiko: feld(block, "category"),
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

    return leseMeldungen(await antwort.text());
}
