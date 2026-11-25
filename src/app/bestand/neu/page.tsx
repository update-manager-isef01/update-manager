// Seite „Neu eintragen“: lädt die Mitglieder für „Wer kümmert sich darum?“. Das Aussehen steckt in NeuAnsicht.
import type { Metadata } from "next";
import { holeHaushalt, holeStand, kopfVon } from "@/lib/haushalt";
import type { Mitglied } from "@/lib/typen";
import NeuAnsicht from "@/components/ansichten/NeuAnsicht";

export const metadata: Metadata = { title: "Neu eintragen" };

export default async function NeuerEintragSeite() {
    const haushalt = await holeHaushalt();
    const { supabase, user } = haushalt;

    // Für den Kopf der Seite: die Leuchte der Wortmarke.
    const stand = await holeStand();

    // Die Regeln in der Datenbank liefern nur die Mitglieder des eigenen Haushalts,
    // hier in der Reihenfolge, in der sie beigetreten sind (wie auf der Seite „Haushalt“).
    const { data } = await supabase
        .from("household_members")
        .select("user_id, role, anzeigename")
        .order("joined_at");

    return <NeuAnsicht kopf={kopfVon(haushalt, stand)} mitglieder={(data ?? []) as Mitglied[]} ichId={user.id} />;
}
