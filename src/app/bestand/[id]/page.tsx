// Seite eines Geräts oder Programms: lädt den Eintrag, die Mitglieder und den Verlauf.
// Das Aussehen steckt in EintragAnsicht.
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { holeHaushalt, holeMitglieder, holeStand, kopfVon } from "@/lib/haushalt";
import { meldungText } from "@/lib/meldungen";
import type { VerlaufZeile } from "@/lib/typen";
import EintragAnsicht from "@/components/ansichten/EintragAnsicht";

// Der Titel im Tab des Browsers: Hersteller und Name, z. B. „AVM FRITZ!Box 7590 – Update-Manager“.
// So lassen sich mehrere geöffnete Geräte unterscheiden, und Screenreader sagen nach dem Wechsel
// den richtigen Namen an. holeStand() fragt die Datenbank trotzdem nur einmal (siehe cache() dort).
export async function generateMetadata(props: PageProps<"/bestand/[id]">): Promise<Metadata> {
    const { id } = await props.params;
    const stand = await holeStand();
    const eintrag = stand.eintraege.find((e) => e.id === id);

    return { title: eintrag ? `${eintrag.hersteller} ${eintrag.modell}` : "Gerät oder Programm" };
}

export default async function EintragSeite(props: PageProps<"/bestand/[id]">) {
    const haushalt = await holeHaushalt();
    const { supabase, user } = haushalt;
    const { id } = await props.params;
    const anfrage = await props.searchParams;

    // Alle Einträge und offenen Warnungen des Haushalts. Daraus kommen der Eintrag,
    // seine Leuchte und die Leuchte der Wortmarke (eine Abfrage für alles).
    const stand = await holeStand();
    const eintrag = stand.eintraege.find((e) => e.id === id);

    // Gibt es den Eintrag nicht (gelöscht, oder er gehört zu einem anderen Haushalt): zurück zur Liste,
    // mit Hinweis. Das passiert zum Beispiel über einen alten Link aus einer Mail oder den Zurück-Knopf.
    if (!eintrag) {
        redirect("/bestand?meldung=nicht-gefunden");
    }

    // In der Reihenfolge, in der sie beigetreten sind (wie auf der Seite „Haushalt“).
    const mitglieder = await holeMitglieder();

    const { data: verlauf, error } = await supabase
        .from("update_verlauf")
        .select("id, datum, alte_version, neue_version, notiz")
        .eq("eintrag_id", id)
        .order("datum", { ascending: false });

    // Ein Fehler der Datenbank heißt nicht „noch kein Verlauf“. Dann lieber die Fehlerseite.
    if (error) {
        throw new Error("Der Verlauf konnte nicht geladen werden: " + error.message);
    }

    return (
        <EintragAnsicht
            kopf={kopfVon(haushalt, stand)}
            stand={stand}
            eintrag={eintrag}
            mitglieder={mitglieder}
            ichId={user.id}
            verlauf={(verlauf ?? []) as VerlaufZeile[]}
            meldung={meldungText(anfrage.meldung)}
        />
    );
}
