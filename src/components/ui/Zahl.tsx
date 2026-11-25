// DESIGN: Ziffern in der Ziffernschrift (Barlow), weil die Textschrift eine durchgestrichene Null hat.
// Zahl umschließt eine einzelne Zahl, mitZahlen() alle Zahlen in einem Satz.
import { cn } from "@/lib/utils";

// Eine Zahl, ein Datum, eine Version oder eine Kennung, zum Beispiel <Zahl>8.02</Zahl>.
export function Zahl({ children, className }: { children: React.ReactNode; className?: string }) {
    return <span className={cn("zahl", className)}>{children}</span>;
}

// Findet Zahlen wie "11", "8.02", "02.08.2026", "2026-4515" oder "24H2".
// Eine Zahl beginnt mit einer Ziffer. Danach dürfen Ziffern und Buchstaben folgen (24H2, 17.9.4a)
// und die Trennzeichen . , : / -, aber nur, wenn danach wieder eine Ziffer kommt (8.02, 2026-4515).
// So bleibt der Punkt am Satzende draußen, und „5-mal“ wird nicht zur Zahl.
// Die runden Klammern sorgen dafür, dass split() die gefundenen Zahlen behält.
const ZIFFERN = /(\d(?:[\dA-Za-z]|[.,:/-]\d)*)/;

// Macht aus einem Satz Text und Zahlen: "Router, Version 8.02." wird zu
// "Router, Version " + <span class="zahl">8.02</span> + ".".
// "Version 24H2" bleibt eine Zahl: "Version " + <span class="zahl">24H2</span>.
// So bleiben Sätze wie eintragSatz() reine Texte, und nur die Anzeige ändert sich.
export function mitZahlen(text: string): React.ReactNode {
    const teile = text.split(ZIFFERN);

    // Nach split() steht an jeder ungeraden Stelle eine gefundene Zahl.
    return teile.map((teil, index) =>
        index % 2 === 1 ? (
            <span key={index} className="zahl">
                {teil}
            </span>
        ) : (
            teil
        )
    );
}
