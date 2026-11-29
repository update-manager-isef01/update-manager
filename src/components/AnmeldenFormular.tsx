// Das Formular „Anmelden“ in der Platte der Startseite (/) und der Seite /anmelden.
// Meldet bei Supabase an und führt danach zur Übersicht. Das Aussehen kommt aus Feld, Knopf und Hinweis.
"use client";

import {useState} from "react";
import {useRouter} from "next/navigation";
import {createClient} from "@/lib/supabase/client";
import Link from "next/link";
import { Feld } from "@/components/ui/Feld";
import { Knopf } from "@/components/ui/Knopf";
import { Hinweis } from "@/components/ui/Karte";

// Der Link unter der Haarlinie: unterstrichen und 44 px hoch, damit er gut zu treffen ist.
const LINK = [
    "inline-flex min-h-11 items-center font-semibold text-tinte underline decoration-[1.5px]",
    "underline-offset-4 hover:decoration-[2.5px]",
].join(" ");

// linkAbgelaufen: Man kommt über einen alten Bestätigungslink (siehe src/app/auth/confirm/page.tsx).
// kontoGeloescht: Man kommt direkt nach „Konto löschen“ hierher.
export default function AnmeldenFormular({
    linkAbgelaufen = false,
    kontoGeloescht = false,
}: {
    linkAbgelaufen?: boolean;
    kontoGeloescht?: boolean;
}) {
    const [email, setEmail] = useState("");
    const [passwort, setPasswort] = useState("");
    const [meldung, setMeldung] = useState("");
    // Waren E-Mail oder Passwort falsch? Nur dann sind die beiden Felder rot markiert.
    const [falscheDaten, setFalscheDaten] = useState(false);
    // Läuft die Anmeldung gerade? Dann zeigt der Knopf „Wird angemeldet …“ und lässt sich nicht noch einmal drücken.
    const [wartet, setWartet] = useState(false);
    // Ist das Konto noch nicht bestätigt? Dann gibt es den Knopf „Bestätigungsmail neu senden“.
    const [unbestaetigt, setUnbestaetigt] = useState(linkAbgelaufen);
    const [neuGesendet, setNeuGesendet] = useState("");
    const router = useRouter();

    // Schickt die Mail „Bitte bestätige deine E-Mail-Adresse“ noch einmal, mit einem frischen Link.
    // Wichtig, wenn die erste Mail erst spät (zum Beispiel im Spam-Ordner) gefunden wurde.
    async function neuSenden() {
        if (!email) {
            setNeuGesendet("Trag oben deine E-Mail-Adresse ein, dann schicken wir die Mail noch einmal.");
            return;
        }
        const supabase = createClient();
        const { error } = await supabase.auth.resend({ type: "signup", email: email });
        if (error && error.status === 429) {
            setNeuGesendet("Bitte warte einen Moment und versuche es dann noch einmal.");
        } else if (error) {
            setNeuGesendet("Das hat nicht geklappt. Bitte versuche es noch einmal.");
        } else {
            setNeuGesendet("Die Mail ist unterwegs. Keine Mail da? Schau auch im Spam-Ordner nach.");
        }
    }

    async function anmelden(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        // Den Hinweis vom letzten Versuch entfernen. Kommt derselbe Fehler noch einmal, erscheint er neu
        // und wird auch wieder vorgelesen.
        setMeldung("");
        setFalscheDaten(false);
        setWartet(true);
        const supabase = createClient();

        const {error} = await supabase.auth.signInWithPassword({
            email: email,
            password: passwort,
        });

        if (error) {
            // Nur bei falschen Zugangsdaten liegt es an der Eingabe. Ist die Anmeldung gerade nicht
            // erreichbar (kein Netz, Dienst gestört), soll es nicht so aussehen, als wäre das Passwort falsch.
            const falsch = error.code === "invalid_credentials" || error.message === "Invalid login credentials";

            if (falsch) {
                setMeldung("E-Mail oder Passwort stimmt nicht.");
            } else if (error.code === "email_not_confirmed") {
                setMeldung("Bitte bestätige zuerst deine E-Mail-Adresse. Den Link dazu findest du in deinem Postfach.");
                setUnbestaetigt(true);
            } else {
                setMeldung("Die Anmeldung ist gerade nicht erreichbar. Bitte versuche es später noch einmal.");
            }
            setFalscheDaten(falsch);
            setWartet(false);
        } else {
            // Der Knopf wartet weiter, bis die Übersicht da ist.
            router.push("/dashboard");
        }
    }

    // Das Aussehen kommt aus den Bausteinen in src/components/ui.
    // Die Platte mit der Überschrift „Anmelden“ baut SchmaleSeite, hier steht nur ihr Inhalt.
    return (
        <>
            <form onSubmit={anmelden} className="flex flex-col gap-5">
                {/* Bei falschen Zugangsdaten sind beide Felder als ungültig markiert (roter Rand, aria-invalid).
                    Den Grund nennt nur der Hinweis über dem Knopf, damit er nicht doppelt dasteht. */}
                <Feld
                    label="E-Mail-Adresse"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={falscheDaten ? true : undefined}
                    required
                />
                <Feld
                    label="Passwort"
                    name="passwort"
                    type="password"
                    autoComplete="current-password"
                    value={passwort}
                    onChange={(e) => setPasswort(e.target.value)}
                    aria-invalid={falscheDaten ? true : undefined}
                    required
                />

                {meldung && <Hinweis art="warnung">{meldung}</Hinweis>}

                {/* -mt-3: Der Link gehört zum Passwortfeld und steht deshalb dicht darunter, rechtsbündig. */}
                <p className="-mt-3 text-right text-sm">
                    <Link href="/passwort-vergessen" className={LINK}>
                        Passwort vergessen?
                    </Link>
                </p>

                {kontoGeloescht && !meldung && <Hinweis art="gut">Dein Konto ist gelöscht.</Hinweis>}

                {linkAbgelaufen && !meldung && (
                    <Hinweis art="info">
                        Der Bestätigungslink ist abgelaufen oder wurde schon benutzt. Ist dein Konto schon bestätigt,
                        melde dich einfach an. Sonst fordere unten eine neue Mail an.
                    </Hinweis>
                )}

                {unbestaetigt && (
                    <div className="flex flex-col gap-3">
                        <Knopf type="button" art="neben" breit onClick={neuSenden}>
                            Bestätigungsmail neu senden
                        </Knopf>
                        {neuGesendet && <Hinweis art="info">{neuGesendet}</Hinweis>}
                    </div>
                )}

                <Knopf type="submit" voll wartet={wartet} wartenText="Wird angemeldet …" className="mt-1">
                    Anmelden
                </Knopf>
            </form>

            <p className="mt-5 border-t border-linie pt-3 text-tinte-2">
                Noch kein Konto?{" "}
                <Link href="/registrieren" className={LINK}>
                    Konto anlegen
                </Link>
            </p>
        </>
    );
}
