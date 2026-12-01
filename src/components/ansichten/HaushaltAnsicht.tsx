// ANSICHT: Die Seite „Haushalt“ (/haushalt): Mitglieder, Einladungscode und der eigene Name.
// Sie lädt selbst nichts. Alle Daten kommen von außen: von der Seite /haushalt oder aus der Vorschau.
import { haushaltLoeschen, kontoLoeschen, nameSpeichern, rolleUebertragen } from "@/app/aktionen";
import { Einladungscode } from "@/components/ui/Einladungscode";
import { Auswahl, Feld, Haken } from "@/components/ui/Feld";
import { Initiale } from "@/components/ui/Initiale";
import { Hinweis, Karte, Platte } from "@/components/ui/Karte";
import { Knopf } from "@/components/ui/Knopf";
import { Leer } from "@/components/ui/Leer";
import { Liste } from "@/components/ui/Liste";
import Seite from "@/components/ui/Seite";
import type { Kopf } from "@/lib/stand";
import type { Mitglied } from "@/lib/typen";

// Die Platte mit dem Code: mobil unter den Mitgliedern, ab 1024 px rechts daneben
// (5 von 12 Spalten, über die Zeilen von „Mitglieder“ und „Dein Name im Haushalt“).
const CODE_PLATTE = [
    "mt-12 p-5 sm:p-7",
    "lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:self-start",
].join(" ");

type HaushaltAnsichtProps = {
    kopf: Kopf; // Kopfleiste: „Anna · Familie Berger“ und die Leuchte der Wortmarke
    haushaltName: string; // Überschrift der Seite, z. B. „Familie Berger“
    einladungscode: string; // z. B. „K7Q2M9XA“
    mitglieder: Mitglied[]; // in der Reihenfolge, in der sie beigetreten sind
    ichId: string; // user_id der angemeldeten Person: Sie bekommt „(du)“
    meldung?: { art: "gut" | "warnung"; text: string }; // Rückmeldung nach „Namen speichern“, z. B. „Gespeichert.“
};

export default function HaushaltAnsicht({
    kopf,
    haushaltName,
    einladungscode,
    mitglieder,
    ichId,
    meldung,
}: HaushaltAnsichtProps) {
    // Die angemeldete Person. Ihr Name steht schon im Feld „Name“.
    const ich = mitglieder.find((mitglied) => mitglied.user_id === ichId);

    // Für „Konto und Haushalt“: Verwaltet die angemeldete Person den Haushalt, und wer ist noch dabei?
    const ichAdmin = ich?.role === "admin";
    const andere = mitglieder.filter((mitglied) => mitglied.user_id !== ichId);
    // Ein Admin mit weiteren Mitgliedern gibt erst die Rolle ab, dann kann er sein Konto löschen.
    const rolleZuerst = ichAdmin && andere.length > 0;

    // Einzahl und Mehrzahl. Seite setzt die Zahl in die Ziffernschrift.
    const anzahl = mitglieder.length === 1 ? "1 Mitglied" : `${mitglieder.length} Mitglieder`;

    return (
        <Seite
            kopf={kopf}
            titel={haushaltName}
            untertitel={anzahl}
            hinweis={meldung && <Hinweis art={meldung.art}>{meldung.text}</Hinweis>}
        >
            {/* Ab 1024 px ein Raster mit 12 Spalten: links Mitglieder und Name (7), rechts der Code (5).
                Die Reihenfolge im Code ist die Lesereihenfolge: Mitglieder, Code, Name. */}
            <div className="lg:grid lg:grid-cols-12 lg:gap-x-10 lg:gap-y-14">
                <div className="lg:col-span-7 lg:row-start-1">
                    <Karte titel="Mitglieder">
                        {mitglieder.length === 0 ? (
                            <Leer text="Noch keine Mitglieder." />
                        ) : (
                            <Liste>
                                {mitglieder.map((mitglied) => {
                                    const istIch = mitglied.user_id === ichId;

                                    return (
                                        <li
                                            key={mitglied.user_id}
                                            className="flex items-center gap-4 border-b border-linie py-4"
                                        >
                                            <Initiale name={mitglied.anzeigename} du={istIch} groesse="l" />
                                            <div className="min-w-0">
                                                <p className="font-display text-xl font-semibold leading-tight">
                                                    {mitglied.anzeigename}
                                                    {istIch && (
                                                        <span className="font-sans text-base font-normal text-tinte-2"> (du)</span>
                                                    )}
                                                </p>
                                                <p className="text-sm text-tinte-2">
                                                    {mitglied.role === "admin" ? "Verwaltet den Haushalt" : "Mitglied"}
                                                </p>
                                            </div>
                                        </li>
                                    );
                                })}
                            </Liste>
                        )}
                    </Karte>
                </div>

                {/* Die eine weiße Platte dieser Seite: Hier wird gehandelt (Code weitergeben). */}
                <Platte titelId="einladungscode-titel" className={CODE_PLATTE}>
                    <h2 id="einladungscode-titel" className="font-display text-3xl font-semibold leading-tight">
                        Einladungscode
                    </h2>
                    <p className="mt-2 text-tinte-2">Gib diesen Code an alle weiter, die zu deinem Haushalt gehören:</p>
                    <div className="mt-5">
                        <Einladungscode code={einladungscode} />
                    </div>
                    <p className="mt-5 border-t border-linie pt-4 text-sm text-tinte-2">
                        So kommen die anderen dazu: Konto anlegen, dann „Mit Code beitreten“ wählen und den Code eingeben.
                    </p>
                </Platte>

                <div className="mt-14 lg:col-span-7 lg:mt-0">
                    <Karte titel="Dein Name im Haushalt">
                        <form action={nameSpeichern} className="flex max-w-[34rem] flex-col gap-5">
                            {/* autoComplete: Das Feld fragt nach dem eigenen Vornamen. So kann der Browser ihn
                                vorschlagen, und Hilfsprogramme erkennen den Zweck (WCAG 1.3.5).
                                pattern: Mindestens ein Zeichen, das kein Leerzeichen ist. Sonst ginge ein Name
                                aus lauter Leerzeichen durch und würde ohne Meldung verworfen. */}
                            <Feld
                                label="Name"
                                name="anzeigename"
                                defaultValue={ich?.anzeigename ?? ""}
                                hinweis="Frei wählbar, dein echter Name ist nicht nötig. So erkennen dich die anderen."
                                maxLength={40}
                                autoComplete="nickname"
                                pattern=".*\S.*"
                                title="Bitte trag hier etwas ein."
                                required
                            />
                            {/* Das div hält den Knopf ab 640 px so schmal wie seinen Text. */}
                            <div>
                                <Knopf art="neben" breit wartenText="Wird gespeichert …">
                                    Namen speichern
                                </Knopf>
                            </div>
                        </form>
                    </Karte>
                </div>
            </div>

            {/* F11: Rolle abgeben, Haushalt löschen, Konto löschen. Jedes Löschen braucht ein Häkchen,
                damit ein versehentlicher Klick nichts löscht. */}
            <div className="mt-16 grid gap-12 lg:grid-cols-2 lg:gap-10">
                {rolleZuerst && (
                    <Karte titel="Verwaltung abgeben">
                        <p className="text-tinte-2">
                            Wer den Haushalt verwaltet, kann ihn löschen. Gib die Verwaltung an ein anderes Mitglied weiter.
                        </p>
                        <form action={rolleUebertragen} className="mt-4 flex max-w-[34rem] flex-col gap-4">
                            <Auswahl label="Wer soll den Haushalt verwalten?" name="mitglied" required>
                                {andere.map((mitglied) => (
                                    <option key={mitglied.user_id} value={mitglied.user_id}>
                                        {mitglied.anzeigename}
                                    </option>
                                ))}
                            </Auswahl>
                            <div>
                                <Knopf art="neben" breit wartenText="Wird abgegeben …">
                                    Verwaltung abgeben
                                </Knopf>
                            </div>
                        </form>
                    </Karte>
                )}

                {ichAdmin && (
                    <Karte titel="Haushalt löschen">
                        <p className="text-tinte-2">
                            Alle Geräte, Programme, Warnungen und der Verlauf werden gelöscht, für alle Mitglieder. Die
                            Konten bleiben, jeder kann danach einen neuen Haushalt anlegen oder beitreten.
                        </p>
                        <form action={haushaltLoeschen} className="mt-4 flex flex-col items-start gap-3">
                            <Haken label="Ja, ich möchte den Haushalt mit allen Daten löschen." required />
                            <Knopf art="gefahr" breit wartenText="Wird gelöscht …">
                                Haushalt endgültig löschen
                            </Knopf>
                        </form>
                    </Karte>
                )}

                <Karte titel="Konto löschen">
                    {rolleZuerst ? (
                        <p className="text-tinte-2">
                            Du verwaltest diesen Haushalt. Gib zuerst die Verwaltung an ein anderes Mitglied ab,
                            dann kannst du dein Konto löschen.
                        </p>
                    ) : (
                        <>
                            <p className="text-tinte-2">
                                {ichAdmin
                                    ? "Du bist das einzige Mitglied. Mit deinem Konto wird auch der Haushalt mit allen Daten gelöscht."
                                    : "Dein Konto und deine Anmeldung werden gelöscht. Der Haushalt und seine Einträge bleiben für die anderen."}
                            </p>
                            <form action={kontoLoeschen} className="mt-4 flex flex-col items-start gap-3">
                                <Haken label="Ja, ich möchte mein Konto löschen." required />
                                <Knopf art="gefahr" breit wartenText="Wird gelöscht …">
                                    Konto endgültig löschen
                                </Knopf>
                            </form>
                        </>
                    )}
                </Karte>
            </div>
        </Seite>
    );
}
