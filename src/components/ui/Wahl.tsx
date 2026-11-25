// DESIGN: Auswahlkarten: eine Frage, die Antworten als große, anklickbare Karten (Radio Group von 21st.dev).
// Im Formular sendet die gewählte Karte name=wert, genau wie ein normales Radio-Feld.
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Initiale } from "@/components/ui/Initiale";
import { cn } from "@/lib/utils";

// Eine Karte: 60 px hoch, gewählt = dunkler Rahmen und Fläche. Der Fokus zeigt sich an der ganzen Karte.
// group/karte gibt der Karte einen Gruppennamen, damit die Initiale darin auf „gewählt“ reagieren kann.
const KARTE = [
    "group/karte relative flex min-h-[3.75rem] min-w-0 cursor-pointer items-center gap-3 rounded-lg border-[1.5px] border-rahmen bg-white px-4 py-3",
    "text-base font-semibold leading-snug transition-colors duration-150 hover:border-tinte-2",
    "has-[[data-state=checked]]:border-tinte has-[[data-state=checked]]:bg-flaeche",
    "has-[[data-state=checked]]:shadow-[inset_0_0_0_1px_var(--tinte)]",
    "has-[:focus-visible]:outline-solid has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3",
    "has-[:focus-visible]:outline-tinte has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50",
].join(" ");

// Der runde Punkt links in der Karte. after:inset-0 legt eine unsichtbare Fläche über die ganze Karte,
// so ist jeder Klick auf die Karte ein Klick auf den Punkt.
const PUNKT = [
    "size-6 shrink-0 border-2 border-rahmen bg-white shadow-none focus-visible:outline-none [&_svg]:size-2 after:absolute after:inset-0",
    "data-[state=checked]:border-tinte data-[state=checked]:bg-tinte data-[state=checked]:text-white",
].join(" ");

// Rückfall mit normalen Radio-Feldern (nativ): gleiches Aussehen, aber :checked statt data-state.
const KARTE_NATIV = [
    "group/karte relative flex min-h-[3.75rem] min-w-0 cursor-pointer items-center gap-3 rounded-lg border-[1.5px] border-rahmen bg-white px-4 py-3",
    "text-base font-semibold leading-snug transition-colors duration-150 hover:border-tinte-2",
    "has-[:checked]:border-tinte has-[:checked]:bg-flaeche has-[:checked]:shadow-[inset_0_0_0_1px_var(--tinte)]",
    "has-[:focus-visible]:outline-solid has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3",
    "has-[:focus-visible]:outline-tinte has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50",
].join(" ");

// Der Punkt im Rückfall: Der weiße Innenpunkt ist immer da, sichtbar wird er erst auf dunklem Grund.
const PUNKT_NATIV = [
    "flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-rahmen bg-white text-white",
    "peer-checked:border-tinte peer-checked:bg-tinte",
].join(" ");

// Eine helle Initiale hat dieselbe Fläche wie die gewählte Karte. Auf der gewählten Karte
// bekommt sie deshalb weißen Grund, sonst wäre ihr Quadrat nicht mehr zu sehen.
const INITIALE_GEWAEHLT = "group-has-[[data-state=checked]]/karte:bg-white";
const INITIALE_GEWAEHLT_NATIV = "group-has-[:checked]/karte:bg-white";

export type WahlOption = {
    wert: string;
    text: string;
    symbol?: React.ReactNode; // z. B. <Piktogramm name="geraet" />
    initiale?: { name: string; du?: boolean };
    breit?: boolean; // Karte über die ganze Zeile, z. B. „Alle im Haushalt“
};

type WahlProps = {
    label: string;
    name: string;
    optionen: WahlOption[];
    defaultValue: string;
    spalten?: 1 | 2 | 3;
    required?: boolean;
    nativ?: boolean; // normale Radio-Felder statt Radix (Rückfall)
};

// Bild und Text einer Karte. Das Piktogramm ist in der Karte immer 32 px groß.
// initialeGewaehlt: Klasse für eine helle Initiale auf der gewählten Karte (siehe oben).
function KartenInhalt({ option, initialeGewaehlt }: { option: WahlOption; initialeGewaehlt: string }) {
    return (
        <>
            {option.symbol && <span className="flex shrink-0 [&>svg]:size-8">{option.symbol}</span>}
            {option.initiale && (
                <Initiale
                    name={option.initiale.name}
                    du={option.initiale.du}
                    className={option.initiale.du ? undefined : initialeGewaehlt}
                />
            )}
            {/* Eigenes Element mit min-w-0: So bricht ein sehr langer Name in der Karte um,
                statt sie (und am Handy die ganze Seite) breiter zu machen. */}
            <span className="min-w-0">{option.text}</span>
        </>
    );
}

export function Wahl({ label, name, optionen, defaultValue, spalten = 1, required = false, nativ = false }: WahlProps) {
    // Kurze Karten ohne Bild (z. B. „Jede Woche“) stehen auch am Handy zu zweit nebeneinander.
    // Karten mit Piktogramm, Initiale oder langem Text (z. B. „Ein Programm oder eine App“)
    // brauchen mehr Platz: zwei Spalten erst ab 640 px.
    const alleKurz = optionen.every((option) => !option.symbol && !option.initiale && option.text.length <= 18);
    // grid-cols-1: Die Spalte bleibt so breit wie das Formular, auch wenn in einer Karte ein langes Wort steht.
    const raster = cn(
        "mt-2 grid-cols-1 gap-3",
        spalten === 2 && (alleKurz ? "grid-cols-2" : "sm:grid-cols-2"),
        spalten === 3 && "sm:grid-cols-3"
    );

    if (nativ) {
        return (
            <fieldset className="min-w-0">
                <legend className="text-sm font-bold">{label}</legend>
                <div className={cn("grid", raster)}>
                    {optionen.map((option, index) => {
                        const id = name + "-" + index;
                        return (
                            <label key={id} htmlFor={id} className={cn(KARTE_NATIV, option.breit && "col-span-full")}>
                                <input
                                    type="radio"
                                    id={id}
                                    name={name}
                                    value={option.wert}
                                    defaultChecked={option.wert === defaultValue}
                                    required={required}
                                    className="peer sr-only"
                                />
                                <span aria-hidden="true" className={PUNKT_NATIV}>
                                    <svg viewBox="0 0 6 6" fill="currentColor" className="size-2">
                                        <circle cx="3" cy="3" r="3" />
                                    </svg>
                                </span>
                                <KartenInhalt option={option} initialeGewaehlt={INITIALE_GEWAEHLT_NATIV} />
                            </label>
                        );
                    })}
                </div>
            </fieldset>
        );
    }

    return (
        <fieldset className="min-w-0">
            <legend className="text-sm font-bold">{label}</legend>
            {/* Radix legt in jedem Formular ein verstecktes Radio-Feld an. So kommt name=wert in FormData. */}
            <RadioGroup name={name} defaultValue={defaultValue} required={required} className={raster}>
                {optionen.map((option, index) => {
                    const id = name + "-" + index;
                    return (
                        <label key={id} htmlFor={id} className={cn(KARTE, option.breit && "col-span-full")}>
                            <RadioGroupItem id={id} value={option.wert} className={PUNKT} />
                            <KartenInhalt option={option} initialeGewaehlt={INITIALE_GEWAEHLT} />
                        </label>
                    );
                })}
            </RadioGroup>
        </fieldset>
    );
}
