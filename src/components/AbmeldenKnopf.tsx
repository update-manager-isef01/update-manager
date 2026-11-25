// Der Knopf „Abmelden“ oben rechts in der Kopfleiste. Er ist ein kleines Formular: Die Aktion
// abmelden() läuft auf dem Server, löscht die Anmeldung und führt zur Seite „Anmelden“.
// Ein leiser Knopf (44 px hoch); der Text bleibt auch auf dem Handy sichtbar.
import { LogOut } from "lucide-react";
import { abmelden } from "@/app/aktionen";
import { Knopf } from "@/components/ui/Knopf";
import { cn } from "@/lib/utils";

// className: z. B. "-mr-3" in der Kopfleiste, damit der Knopf bündig mit dem Rand abschließt.
export default function AbmeldenKnopf({ className }: { className?: string }) {
    // gap-2: etwas enger als bei großen Knöpfen, damit die Kopfleiste auch bei 320 px Breite passt.
    // wartenText: Beim Warten bleibt das Wort gleich, nur das Symbol wird zum drehenden Kreis.
    // Mit „Abmelden …“ wäre der Knopf breiter, und die Kopfleiste bräche am Handy kurz in zwei Zeilen um.
    return (
        <form action={abmelden}>
            <Knopf art="leise" wartenText="Abmelden" className={cn("gap-2", className)}>
                <LogOut aria-hidden="true" strokeWidth={1.75} />
                Abmelden
            </Knopf>
        </form>
    );
}
