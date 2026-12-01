// DESIGN: Die Übersicht, solange noch nichts eingetragen ist (Empty von 21st.dev): Satz, Knopf,
// leere Haushaltsleiste und „So funktioniert’s“. Alle Texte stehen fest hier.
import { Plus } from "lucide-react";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader } from "@/components/ui/empty";
import { Haushaltsleiste } from "@/components/ui/Haushaltsleiste";
import { Karte } from "@/components/ui/Karte";
import { KnopfLink } from "@/components/ui/Knopf";

// Die drei Schritte der App, kurz erklärt.
const SO_GEHTS = [
    { wort: "Eintragen.", text: "Du schreibst auf, welche Geräte und Programme ihr zu Hause benutzt." },
    { wort: "Abgleichen.", text: "Jeden Tag vergleicht die App deine Liste mit den Meldungen des BSI, des Bundesamts für Sicherheit in der Informationstechnik." },
    { wort: "Erledigen.", text: "Ist etwas zu tun, sagt dir die App Bescheid und erklärt jeden Schritt." },
];

export function LeererHaushalt() {
    return (
        <div className="flex flex-col gap-14 lg:gap-16">
            {/* Die Kopie zentriert alles; hier steht alles links (items-start, text-left, ohne Innenabstand).
                text-pretty statt text-balance: Absätze laufen normal breit wie überall in der App. */}
            <Empty className="flex-none items-start gap-0 p-0 text-left text-pretty md:p-0">
                <EmptyHeader className="max-w-none items-start text-left">
                    <h1 className="font-display text-[2.5rem] font-semibold leading-[1.02] tracking-[-0.012em] sm:text-5xl lg:text-6xl">
                        Trag dein erstes Gerät ein.
                    </h1>
                    <EmptyDescription className="mt-4 max-w-[32em] text-base text-tinte-2 lg:text-lg">
                        Dann behält die App für dich im Blick, ob es Updates gibt und ob das BSI vor einer
                        Sicherheitslücke warnt.
                    </EmptyDescription>
                </EmptyHeader>

                <EmptyContent className="mt-7 max-w-none items-start gap-3">
                    <KnopfLink breit href="/bestand/neu">
                        <Plus aria-hidden="true" />
                        Erstes Gerät eintragen
                    </KnopfLink>
                    <p className="text-sm text-tinte-2">Am besten fängst du mit deinem Router oder deinem Handy an.</p>
                </EmptyContent>

                <div className="mt-10 w-full lg:mt-14">
                    <Haushaltsleiste leer />
                </div>
            </Empty>

            <Karte titel="So funktioniert’s">
                {/* Ab 1024 px drei Spalten nebeneinander. */}
                <ol role="list" className="lg:grid lg:grid-cols-3 lg:gap-x-10">
                    {SO_GEHTS.map((schritt, index) => (
                        <li
                            key={schritt.wort}
                            className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3 border-b border-linie py-4"
                        >
                            <span aria-hidden="true" className="font-display text-3xl font-semibold leading-none tabular-nums">
                                {index + 1}
                            </span>
                            <span>
                                <strong className="font-bold">{schritt.wort}</strong> {schritt.text}
                            </span>
                        </li>
                    ))}
                </ol>
            </Karte>
        </div>
    );
}
