// Fehlerseite: erscheint, wenn beim Aufbau einer Seite etwas Unerwartetes schiefgeht
// (zum Beispiel ist die Datenbank kurz nicht erreichbar). Ohne diese Datei zeigt Next.js
// seine eigene Seite auf Englisch. Eine Fehlerseite muss im Browser laufen ("use client").
"use client";

import { useEffect } from "react";
import { Knopf } from "@/components/ui/Knopf";
import { SchmaleSeite } from "@/components/ui/SchmaleSeite";

type FehlerProps = {
    error: unknown;
    retry: () => void; // baut die Seite noch einmal auf
};

export default function Fehler({ error, retry }: FehlerProps) {
    // Der Fehler steht für die Entwicklung in der Konsole des Browsers.
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <SchmaleSeite
            titel="Das hat gerade nicht geklappt."
            einleitung="Die Seite konnte nicht geladen werden. Deine Daten sind nicht verloren. Versuch es bitte gleich noch einmal."
        >
            {/* Das div hält den Knopf ab 640 px so schmal wie seinen Text. */}
            <div>
                <Knopf breit type="button" onClick={() => retry()}>
                    Noch einmal versuchen
                </Knopf>
            </div>
        </SchmaleSeite>
    );
}
