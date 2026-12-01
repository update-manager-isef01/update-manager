// Seite /haushalt/einrichten: nur für Angemeldete, die noch zu keinem Haushalt gehören.
// Das Aussehen und die Formulare stecken in HaushaltEinrichten.
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import HaushaltEinrichten from "@/components/HaushaltEinrichten";
import { meldungText } from "@/lib/meldungen";

export const metadata: Metadata = { title: "Haushalt einrichten" };

export default async function HaushaltEinrichtenSeite(props: PageProps<"/haushalt/einrichten">) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();

    // Nicht angemeldet: zur Anmeldung.
    if (!data.user) {
        redirect("/anmelden");
    }

    // Schon in einem Haushalt: Diese Seite wird nicht mehr gebraucht.
    const { data: mitglied, error } = await supabase
        .from("household_members")
        .select("household_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

    // Ein Fehler der Datenbank heißt nicht „kein Haushalt“. Dann erscheint die Fehlerseite.
    if (error) {
        throw new Error("Der Haushalt konnte nicht geladen werden: " + error.message);
    }

    if (mitglied) {
        redirect("/dashboard");
    }

    // Rückmeldung von „Haushalt löschen“ (steht oben) oder von „Konto löschen“, falls das nicht geklappt hat
    // (steht beim Knopf unten).
    const anfrage = await props.searchParams;
    const meldung = meldungText(anfrage.meldung);
    if (anfrage.meldung === "haushalt-geloescht") {
        return <HaushaltEinrichten obenMeldung={meldung} />;
    }
    return <HaushaltEinrichten kontoMeldung={meldung} />;
}
