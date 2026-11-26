// Seite /passwort-vergessen: E-Mail-Adresse eingeben, dann kommt ein Link für ein neues Passwort.
// Die Logik steht in src/components/PasswortVergessenFormular.tsx.
import type { Metadata } from "next";
import { SchmaleSeite } from "@/components/ui/SchmaleSeite";
import PasswortVergessenFormular from "@/components/PasswortVergessenFormular";

export const metadata: Metadata = { title: "Passwort vergessen" };

export default async function PasswortVergessen(props: PageProps<"/passwort-vergessen">) {
    // ?meldung=abgelaufen: Der Link aus der Mail galt nicht mehr (siehe src/app/auth/confirm/page.tsx).
    const { meldung } = await props.searchParams;

    return (
        <SchmaleSeite
            titel="Passwort vergessen?"
            einleitung="Kein Problem. Wir schicken dir einen Link, mit dem du ein neues Passwort festlegst."
            platteTitel="Neues Passwort anfordern"
        >
            <PasswortVergessenFormular abgelaufen={meldung === "abgelaufen"} />
        </SchmaleSeite>
    );
}
