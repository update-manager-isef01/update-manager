// Das Formular „Konto anlegen“ in der Platte der Seite /registrieren.
// Legt das Konto bei Supabase an. Das Aussehen kommt aus Feld, Knopf und Hinweis.
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { Feld } from "@/components/ui/Feld";
import { Knopf } from "@/components/ui/Knopf";
import { Hinweis } from "@/components/ui/Karte";

// Der Link unter der Haarlinie: unterstrichen und 44 px hoch, damit er gut zu treffen ist.
const LINK = [
    "inline-flex min-h-11 items-center font-semibold text-tinte underline decoration-[1.5px]",
    "underline-offset-4 hover:decoration-[2.5px]",
].join(" ");

export default function RegistrierenFormular() {
    const [anzeigename, setAnzeigename] = useState("");
    const [email, setEmail] = useState("");
    const [passwort, setPasswort] = useState("");
    const [meldung, setMeldung] = useState("");
    // true, wenn das Konto angelegt ist, die E-Mail-Adresse aber erst noch bestätigt werden muss.
    const [bestaetigen, setBestaetigen] = useState(false);
    // Läuft die Anfrage gerade? Dann zeigt der Knopf „Konto wird angelegt …“ und lässt sich nicht noch einmal drücken.
    const [wartet, setWartet] = useState(false);
    const router = useRouter();

    async function registrieren(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        // Die Hinweise vom letzten Versuch entfernen (Fehler und „Fast geschafft“). Kommt dasselbe
        // noch einmal, erscheint der Hinweis neu und wird auch wieder vorgelesen.
        setMeldung("");
        setBestaetigen(false);
        setWartet(true);

        const supabase = createClient();

        const { data, error } = await supabase.auth.signUp({
            email: email,
            password: passwort,
            // F1: frei gewählter Name. Er wird beim Anlegen oder Beitreten des Haushalts übernommen
            // (src/components/HaushaltEinrichten.tsx).
            options: { data: { anzeigename: anzeigename.trim() } },
        });

        if (error) {
            // Die Meldungen von Supabase sind englisch. Die häufigsten übersetzen wir.
            if (error.status === 429) {
                setMeldung("Zu viele Versuche. Bitte warte einen Moment und versuche es dann noch einmal.");
            } else if (error.code === "user_already_exists" || error.message.includes("already registered")) {
                setMeldung("Mit dieser E-Mail-Adresse gibt es schon ein Konto.");
            } else if (error.code === "weak_password" || error.message.startsWith("Password should")) {
                setMeldung("Das Passwort ist zu kurz. Nimm mindestens 8 Zeichen.");
            } else {
                setMeldung("Das hat nicht geklappt. Bitte versuche es noch einmal.");
            }
            setWartet(false);
        } else if (!data.session) {
            // In Supabase ist „Confirm email“ eingeschaltet: Angemeldet ist man erst nach dem Klick
            // auf den Link in der E-Mail. Bis dahin gibt es keine Sitzung.
            setMeldung("");
            setBestaetigen(true);
            setWartet(false);
        } else {
            // Die E-Mail-Bestätigung ist ausgeschaltet: Man ist sofort angemeldet.
            // Der Knopf wartet weiter, bis die Übersicht da ist.
            router.push("/dashboard");
        }
    }

    // Das Aussehen kommt aus den Bausteinen in src/components/ui.
    // Die Platte mit der Überschrift „Konto anlegen“ baut SchmaleSeite, hier steht nur ihr Inhalt.
    return (
        <>
            <form onSubmit={registrieren} className="flex flex-col gap-5">
                <Feld
                    label="Dein Name"
                    name="anzeigename"
                    autoComplete="nickname"
                    hinweis="Frei wählbar, dein echter Name ist nicht nötig. So sehen dich die anderen im Haushalt."
                    value={anzeigename}
                    onChange={(e) => setAnzeigename(e.target.value)}
                    maxLength={40}
                    pattern=".*\S.*"
                    title="Bitte trag hier etwas ein."
                    required
                />
                <Feld
                    label="E-Mail-Adresse"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <Feld
                    label="Passwort"
                    name="passwort"
                    type="password"
                    autoComplete="new-password"
                    hinweis="Mindestens 8 Zeichen."
                    value={passwort}
                    onChange={(e) => setPasswort(e.target.value)}
                    minLength={8}
                    required
                />

                {/* Der Fehler steht über dem Knopf. Sein Text sagt schon, welches Feld gemeint ist. */}
                {meldung && <Hinweis art="warnung">{meldung}</Hinweis>}

                {bestaetigen && (
                    <Hinweis art="info">
                        <p>Fast geschafft: Wir haben dir eine E-Mail geschickt. Öffne den Link darin und melde dich danach an.</p>
                        {/* Bewusst kein „Adresse schon benutzt“: Sonst ließe sich testen, wer ein Konto hat.
                            Deshalb nennt der Hinweis beide Gründe, warum keine Mail kommt. */}
                        <p className="mt-2">
                            Keine Mail da? Schau auch im Spam-Ordner nach. Vielleicht hast du schon ein Konto. Dann melde
                            dich an oder nutze „Passwort vergessen?“.
                        </p>
                    </Hinweis>
                )}

                <p className="text-sm text-tinte-2">
                    Was mit deinen Daten passiert, steht im{" "}
                    <Link href="/datenschutz" className="font-semibold text-tinte underline underline-offset-4">
                        Datenschutz
                    </Link>
                    .
                </p>

                <Knopf type="submit" voll wartet={wartet} wartenText="Konto wird angelegt …" className="mt-1">
                    Konto anlegen
                </Knopf>
            </form>

            <p className="mt-5 border-t border-linie pt-3 text-tinte-2">
                Schon ein Konto?{" "}
                <Link href="/anmelden" className={LINK}>
                    Anmelden
                </Link>
            </p>
        </>
    );
}
