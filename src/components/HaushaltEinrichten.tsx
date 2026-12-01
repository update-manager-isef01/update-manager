// Seite „Haushalt einrichten“ (Entwurf #einrichten): einen neuen Haushalt anlegen oder mit Code beitreten.
// Läuft im Browser, weil die Formulare direkt die Datenbank-Funktionen aufrufen.
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { kontoLoeschen } from "@/app/aktionen";
import { Feld, Haken } from "@/components/ui/Feld";
import { Hinweis } from "@/components/ui/Karte";
import { Knopf } from "@/components/ui/Knopf";
import { SchmaleSeite } from "@/components/ui/SchmaleSeite";
import { ZweiWege } from "@/components/ui/ZweiWege";

// Überschrift (H2) über jedem der zwei Wege.
const WEG_TITEL = "font-display text-3xl font-semibold leading-tight";

// Das Feld für den Einladungscode: große Schrift mit Abstand zwischen den Zeichen, damit man beim Tippen
// jedes Zeichen gut erkennt. uppercase zeigt Großbuchstaben, auch wenn man klein tippt
// (die Datenbank wandelt den Code ohnehin in Großbuchstaben um).
const CODE_FELD = "font-display text-2xl font-semibold uppercase tracking-[0.18em] sm:w-96";

// Übersetzt Fehler der Datenbank in einfache Sätze.
function fehlertext(error: { code?: string; message: string }) {
    // P0001 = unsere eigenen Meldungen aus "raise exception" in der Datenbank.
    // Sie enden ohne Punkt („Diesen Code gibt es nicht“); als Satz im Hinweis bekommen sie einen.
    if (error.code === "P0001") {
        if (error.message.endsWith(".")) {
            return error.message;
        }
        return error.message + ".";
    }
    // 23505 = "unique" verletzt: Der Nutzer ist schon in einem Haushalt.
    if (error.code === "23505") {
        return "Du bist schon in einem Haushalt.";
    }
    return "Das hat nicht geklappt. Bitte versuche es noch einmal.";
}

export default function HaushaltEinrichten({
    kontoMeldung,
    obenMeldung,
}: {
    kontoMeldung?: { art: "gut" | "warnung"; text: string }; // beim Knopf „Konto löschen“
    obenMeldung?: { art: "gut" | "warnung"; text: string }; // über den zwei Wegen, z. B. „Haushalt gelöscht“
}) {
    const [name, setName] = useState("");
    const [code, setCode] = useState("");
    const [meldung, setMeldung] = useState("");
    // Läuft eine Anfrage gerade? Dann wartet ihr Knopf und lässt sich nicht noch einmal drücken.
    const [legtAn, setLegtAn] = useState(false);
    const [trittBei, setTrittBei] = useState(false);
    const router = useRouter();

    // F1: Den Namen aus der Registrierung übernehmen. Er steht in den Angaben des Kontos (user_metadata).
    // Ohne ihn bleibt „Mitglied“, ändern lässt er sich jederzeit auf der Seite „Haushalt“.
    async function nameUebernehmen(supabase: ReturnType<typeof createClient>) {
        const { data } = await supabase.auth.getUser();
        const anzeigename = String(data.user?.user_metadata?.anzeigename ?? "").trim();
        if (anzeigename) {
            await supabase.rpc("anzeigename_setzen", { neuer_name: anzeigename });
        }
    }

    // Ruft die Datenbank-Funktion "haushalt_anlegen" auf.
    async function anlegen(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        // Den Hinweis vom letzten Versuch entfernen. Kommt derselbe Fehler noch einmal, erscheint er neu
        // und wird auch wieder vorgelesen.
        setMeldung("");
        setLegtAn(true);
        const supabase = createClient();

        const { error } = await supabase.rpc("haushalt_anlegen", {
            haushalt_name: name,
        });

        if (error) {
            setMeldung(fehlertext(error));
            setLegtAn(false);
        } else {
            await nameUebernehmen(supabase);
            router.push("/dashboard");
        }
    }

    // Ruft die Datenbank-Funktion "haushalt_beitreten" auf.
    async function beitreten(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        setMeldung("");
        setTrittBei(true);
        const supabase = createClient();

        // Im Code zählen nur Buchstaben und Ziffern. Wer ihn mit der Lücke abtippt, wie er auf der Seite
        // „Haushalt“ steht („3FA9 C1D2“), oder mit einem Leerzeichen einfügt, kommt trotzdem ans Ziel.
        const { error } = await supabase.rpc("haushalt_beitreten", {
            einladungscode: code.replace(/[^0-9a-z]/gi, ""),
        });

        if (error) {
            setMeldung(fehlertext(error));
            setTrittBei(false);
        } else {
            await nameUebernehmen(supabase);
            router.push("/dashboard");
        }
    }

    // Das Aussehen kommt aus den Bausteinen in src/components/ui:
    // SchmaleSeite (Rahmen ohne Navigation) und ZweiWege (eine Platte, zwei Wege, dazwischen „oder“).
    return (
        <SchmaleSeite
            titel="Dein Haushalt"
            einleitung="Lege einen neuen Haushalt an oder tritt einem bestehenden bei."
            abmelden
        >
            {/* Ein Fehler steht über den zwei Wegen und wird sofort vorgelesen. */}
            {meldung && <Hinweis art="warnung">{meldung}</Hinweis>}
            {!meldung && obenMeldung && <Hinweis art={obenMeldung.art}>{obenMeldung.text}</Hinweis>}

            <ZweiWege
                links={
                    <section aria-labelledby="anlegen-titel">
                        <h2 id="anlegen-titel" className={WEG_TITEL}>
                            Neuen Haushalt anlegen
                        </h2>
                        <p className="mt-2 text-tinte-2">Für dich und alle, die bei dir wohnen.</p>
                        <form onSubmit={anlegen} className="mt-6 flex flex-col gap-5">
                            <Feld
                                label="Name"
                                name="name"
                                hinweis="Zum Beispiel Familie Müller."
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                maxLength={60}
                                required
                            />
                            {/* Das div hält den Knopf ab 640 px so schmal wie seinen Text. */}
                            <div>
                                <Knopf breit wartet={legtAn} wartenText="Wird angelegt …">
                                    Haushalt anlegen
                                </Knopf>
                            </div>
                        </form>
                    </section>
                }
                rechts={
                    <section aria-labelledby="beitreten-titel">
                        <h2 id="beitreten-titel" className={WEG_TITEL}>
                            Mit Code beitreten
                        </h2>
                        <p className="mt-2 text-tinte-2">Jemand aus deinem Haushalt hat schon einen angelegt?</p>
                        <form onSubmit={beitreten} className="mt-6 flex flex-col gap-5">
                            <Feld
                                label="Einladungscode"
                                name="code"
                                hinweis="Den Code bekommst du von jemandem aus dem Haushalt."
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                maxLength={40}
                                autoComplete="off"
                                autoCapitalize="characters"
                                spellCheck={false}
                                required
                                className={CODE_FELD}
                            />
                            <div>
                                <Knopf art="neben" breit wartet={trittBei}>
                                    Beitreten
                                </Knopf>
                            </div>
                        </form>
                    </section>
                }
            />

            {/* N16: Wer (noch) in keinem Haushalt ist, kann sein Konto hier löschen.
                Rückfrage über das Pflicht-Häkchen, wie auf der Seite „Haushalt“. */}
            <section aria-labelledby="konto-titel" className="mt-10 border-t border-linie pt-6">
                <h2 id="konto-titel" className="font-display text-xl font-semibold leading-tight">
                    Konto löschen
                </h2>
                <p className="mt-2 text-tinte-2">
                    Du möchtest die App doch nicht nutzen? Dann lösche hier dein Konto und deine Anmeldung.
                </p>
                {kontoMeldung && (
                    <div className="mt-4">
                        <Hinweis art={kontoMeldung.art}>{kontoMeldung.text}</Hinweis>
                    </div>
                )}
                <form action={kontoLoeschen} className="mt-4 flex flex-col items-start gap-3">
                    <input type="hidden" name="von" value="einrichten" />
                    <Haken label="Ja, ich möchte mein Konto löschen." required />
                    <Knopf art="gefahr" breit wartenText="Wird gelöscht …">
                        Konto endgültig löschen
                    </Knopf>
                </form>
            </section>
        </SchmaleSeite>
    );
}
