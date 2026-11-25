// DESIGN: Die Anlage zu einer Warnung: Link zur Meldung des BSI und darunter kleingedruckt die Kennung
// und der bereinigte Titel. Nur hier steht die BSI-Kennung, nie in Überschriften (Regel R9).
import { ExternalLink, Paperclip } from "lucide-react";
import { mitZahlen, Zahl } from "@/components/ui/Zahl";
import { istSeiteDesBsi } from "@/lib/bsi";
import { titelBereinigt } from "@/lib/stand";
import { cn } from "@/lib/utils";

// Die Angaben einer Anlage, so wie sie in der Warnung stehen (link, meldung_id, titel).
export type AnlageDaten = {
    href: string;
    kennung: string; // z. B. „WID-SEC-2026-4515“
    titel: string; // Originaltitel des BSI, z. B. „[UPDATE] [hoch] Mozilla Firefox: …“
};

type AnlageProps = AnlageDaten & {
    frage?: boolean; // auf der blauen Rückfrage-Fläche: Linie in Frage-Blau, Kleingedrucktes etwas dunkler
};

const LINK = [
    "inline-flex min-h-11 items-center gap-1.5 font-semibold text-tinte underline decoration-[1.5px]",
    "underline-offset-4 hover:decoration-[2.5px]",
].join(" ");

export function Anlage({ href, kennung, titel, frage = false }: AnlageProps) {
    // Der Link darf nur zum BSI führen. Steht in der Datenbank etwas anderes als eine Seite des BSI,
    // zeigt die Anlage nur Kennung und Titel, ohne Link.
    return (
        <div className={cn("flex gap-3 border-t", frage ? "border-frage/25 pt-2" : "border-linie pt-3")}>
            <Paperclip aria-hidden="true" strokeWidth={1.75} className="mt-3 size-5 shrink-0 text-tinte-2" />
            <div className="min-w-0">
                {istSeiteDesBsi(href) ? (
                    <a href={href} target="_blank" rel="noreferrer" className={LINK}>
                        Meldung des BSI ansehen
                        <ExternalLink aria-hidden="true" className="size-4" />
                        <span className="sr-only">(öffnet eine neue Seite)</span>
                    </a>
                ) : (
                    <p className="flex min-h-11 items-center font-semibold">Meldung des BSI</p>
                )}
                <p className={cn("text-xs", frage ? "text-tinte-2" : "text-tinte-3")}>
                    <Zahl>{kennung}</Zahl> · {mitZahlen(titelBereinigt(titel))}
                </p>
            </div>
        </div>
    );
}
