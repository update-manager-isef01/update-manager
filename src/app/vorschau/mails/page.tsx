// Vorschau der E-Mails der App (Warnung, Erinnerung und Sammelmail) mit den Daten von „Familie Berger“.
// Jede Mail steht in einem eigenen Rahmen, einmal in Handy-Breite und einmal so breit wie am Computer.
// So sieht man das HTML genau so, wie es an Resend geht.
import type { Metadata } from "next";
import { fritzbox, standOffen } from "@/app/vorschau/beispiel";
import { nurLokal } from "@/app/vorschau/nur-lokal";
import { Karte } from "@/components/ui/Karte";
import { SchmaleSeite } from "@/components/ui/SchmaleSeite";
import { erinnerungsMail, sammelMail, warnMail } from "@/lib/mailinhalte";
import { mailHtml, mailText } from "@/lib/mailvorlage";

export const metadata: Metadata = { title: "Vorschau: E-Mails" };

// Dieselbe echte Meldung wie in den Beispieldaten (Firefox, Feed vom 25.11.2026).
const BSI_LINK = "https://wid.cert-bund.de/portal/wid/buergercert/details?uuid=45337592-a9cc-4622-9824-2b8d981c0b60";
const APP = "https://app.update-manager-haushalt.com";

export default function VorschauMails() {
    nurLokal(); // auf Vercel: 404

    const firefox = standOffen.eintraege.find((e) => e.id === "e-firefox") ?? fritzbox;
    const mails = [
        { titel: "Warnung: Update nötig", inhalt: warnMail(firefox, APP, BSI_LINK) },
        { titel: "Erinnerung: Prüfung fällig", inhalt: erinnerungsMail(fritzbox, APP) },
        // Mehr als ein Punkt an einem Tag: alles in einer Mail (F8).
        {
            titel: "Sammelmail: mehrere Punkte an einem Tag",
            inhalt: sammelMail(
                [{ eintrag: firefox, link: BSI_LINK }],
                standOffen.eintraege.filter((e) => e.id !== firefox.id).slice(0, 2),
                APP
            ),
        },
    ];

    return (
        <SchmaleSeite
            titel="E-Mails"
            einleitung="So sehen die Mails aus, die der tägliche Abruf verschickt. Links in Handy-Breite, rechts am Computer."
        >
            {mails.map((mail) => (
                <Karte key={mail.titel} titel={mail.titel}>
                    <p className="text-sm text-tinte-2">
                        Betreff: <strong className="text-tinte">{mail.inhalt.betreff}</strong>
                    </p>
                    <div className="mt-4 flex flex-wrap gap-6">
                        <iframe
                            title={`${mail.titel}, Handy`}
                            srcDoc={mailHtml(mail.inhalt)}
                            className="h-[56rem] w-[22.5rem] max-w-full rounded-lg border border-linie bg-white"
                        />
                        <iframe
                            title={`${mail.titel}, Computer`}
                            srcDoc={mailHtml(mail.inhalt)}
                            className="hidden h-[56rem] w-[40rem] rounded-lg border border-linie bg-white lg:block"
                        />
                    </div>
                    <details className="mt-4">
                        <summary className="cursor-pointer text-sm font-semibold">Fassung als reiner Text</summary>
                        <pre className="mt-2 whitespace-pre-wrap rounded-lg bg-white p-4 text-sm">{mailText(mail.inhalt)}</pre>
                    </details>
                </Karte>
            ))}
        </SchmaleSeite>
    );
}
