// Das Formular für einen Eintrag (Gerät oder Programm), auf „Neu eintragen“ und unter „Angaben ändern“.
// Ohne "eintrag" legt es neu an, mit "eintrag" ändert es den bestehenden. Gesendet wird an eintragSpeichern.
import type { Eintrag, Mitglied } from "@/lib/typen";
import { eintragSpeichern } from "@/app/aktionen";
import { Auswahl, Feld } from "@/components/ui/Feld";
import { Knopf } from "@/components/ui/Knopf";
import { Piktogramm } from "@/components/ui/Piktogramme";
import { Schalter } from "@/components/ui/Schalter";
import { Wahl, type WahlOption } from "@/components/ui/Wahl";

// Vorschläge beim Tippen (Liste unter dem Feld). Man darf auch etwas anderes eintragen.
const TYPEN = [
    "Router",
    "Handy",
    "Tablet",
    "Computer",
    "Laptop",
    "Fernseher",
    "Drucker",
    "Spielkonsole",
    "Smart-Home-Gerät",
    "Betriebssystem",
    "Browser",
    "Programm",
    "App",
];

const HERSTELLER = [
    "Apple",
    "AVM",
    "Google",
    "HP",
    "Lenovo",
    "LG",
    "Microsoft",
    "Mozilla",
    "Samsung",
    "Sony",
    "TP-Link",
];

// Sichtbare Vorschlagstasten beim neuen Eintrag: die häufigsten Werte.
const TASTEN_TYP = ["Router", "Handy", "Computer", "Laptop", "Fernseher", "Drucker", "Browser", "Betriebssystem"];
const TASTEN_HERSTELLER = ["AVM", "Apple", "Google", "HP", "Microsoft", "Mozilla", "Samsung"];

// Die zwei Karten für „Was ist es?“. Die Werte gehen unverändert als "art" an die Aktion.
const ARTEN: WahlOption[] = [
    { wert: "geraet", text: "Ein Gerät", symbol: <Piktogramm name="geraet" /> },
    { wert: "anwendung", text: "Ein Programm oder eine App", symbol: <Piktogramm name="programm" /> },
];

// Dieselben zwei Karten ohne Piktogramm, für die halbe Breite unter „Angaben ändern“.
// Mit Piktogramm bräche „Ein Programm oder eine App“ dort in vier Zeilen um.
const ARTEN_OHNE_BILD: WahlOption[] = [
    { wert: "geraet", text: "Ein Gerät" },
    { wert: "anwendung", text: "Ein Programm oder eine App" },
];

// Wie oft die App erinnert. Der Wert ist die Zahl der Tage (pruef_intervall_tage).
export const INTERVALLE: WahlOption[] = [
    { wert: "7", text: "Jede Woche" },
    { wert: "30", text: "Jeden Monat" },
    { wert: "90", text: "Alle drei Monate" },
    { wert: "180", text: "Alle sechs Monate" },
];

// Das Intervall als Text, z. B. 30 -> „Jeden Monat“. Auch das Typenschild nutzt diese Funktion.
export function intervallText(tage: number) {
    const option = INTERVALLE.find((intervall) => intervall.wert === String(tage));
    if (option) {
        return option.text;
    }
    return `Alle ${tage} Tage`;
}

// Für die drei Pflichtfelder (Art, Hersteller, Name): höchstens 80 Zeichen, so viel speichert die App.
// pattern verlangt mindestens ein Zeichen, das kein Leerzeichen ist. „required“ allein ließe ein Feld
// nur aus Leerzeichen durch, und die Eingaben wären nach dem Absenden weg. title ist der Text,
// den der Browser dann anzeigt.
const PFLICHT = {
    required: true,
    maxLength: 80,
    pattern: ".*\\S.*",
    title: "Bitte trag hier etwas ein.",
};

// Bis zu so vielen Mitgliedern gibt es Karten. Bei mehr wird es zu lang, dann gibt es eine Auswahlliste.
const KARTEN_BIS = 6;

type EintragFormularProps = {
    eintrag?: Eintrag; // fehlt beim neuen Eintrag
    mitglieder: Mitglied[];
    ichId?: string; // user_id der angemeldeten Person: Sie bekommt die dunkle Initiale und „(du)“
    neu?: boolean; // Vorschlagstasten unter „Art“ und „Hersteller“
    zweispaltig?: boolean; // ab 1024 px zwei Spalten (unter „Angaben ändern“)
    knopfArt?: "haupt" | "neben"; // Aussehen des Knopfs „Speichern“
    geraete?: Eintrag[]; // F5: Geräte des Haushalts, auf denen ein Programm laufen kann
};

export default function EintragFormular({
    eintrag,
    mitglieder,
    ichId,
    neu = false,
    zweispaltig = false,
    knopfArt = "haupt",
    geraete = [],
}: EintragFormularProps) {
    // Erinnerung: Steht ein ungewöhnlicher Wert in der Datenbank (z. B. 14 Tage), bekommt er eine
    // eigene Karte. Sonst wäre keine Karte gewählt, und beim Speichern ginge der Wert verloren.
    const tage = eintrag?.pruef_intervall_tage ?? 30;
    const intervall = String(tage);
    let intervalle = INTERVALLE;
    if (!INTERVALLE.some((option) => option.wert === intervall)) {
        intervalle = [...INTERVALLE, { wert: intervall, text: intervallText(tage) }];
    }

    // Wer kümmert sich? "" heißt: alle im Haushalt (die Aktion speichert dann null).
    // Ist die eingetragene Person nicht mehr im Haushalt, gilt auch „Alle im Haushalt“.
    const bisher = eintrag?.zustaendig ?? "";
    const zustaendig = mitglieder.some((mitglied) => mitglied.user_id === bisher) ? bisher : "";

    const personen: WahlOption[] = [
        { wert: "", text: "Alle im Haushalt", breit: true },
        ...mitglieder.map((mitglied) => {
            const istIch = mitglied.user_id === ichId;
            return {
                wert: mitglied.user_id,
                text: istIch ? `${mitglied.anzeigename} (du)` : mitglied.anzeigename,
                initiale: { name: mitglied.anzeigename, du: istIch },
            };
        }),
    ];

    // Teil 1: Was ist es, und wie heißt es? Jedes Feld steht einzeln in einer Konstante,
    // weil die beiden Anordnungen (eine Spalte, zwei Spalten) sie verschieden anordnen.
    // Unter „Angaben ändern“ (zweispaltig) steht schon alles im Feld. Dort ist es kompakt:
    // Karten ohne Piktogramm und nur unter „Art“ ein Hinweis.
    const feldWasIstEs = (
        <Wahl
            label="Was ist es?"
            name="art"
            spalten={2}
            defaultValue={eintrag?.art ?? "geraet"}
            optionen={zweispaltig ? ARTEN_OHNE_BILD : ARTEN}
        />
    );

    const feldTyp = (
        <Feld
            label="Art"
            name="typ"
            defaultValue={eintrag?.typ ?? ""}
            vorschlaege={TYPEN}
            tasten={neu ? TASTEN_TYP : undefined}
            hinweis={
                neu
                    ? "Tippe auf einen Vorschlag oder schreib selbst etwas hinein."
                    : "Zum Beispiel Router, Handy oder Browser."
            }
            {...PFLICHT}
        />
    );

    const feldHersteller = (
        <Feld
            label="Hersteller"
            name="hersteller"
            defaultValue={eintrag?.hersteller ?? ""}
            vorschlaege={HERSTELLER}
            tasten={neu ? TASTEN_HERSTELLER : undefined}
            hinweis={zweispaltig ? undefined : "Steht meist auf dem Gerät oder im Programm unter „Über“."}
            {...PFLICHT}
        />
    );

    const feldModell = (
        <Feld
            label="Name oder Modell"
            name="modell"
            defaultValue={eintrag?.modell ?? ""}
            hinweis={zweispaltig ? undefined : "Zum Beispiel FRITZ!Box 7590, Windows 11 oder Firefox."}
            {...PFLICHT}
        />
    );

    // Eine Version ist kurz: In einer Spalte ist das Feld ab 640 px nur 256 px breit.
    // Zweispaltig steht es neben „Hersteller“ in einer schmalen Rasterspalte und füllt sie aus.
    const feldVersion = (
        <Feld
            label="Installierte Version"
            name="version"
            defaultValue={eintrag?.version ?? ""}
            hinweis={zweispaltig ? undefined : "Wenn du sie nicht kennst, lass das Feld leer."}
            maxLength={80}
            zahl
            className={zweispaltig ? undefined : "sm:w-64"}
        />
    );

    // Teil 2: Erinnerung und Zuständigkeit.
    const einstellungen = (
        <>
            {/* Sendet auto_update=on, wenn der Schalter an ist. */}
            <Schalter
                label="Aktualisiert sich von selbst"
                name="auto_update"
                defaultChecked={eintrag?.auto_update ?? false}
            />

            <Wahl
                label="Wie oft möchtest du erinnert werden?"
                name="pruef_intervall_tage"
                spalten={2}
                defaultValue={intervall}
                optionen={intervalle}
            />

            {/* F5: Ein Programm einem Gerät zuordnen. Bei Geräten speichert die Aktion nichts davon. */}
            {geraete.some((geraet) => geraet.id !== eintrag?.id) && (
                <Auswahl
                    label="Auf welchem Gerät läuft es?"
                    name="geraet_id"
                    hinweis="Nur für Programme und Apps. Bei einem Gerät einfach so lassen."
                    defaultValue={eintrag?.geraet_id ?? ""}
                >
                    <option value="">Keinem Gerät zugeordnet</option>
                    {geraete
                        .filter((geraet) => geraet.id !== eintrag?.id)
                        .map((geraet) => (
                            <option key={geraet.id} value={geraet.id}>
                                {`${geraet.hersteller} ${geraet.modell}`}
                            </option>
                        ))}
                </Auswahl>
            )}

            {mitglieder.length <= KARTEN_BIS ? (
                // In der schmalen rechten Spalte (zweispaltig) passen zwei Karten nebeneinander, sonst drei.
                <Wahl
                    label="Wer kümmert sich darum?"
                    name="zustaendig"
                    spalten={zweispaltig ? 2 : 3}
                    defaultValue={zustaendig}
                    optionen={personen}
                />
            ) : (
                <Auswahl label="Wer kümmert sich darum?" name="zustaendig" defaultValue={zustaendig}>
                    {personen.map((person, index) => (
                        <option key={index} value={person.wert}>
                            {person.text}
                        </option>
                    ))}
                </Auswahl>
            )}
        </>
    );

    const knopf = (
        <Knopf art={knopfArt} breit wartenText="Wird gespeichert …">
            Speichern
        </Knopf>
    );

    // Beim Ändern wandert die id unsichtbar mit.
    const versteckteId = eintrag && <input type="hidden" name="id" value={eintrag.id} />;

    if (zweispaltig) {
        // Ab 1024 px zwei Spalten: links die Angaben, rechts Erinnerung, Zuständigkeit und Speichern.
        // Links kompakt wie im Entwurf: „Hersteller“ und „Installierte Version“ stehen ab 640 px in einer
        // Zeile (die Version in einer 176 px schmalen Spalte). So bleibt die linke Spalte kürzer als die
        // rechte, und „Speichern“ ist das Letzte im Formular. Darunter eine Spalte in derselben Reihenfolge.
        // sm:items-end: Bricht ein Label in zwei Zeilen um, stehen die Felder trotzdem auf einer Höhe.
        return (
            <form action={eintragSpeichern} className="grid gap-x-10 gap-y-7 lg:grid-cols-2">
                {versteckteId}
                <div className="flex min-w-0 flex-col gap-7">
                    {feldWasIstEs}
                    {feldTyp}
                    <div className="grid grid-cols-1 gap-7 sm:grid-cols-[minmax(0,1fr)_11rem] sm:items-end">
                        {feldHersteller}
                        {feldVersion}
                    </div>
                    {feldModell}
                </div>
                <div className="flex min-w-0 flex-col gap-7">
                    {einstellungen}
                    {/* Das div hält den Knopf ab 640 px so schmal wie seinen Text. */}
                    <div>{knopf}</div>
                </div>
            </form>
        );
    }

    // Eine Spalte, 32 px zwischen den Feldern. Über dem Knopf trennt eine Haarlinie.
    return (
        <form action={eintragSpeichern} className="flex flex-col gap-8">
            {versteckteId}
            {feldWasIstEs}
            {feldTyp}
            {feldHersteller}
            {feldModell}
            {feldVersion}
            {einstellungen}
            <div className="border-t border-linie pt-6">{knopf}</div>
        </form>
    );
}
