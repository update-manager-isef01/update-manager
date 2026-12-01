// ANSICHT: Die Seite eines Geräts oder Programms (/bestand/[id], Entwurf #geraet): Prüfung abhaken,
// Verlauf, Typenschild, Angaben ändern und Eintrag löschen. Sie lädt selbst nichts; alle Daten
// kommen von src/app/bestand/[id]/page.tsx oder aus der Vorschau.
import Link from "next/link";
import { Check } from "lucide-react";
import { eintragLoeschen, pruefungAbhaken } from "@/app/aktionen";
import EintragFormular, { intervallText } from "@/components/EintragFormular";
import { Feld, Haken } from "@/components/ui/Feld";
import { Initiale } from "@/components/ui/Initiale";
import { Hinweis, Karte, Platte, Status } from "@/components/ui/Karte";
import { Knopf } from "@/components/ui/Knopf";
import { EintragSymbol } from "@/components/ui/Liste";
import { Schritte } from "@/components/ui/Schritte";
import Seite from "@/components/ui/Seite";
import { Spalten } from "@/components/ui/Spalten";
import { Typenschild } from "@/components/ui/Typenschild";
import { Verlauf } from "@/components/ui/Verlauf";
import { mitZahlen } from "@/components/ui/Zahl";
import { schritte, schritteTitel } from "@/lib/anleitungen";
import { naechstePruefung, type Kopf, type Stand } from "@/lib/stand";
import { datumDeutsch } from "@/lib/status";
import type { Eintrag, Mitglied, Stufe, VerlaufZeile } from "@/lib/typen";

type EintragAnsichtProps = {
    kopf: Kopf; // „Anna · Familie Berger“ und die Leuchte der Wortmarke
    stand: Stand; // für die Leuchte des Eintrags und seine offenen Warnungen
    eintrag: Eintrag;
    mitglieder: Mitglied[];
    ichId: string; // user_id der angemeldeten Person: Sie bekommt die dunkle Initiale
    verlauf: VerlaufZeile[]; // die neueste Zeile zuerst
    meldung?: { art: "gut" | "warnung"; text: string }; // Rückmeldung nach einer Aktion
};

export default function EintragAnsicht({
    kopf,
    stand,
    eintrag,
    mitglieder,
    ichId,
    verlauf,
    meldung,
}: EintragAnsichtProps) {
    // F5: Zuordnung zwischen Programm und Gerät, aus den Einträgen des Haushalts.
    const geraetDazu = stand.eintraege.find((e) => e.id === eintrag.geraet_id);
    const programme = stand.eintraege.filter((e) => e.geraet_id === eintrag.id);
    // Die Leuchte des Eintrags. Jeder Eintrag hat im Stand eine; "gut" ist nur eine Sicherheit.
    const stufe: Stufe = stand.stufen.get(eintrag.id) ?? "gut";

    // Offene Warnungen (sicher) und Rückfragen (unsicher) zu genau diesem Eintrag.
    const eigene = stand.warnungen.filter((warnung) => warnung.eintrag_id === eintrag.id);
    const hatWarnung = eigene.some((warnung) => warnung.sicher);
    // Neben einer Warnung zeigt die Übersicht keine Rückfrage zum selben Eintrag (siehe aufgaben()).
    // Dann verweist auch diese Seite nicht auf eine Frage, die dort gar nicht steht.
    const hatFrage = !hatWarnung && eigene.some((warnung) => !warnung.sicher);

    // „Gerät“ oder „Programm“ für Sätze wie „Für dieses Gerät gibt es eine Warnung.“
    const wort = eintrag.art === "anwendung" ? "Programm" : "Gerät";

    // Wer kümmert sich darum? Ohne Person, oder wenn sie nicht mehr im Haushalt ist: alle.
    const person = mitglieder.find((mitglied) => mitglied.user_id === eintrag.zustaendig);

    // Ganz oben: erst die Rückmeldung zur letzten Aktion, dann Warnung und Rückfrage.
    // Die Schritte dazu stehen auf der Übersicht, deshalb führt ein Link dorthin.
    let hinweis: React.ReactNode = undefined;
    if (meldung || hatWarnung || hatFrage) {
        hinweis = (
            <div className="flex flex-col gap-3">
                {meldung && <Hinweis art={meldung.art}>{meldung.text}</Hinweis>}
                {hatWarnung && (
                    <Hinweis art="warnung" aktion={<ZurUebersicht />}>
                        {`Für dieses ${wort} gibt es eine Warnung. Die Schritte stehen auf der Übersicht.`}
                    </Hinweis>
                )}
                {hatFrage && (
                    <Hinweis art="info" aktion={<ZurUebersicht />}>
                        {`Zu diesem ${wort} gibt es eine Frage an dich. Du findest sie auf der Übersicht.`}
                    </Hinweis>
                )}
            </div>
        );
    }

    // Unter der Überschrift: Zustand, Art und Version, wer sich kümmert.
    // Seite gibt den Teilen schon Schriftgröße und Farbe (17 px, zweite Textebene).
    const unterzeile = (
        <>
            <Status art={stufe} />
            <span>{mitZahlen(artUndVersion(eintrag))}</span>
            <span className="inline-flex items-center gap-2">
                {person && <Initiale name={person.anzeigename} du={person.user_id === ichId} />}
                {/* Eigenes Element mit min-w-0: So bricht auch ein sehr langer Name um. */}
                <span className="min-w-0">
                    {person ? `${person.anzeigename} kümmert sich darum.` : "Alle im Haushalt kümmern sich darum."}
                </span>
            </span>
        </>
    );

    // Der Verlauf fürs Lesen: Datum auf Deutsch, alte und neue Version.
    const verlaufZeilen = verlauf.map((zeile) => ({
        id: zeile.id,
        datum: datumDeutsch(zeile.datum),
        text: zeile.notiz,
        von: zeile.alte_version,
        nach: zeile.neue_version,
    }));
    const verlaufAnzahl = verlauf.length === 1 ? "1 Eintrag" : `${verlauf.length} Einträge`;

    return (
        <Seite
            kopf={kopf}
            hinweis={hinweis}
            zurueck={{ href: "/bestand", text: "Geräte und Programme" }}
            titel={`${eintrag.hersteller} ${eintrag.modell}`}
            unterzeile={unterzeile}
        >
            {/* Ab 1024 px links Prüfung und Verlauf (7 Spalten), rechts das Typenschild (5 Spalten).
                Am Handy untereinander in dieser Reihenfolge. */}
            <Spalten
                links={
                    <>
                        <PruefungPlatte eintrag={eintrag} stufe={stufe} wort={wort} hatWarnung={hatWarnung} />
                        <Karte titel="Verlauf" zaehler={verlauf.length > 0 ? verlaufAnzahl : undefined}>
                            <Verlauf zeilen={verlaufZeilen} />
                        </Karte>
                    </>
                }
                rechts={
                    <Typenschild
                        symbol={<EintragSymbol art={eintrag.art} typ={eintrag.typ} stufe={stufe} groesse="xl" />}
                        titel={eintrag.modell}
                        unterzeile={`${eintrag.hersteller} · ${eintrag.typ}`}
                        zeilen={[
                            { label: "Hersteller", wert: eintrag.hersteller },
                            { label: "Modell", wert: eintrag.modell },
                            { label: "Art", wert: `${wort} · ${eintrag.typ}` },
                            { label: "Version", wert: eintrag.version.trim() || "Unbekannt" },
                            { label: "Erinnerung", wert: intervallText(eintrag.pruef_intervall_tage) },
                            { label: "Von selbst aktuell", wert: eintrag.auto_update ? "Ja" : "Nein" },
                            { label: "Zuständig", wert: person ? person.anzeigename : "Alle im Haushalt" },
                            // F5: Bei einem Programm das Gerät, bei einem Gerät die Programme darauf.
                            ...(eintrag.art === "anwendung"
                                ? [{ label: "Läuft auf", wert: geraetDazu ? geraetName(geraetDazu) : "Keinem Gerät zugeordnet" }]
                                : programme.length > 0
                                  ? [{ label: "Programme darauf", wert: programme.map(geraetName).join(", ") }]
                                  : []),
                        ]}
                    />
                }
            />

            <Karte titel="Angaben ändern">
                <EintragFormular
                    eintrag={eintrag}
                    mitglieder={mitglieder}
                    ichId={ichId}
                    geraete={stand.eintraege.filter((e) => e.art === "geraet")}
                    zweispaltig
                    knopfArt="neben"
                />
            </Karte>

            <Karte titel="Eintrag löschen" schmal>
                <p className="text-tinte-2">Der Verlauf und alle Warnungen zu diesem Eintrag werden mit gelöscht.</p>
                {/* Das Häkchen ist Pflicht: So löscht ein versehentlicher Klick nichts. */}
                <form action={eintragLoeschen} className="flex flex-col items-start gap-3">
                    <input type="hidden" name="id" value={eintrag.id} />
                    <Haken label={`Ja, ich möchte dieses ${wort} löschen.`} required />
                    <Knopf art="gefahr" breit wartenText="Wird gelöscht …">
                        Endgültig löschen
                    </Knopf>
                </form>
            </Karte>
        </Seite>
    );
}

// „AVM FRITZ!Box 7590“: Hersteller und Name, für das Typenschild (F5).
function geraetName(eintrag: Eintrag) {
    return `${eintrag.hersteller} ${eintrag.modell}`;
}

// „Router, Version 8.02.“ oder nur „Drucker.“, wenn keine Version eingetragen ist.
function artUndVersion(eintrag: Eintrag) {
    const version = eintrag.version.trim();
    if (version) {
        return `${eintrag.typ}, Version ${version}.`;
    }
    return `${eintrag.typ}.`;
}

// Textlink zur Übersicht, mindestens 44 px hoch (wie die anderen Textlinks der App).
const LINK = [
    "inline-flex min-h-11 items-center font-semibold text-tinte underline decoration-[1.5px]",
    "underline-offset-4 hover:decoration-[2.5px]",
].join(" ");

function ZurUebersicht() {
    return (
        <Link href="/dashboard" className={LINK}>
            Zur Übersicht
        </Link>
    );
}

type PruefungPlatteProps = {
    eintrag: Eintrag;
    stufe: Stufe;
    wort: string; // „Gerät“ oder „Programm“
    hatWarnung: boolean; // offene Warnung zu diesem Eintrag: dann das Häkchen „Warnung ist erledigt“
};

// Die eine weiße Platte dieser Seite: Gibt es ein Update? Der Balken oben zeigt die Leuchte des Eintrags.
// Erst die Schritte, dann das Feld für die neue Version und daneben (ab 640 px) der Knopf „Ich habe geprüft“.
function PruefungPlatte({ eintrag, stufe, wort, hatWarnung }: PruefungPlatteProps) {
    // Ist alles aktuell (nichts fällig, keine Warnung, keine Rückfrage), steht da, wann die nächste
    // Prüfung kommt. Sonst die Bitte, jetzt nachzusehen.
    const naechste = stufe === "gut" ? naechstePruefung([eintrag]) : null;
    let satz = "Schau nach, ob es ein Update gibt, und hake die Prüfung dann ab.";
    if (naechste) {
        satz = `Die nächste Prüfung ist am ${naechste.datum} fällig. Du kannst trotzdem jetzt nachsehen.`;
    }

    let zuletzt = "Zuletzt geprüft: noch nie.";
    if (eintrag.zuletzt_geprueft_am) {
        zuletzt = `Zuletzt geprüft am ${datumDeutsch(eintrag.zuletzt_geprueft_am)}.`;
    }

    // Unter dem Feld steht, welche Version bisher eingetragen ist.
    const version = eintrag.version.trim();
    const bisher = version ? `Bisher eingetragen: ${version}` : "Bisher ist keine Version eingetragen.";

    return (
        <Platte balken={stufe} titelId="pruefung-titel">
            <div className="p-5 sm:p-7">
                <h2 id="pruefung-titel" className="font-display text-3xl font-semibold leading-tight">
                    Gibt es ein Update?
                </h2>
                <p className="mt-2">{mitZahlen(satz)}</p>
                <p className="mt-1 text-sm text-tinte-2">{mitZahlen(zuletzt)}</p>
                {eintrag.auto_update && (
                    <p className="mt-1 text-sm text-tinte-2">
                        {`Dieses ${wort} aktualisiert sich von selbst. Schau trotzdem regelmäßig nach, ob das wirklich geklappt hat.`}
                    </p>
                )}

                <div className="mt-5">
                    <Schritte titel={schritteTitel(eintrag)} schritte={schritte(eintrag)} />
                </div>

                <form action={pruefungAbhaken} className="mt-6">
                    <input type="hidden" name="id" value={eintrag.id} />
                    {/* F7: Rot bleibt, bis die Warnung ausdrücklich erledigt ist. Eine neue Version allein
                        reicht nicht, sie kann selbst noch betroffen sein. */}
                    {hatWarnung && (
                        <Haken
                            name="warnung_erledigt"
                            label="Die Warnung ist damit erledigt (meine Version ist in der Meldung des BSI nicht mehr betroffen)."
                            className="mb-4"
                        />
                    )}
                    {/* Feld und Knopf ab 640 px in einer Zeile, das lange Label läuft darüber. */}
                    <Feld
                        label="Neue Version"
                        zusatz="(nur wenn du ein Update eingespielt hast)"
                        name="neue_version"
                        hinweis={bisher}
                        maxLength={80}
                        zahl
                        className="sm:w-56"
                        daneben={
                            <Knopf breit wartenText="Wird eingetragen …">
                                <Check aria-hidden="true" />
                                Ich habe geprüft
                            </Knopf>
                        }
                    />
                </form>
            </div>
        </Platte>
    );
}
