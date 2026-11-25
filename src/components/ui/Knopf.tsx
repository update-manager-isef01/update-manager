// DESIGN: Knöpfe der App. Knopf (mit Wartezustand) kommt aus KnopfClient.tsx,
// KnopfLink und Zurueck sind Links, die wie Knöpfe aussehen (ohne "use client").
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ART, BREIT, GROESSE, VARIANTE, type Art } from "@/components/ui/knopfStil";
import { cn } from "@/lib/utils";

// Der Importpfad bleibt "@/components/ui/Knopf", auch für Knopf.
export { Knopf } from "@/components/ui/KnopfClient";

type KnopfLinkProps = {
    art?: Art;
    breit?: boolean;
    href: string;
    className?: string;
    children: React.ReactNode;
};

// Ein Link, der wie ein Knopf aussieht. asChild: Der Button gibt sein Aussehen an den Link weiter.
export function KnopfLink({ art = "haupt", breit = false, href, className, children }: KnopfLinkProps) {
    return (
        <Button asChild variant={VARIANTE[art]} className={cn(GROESSE, ART[art], breit && BREIT, className)}>
            <Link href={href}>{children}</Link>
        </Button>
    );
}

// Der leise Zurück-Link über der Überschrift, z. B. „‹ Geräte und Programme“.
export function Zurueck({ href, children }: { href: string; children: React.ReactNode }) {
    return (
        <KnopfLink art="leise" href={href} className="-ml-3 gap-1.5 pl-2">
            <ChevronLeft aria-hidden="true" />
            {children}
        </KnopfLink>
    );
}
