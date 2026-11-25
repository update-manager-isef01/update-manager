// Seite „nicht gefunden“ (404): erscheint bei einer Adresse, die es in der App nicht gibt.
// Ohne diese Datei zeigt Next.js seine eigene Seite auf Englisch.
import type { Metadata } from "next";
import { KnopfLink } from "@/components/ui/Knopf";
import { SchmaleSeite } from "@/components/ui/SchmaleSeite";

export const metadata: Metadata = { title: "Seite nicht gefunden" };

export default function NichtGefunden() {
    return (
        <SchmaleSeite
            titel="Diese Seite gibt es nicht."
            einleitung="Vielleicht hast du dich bei der Adresse vertippt, oder die Seite wurde entfernt."
        >
            {/* Das div hält den Knopf ab 640 px so schmal wie seinen Text. */}
            <div>
                <KnopfLink breit href="/dashboard">
                    Zur Übersicht
                </KnopfLink>
            </div>
        </SchmaleSeite>
    );
}
