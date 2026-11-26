// Eigene Meldung für Pflichtfelder, die nur Leerzeichen enthalten.
// Die Felder verlangen mit pattern mindestens ein echtes Zeichen. Ohne diesen Baustein zeigt der Browser
// dann zuerst seine technische Meldung („… muss mit dem geforderten Format übereinstimmen“).
// Hier ersetzt der Text aus title diese Meldung, für alle Formulare der App auf einmal.
"use client";

import { useEffect } from "react";

export function Pflichtmeldung() {
    useEffect(() => {
        function ungueltig(e: Event) {
            const feld = e.target;
            if (feld instanceof HTMLInputElement && feld.validity.patternMismatch && feld.title) {
                feld.setCustomValidity(feld.title);
            }
        }
        // Beim Tippen die eigene Meldung wieder entfernen, sonst bliebe das Feld für immer ungültig.
        function eingabe(e: Event) {
            const feld = e.target;
            if (feld instanceof HTMLInputElement) {
                feld.setCustomValidity("");
            }
        }
        // capture: Das Ereignis „invalid“ steigt nicht nach oben, es kommt nur so beim Dokument an.
        document.addEventListener("invalid", ungueltig, true);
        document.addEventListener("input", eingabe, true);
        return () => {
            document.removeEventListener("invalid", ungueltig, true);
            document.removeEventListener("input", eingabe, true);
        };
    }, []);

    return null;
}
