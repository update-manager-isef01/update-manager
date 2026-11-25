// ANSICHT: „Geräte und Programme“ (/bestand, Entwurf #bestand): alle Einträge in zwei Listen.
// Sie lädt selbst nichts. Alle Daten kommen von src/app/bestand/page.tsx oder aus der Vorschau.
import { Plus } from "lucide-react";
import { Hinweis, Karte, Status } from "@/components/ui/Karte";
import { KnopfLink } from "@/components/ui/Knopf";
import { Leer } from "@/components/ui/Leer";
import { EintragSymbol, Liste, ListenZeile } from "@/components/ui/Liste";
import Seite from "@/components/ui/Seite";
import { Spalten } from "@/components/ui/Spalten";
import { dringlichkeit, eintragSatz, type Kopf, type Stand } from "@/lib/stand";
import type { Eintrag, Stufe } from "@/lib/typen";

type BestandAnsichtProps = {
    kopf: Kopf; // „Anna · Familie Berger“ und die Leuchte der Wortmarke
    stand: Stand; // alle Einträge mit ihren Leuchten (aus holeStand() oder den Beispieldaten)
    meldung?: { art: "gut" | "warnung"; text: string }; // Rückmeldung nach einer Aktion, z. B. „Gespeichert.“
};

export default function BestandAnsicht({ kopf, stand, meldung }: BestandAnsichtProps) {
    const geraete = stand.eintraege.filter((eintrag) => eintrag.art === "geraet");
    const programme = stand.eintraege.filter((eintrag) => eintrag.art === "anwendung");

    return (
        <Seite
            kopf={kopf}
            titel="Geräte und Programme"
            untertitel="Alles, was du zu Hause benutzt."
            aktion={
                <KnopfLink breit href="/bestand/neu">
                    <Plus aria-hidden="true" />
                    Neu eintragen
                </KnopfLink>
            }
            hinweis={meldung && <Hinweis art={meldung.art}>{meldung.text}</Hinweis>}
        >
            {/* Ab 1024 px nebeneinander (7 | 5 Spalten), darunter untereinander. */}
            <Spalten
                links={<Gruppe titel="Geräte" eintraege={geraete} stand={stand} />}
                rechts={<Gruppe titel="Programme und Apps" eintraege={programme} stand={stand} />}
            />
        </Seite>
    );
}

// Ein Eintrag zusammen mit seiner Leuchte.
type Zeile = { eintrag: Eintrag; stufe: Stufe };

// Reihenfolge in einer Gruppe: das Dringendste oben (Warnung, Rückfrage, fällig, aktuell),
// bei gleicher Leuchte nach Hersteller und dann nach Modell.
function nachDringlichkeit(a: Zeile, b: Zeile) {
    if (a.stufe !== b.stufe) {
        return dringlichkeit(b.stufe) - dringlichkeit(a.stufe);
    }
    if (a.eintrag.hersteller !== b.eintrag.hersteller) {
        return a.eintrag.hersteller.localeCompare(b.eintrag.hersteller, "de");
    }
    return a.eintrag.modell.localeCompare(b.eintrag.modell, "de");
}

type GruppeProps = {
    titel: string;
    eintraege: Eintrag[];
    stand: Stand;
};

// Eine Gruppe (Geräte oder Programme): Überschrift mit Anzahl, darunter die Liste.
function Gruppe({ titel, eintraege, stand }: GruppeProps) {
    if (eintraege.length === 0) {
        return (
            <Karte titel={titel}>
                <Leer text="Noch nichts eingetragen." />
            </Karte>
        );
    }

    const zeilen: Zeile[] = eintraege.map((eintrag) => {
        // Jeder Eintrag hat im Stand eine Leuchte. "gut" ist nur eine Sicherheit.
        const stufe: Stufe = stand.stufen.get(eintrag.id) ?? "gut";
        return { eintrag: eintrag, stufe: stufe };
    });
    zeilen.sort(nachDringlichkeit);

    // Einzahl und Mehrzahl. Karte setzt die Zahl in die Ziffernschrift.
    const anzahl = eintraege.length === 1 ? "1 Eintrag" : `${eintraege.length} Einträge`;

    return (
        <Karte titel={titel} zaehler={anzahl}>
            <Liste>
                {zeilen.map(({ eintrag, stufe }) => (
                    <ListenZeile
                        key={eintrag.id}
                        // Jede Zeile führt zur Seite des Eintrags, auch bei einer Warnung. Dort steht dann ein
                        // Hinweis mit dem Link zur Übersicht, und der Eintrag lässt sich weiter ändern oder löschen.
                        href={`/bestand/${eintrag.id}`}
                        symbol={<EintragSymbol art={eintrag.art} typ={eintrag.typ} stufe={stufe} />}
                        titel={`${eintrag.hersteller} ${eintrag.modell}`}
                        status={<Status art={stufe} />}
                        text={eintragSatz(eintrag)}
                        warnung={stufe === "warnung"}
                    />
                ))}
            </Liste>
        </Karte>
    );
}
