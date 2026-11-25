// Erzeugt die Vorlagen für die Mails, die Supabase verschickt (Konto bestätigen, Passwort zurücksetzen),
// im selben Aussehen wie die Mails der App. Start: node scripts/supabase-mails.ts
// Die Dateien landen in supabase/mail-vorlagen/ und werden in Supabase unter
// „Authentication → Emails → Templates“ eingefügt (Betreff steht oben in jeder Datei als Kommentar).
import { mkdirSync, writeFileSync } from "node:fs";
import { mailHtml, type MailInhalt } from "../src/lib/mailvorlage.ts";

// Supabase setzt den Link selbst ein, an der Stelle von {{ .ConfirmationURL }}.
// Die Vorlage lässt nur https-Links zu, deshalb steht hier ein Platzhalter, der danach ersetzt wird.
const PLATZHALTER = "https://platzhalter.invalid/link";

const vorlagen: { datei: string; inhalt: MailInhalt }[] = [
    {
        datei: "konto-bestaetigen.html",
        inhalt: {
            art: "konto",
            betreff: "Bitte bestätige deine E-Mail-Adresse",
            vorschau: "Ein Klick, dann ist dein Konto beim Update-Manager fertig.",
            titel: "Fast geschafft.",
            text: "Bitte bestätige noch deine E-Mail-Adresse. Danach meldest du dich an und richtest deinen Haushalt ein.",
            knopf: { text: "E-Mail-Adresse bestätigen", adresse: PLATZHALTER },
            fusszeile:
                "Du hast dich nicht beim Update-Manager registriert? Dann ignoriere diese Mail einfach, ohne Klick passiert nichts.",
        },
    },
    {
        datei: "passwort-zuruecksetzen.html",
        inhalt: {
            art: "konto",
            betreff: "Neues Passwort für den Update-Manager",
            vorschau: "Über diesen Link legst du ein neues Passwort fest.",
            titel: "Neues Passwort festlegen.",
            text: "Jemand möchte das Passwort für dein Konto zurücksetzen. Warst du das, klicke auf den Knopf und lege ein neues Passwort fest.",
            knopf: { text: "Neues Passwort festlegen", adresse: PLATZHALTER },
            fusszeile: "Du warst das nicht? Dann ignoriere diese Mail. Dein Passwort bleibt, wie es ist.",
        },
    },
];

mkdirSync("supabase/mail-vorlagen", { recursive: true });
for (const vorlage of vorlagen) {
    const html = mailHtml(vorlage.inhalt).split(PLATZHALTER).join("{{ .ConfirmationURL }}");
    writeFileSync(`supabase/mail-vorlagen/${vorlage.datei}`, `<!-- Betreff: ${vorlage.inhalt.betreff} -->\n${html}\n`);
    console.log("geschrieben:", vorlage.datei);
}
