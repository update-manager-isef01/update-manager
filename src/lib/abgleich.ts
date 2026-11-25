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
function vereinfache(text: string) {
    const klein = text.toLowerCase().replace(/[^a-z0-9äöüß!+#.]+/g, " ").trim();
    return " " + klein + " ";
}

// Holt den Produktnamen aus dem Titel einer BSI-Meldung.
// "[NEU] [hoch] Mozilla Firefox: Mehrere Schwachstellen" wird zu "Mozilla Firefox".
export function produktAusTitel(titel: string) {
    const ohneMarken = titel.replace(/\[[^\]]*\]/g, "").trim();
    const doppelpunkt = ohneMarken.indexOf(":");
    if (doppelpunkt === -1) {
        return ohneMarken;
    }
    return ohneMarken.slice(0, doppelpunkt);
}

// Kommt das Wort als ganzes Wort im Text vor? Sehr kurze Wörter zählen nicht.
function enthaelt(text: string, wort: string) {
    const gesucht = vereinfache(wort);
    if (gesucht.trim().length < 3) {
        return false;
    }
    return vereinfache(text).includes(gesucht);
}

// Vergleicht alle Einträge mit allen Meldungen.
// Regel:
//   Modell passt und Hersteller passt  -> sicherer Treffer (Warnung)
//   nur das Modell passt               -> unsicherer Treffer (Rückfrage)
//   nur der Hersteller passt           -> kein Treffer (zu viele Fehlalarme)
export function findeTreffer(eintraege: Eintrag[], meldungen: Meldung[]) {
    const treffer: Treffer[] = [];

    for (const eintrag of eintraege) {
        // BSI-Titel nennen meist nur die Produktreihe, nicht die Modellnummer.
        // Deshalb zählt auch das erste Wort des Modells ("FRITZ!Box" aus "FRITZ!Box 7590").
        const erstesWort = eintrag.modell.trim().split(/\s+/)[0] ?? "";

        for (const meldung of meldungen) {
            const produkt = produktAusTitel(meldung.titel);

            const modellPasst =
                enthaelt(produkt, eintrag.modell) || enthaelt(produkt, erstesWort);
            const herstellerPasst = enthaelt(produkt, eintrag.hersteller);

            if (modellPasst) {
                treffer.push({
                    eintrag_id: eintrag.id,
                    meldung: meldung,
                    sicher: herstellerPasst,
                });
            }
        }
    }

    return treffer;
}
