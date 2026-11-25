// DESIGN: Der Knopf der App (Button von 21st.dev) mit Wartezustand.
// Solange sein Formular gesendet wird, zeigt er einen drehenden Kreis und einen kurzen Text.
"use client";

import { useFormStatus } from "react-dom";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ART, BREIT, GROESSE, VARIANTE, VOLL, type Art } from "@/components/ui/knopfStil";
import { cn } from "@/lib/utils";

type KnopfProps = {
    art?: Art;
    breit?: boolean; // mobil volle Breite, ab sm so breit wie der Text
    voll?: boolean; // immer volle Breite (z. B. Ja/Nein bei der Rückfrage)
    wartet?: boolean; // Wartezustand von außen, z. B. beim Anmelden ohne Server-Aktion
    wartenText?: string; // Text während des Wartens, z. B. „Wird gespeichert …“
} & React.ButtonHTMLAttributes<HTMLButtonElement>;

// Ein Knopf, der ein Formular abschickt oder auf einen Klick reagiert.
export function Knopf({
    art = "haupt",
    breit = false,
    voll = false,
    wartet = false,
    wartenText = "Einen Moment …",
    disabled,
    className,
    children,
    ...rest
}: KnopfProps) {
    // useFormStatus weiß, ob das Formular um diesen Knopf gerade gesendet wird.
    const { pending } = useFormStatus();
    const imWarten = pending || wartet;

    return (
        <Button
            variant={VARIANTE[art]}
            className={cn(
                GROESSE,
                ART[art],
                breit && BREIT,
                voll && VOLL,
                // Beim Warten bleibt der Knopf voll sichtbar, damit man den Text gut lesen kann.
                imWarten && "disabled:opacity-100",
                className
            )}
            disabled={disabled || imWarten}
            aria-busy={imWarten || undefined}
            {...rest}
        >
            {imWarten ? (
                <>
                    <LoaderCircle className="motion-safe:animate-spin" aria-hidden="true" />
                    {wartenText}
                </>
            ) : (
                children
            )}
        </Button>
    );
}
