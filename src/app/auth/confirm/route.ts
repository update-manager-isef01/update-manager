// Ziel der Links in den Mails von Supabase: „E-Mail-Adresse bestätigen“ und „Neues Passwort festlegen“.
// Der Link bringt einen einmaligen Code mit (token_hash). Ist er gültig, meldet Supabase die Person
// an, und es geht weiter zur Seite aus „next“ (beim Passwort: /passwort-neu).
// Der Code funktioniert in jedem Browser, auch wenn die Mail auf einem anderen Gerät geöffnet wird.
import type { NextRequest } from "next/server";
import { redirect } from "next/navigation";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
    const angaben = request.nextUrl.searchParams;
    const tokenHash = angaben.get("token_hash");
    const art = angaben.get("type") as EmailOtpType | null;

    // Nur Ziele innerhalb der App. „//andere-seite.de“ wäre sonst ein Sprung auf eine fremde Seite.
    const weiter = angaben.get("next") ?? "/dashboard";
    const ziel = weiter.startsWith("/") && !weiter.startsWith("//") ? weiter : "/dashboard";

    if (tokenHash && art) {
        const supabase = await createClient();
        const { error } = await supabase.auth.verifyOtp({ type: art, token_hash: tokenHash });
        if (!error) {
            redirect(ziel);
        }
    }

    // Code fehlt, ist abgelaufen oder wurde schon benutzt. Beim Passwort gibt es auf „Passwort vergessen“
    // einen neuen Link, bei der Bestätigung auf „Anmelden“ (Knopf „Bestätigungsmail neu senden“).
    if (art === "recovery") {
        redirect("/passwort-vergessen?meldung=abgelaufen");
    }
    redirect("/anmelden?meldung=bestaetigung-abgelaufen");
}
