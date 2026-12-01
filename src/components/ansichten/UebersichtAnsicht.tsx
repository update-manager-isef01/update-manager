// ANSICHT: Die Übersicht (/dashboard) in ihren drei Zuständen: offene Aufgaben, alles aktuell, leerer Haushalt.
// Sie lädt selbst nichts. Alle Daten kommen von außen: von der Seite /dashboard oder aus der Vorschau.
import { Check, RefreshCw } from "lucide-react";
import { abgleichStarten, warnungBeantworten } from "@/app/aktionen";
import { AlsNaechstes } from "@/components/ui/AlsNaechstes";
import { Anlage } from "@/components/ui/Anlage";
import { Haushaltsleiste } from "@/components/ui/Haushaltsleiste";
import { Hinweis, Karte, Status } from "@/components/ui/Karte";
import { Knopf, KnopfLink } from "@/components/ui/Knopf";
import { Lage } from "@/components/ui/Lage";
import { LeererHaushalt } from "@/components/ui/LeererHaushalt";
import { EintragSymbol, Liste, ListenZeile } from "@/components/ui/Liste";
import { Rueckfrage } from "@/components/ui/Rueckfrage";
import Seite from "@/components/ui/Seite";
import { Spalten } from "@/components/ui/Spalten";
import { UebersichtOben } from "@/components/ui/UebersichtOben";
import { mitZahlen } from "@/components/ui/Zahl";
import { erklaerung, schritte, schritteTitel } from "@/lib/anleitungen";
import { meldungText } from "@/lib/meldungen";
import {
    aufgaben,
    eintragSatz,
    GRUEN_HINWEIS,
    kurzname,
    lagebericht,
    lagesatz,
    naechstePruefung,
    type Aufgabe,
    type Kopf,
    type Stand,
} from "@/lib/stand";
import type { Eintrag, Warnung } from "@/lib/typen";

// So kommt ein Wert aus der Adresse (z. B. ?abgleich=ok) bei Next.js an:
// als Text, als Liste (wenn er mehrmals vorkommt) oder gar nicht.
type Adresswert = string | string[] | undefined;

type UebersichtAnsichtProps = {
    kopf: Kopf; // „Anna · Familie Berger“ und die Leuchte der Wortmarke
    stand: Stand; // Einträge, offene Warnungen und Leuchten (aus holeStand() oder den Beispieldaten)
    // Rückmeldung nach „Abgleich jetzt starten“, z. B. ?abgleich=ok&warnungen=1&fragen=0
    abgleich?: Adresswert; // "ok" oder "fehler"
    neueWarnungen?: Adresswert; // Anzahl neuer Warnungen (sichere Treffer)
    neueFragen?: Adresswert; // Anzahl neuer Rückfragen (unsichere Treffer)
    meldung?: Adresswert; // Rückmeldung nach einer Antwort auf eine Warnung, z. B. ?meldung=erledigt
};

export default function UebersichtAnsicht({
    kopf,
    stand,
    abgleich,
    neueWarnungen,
    neueFragen,
    meldung,
}: UebersichtAnsichtProps) {
    const rueckmeldung = meldungText(meldung);
    const hinweis =
        abgleichHinweis(abgleich, neueWarnungen, neueFragen) ??
        (rueckmeldung && <Hinweis art={rueckmeldung.art}>{rueckmeldung.text}</Hinweis>);

    // Zustand 1: Noch nichts eingetragen. LeererHaushalt bringt seine eigene H1 mit.
    if (stand.eintraege.length === 0) {
        return (
            <Seite kopf={kopf} hinweis={hinweis}>
                <LeererHaushalt />
            </Seite>
        );
    }

    // Alle offenen Aufgaben, die wichtigste zuerst (Warnungen, Rückfragen, fällige Prüfungen).
    const liste = aufgaben(stand);

    // Jedes Gerät und Programm bekommt eine Leuchte in der Haushaltsleiste.
    const leuchten = stand.eintraege.map((eintrag) => ({
        id: eintrag.id,
        name: kurzname(eintrag),
        stufe: stand.stufen.get(eintrag.id) ?? "gut",
    }));

    // Zustand 2: Alles grün. Keine Warnung, nichts fällig.
    // ruhig: mehr Luft zwischen Lagesatz, Leiste und Platte als bei offenen Aufgaben.
    if (liste.length === 0) {
        return (
            <Seite kopf={kopf} hinweis={hinweis}>
                <UebersichtOben
                    ruhig
                    lage={<Lage gut titel={lagesatz(stand)} satz={lagebericht(stand)} />}
                    leiste={<LeisteMitHinweis eintraege={leuchten} />}
                    naechstes={<NichtsZuTun eintraege={stand.eintraege} />}
                />
            </Seite>
        );
    }

    // Zustand 3: Es gibt etwas zu tun. Die erste Aufgabe steht in der Platte „Als Nächstes“,
    // alle anderen darunter unter „Weitere Aufgaben“.
    const erste = liste[0];
    const weitere = liste.slice(1);

    return (
        <Seite kopf={kopf} hinweis={hinweis}>
            <UebersichtOben
                lage={<Lage titel={lagesatz(stand)} satz={lagebericht(stand)} />}
                leiste={<LeisteMitHinweis eintraege={leuchten} />}
                naechstes={<ErsteAufgabe aufgabe={erste} />}
            />

            {/* Ohne weitere Aufgaben steht nur der Abgleich da, über die ganze Breite. */}
            {weitere.length > 0 ? (
                <Spalten links={<WeitereAufgaben liste={weitere} />} rechts={<AbgleichKarte />} />
            ) : (
                <Spalten links={<AbgleichKarte />} />
            )}
        </Seite>
    );
}

// Die Haushaltsleiste und darunter, was Grün heißt (F7). Der Satz steht immer da, nicht nur wenn alles grün ist.
function LeisteMitHinweis({ eintraege }: { eintraege: React.ComponentProps<typeof Haushaltsleiste>["eintraege"] }) {
    return (
        <>
            <Haushaltsleiste eintraege={eintraege} animiert />
            <p className="mt-3 max-w-[46em] text-sm text-tinte-2">{GRUEN_HINWEIS}</p>
        </>
    );
}

// ---------------------------------------------------------------------------
// Rückmeldung nach „Abgleich jetzt starten“
// ---------------------------------------------------------------------------

// Der Hinweis ganz oben auf der Seite. Ohne Abgleich gibt es keinen (undefined).
// Neue Treffer sind nie eine grüne Erfolgsmeldung: Sie bedeuten Arbeit, deshalb „info“.
// Eine Funktion statt eines Bausteins: So bekommt Seite ohne Abgleich wirklich nichts
// und lässt auch den Abstand für den Hinweis weg.
function abgleichHinweis(abgleich: Adresswert, neueWarnungen: Adresswert, neueFragen: Adresswert) {
    if (abgleich === "fehler") {
        return (
            <Hinweis art="warnung">
                Das BSI ist gerade nicht erreichbar. Bitte versuche es später noch einmal.
            </Hinweis>
        );
    }

    // Das BSI hat geantwortet, aber das Speichern der Treffer hat nicht geklappt.
    if (abgleich === "problem") {
        return <Hinweis art="warnung">Der Abgleich hat nicht geklappt. Bitte versuche es noch einmal.</Hinweis>;
    }

    if (abgleich !== "ok") {
        return undefined;
    }

    const warnungen = anzahl(neueWarnungen);
    const fragen = anzahl(neueFragen);

    if (warnungen === 0 && fragen === 0) {
        return <Hinweis art="gut">Abgleich fertig: keine neuen Warnungen.</Hinweis>;
    }

    // Zum Beispiel „1 neue Warnung.“ oder „2 neue Warnungen und 1 neue Frage.“
    const teile: string[] = [];
    if (warnungen > 0) {
        teile.push(warnungen === 1 ? "1 neue Warnung" : `${warnungen} neue Warnungen`);
    }
    if (fragen > 0) {
        teile.push(fragen === 1 ? "1 neue Frage" : `${fragen} neue Fragen`);
    }

    return (
        <Hinweis art="info">
            <p>
                Abgleich fertig: <strong className="font-bold">{mitZahlen(teile.join(" und ") + ".")}</strong>
            </p>
        </Hinweis>
    );
}

// Macht aus einem Wert der Adresse eine Anzahl: "2" wird zu 2.
// Fehlt der Wert oder ist er keine passende Zahl, zählt er als 0.
function anzahl(wert: Adresswert) {
    const zahl = Number(wert);
    if (Number.isInteger(zahl) && zahl > 0) {
        return zahl;
    }
    return 0;
}

// ---------------------------------------------------------------------------
// Kleine Helfer für Texte
// ---------------------------------------------------------------------------

// Der volle Name eines Eintrags, z. B. „Mozilla Firefox“ oder „AVM FRITZ!Box 7590“.
function geraetName(eintrag: Eintrag) {
    return `${eintrag.hersteller} ${eintrag.modell}`;
}

// „Gerät“ oder „Programm“ für Sätze wie „… ob sie zu deinem Programm passt.“
function wortFuer(eintrag: Eintrag) {
    return eintrag.art === "anwendung" ? "Programm" : "Gerät";
}

// „Browser, Version 132.0“ oder nur „Drucker“, wenn keine Version eingetragen ist.
function artUndVersion(eintrag: Eintrag) {
    const version = eintrag.version.trim();
    if (version) {
        return `${eintrag.typ}, Version ${version}`;
    }
    return eintrag.typ;
}

// Das Wort neben der roten Leuchte, z. B. „Warnung · Risiko hoch“. Ohne Risiko nur „Warnung“.
function warnungWort(warnung: Warnung) {
    const risiko = warnung.risiko.trim().toLowerCase();
    if (risiko) {
        return `Warnung · Risiko ${risiko}`;
    }
    return "Warnung";
}

// ---------------------------------------------------------------------------
// Formulare. Feldnamen und Werte gehen unverändert an die Server-Aktionen.
// ---------------------------------------------------------------------------

type AntwortFormularProps = {
    warnung: Warnung;
    antwort: "ja" | "nein" | "erledigt";
    children: React.ReactNode; // der Knopf
};

// Beantwortet eine Warnung: "ja" (betrifft mich), "nein" (betrifft mich nicht) oder "erledigt" (Update eingespielt).
function AntwortFormular({ warnung, antwort, children }: AntwortFormularProps) {
    return (
        <form action={warnungBeantworten}>
            <input type="hidden" name="id" value={warnung.id} />
            <input type="hidden" name="antwort" value={antwort} />
            {children}
        </form>
    );
}

// „Abgleich jetzt starten“: vergleicht sofort alle Einträge mit den Meldungen des BSI.
// breit: am Handy über die ganze Breite (in der Platte „Nichts zu tun.“).
function AbgleichFormular({ breit = false }: { breit?: boolean }) {
    return (
        <form action={abgleichStarten}>
            <Knopf art="neben" breit={breit} wartenText="Abgleich läuft …">
                <RefreshCw aria-hidden="true" />
                Abgleich jetzt starten
            </Knopf>
        </form>
    );
}

// ---------------------------------------------------------------------------
// Die Platte „Als Nächstes“
// ---------------------------------------------------------------------------

type WarnungProps = {
    eintrag: Eintrag;
    warnung: Warnung;
};

// Die erste Aufgabe. Ihr Inhalt hängt von der Art ab: Warnung, Rückfrage oder fällige Prüfung.
function ErsteAufgabe({ aufgabe }: { aufgabe: Aufgabe }) {
    if (aufgabe.art === "warnung") {
        return <WarnungBlock eintrag={aufgabe.eintrag} warnung={aufgabe.warnung} />;
    }
    if (aufgabe.art === "frage") {
        return <FrageAlsNaechstes eintrag={aufgabe.eintrag} warnung={aufgabe.warnung} />;
    }
    return <PruefungAlsNaechstes eintrag={aufgabe.eintrag} />;
}

// Eine Warnung mit allem, was man zum Handeln braucht: Gerät, Erklärung, Schritte, Knopf und Anlage.
// flach: unter „Weitere Aufgaben“ ohne Platte, mit Streifen links (gleicher Inhalt).
function WarnungBlock({ eintrag, warnung, flach = false }: WarnungProps & { flach?: boolean }) {
    return (
        <AlsNaechstes
            flach={flach}
            stufe="warnung"
            status={<Status art="warnung">{warnungWort(warnung)}</Status>}
            symbol={<EintragSymbol art={eintrag.art} typ={eintrag.typ} stufe="warnung" groesse="l" />}
            titel={geraetName(eintrag)}
            unterzeile={artUndVersion(eintrag)}
            erklaerung={erklaerung(eintrag)}
            schritte={{ liste: schritte(eintrag) }}
            aktion={
                // F10: Update eingespielt, oder die Meldung trifft nicht zu (z. B. andere Version).
                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                    <AntwortFormular warnung={warnung} antwort="erledigt">
                        <Knopf breit wartenText="Wird eingetragen …">
                            <Check aria-hidden="true" />
                            Update ist eingespielt
                            {/* Für Screenreader: Gibt es mehrere Warnungen, sagt der Knopf, zu welchem Eintrag er gehört. */}
                            <span className="sr-only">{`: ${geraetName(eintrag)}`}</span>
                        </Knopf>
                    </AntwortFormular>
                    <AntwortFormular warnung={warnung} antwort="nein">
                        <Knopf art="neben" breit wartenText="Wird eingetragen …">
                            Trifft nicht zu
                            <span className="sr-only">{`: ${geraetName(eintrag)}`}</span>
                        </Knopf>
                    </AntwortFormular>
                </div>
            }
            anlage={<Anlage href={warnung.link} kennung={warnung.meldung_id} titel={warnung.titel} />}
        />
    );
}

// Eine Rückfrage als erste Aufgabe: Betrifft die Meldung des BSI dieses Gerät?
// Rechts steht, was nach Ja und nach Nein passiert. Deshalb ist der Hilfesatz links kurz.
function FrageAlsNaechstes({ eintrag, warnung }: WarnungProps) {
    return (
        <AlsNaechstes
            stufe="frage"
            status={<Status art="frage">Rückfrage</Status>}
            symbol={<EintragSymbol art={eintrag.art} typ={eintrag.typ} stufe="frage" groesse="l" />}
            titel="Betrifft dich das?"
            unterzeile={geraetName(eintrag)}
            erklaerung={
                <>
                    <p>{`Das BSI hat eine Lücke gemeldet. Die App ist nicht sicher, ob sie zu deinem ${wortFuer(eintrag)} passt.`}</p>
                    <p className="mt-2 text-sm text-tinte-2">Wenn du unsicher bist, wähle Ja.</p>
                </>
            }
            rechts={
                <>
                    <h3 className="text-base font-bold">Was passiert dann?</h3>
                    <p className="mt-1 text-tinte-2">
                        <strong className="font-bold text-tinte">Ja:</strong> Die App zeigt dir die Schritte wie bei
                        einer Warnung.
                    </p>
                    <p className="mt-1 text-tinte-2">
                        <strong className="font-bold text-tinte">Nein:</strong> Die App blendet die Meldung aus.
                    </p>
                </>
            }
            aktion={
                // Zwei gleich große Knöpfe: am Handy untereinander, ab 640 px nebeneinander.
                // grid-cols-1: Die Spalte bleibt so breit wie die Platte, ein langer Knopftext bricht um.
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <AntwortFormular warnung={warnung} antwort="ja">
                        <Knopf voll>Ja, das betrifft mich</Knopf>
                    </AntwortFormular>
                    <AntwortFormular warnung={warnung} antwort="nein">
                        <Knopf art="neben" voll>
                            Nein, betrifft mich nicht
                        </Knopf>
                    </AntwortFormular>
                </div>
            }
            anlage={<Anlage href={warnung.link} kennung={warnung.meldung_id} titel={warnung.titel} />}
        />
    );
}

// Eine fällige Prüfung als erste Aufgabe. Abgehakt wird sie auf der Seite des Geräts.
function PruefungAlsNaechstes({ eintrag }: { eintrag: Eintrag }) {
    return (
        <AlsNaechstes
            stufe="faellig"
            status={<Status art="faellig" />}
            symbol={<EintragSymbol art={eintrag.art} typ={eintrag.typ} stufe="faellig" groesse="l" />}
            titel={geraetName(eintrag)}
            erklaerung={
                <>
                    <p>Schau nach, ob es ein Update gibt, und hake die Prüfung dann ab.</p>
                    <p className="mt-2 text-sm text-tinte-2">{mitZahlen(eintragSatz(eintrag))}</p>
                </>
            }
            schritte={{ titel: schritteTitel(eintrag), liste: schritte(eintrag) }}
            aktion={
                <KnopfLink breit href={`/bestand/${eintrag.id}`}>
                    Jetzt prüfen
                </KnopfLink>
            }
        />
    );
}

// Alles aktuell: Die Platte sagt, wann die nächste Prüfung kommt, und bietet trotzdem den Abgleich an.
function NichtsZuTun({ eintraege }: { eintraege: Eintrag[] }) {
    const naechste = naechstePruefung(eintraege);

    // Ist alles aktuell, wurde jeder Eintrag schon geprüft. Es gibt also immer eine nächste Prüfung.
    // Der zweite Satz ist nur eine Sicherheit.
    let satz = "Im Moment musst du nichts tun.";
    if (naechste) {
        satz =
            `Die nächste Prüfung ist am ${naechste.datum} fällig: ${geraetName(naechste.eintrag)}. ` +
            "Bis dahin musst du nichts tun.";
    }

    return (
        <AlsNaechstes
            stufe="gut"
            titel="Nichts zu tun."
            erklaerung={satz}
            rechts={
                <>
                    <h3 className="text-base font-bold">Nach neuen Warnungen suchen</h3>
                    <p className="mt-1 text-tinte-2">
                        Die App macht das jeden Tag von selbst. Du kannst trotzdem sofort nachsehen.
                    </p>
                    <div className="mt-4">
                        <AbgleichFormular breit />
                    </div>
                </>
            }
        />
    );
}

// ---------------------------------------------------------------------------
// Unter der Platte: weitere Aufgaben und der Abgleich
// ---------------------------------------------------------------------------

// Alle Aufgaben nach der ersten, in der Reihenfolge von aufgaben():
// Warnungen als flache Blöcke, Rückfragen auf blauer Fläche, fällige Prüfungen als Liste.
function WeitereAufgaben({ liste }: { liste: Aufgabe[] }) {
    const bloecke: React.ReactNode[] = [];
    const faellige: Eintrag[] = [];

    for (const aufgabe of liste) {
        if (aufgabe.art === "warnung") {
            bloecke.push(
                <WarnungBlock key={aufgabe.warnung.id} eintrag={aufgabe.eintrag} warnung={aufgabe.warnung} flach />
            );
        } else if (aufgabe.art === "frage") {
            bloecke.push(
                <RueckfrageBlock key={aufgabe.warnung.id} eintrag={aufgabe.eintrag} warnung={aufgabe.warnung} />
            );
        } else {
            // Fällige Prüfungen kommen gesammelt in eine Liste unter den Blöcken.
            faellige.push(aufgabe.eintrag);
        }
    }

    return (
        <Karte titel="Weitere Aufgaben" zaehler={`${liste.length} offen`}>
            {bloecke}
            {faellige.length > 0 && (
                <Liste linieOben>
                    {faellige.map((eintrag) => (
                        <ListenZeile
                            key={eintrag.id}
                            href={`/bestand/${eintrag.id}`}
                            symbol={<EintragSymbol art={eintrag.art} typ={eintrag.typ} stufe="faellig" />}
                            titel={geraetName(eintrag)}
                            status={<Status art="faellig" />}
                            text={eintragSatz(eintrag)}
                        />
                    ))}
                </Liste>
            )}
        </Karte>
    );
}

// Eine weitere Rückfrage. Ja ist der Hauptknopf, Nein der Nebenknopf, beide gleich groß.
function RueckfrageBlock({ eintrag, warnung }: WarnungProps) {
    return (
        <Rueckfrage
            symbol={<EintragSymbol art={eintrag.art} typ={eintrag.typ} stufe="frage" />}
            geraet={geraetName(eintrag)}
            wort={wortFuer(eintrag)}
            ja={
                <AntwortFormular warnung={warnung} antwort="ja">
                    <Knopf voll>Ja, das betrifft mich</Knopf>
                </AntwortFormular>
            }
            nein={
                <AntwortFormular warnung={warnung} antwort="nein">
                    {/* Auf der blauen Fläche wird der Knopf beim Darüberfahren weiß (wie im Entwurf). */}
                    <Knopf art="neben" voll className="hover:bg-white">
                        Nein, betrifft mich nicht
                    </Knopf>
                </AntwortFormular>
            }
            anlage={{ href: warnung.link, kennung: warnung.meldung_id, titel: warnung.titel }}
        />
    );
}

// Abschnitt „Nach neuen Warnungen suchen“: neben den weiteren Aufgaben oder allein in voller Breite.
function AbgleichKarte() {
    return (
        <Karte titel="Nach neuen Warnungen suchen">
            {/* max-w: In voller Breite bleibt die Zeile trotzdem gut lesbar. */}
            <p className="max-w-[36em] text-tinte-2">
                Die App prüft jeden Tag von selbst, ob das BSI vor Lücken in deinen Geräten und Programmen warnt. Du
                kannst die Prüfung auch sofort starten.
            </p>
            <AbgleichFormular />
        </Karte>
    );
}
