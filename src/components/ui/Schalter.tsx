// DESIGN: Ein Schalter für eine Ja/Nein-Frage (Switch von 21st.dev). Die ganze Zeile ist anklickbar,
// daneben steht das Wort „Ja“ oder „Nein“. Im Formular sendet er name=on, wenn er an ist.
import { Switch } from "@/components/ui/switch";

// Die Zeile: 60 px hoch, Rahmen wie ein Feld. Der Fokus des Schalters zeigt sich an der ganzen Zeile.
const ZEILE = [
    "group flex min-h-[3.75rem] cursor-pointer items-center justify-between gap-4 rounded-lg border-[1.5px] border-rahmen bg-white px-4 py-2",
    "has-[:focus-visible]:outline-solid has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-tinte",
].join(" ");

// Der Schalter selbst: an = Tinte, aus = Rahmengrau. [&>span] ist der runde Daumen der Kopie,
// der selbst keine Klassen annimmt. [&>span]:shadow-none nimmt ihm den Schatten der Kopie (Regel R3).
const SCHALTER = [
    "h-11 w-[4.5rem] data-[state=checked]:bg-tinte data-[state=unchecked]:bg-rahmen focus-visible:ring-0 focus-visible:ring-offset-0",
    "[&>span]:size-9 [&>span]:bg-white [&>span]:shadow-none [&>span]:duration-200 [&>span]:data-[state=checked]:translate-x-8",
].join(" ");

type SchalterProps = {
    label: string;
    name: string;
    defaultChecked?: boolean;
};

export function Schalter({ label, name, defaultChecked = false }: SchalterProps) {
    const id = "schalter-" + name;

    // Das Label macht die ganze Zeile klickbar und gibt dem Schalter seinen Namen.
    // „Ja“/„Nein“ sind aria-hidden, weil der Schalter seinen Zustand selbst meldet (aria-checked).
    return (
        <label htmlFor={id} className={ZEILE}>
            <span className="text-base font-semibold">{label}</span>
            <span className="flex items-center gap-3">
                <span
                    aria-hidden="true"
                    className="w-11 text-right font-semibold text-tinte-2 group-has-[[data-state=checked]]:hidden"
                >
                    Nein
                </span>
                <span
                    aria-hidden="true"
                    className="hidden w-11 text-right font-semibold text-tinte group-has-[[data-state=checked]]:inline"
                >
                    Ja
                </span>
                <Switch id={id} name={name} defaultChecked={defaultChecked} className={SCHALTER} />
            </span>
        </label>
    );
}
