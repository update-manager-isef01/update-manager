import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Eintrag, Mitglied, Warnung } from "@/lib/typen";
import { berechneStand, type Kopf, type Stand } from "@/lib/stand";

// Eine Zeile aus household_members, mit dem Namen des Haushalts aus der Tabelle households.
// Ohne erzeugte Datenbank-Typen hält Supabase "households" für eine Liste.
// Es ist aber genau ein Haushalt (jedes Mitglied gehört zu einem), deshalb steht die Form hier.
type MitgliedZeile = {
    household_id: string;
    role: "admin" | "member";
    anzeigename: string;
    households: { name: string } | null;
};

// Steht am Anfang jeder geschützten Seite und jeder Aktion.
// Prüft: Ist jemand angemeldet? Gehört er zu einem Haushalt?
// Wenn nicht, wird er auf die passende Seite geschickt.
// cache(): Während eine Seite gebaut wird, läuft die Abfrage nur einmal,
// auch wenn mehrere Teile der Seite sie aufrufen. In Aktionen läuft sie bei jedem Aufruf.
export const holeHaushalt = cache(async () => {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();

    if (!data.user) {
        redirect("/anmelden");
    }

    // households(name) holt den Namen des Haushalts aus der verknüpften Tabelle mit.
    const { data: mitglied, error } = await supabase
        .from("household_members")
        .select("household_id, role, anzeigename, households(name)")
        .eq("user_id", data.user.id)
        .maybeSingle()
        .overrideTypes<MitgliedZeile, { merge: false }>();

    // Ein Fehler der Datenbank heißt nicht „kein Haushalt“. Dann erscheint die Fehlerseite (error.tsx),
    // statt jemanden mit Haushalt zu „Haushalt einrichten“ zu schicken.
    if (error) {
        throw new Error("Der Haushalt konnte nicht geladen werden: " + error.message);
    }

    if (!mitglied) {
        redirect("/haushalt/einrichten");
    }

    return {
        supabase: supabase,
        user: data.user,
        haushaltId: mitglied.household_id,
        rolle: mitglied.role,
        anzeigename: mitglied.anzeigename,
        haushaltName: mitglied.households?.name ?? "Haushalt",
    };
});

// Für die Startseite, „Anmelden“ und „Konto anlegen“: Wer schon angemeldet ist, braucht diese
// Seiten nicht und kommt gleich zur Übersicht. Sonst sähe es so aus, als wäre man abgemeldet worden.
export async function weiterWennAngemeldet() {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();

    if (data.user) {
        redirect("/dashboard");
    }
}

// Lädt alle Einträge und alle offenen Warnungen (sichere und unsichere)
// und rechnet daraus den Stand aus: Leuchten, Aufgaben, Sätze (siehe stand.ts).
// Dank cache() nur einmal pro Seitenaufruf, auch wenn Seite und Kopf ihn beide brauchen.
export const holeStand = cache(async (): Promise<Stand> => {
    const { supabase } = await holeHaushalt();

    const { data: e, error: fehlerEintraege } = await supabase.from("eintraege").select("*").order("hersteller");

    // Die neueste Warnung zuerst: Bei gleichem Risiko behält aufgaben() diese Reihenfolge.
    const { data: w, error: fehlerWarnungen } = await supabase
        .from("warnungen")
        .select("*")
        .eq("status", "offen")
        .order("created_at", { ascending: false });

    // Ein Fehler der Datenbank heißt nicht „nichts eingetragen“. Sonst stünde auf der Übersicht
    // „Trag dein erstes Gerät ein.“, als wären alle Geräte weg. Dann lieber die Fehlerseite.
    const fehler = fehlerEintraege ?? fehlerWarnungen;
    if (fehler) {
        throw new Error("Der Bestand konnte nicht geladen werden: " + fehler.message);
    }

    return berechneStand((e ?? []) as Eintrag[], (w ?? []) as Warnung[]);
});

// Die Mitglieder des eigenen Haushalts in der Reihenfolge, in der sie beigetreten sind.
// Die Regeln in der Datenbank liefern automatisch nur den eigenen Haushalt.
export async function holeMitglieder(): Promise<Mitglied[]> {
    const { supabase } = await holeHaushalt();

    const { data, error } = await supabase
        .from("household_members")
        .select("user_id, role, anzeigename")
        .order("joined_at");

    // Ein Fehler der Datenbank heißt nicht „keine Mitglieder“. Sonst fehlten auf einmal alle Namen
    // bei „Wer kümmert sich darum?“. Dann lieber die Fehlerseite.
    if (error) {
        throw new Error("Die Mitglieder konnten nicht geladen werden: " + error.message);
    }

    return (data ?? []) as Mitglied[];
}

// Was der Kopf jeder Seite zeigt: "Anna · Familie Berger" und die Leuchte der Wortmarke.
export function kopfVon(
    haushalt: { anzeigename: string; haushaltName: string },
    stand: Stand
): Kopf {
    return {
        name: haushalt.anzeigename,
        haushalt: haushalt.haushaltName,
        stufe: stand.haushaltStufe,
    };
}
