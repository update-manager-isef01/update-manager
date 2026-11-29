// Was in den zwei E-Mails der App steht: Warnung (Update nötig) und Erinnerung (Prüfung fällig).
// Das Aussehen steckt in mailvorlage.ts. Der tägliche Abruf und die Vorschau benutzen beide diese Funktionen.
import { erklaerung, schritte, schritteTitel } from "@/lib/anleitungen";
import { istSeiteDesBsi } from "@/lib/bsi";
import { mailName } from "@/lib/mail";
import type { MailInhalt } from "@/lib/mailvorlage";
import type { Eintrag } from "@/lib/typen";

// Mail zu einer Warnung des BSI. adresse: Adresse der App (leer, wenn unbekannt), link: Meldung des BSI.
export function warnMail(eintrag: Eintrag, adresse: string, link: string): MailInhalt {
    const name = mailName(eintrag);

    return {
        art: "warnung",
        betreff: `Sicherheitswarnung: ${name} ist möglicherweise betroffen`,
        vorschau: `Das BSI warnt vor einer Sicherheitslücke. So spielst du das Update ein.`,
        titel: `${name} ist möglicherweise betroffen.`,
        text: erklaerung(eintrag, name),
        schritteTitel: schritteTitel(eintrag),
        schritte: schritte(eintrag),
        knopf: adresse ? { text: "Zur Übersicht", adresse: `${adresse}/dashboard` } : undefined,
        // Der Link kommt aus der Datenbank. In die Mail kommt er nur, wenn er wirklich zum BSI führt.
        quelle: istSeiteDesBsi(link) ? link : undefined,
    };
}

// Mail, wenn eine Prüfung fällig ist.
export function erinnerungsMail(eintrag: Eintrag, adresse: string): MailInhalt {
    const name = mailName(eintrag);

    return {
        art: "erinnerung",
        betreff: `Bitte prüfen: ${name}`,
        vorschau: `Schau kurz nach, ob ${name} auf dem neuesten Stand ist.`,
        titel: `${name} wartet auf eine Prüfung.`,
        text: `Schau bitte nach, ob ${name} auf dem neuesten Stand ist. Danach hakst du die Prüfung in der App ab, dann ist bis zur nächsten Erinnerung Ruhe.`,
        schritteTitel: schritteTitel(eintrag),
        schritte: schritte(eintrag),
        knopf: adresse ? { text: "Prüfung abhaken", adresse: `${adresse}/bestand/${eintrag.id}` } : undefined,
    };
}

// Sammelmail (F8): Hat ein Mitglied an einem Tag mehr als eine Sache zu tun, kommt alles in einer Mail.
// warnungen: Einträge mit neuer Warnung, pruefungen: Einträge mit fälliger Prüfung.
export function sammelMail(warnungen: Eintrag[], pruefungen: Eintrag[], adresse: string): MailInhalt {
    const anzahl = warnungen.length + pruefungen.length;
    const teile = [
        warnungen.length === 1 ? "1 Warnung" : warnungen.length > 1 ? `${warnungen.length} Warnungen` : "",
        pruefungen.length === 1 ? "1 Prüfung" : pruefungen.length > 1 ? `${pruefungen.length} Prüfungen` : "",
    ].filter(Boolean);

    return {
        art: warnungen.length > 0 ? "warnung" : "erinnerung",
        betreff: `Update-Manager: ${teile.join(" und ")}`,
        vorschau: `Heute stehen ${anzahl} Dinge an. Alles in einer Mail.`,
        titel: `Heute stehen ${anzahl} Dinge an.`,
        text:
            warnungen.length > 0
                ? "Das BSI warnt vor Sicherheitslücken, die deine Geräte oder Programme betreffen können. Auf der Übersicht stehen zu jedem Punkt die Schritte und die Meldung des BSI."
                : "Ein paar Prüfungen sind fällig. Schau nach, ob es Updates gibt, und hake die Prüfung danach in der App ab.",
        schritteTitel: "Das steht an",
        schritte: [
            ...warnungen.map((eintrag) => `${mailName(eintrag)}: möglicherweise betroffen, Update einspielen.`),
            ...pruefungen.map((eintrag) => `${mailName(eintrag)}: Prüfung fällig.`),
        ],
        knopf: adresse ? { text: "Zur Übersicht", adresse: `${adresse}/dashboard` } : undefined,
    };
}
