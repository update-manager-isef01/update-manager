// DESIGN: Der erste Buchstabe eines Namens in einem Quadrat (statt eines Profilbilds).
// Die eigene Person („du“) ist dunkel, alle anderen hell.
import { cn } from "@/lib/utils";

const GROESSE = {
    s: "size-7 rounded-[5px] text-base", // in Auswahlkarten und Statuszeilen
    l: "size-11 rounded-md text-xl", // in der Mitgliederliste
};

type InitialeProps = {
    name: string;
    du?: boolean;
    groesse?: "s" | "l";
    className?: string; // z. B. weißer Grund auf einer gewählten Karte (Wahl.tsx)
};

// aria-hidden: Der Name steht immer daneben als Text.
export function Initiale({ name, du = false, groesse = "s", className }: InitialeProps) {
    const buchstabe = name.trim().charAt(0).toUpperCase() || "?";

    return (
        <span
            aria-hidden="true"
            className={cn(
                "inline-flex shrink-0 items-center justify-center font-display font-semibold",
                GROESSE[groesse],
                du ? "bg-tinte text-white" : "bg-flaeche text-tinte",
                className
            )}
        >
            {buchstabe}
        </span>
    );
}
