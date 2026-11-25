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
        betreff: `Wichtiges Update für ${name}`,
        vorschau: `Das BSI warnt vor einer Sicherheitslücke. So spielst du das Update ein.`,
        titel: `${name} braucht ein Update.`,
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
