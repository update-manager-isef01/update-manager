// Das Formular „Neues Passwort“: Man kommt über den Link aus der Mail und ist dabei schon angemeldet.
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Feld } from "@/components/ui/Feld";
import { Knopf } from "@/components/ui/Knopf";
import { Hinweis } from "@/components/ui/Karte";

export default function PasswortNeuFormular() {
    const [passwort, setPasswort] = useState("");
    const [wiederholung, setWiederholung] = useState("");
    const [meldung, setMeldung] = useState("");
    const [wartet, setWartet] = useState(false);
    const router = useRouter();

    async function speichern(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        setMeldung("");

        // Zweimal dasselbe eintippen schützt vor einem Tippfehler, den man sonst erst beim Anmelden merkt.
        if (passwort !== wiederholung) {
            setMeldung("Die beiden Passwörter sind nicht gleich.");
            return;
        }

        setWartet(true);
        const supabase = createClient();
        const { error } = await supabase.auth.updateUser({ password: passwort });

        if (error) {
            if (error.code === "same_password") {
                setMeldung("Das ist dein bisheriges Passwort. Bitte nimm ein neues.");
            } else if (error.code === "weak_password") {
                setMeldung("Das Passwort ist zu kurz. Nimm mindestens 8 Zeichen.");
            } else {
                setMeldung("Das hat nicht geklappt. Fordere bitte einen neuen Link an.");
            }
            setWartet(false);
        } else {
            // Der Knopf wartet weiter, bis die Übersicht da ist.
            router.push("/dashboard");
        }
    }

    return (
        <form onSubmit={speichern} className="flex flex-col gap-5">
            <Feld
                label="Neues Passwort"
                name="passwort"
                type="password"
                autoComplete="new-password"
                hinweis="Mindestens 8 Zeichen."
                value={passwort}
                onChange={(e) => setPasswort(e.target.value)}
                minLength={8}
                required
            />
            <Feld
                label="Passwort wiederholen"
                name="wiederholung"
                type="password"
                autoComplete="new-password"
                value={wiederholung}
                onChange={(e) => setWiederholung(e.target.value)}
                minLength={8}
                required
            />

            {meldung && <Hinweis art="warnung">{meldung}</Hinweis>}

            <Knopf type="submit" voll wartet={wartet} wartenText="Wird gespeichert …" className="mt-1">
                Passwort speichern
            </Knopf>
        </form>
    );
}
