// Was in den zwei E-Mails der App steht: Warnung (Update nötig) und Erinnerung (Prüfung fällig).
// Das Aussehen steckt in mailvorlage.ts. Der tägliche Abruf und die Vorschau benutzen beide diese Funktionen.
import { erklaerung, schritte, schritteTitel } from "@/lib/anleitungen";
import { istSeiteDesBsi } from "@/lib/bsi";
import { mailName } from "@/lib/mail";
import type { MailInhalt } from "@/lib/mailvorlage";
import type { Eintrag } from "@/lib/typen";

// F6: Die eingetragene Version steht beim Treffer dabei. Sie unterdrückt keinen Treffer, hilft aber beim
// Vergleich mit den Versionen in der Meldung.
function versionSatz(eintrag: Eintrag) {
    const version = eintrag.version.trim();
    return version ? `Bei dir eingetragen: Version ${version}. ` : "Bei dir ist keine Version eingetragen. ";
}

// Mail zu einer Warnung des BSI. adresse: Adresse der App (leer, wenn unbekannt), link: Meldung des BSI.
export function warnMail(eintrag: Eintrag, adresse: string, link: string): MailInhalt {
    const name = mailName(eintrag);

    return {
        art: "warnung",
        betreff: `Sicherheitswarnung: ${name} ist möglicherweise betroffen`,
        vorschau: `Das BSI warnt vor einer Sicherheitslücke. So spielst du das Update ein.`,
        titel: `${name} ist möglicherweise betroffen.`,
        text: versionSatz(eintrag) + erklaerung(eintrag, name),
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
// Jede Warnung bekommt wie die Einzelmail die Prüfanleitung und den Link zur Meldung des BSI (N17).
// warnungen: Einträge mit neuer Warnung und Link der Meldung, pruefungen: Einträge mit fälliger Prüfung.
export function sammelMail(
    warnungen: { eintrag: Eintrag; link: string }[],
    pruefungen: Eintrag[],
    adresse: string
): MailInhalt {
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
                ? "Das BSI warnt vor Sicherheitslücken, die deine Geräte oder Programme betreffen können. Ob sie dich wirklich betreffen, prüfst du selbst, wie unten beschrieben."
                : "Ein paar Prüfungen sind fällig. Schau nach, ob es Updates gibt, und hake die Prüfung danach in der App ab.",
        abschnitte: [
            ...warnungen.map(({ eintrag, link }) => {
                const name = mailName(eintrag);
                return {
                    titel: `${name}: möglicherweise betroffen`,
                    text:
                        versionSatz(eintrag) +
                        `So prüfst du es: Vergleiche deine Version mit den Versionen in der Meldung des BSI. ` +
                        `Ist deine Version betroffen oder bist du unsicher, spiel das neueste Update ein. ` +
                        `Trifft die Meldung nicht zu, sag es in der App mit „Trifft nicht zu“.`,
                    quelle: istSeiteDesBsi(link) ? link : undefined,
                };
            }),
            ...pruefungen.map((eintrag) => ({
                titel: `${mailName(eintrag)}: Prüfung fällig`,
                text: "Schau nach, ob es ein Update gibt, und hake die Prüfung danach in der App ab.",
            })),
        ],
        knopf: adresse ? { text: "Zur Übersicht", adresse: `${adresse}/dashboard` } : undefined,
    };
}
