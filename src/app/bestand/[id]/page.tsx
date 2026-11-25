// Seite eines Geräts oder Programms: lädt den Eintrag, die Mitglieder und den Verlauf.
// Das Aussehen steckt in EintragAnsicht.
import { redirect } from "next/navigation";
import { holeHaushalt, holeStand, kopfVon } from "@/lib/haushalt";
import { meldungText } from "@/lib/meldungen";
import type { Mitglied, VerlaufZeile } from "@/lib/typen";
import EintragAnsicht from "@/components/ansichten/EintragAnsicht";

export default async function EintragSeite(props: PageProps<"/bestand/[id]">) {
    const haushalt = await holeHaushalt();
    const { supabase, user } = haushalt;
    const { id } = await props.params;
    const anfrage = await props.searchParams;

    // Alle Einträge und offenen Warnungen des Haushalts. Daraus kommen der Eintrag,
    // seine Leuchte und die Leuchte der Wortmarke (eine Abfrage für alles).
    const stand = await holeStand();
    const eintrag = stand.eintraege.find((e) => e.id === id);

    // Gibt es den Eintrag nicht (oder gehört er zu einem anderen Haushalt): zurück zur Liste.
    if (!eintrag) {
        redirect("/bestand");
    }

    // In der Reihenfolge, in der sie beigetreten sind (wie auf der Seite „Haushalt“).
    const { data: mitglieder } = await supabase
        .from("household_members")
        .select("user_id, role, anzeigename")
        .order("joined_at");

    const { data: verlauf } = await supabase
        .from("update_verlauf")
        .select("id, datum, alte_version, neue_version, notiz")
        .eq("eintrag_id", id)
        .order("datum", { ascending: false });

    return (
        <EintragAnsicht
            kopf={kopfVon(haushalt, stand)}
            stand={stand}
            eintrag={eintrag}
            mitglieder={(mitglieder ?? []) as Mitglied[]}
            ichId={user.id}
            verlauf={(verlauf ?? []) as VerlaufZeile[]}
            meldung={meldungText(anfrage.meldung)}
        />
    );
}
