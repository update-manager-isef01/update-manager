// Seite /passwort-neu: Hierhin führt der Link aus der Mail „Neues Passwort festlegen“
// (über src/app/auth/confirm/route.ts). Ohne gültige Anmeldung gibt es nichts zu ändern.
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SchmaleSeite } from "@/components/ui/SchmaleSeite";
import PasswortNeuFormular from "@/components/PasswortNeuFormular";

export const metadata: Metadata = { title: "Neues Passwort" };

export default async function PasswortNeu() {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();

    // Ohne Anmeldung war der Link ungültig oder schon benutzt: neuen anfordern.
    if (!data.user) {
        redirect("/passwort-vergessen?meldung=abgelaufen");
    }

    return (
        <SchmaleSeite
            titel="Neues Passwort festlegen."
            einleitung="Danach bist du angemeldet und kommst direkt zur Übersicht."
            platteTitel="Neues Passwort"
        >
            <PasswortNeuFormular />
        </SchmaleSeite>
    );
}
