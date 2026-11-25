// Verschickt eine E-Mail über den Dienst Resend.
// Ohne RESEND_API_KEY wird nichts verschickt, die App läuft trotzdem weiter.
export async function sendeMail(an: string, betreff: string, text: string) {
    const schluessel = process.env.RESEND_API_KEY;
    const absender = process.env.MAIL_ABSENDER;

    if (!schluessel || !absender) {
        console.log("E-Mail nicht verschickt (kein Maildienst eingerichtet):", betreff);
        return false;
    }

    const antwort = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${schluessel}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            from: absender,
            to: an,
            subject: betreff,
            text: text,
        }),
    });

    return antwort.ok;
}
