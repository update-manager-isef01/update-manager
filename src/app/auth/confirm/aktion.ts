// Knopf auf der Seite /auth/confirm: Erst dieser Klick löst den einmaligen Code aus der Mail ein.
"use server";

import { redirect } from "next/navigation";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export async function codeEinloesen(formData: FormData) {
    const tokenHash = String(formData.get("token_hash") ?? "");
    const art = String(formData.get("type") ?? "") as EmailOtpType;

    // Nur Ziele innerhalb der App. „//andere-seite.de“ wäre sonst ein Sprung auf eine fremde Seite.
    const weiter = String(formData.get("next") ?? "/dashboard");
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
