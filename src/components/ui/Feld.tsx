// DESIGN: Eingabefelder der App (Input von 21st.dev), Auswahlliste und Häkchen.
// Jedes Feld hat ein Label darüber; Hinweis und Fehler stehen darunter und werden vorgelesen.
import { ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Leuchte } from "@/components/ui/Leuchte";
import { VorschlagTasten } from "@/components/ui/VorschlagTasten";
import { mitZahlen } from "@/components/ui/Zahl";
import { cn } from "@/lib/utils";

// Aussehen von Feld und Auswahl: 56 px hoch, Rahmen mit genug Kontrast, Fokus 3 px Tinte.
// focus-visible:outline-solid ist Pflicht: input.tsx setzt outline-none, und tailwind-merge
// ersetzt das nur durch einen anderen Stil-Wert.
const FELD = [
    "h-14 rounded-lg border-[1.5px] border-rahmen bg-white px-4 text-base text-tinte shadow-none transition-colors",
    "placeholder:text-tinte-3 hover:border-tinte-2",
    "focus-visible:border-tinte focus-visible:ring-0 focus-visible:outline-solid focus-visible:outline-3",
    "focus-visible:outline-offset-2 focus-visible:outline-tinte",
    "aria-[invalid=true]:border-2 aria-[invalid=true]:border-warnung",
    "disabled:bg-flaeche disabled:text-tinte-3 disabled:opacity-100",
].join(" ");

type FeldProps = {
    label: string;
    name: string;
    zusatz?: string; // normal gewichtet hinter dem Label, z. B. „(nur wenn du ein Update eingespielt hast)“
    hinweis?: string; // unter dem Feld, z. B. „Zum Beispiel Familie Müller.“
    fehler?: string; // rote Fehlerzeile unter dem Feld, das Feld gilt dann als ungültig
    vorschlaege?: string[]; // Liste beim Tippen (datalist)
    tasten?: string[]; // sichtbare Vorschlagstasten unter dem Feld
    zahl?: boolean; // Ziffernschrift, z. B. für Versionen
    daneben?: React.ReactNode; // z. B. ein Knopf: ab 640 px rechts neben dem Feld, das Label darüber
} & React.InputHTMLAttributes<HTMLInputElement>;

// Ein Eingabefeld mit Label, optionalen Vorschlägen, Fehler und Hinweis.
// Alle anderen Angaben (type, required, defaultValue, className, ...) gehen an das Feld selbst.
export function Feld({
    label,
    name,
    zusatz,
    hinweis,
    fehler,
    vorschlaege,
    tasten,
    zahl = false,
    daneben,
    id,
    className,
    ...rest
}: FeldProps) {
    const feldId = id ?? "feld-" + name;
    const hinweisId = feldId + "-hinweis";
    const fehlerId = feldId + "-fehler";
    const listenId = vorschlaege ? feldId + "-liste" : undefined;

    // Fehler und Hinweis hängen am Feld, damit Screenreader sie zusammen mit dem Feld vorlesen.
    const beschreibung = [fehler ? fehlerId : "", hinweis ? hinweisId : ""].filter(Boolean).join(" ");

    // Das Feld und alles, was direkt darunter steht: Tasten, Fehler, Hinweis.
    const feld = (
        <>
            {/* Erst unsere Angaben, dann die des Aufrufers: so kann er sie bei Bedarf ersetzen. */}
            <Input
                id={feldId}
                name={name}
                list={listenId}
                aria-invalid={fehler ? true : undefined}
                aria-describedby={beschreibung || undefined}
                {...rest}
                className={cn(FELD, zahl && "zahl", className)}
            />

            {tasten && <VorschlagTasten zielId={feldId} werte={tasten} label={label} />}

            {fehler && (
                <p id={fehlerId} className="flex items-center gap-2 text-sm font-bold text-warnung">
                    <Leuchte art="warnung" />
                    <span>{mitZahlen(fehler)}</span>
                </p>
            )}

            {hinweis && (
                <p id={hinweisId} className="text-xs text-tinte-2">
                    {mitZahlen(hinweis)}
                </p>
            )}
        </>
    );

    return (
        <div className="flex flex-col gap-2">
            <label htmlFor={feldId} className="text-sm font-bold">
                {label}
                {zusatz && (
                    <>
                        {" "}
                        <span className="font-normal text-tinte-2">{zusatz}</span>
                    </>
                )}
            </label>

            {daneben ? (
                // Ab 640 px stehen Feld und „daneben“ in einer Zeile, oben bündig. Das Label läuft darüber.
                // sm:w-min: Die linke Spalte ist so breit wie das Feld, der Hinweis bricht darunter um.
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                    <div className="flex min-w-0 flex-col gap-2 sm:w-min">{feld}</div>
                    {daneben}
                </div>
            ) : (
                feld
            )}

            {vorschlaege && (
                <datalist id={listenId}>
                    {vorschlaege.map((vorschlag) => (
                        <option key={vorschlag} value={vorschlag} />
                    ))}
                </datalist>
            )}
        </div>
    );
}

type AuswahlProps = {
    label: string;
    name: string;
    hinweis?: string;
    children: React.ReactNode; // die <option>-Einträge
} & React.SelectHTMLAttributes<HTMLSelectElement>;

// Eine Auswahlliste (nur noch bei mehr als 6 Möglichkeiten, sonst Wahl mit Karten).
// Gleiches Aussehen wie Feld, rechts ein Pfeil nach unten.
export function Auswahl({ label, name, hinweis, id, className, children, ...rest }: AuswahlProps) {
    const feldId = id ?? "feld-" + name;
    const hinweisId = feldId + "-hinweis";

    return (
        <div className="flex flex-col gap-2">
            <label htmlFor={feldId} className="text-sm font-bold">
                {label}
            </label>
            <div className="relative">
                <select
                    id={feldId}
                    name={name}
                    aria-describedby={hinweis ? hinweisId : undefined}
                    {...rest}
                    className={cn(FELD, "w-full appearance-none pr-12", className)}
                >
                    {children}
                </select>
                <ChevronDown
                    aria-hidden="true"
                    className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-tinte-2"
                />
            </div>
            {hinweis && (
                <p id={hinweisId} className="text-xs text-tinte-2">
                    {mitZahlen(hinweis)}
                </p>
            )}
        </div>
    );
}

// Ein echtes Häkchen mit Beschriftung (für Ja/Nein-Fragen im Formular gibt es Schalter).
export function Haken({ label, className, ...rest }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
    return (
        <label className="flex min-h-11 items-center gap-3">
            <input type="checkbox" className={cn("size-6 shrink-0 accent-tinte", className)} {...rest} />
            <span>{label}</span>
        </label>
    );
}
