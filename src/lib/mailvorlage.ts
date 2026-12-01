// Die Vorlage für alle E-Mails der App: als HTML im Stil der App und als reiner Text.
// Beides entsteht aus denselben Angaben, so steht in beiden Fassungen dasselbe.
//
// Warum so viele Tabellen und Stile direkt am Element? Viele Mailprogramme (Outlook, Gmail)
// verstehen kein modernes CSS und werfen <style> teilweise weg. Tabellen mit Stilen am Element
// sehen dagegen überall gleich aus.

// Die Farben der App (siehe globals.css), hier fest eingetragen, weil Mails kein CSS laden.
const FARBE = {
    grund: "#f3f2ee",
    weiss: "#ffffff",
    tinte: "#18191c",
    tinte2: "#4a4c51",
    tinte3: "#62646a",
    linie: "#dcdad3",
    warnung: "#b3261e",
    warnungHell: "#fbe7e4",
    faellig: "#8a5300",
    faelligMarke: "#b5730c",
    gut: "#297340",
};

const SCHRIFT = "'Segoe UI', Arial, Helvetica, sans-serif";
const SCHRIFT_TITEL = "'Arial Narrow', 'Segoe UI', Arial, sans-serif";

export type MailInhalt = {
    art: "warnung" | "erinnerung" | "konto"; // konto: Mails von Supabase (Bestätigung, Passwort)
    betreff: string;
    vorschau: string; // kurzer Satz, den viele Mailprogramme neben dem Betreff zeigen
    titel: string; // große Überschrift, z. B. „Mozilla Firefox ist möglicherweise betroffen.“
    text: string; // Erklärung in einem Absatz
    schritteTitel?: string; // z. B. „So geht’s beim Browser“
    schritte?: string[];
    // Sammelmail: ein Abschnitt pro Punkt, jeweils mit eigener Anleitung und Link zur Meldung des BSI.
    abschnitte?: { titel: string; text: string; quelle?: string }[];
    knopf?: { text: string; adresse: string }; // Link in die App
    quelle?: string; // Link zur Meldung des BSI
    fusszeile?: string; // kleiner Text unter der Platte, sonst der Hinweis zu Warnungen und Erinnerungen
};

// Die Fußzeile der Warn- und Erinnerungsmails.
const FUSSZEILE =
    "Du bekommst diese Mail, weil du in einem Haushalt im Update-Manager bist. Pro Warnung kommt nur eine Mail, an fällige Prüfungen erinnern wir höchstens einmal pro Woche.";

// Macht Text sicher für HTML: < > & " ' werden zu Zeichen, die nur angezeigt werden.
export function maskiere(text: string) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// Nur echte https-Adressen kommen als Link in die Mail.
function sichereAdresse(adresse: string | undefined) {
    return adresse && /^https:\/\/[^\s"'<>]+$/.test(adresse) ? adresse : undefined;
}

// Die Leuchte links neben der Überschrift: rot mit „!“ bei einer Warnung,
// bei einer fälligen Prüfung hell mit Ocker-Rand und Kreispfeil (wie „fällig“ in der App).
function leuchte(art: MailInhalt["art"]) {
    if (art === "konto") {
        return `<td width="44" valign="top" style="padding:4px 14px 0 0;">
<div style="width:36px;height:36px;border-radius:6px;border:2px solid ${FARBE.tinte};background:#ffffff;color:${FARBE.tinte};font:700 20px/36px Georgia, serif;text-align:center;">i</div></td>`;
    }
    if (art === "warnung") {
        return `<td width="44" valign="top" style="padding:4px 14px 0 0;">
<div style="width:40px;height:40px;border-radius:6px;background:${FARBE.warnung};color:#ffffff;font:700 26px/40px ${SCHRIFT};text-align:center;">!</div></td>`;
    }
    return `<td width="44" valign="top" style="padding:4px 14px 0 0;">
<div style="width:36px;height:36px;border-radius:6px;border:2px solid ${FARBE.faelligMarke};background:#fff7e8;color:${FARBE.faellig};font:700 20px/36px ${SCHRIFT};text-align:center;">&#8635;</div></td>`;
}

export function mailHtml(inhalt: MailInhalt) {
    // Farbe und Wort oben in der Platte, je nach Art der Mail.
    const AUSSEHEN = {
        warnung: { balken: FARBE.warnung, status: "Warnung", statusFarbe: FARBE.warnung },
        erinnerung: { balken: FARBE.faelligMarke, status: "Prüfung fällig", statusFarbe: FARBE.faellig },
        konto: { balken: FARBE.tinte, status: "Dein Konto", statusFarbe: FARBE.tinte2 },
    };
    const { balken, status, statusFarbe } = AUSSEHEN[inhalt.art];
    const knopfAdresse = sichereAdresse(inhalt.knopf?.adresse);
    const quelle = sichereAdresse(inhalt.quelle);

    const schritte =
        inhalt.schritte && inhalt.schritte.length > 0
            ? `<tr><td style="padding:20px 28px 0;">
<p style="margin:0 0 10px;font:700 15px/1.4 ${SCHRIFT};color:${FARBE.tinte};">${maskiere(inhalt.schritteTitel ?? "So geht’s")}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
${inhalt.schritte
    .map(
        (schritt, nummer) => `<tr>
<td width="30" valign="top" style="padding:0 10px 10px 0;"><div style="width:24px;height:24px;border-radius:12px;background:${FARBE.tinte};color:#ffffff;font:700 13px/24px ${SCHRIFT};text-align:center;">${nummer + 1}</div></td>
<td valign="top" style="padding:2px 0 10px;font:16px/1.5 ${SCHRIFT};color:${FARBE.tinte};">${maskiere(schritt)}</td>
</tr>`
    )
    .join("\n")}
</table></td></tr>`
            : "";

    const abschnitte = (inhalt.abschnitte ?? [])
        .map((abschnitt) => {
            const link = sichereAdresse(abschnitt.quelle);
            return `<tr><td style="padding:18px 28px 0;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
<td style="border-top:1px solid ${FARBE.linie};padding-top:14px;">
<p style="margin:0 0 6px;font:700 16px/1.4 ${SCHRIFT};color:${FARBE.tinte};">${maskiere(abschnitt.titel)}</p>
<p style="margin:0;font:15px/1.55 ${SCHRIFT};color:${FARBE.tinte};">${maskiere(abschnitt.text)}</p>${
                link
                    ? `
<p style="margin:8px 0 0;font:14px/1.5 ${SCHRIFT};color:${FARBE.tinte2};"><a href="${maskiere(link)}" style="color:${FARBE.tinte};font-weight:700;">Meldung des BSI ansehen</a></p>`
                    : ""
            }
</td></tr></table></td></tr>`;
        })
        .join("\n");

    const knopf = knopfAdresse
        ? // Der Knopf ist grün, nicht schwarz: Postfächer im Dunkelmodus (Yahoo, Outlook) machen die weiße
          // Platte dunkel, ein schwarzer Knopf wäre dann kaum zu sehen. Grün bleibt in beiden Modi deutlich.
          `<tr><td style="padding:24px 28px 0;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="border-radius:6px;background:${FARBE.gut};background-image:linear-gradient(${FARBE.gut},${FARBE.gut});">
<a href="${maskiere(knopfAdresse)}" style="display:inline-block;padding:14px 22px;font:700 16px/1 ${SCHRIFT};color:#ffffff;text-decoration:none;border-radius:6px;border:2px solid ${FARBE.gut};">${maskiere(inhalt.knopf!.text)}</a>
</td></tr></table></td></tr>`
        : "";

    const anlage = quelle
        ? `<tr><td style="padding:22px 28px 0;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
<td style="border-top:1px solid ${FARBE.linie};padding-top:14px;font:14px/1.5 ${SCHRIFT};color:${FARBE.tinte2};">
Quelle: <a href="${maskiere(quelle)}" style="color:${FARBE.tinte};font-weight:700;">Meldung des BSI ansehen</a>
</td></tr></table></td></tr>`
        : "";

    return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light">
<title>${maskiere(inhalt.betreff)}</title>
</head>
<body style="margin:0;padding:0;background:${FARBE.grund};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${FARBE.grund};">${maskiere(inhalt.vorschau)}</div>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:${FARBE.grund};">
<tr><td align="center" style="padding:28px 12px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:560px;">

<tr><td style="padding:0 4px 14px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="padding-right:8px;"><div style="width:14px;height:14px;border-radius:3px;background:${balken};"></div></td>
<td style="font:700 17px/1 ${SCHRIFT_TITEL};color:${FARBE.tinte};letter-spacing:0.2px;">Update-Manager</td>
</tr></table></td></tr>

<tr><td style="background:${FARBE.weiss};border-radius:8px;border-top:5px solid ${balken};padding:0 0 28px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
<tr><td style="padding:24px 28px 0;font:700 14px/1.4 ${SCHRIFT};color:${statusFarbe};text-transform:uppercase;letter-spacing:0.6px;">${status}</td></tr>
<tr><td style="padding:10px 28px 0;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
${leuchte(inhalt.art)}
<td valign="top"><h1 style="margin:0;font:700 26px/1.2 ${SCHRIFT_TITEL};color:${FARBE.tinte};">${maskiere(inhalt.titel)}</h1></td>
</tr></table></td></tr>
<tr><td style="padding:16px 28px 0;font:16px/1.55 ${SCHRIFT};color:${FARBE.tinte};">${maskiere(inhalt.text)}</td></tr>
${schritte}
${abschnitte}
${knopf}
${anlage}
</table></td></tr>

<tr><td style="padding:18px 8px 0;font:13px/1.5 ${SCHRIFT};color:${FARBE.tinte3};">
${maskiere(inhalt.fusszeile ?? FUSSZEILE)}
</td></tr>

</table></td></tr></table>
</body>
</html>`;
}

// Dieselbe Mail als reiner Text, für Mailprogramme ohne HTML.
export function mailText(inhalt: MailInhalt) {
    const teile = [inhalt.titel, inhalt.text];
    if (inhalt.schritte && inhalt.schritte.length > 0) {
        teile.push(
            `${inhalt.schritteTitel ?? "So geht’s"}:\n` +
                inhalt.schritte.map((schritt, nummer) => `${nummer + 1}. ${schritt}`).join("\n")
        );
    }
    for (const abschnitt of inhalt.abschnitte ?? []) {
        const link = sichereAdresse(abschnitt.quelle);
        teile.push([abschnitt.titel, abschnitt.text, link ? `Meldung des BSI: ${link}` : ""].filter(Boolean).join("\n"));
    }
    const knopfAdresse = sichereAdresse(inhalt.knopf?.adresse);
    if (knopfAdresse) {
        teile.push(`${inhalt.knopf!.text}: ${knopfAdresse}`);
    }
    const quelle = sichereAdresse(inhalt.quelle);
    if (quelle) {
        teile.push(`Meldung des BSI: ${quelle}`);
    }
    return teile.join("\n\n");
}
