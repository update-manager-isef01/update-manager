import { mailHtml, mailText, type MailInhalt } from "./mailvorlage.ts";

const RESEND = "https://api.resend.com/emails";

// Der Name eines Eintrags für eine E-Mail, z. B. „AVM FRITZ!Box 7590“.
// Hersteller und Modell tippen Nutzer selbst ein, und die Mail geht auch an andere. Damit so kein
// fremder Link und kein langer Text in eine Mail gelangt, bleiben nur Buchstaben, Ziffern und wenige
// Zeichen übrig, höchstens 60 Zeichen. Ein Punkt bleibt nur zwischen Ziffern stehen („8.02“).
export function mailName(eintrag: { hersteller: string; modell: string }) {
    return `${eintrag.hersteller} ${eintrag.modell}`
        .replace(/[^\p{L}\p{N} .!+#()-]/gu, " ")
        .replace(/(?<!\d)\.|\.(?!\d)/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 60);
}

// Verschickt eine E-Mail über den Dienst Resend, als HTML und zusätzlich als reiner Text.
// Gibt zurück, ob Resend sie angenommen hat.
// Ohne RESEND_API_KEY wird nichts verschickt, die App läuft trotzdem weiter.
export async function sendeMail(an: string, inhalt: MailInhalt) {
    const schluessel = process.env.RESEND_API_KEY;
    const absender = process.env.MAIL_ABSENDER;
    const betreff = inhalt.betreff;

    if (!schluessel || !absender) {
        console.log("E-Mail nicht verschickt (kein Maildienst eingerichtet):", betreff);
        return false;
    }

    // Jeder Versuch bekommt seine eigene Stoppuhr: Nach 10 Sekunden ohne Antwort ist Schluss.
    function schicke() {
        return fetch(RESEND, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${schluessel}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                from: absender,
                to: an,
                subject: betreff,
                html: mailHtml(inhalt),
                text: mailText(inhalt),
            }),
            signal: AbortSignal.timeout(10000),
        });
    }

    try {
        let antwort = await schicke();

        // Resend nimmt nur wenige Mails pro Sekunde an und antwortet sonst mit 429 („zu viele Anfragen“).
        // Dann kurz warten und es genau ein zweites Mal versuchen.
        if (antwort.status === 429) {
            await new Promise((weiter) => setTimeout(weiter, 1100));
            antwort = await schicke();
        }

        if (!antwort.ok) {
            console.error("E-Mail nicht verschickt. Resend antwortet mit", antwort.status);
        }
        return antwort.ok;
    } catch {
        // Resend ist nicht erreichbar oder antwortet nicht rechtzeitig.
        console.error("E-Mail nicht verschickt. Resend ist nicht erreichbar.");
        return false;
    }
}
