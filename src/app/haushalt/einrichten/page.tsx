// Seite /haushalt/einrichten: nur für Angemeldete, die noch zu keinem Haushalt gehören.
// Das Aussehen und die Formulare stecken in HaushaltEinrichten.
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import HaushaltEinrichten from "@/components/HaushaltEinrichten";

export const metadata: Metadata = { title: "Haushalt einrichten" };

export default async function HaushaltEinrichtenSeite() {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();

    // Nicht angemeldet: zur Anmeldung.
    if (!data.user) {
        redirect("/anmelden");
    }

    // Schon in einem Haushalt: Diese Seite wird nicht mehr gebraucht.
    const { data: mitglied } = await supabase
        .from("household_members")
        .select("household_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

    if (mitglied) {
        redirect("/dashboard");
    }

    return <HaushaltEinrichten />;
}
