// Das Formular „Passwort vergessen“: schickt eine Mail mit einem Link zum Festlegen eines neuen Passworts.
"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Feld } from "@/components/ui/Feld";
import { Knopf } from "@/components/ui/Knopf";
import { Hinweis } from "@/components/ui/Karte";

const LINK = [
    "inline-flex min-h-11 items-center font-semibold text-tinte underline decoration-[1.5px]",
    "underline-offset-4 hover:decoration-[2.5px]",
].join(" ");

export default function PasswortVergessenFormular({ abgelaufen = false }: { abgelaufen?: boolean }) {
    const [email, setEmail] = useState("");
    const [meldung, setMeldung] = useState("");
    const [verschickt, setVerschickt] = useState(false);
    const [wartet, setWartet] = useState(false);

    async function anfordern(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        setMeldung("");
        setVerschickt(false);
        setWartet(true);

        const supabase = createClient();
        const { error } = await supabase.auth.resetPasswordForEmail(email);

        // Zu viele Anfragen hintereinander: Supabase lässt nur alle paar Sekunden eine Mail zu.
        if (error && error.status === 429) {
            setMeldung("Bitte warte einen Moment und versuche es dann noch einmal.");
        } else if (error) {
            setMeldung("Das hat nicht geklappt. Bitte versuche es noch einmal.");
        } else {
            // Bewusst dieselbe Antwort, ob es die Adresse gibt oder nicht. So lässt sich nicht
            // herausfinden, wer ein Konto hat.
            setVerschickt(true);
        }
        setWartet(false);
    }

    return (
        <>
            {abgelaufen && !verschickt && (
                <div className="mb-5">
                    <Hinweis art="warnung">Der Link ist abgelaufen oder wurde schon benutzt. Fordere hier einen neuen an.</Hinweis>
                </div>
            )}

            <form onSubmit={anfordern} className="flex flex-col gap-5">
                <Feld
                    label="E-Mail-Adresse"
                    name="email"
                    type="email"
                    autoComplete="email"
                    hinweis="An diese Adresse schicken wir einen Link für ein neues Passwort."
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                {meldung && <Hinweis art="warnung">{meldung}</Hinweis>}
                {verschickt && (
                    <Hinweis art="gut">
                        Wenn es ein Konto mit dieser Adresse gibt, ist die Mail unterwegs. Öffne den Link darin, er gilt
                        eine Stunde. Keine Mail da? Schau auch im Spam-Ordner nach.
                    </Hinweis>
                )}

                <Knopf type="submit" voll wartet={wartet} wartenText="Wird verschickt …" className="mt-1">
                    Link schicken
                </Knopf>
            </form>

            <p className="mt-5 border-t border-linie pt-3 text-tinte-2">
                Doch wieder eingefallen?{" "}
                <Link href="/anmelden" className={LINK}>
                    Anmelden
                </Link>
            </p>
        </>
    );
}
