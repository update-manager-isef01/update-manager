// Seite /datenschutz: Welche Daten die App speichert, wo, wie lange und wie man sie löscht (Q3).
// Verlinkt im Fuß jeder Seite (src/app/layout.tsx) und bei „Konto anlegen“.
import type { Metadata } from "next";
import Link from "next/link";
import { SchmaleSeite } from "@/components/ui/SchmaleSeite";
import { DATENSCHUTZ_KONTAKT } from "@/lib/kontakt";

export const metadata: Metadata = { title: "Datenschutz" };

const LINK = "font-semibold text-tinte underline decoration-[1.5px] underline-offset-4 hover:decoration-[2.5px]";
// Ein Link für sich allein (nicht im Satz): 44 px hoch, damit er auf dem Handy gut zu treffen ist.
const LINK_ALLEIN = `inline-flex min-h-11 items-center ${LINK}`;

// Ein Abschnitt: Überschrift und Text.
function Abschnitt({ titel, children }: { titel: string; children: React.ReactNode }) {
    return (
        <section className="border-t border-linie pt-5">
            <h3 className="font-display text-xl font-semibold leading-tight">{titel}</h3>
            <div className="mt-2 flex flex-col gap-2 text-tinte-2">{children}</div>
        </section>
    );
}

export default function Datenschutz() {
    return (
        <SchmaleSeite
            titel="Datenschutz."
            einleitung="Die App speichert nur, was sie braucht, um dich an Updates zu erinnern. Hier steht, was das ist, wo es liegt und wie du es wieder löschst."
            platteTitel="Was mit deinen Daten passiert"
        >
            <div className="flex flex-col gap-6">
                <Abschnitt titel="Wer dahintersteht">
                    <p>
                        Der Update-Manager ist ein Prototyp aus einem Studienprojekt (ISEF01, IU Internationale
                        Hochschule). Verantwortlich ist das Projektteam. Die App ist nicht für den dauerhaften Einsatz
                        gedacht.
                    </p>
                </Abschnitt>

                <Abschnitt titel="Welche Daten gespeichert werden">
                    <ul className="list-disc pl-5">
                        <li>
                            Konto: deine E-Mail-Adresse, dein Passwort (nur verschlüsselt, niemand kann es lesen) und dein
                            frei gewählter Anzeigename. Dein echter Name ist nicht nötig.
                        </li>
                        <li>Haushalt: sein Name, der Einladungscode, wer Mitglied ist, wer ihn verwaltet und dein Anzeigename.</li>
                        <li>
                            Geräte und Programme: Art, Hersteller, Name, Version, wie oft du erinnert werden möchtest,
                            wann zuletzt geprüft wurde und wer sich darum kümmert.
                        </li>
                        <li>Warnungen und Verlauf: welche Meldung des BSI zu welchem Eintrag passt und was ihr damit gemacht habt.</li>
                    </ul>
                    <p>
                        Es gibt keine Werbung, kein Tracking und keine Statistik-Dienste. Die App setzt nur die Cookies,
                        die für die Anmeldung nötig sind.
                    </p>
                </Abschnitt>

                <Abschnitt titel="Wo die Daten liegen">
                    <ul className="list-disc pl-5">
                        <li>Datenbank und Anmeldung: Supabase, Rechenzentrum in Frankfurt am Main.</li>
                        <li>
                            Die App selbst: Vercel. Die Funktionen laufen in Frankfurt am Main. Vercel ist ein
                            Unternehmen aus den USA und kann Daten auch dort verarbeiten.
                        </li>
                        <li>
                            E-Mails: Resend. Der Versand läuft über ein Rechenzentrum in der EU (Irland). Resend ist
                            ein Unternehmen aus den USA und speichert dort Kontodaten und Protokolle zu den E-Mails,
                            darunter deine E-Mail-Adresse.
                        </li>
                    </ul>
                    {/* N22: Verarbeitung in den USA und ihre Grundlage. */}
                    <p>
                        Für die Übermittlung in die USA gilt: Vercel und Resend sind nach dem EU-U.S. Data Privacy
                        Framework zertifiziert. Dafür gibt es einen Angemessenheitsbeschluss der EU-Kommission
                        (Art. 45 DSGVO). Der Vertrag mit Resend enthält zusätzlich die Standardvertragsklauseln der EU
                        (Art. 46 DSGVO).
                    </p>
                    <p>
                        Die Meldungen holt die App einmal am Tag vom Bürger-CERT des BSI. Dabei werden keine Daten von
                        dir an das BSI geschickt.
                    </p>
                </Abschnitt>

                <Abschnitt titel="Wozu und wie lange">
                    <p>
                        Die Daten werden nur genutzt, damit die App funktioniert: Anmeldung, Übersicht, Abgleich mit
                        den Meldungen des BSI und E-Mails zu Warnungen und fälligen Prüfungen (Art. 6 Abs. 1 lit. b
                        DSGVO). Sie bleiben gespeichert, bis du dein Konto oder den Haushalt löschst.
                    </p>
                </Abschnitt>

                <Abschnitt titel="So löschst du deine Daten">
                    <p>
                        Auf der Seite „Haushalt“ ganz unten. „Konto löschen“ entfernt dein Konto. Der Haushalt bleibt für
                        die anderen. Wer den Haushalt verwaltet, gibt vorher die Rolle an ein anderes Mitglied ab. Ist
                        niemand sonst im Haushalt, wird er mitgelöscht. „Haushalt löschen“ entfernt den Haushalt mit
                        allen Geräten, Programmen, Warnungen und dem Verlauf.
                    </p>
                    <p>
                        Bist du noch in keinem Haushalt, findest du „Konto löschen“ auf der Seite „Haushalt
                        einrichten“ unten.
                    </p>
                </Abschnitt>

                <Abschnitt titel="Deine Rechte">
                    <p>
                        Du kannst Auskunft über deine Daten verlangen, sie berichtigen, löschen oder einschränken lassen,
                        sie mitnehmen und der Verarbeitung widersprechen. Außerdem kannst du dich bei einer
                        Datenschutz-Aufsichtsbehörde beschweren.
                    </p>
                </Abschnitt>

                {/* N15: eine Adresse für Auskunft und Löschung. */}
                <Abschnitt titel="Kontakt">
                    <p>
                        Für Auskunft über deine Daten, ihre Löschung und alle anderen Fragen zum Datenschutz schreib an{" "}
                        <a href={`mailto:${DATENSCHUTZ_KONTAKT}`} className={LINK}>
                            {DATENSCHUTZ_KONTAKT}
                        </a>
                        .
                    </p>
                    <p>
                        Konto und Haushalt kannst du auch selbst in der App löschen, ohne uns zu schreiben (siehe
                        „So löschst du deine Daten“).
                    </p>
                </Abschnitt>

                <p className="border-t border-linie pt-5">
                    <Link href="/" className={LINK_ALLEIN}>
                        Zur Startseite
                    </Link>
                </p>
            </div>
        </SchmaleSeite>
    );
}
