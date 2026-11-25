import type { SupabaseClient } from "@supabase/supabase-js";
import type { Eintrag, Meldung, Warnung } from "./typen";
import { findeTreffer } from "./abgleich";
import { ladeMeldungen } from "./bsi";

// Gleicht den Bestand eines Haushalts mit den BSI-Meldungen ab
// und speichert neue Treffer als Warnungen. Gibt nur die NEUEN Warnungen zurück.
// Wird vom Knopf "Abgleich jetzt starten" und vom täglichen Abruf benutzt.
export async function gleicheAb(
    supabase: SupabaseClient,
    haushaltId: string,
    meldungen?: Meldung[]
) {
    // Beim täglichen Abruf werden die Meldungen einmal geladen und mitgegeben.
    const liste = meldungen ?? (await ladeMeldungen());

    const { data: eintraege, error } = await supabase
        .from("eintraege")
        .select("*")
        .eq("household_id", haushaltId);

    if (error) {
        throw new Error(error.message);
    }

    const treffer = findeTreffer((eintraege ?? []) as Eintrag[], liste);

    if (treffer.length === 0) {
        return [];
    }

    const zeilen = treffer.map((t) => ({
        household_id: haushaltId,
        eintrag_id: t.eintrag_id,
        meldung_id: t.meldung.id,
        titel: t.meldung.titel,
        link: t.meldung.link,
        risiko: t.meldung.risiko,
        sicher: t.sicher,
    }));

    // ignoreDuplicates: Eine Warnung, die es schon gibt, wird nicht noch einmal angelegt.
    // So bleibt auch eine Antwort "Betrifft mich nicht" dauerhaft gespeichert.
    const { data: neue, error: fehler } = await supabase
        .from("warnungen")
        .upsert(zeilen, { onConflict: "eintrag_id,meldung_id", ignoreDuplicates: true })
        .select();

    if (fehler) {
        throw new Error(fehler.message);
    }

    return (neue ?? []) as Warnung[];
}
