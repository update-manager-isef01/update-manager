// DESIGN: Die Hauptnavigation. Ab 1024 px steht sie oben in der Kopfleiste (NavigationOben),
// darunter als Tab-Leiste am unteren Rand (NavigationUnten). Aktiv = Tinte, fett, mit Balken.
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, MonitorSmartphone } from "lucide-react";
import { LeisteSymbol } from "@/components/ui/Piktogramme";
import { cn } from "@/lib/utils";

// Die drei Bereiche der App. „vorschau“: Diese Adressen der Vorschau (/vorschau/..., nur auf dem
// eigenen Rechner) zeigen denselben Bereich mit Beispieldaten und zählen deshalb auch dazu.
const PUNKTE = [
    {
        href: "/dashboard",
        text: "Übersicht",
        kurz: "Übersicht",
        Symbol: LeisteSymbol,
        vorschau: ["/vorschau/uebersicht", "/vorschau/alles-gut", "/vorschau/leer", "/vorschau/viele"],
    },
    {
        href: "/bestand",
        text: "Geräte und Programme",
        kurz: "Geräte",
        Symbol: MonitorSmartphone,
        vorschau: ["/vorschau/bestand", "/vorschau/geraet", "/vorschau/neu"],
    },
    {
        href: "/haushalt",
        text: "Haushalt",
        kurz: "Haushalt",
        Symbol: House,
        vorschau: ["/vorschau/haushalt"],
    },
];

type Punkt = (typeof PUNKTE)[number];

// Ist dieser Punkt gerade aktiv? Auch Unterseiten zählen: /bestand/neu gehört zu /bestand.
function istAktiv(punkt: Punkt, adresse: string) {
    const pfade = [punkt.href, ...punkt.vorschau];
    return pfade.some((pfad) => adresse === pfad || adresse.startsWith(pfad + "/"));
}

// Oben: Text-Links über die ganze Höhe der Kopfleiste. Der aktive Punkt hat unten einen 3-px-Balken.
// Der Fokusrahmen liegt innen (-6 px), damit er nicht über die Kopfleiste hinausragt.
const OBEN = [
    "relative inline-flex items-center rounded-md px-3 text-sm transition-colors duration-150",
    "focus-visible:outline-offset-[-6px]",
].join(" ");
const OBEN_AKTIV = "font-bold text-tinte after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:bg-tinte";
const OBEN_NORMAL = "font-semibold text-tinte-2 hover:text-tinte";

// Unten: drei gleich breite Tabs, 68 px hoch. Der aktive Tab hat eine Fläche und oben einen Balken.
const UNTEN =
    "relative flex h-[4.25rem] flex-col items-center justify-center gap-1 text-xs focus-visible:outline-offset-[-6px]";
const UNTEN_AKTIV =
    "bg-flaeche font-bold text-tinte before:absolute before:inset-x-0 before:top-0 before:h-[3px] before:bg-tinte";
const UNTEN_NORMAL = "font-semibold text-tinte-2";

// Computer (ab 1024 px): Punkte in der oberen Leiste, ohne Symbole.
export function NavigationOben() {
    // usePathname liefert die aktuelle Adresse. So wird der aktive Punkt hervorgehoben.
    const adresse = usePathname();

    return (
        <nav aria-label="Hauptnavigation" className="hidden self-stretch lg:flex">
            {PUNKTE.map((punkt) => {
                const aktiv = istAktiv(punkt, adresse);
                return (
                    <Link
                        key={punkt.href}
                        href={punkt.href}
                        aria-current={aktiv ? "page" : undefined}
                        className={cn(OBEN, aktiv ? OBEN_AKTIV : OBEN_NORMAL)}
                    >
                        {punkt.text}
                    </Link>
                );
            })}
        </nav>
    );
}

// Handy und Tablet (unter 1024 px): Tab-Leiste mit Symbol und kurzem Wort.
// sticky bottom-0: Sie steht als letztes Kind der Seite und klebt beim Scrollen am unteren Rand.
// niedrig:static: In einem sehr niedrigen Fenster (Handy quer, starke Vergrößerung) klebt sie nicht,
// sondern steht am Ende der Seite. Sonst bliebe für den Inhalt kaum Platz (siehe globals.css).
const UNTEN_LEISTE = [
    "sticky bottom-0 z-30 grid grid-cols-3 border-t border-linie bg-white pb-[env(safe-area-inset-bottom)]",
    "niedrig:static lg:hidden",
].join(" ");

export function NavigationUnten() {
    const adresse = usePathname();

    return (
        <nav aria-label="Hauptnavigation" className={UNTEN_LEISTE}>
            {PUNKTE.map((punkt) => {
                const aktiv = istAktiv(punkt, adresse);
                return (
                    <Link
                        key={punkt.href}
                        href={punkt.href}
                        aria-current={aktiv ? "page" : undefined}
                        className={cn(UNTEN, aktiv ? UNTEN_AKTIV : UNTEN_NORMAL)}
                    >
                        <punkt.Symbol aria-hidden="true" strokeWidth={1.75} className="size-6" />
                        {punkt.kurz}
                    </Link>
                );
            })}
        </nav>
    );
}
