"use server";

// Alle Aktionen der App: Jede Funktion gehört zu einem Formular oder Knopf.
// Sie laufen auf dem Server. Jede prüft zuerst mit holeHaushalt(), wer anfragt.
// Zusätzlich lässt die Datenbank (RLS) nur Zugriffe auf den eigenen Haushalt zu.

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { holeHaushalt } from "@/lib/haushalt";
import { gleicheAb } from "@/lib/abgleich-ausfuehren";
import { heute } from "@/lib/status";

// Liest ein Textfeld aus dem Formular: ohne Leerzeichen am Rand, begrenzte Länge.
function text(formData: FormData, name: string, laenge: number = 80) {
    return String(formData.get(name) ?? "").trim().slice(0, laenge);
}

// Legt einen Eintrag an oder ändert ihn (wenn eine id mitkommt).
export async function eintragSpeichern(formData: FormData) {
    const { supabase } = await holeHaushalt();

    const id = text(formData, "id");
    const intervall = Number(formData.get("pruef_intervall_tage"));

    const daten = {
        art: text(formData, "art") === "anwendung" ? "anwendung" : "geraet",
        typ: text(formData, "typ"),
        hersteller: text(formData, "hersteller"),
        modell: text(formData, "modell"),
        version: text(formData, "version"),
        auto_update: formData.get("auto_update") === "on",
        pruef_intervall_tage: intervall >= 1 && intervall <= 365 ? Math.round(intervall) : 30,
        zustaendig: text(formData, "zustaendig") || null,
    };

    // Falsche Eingabe abfangen: Pflichtfelder dürfen nicht leer sein.
    if (!daten.typ || !daten.hersteller || !daten.modell) {
        redirect("/bestand?meldung=eingabe");
    }

    if (id) {
        // Ändern. Hat sich die Version geändert, kommt das in den Verlauf.
        const { data: alt } = await supabase
            .from("eintraege")
            .select("version")
            .eq("id", id)
            .maybeSingle();

        const { error } = await supabase.from("eintraege").update(daten).eq("id", id);

        if (error || !alt) {
            redirect("/bestand?meldung=fehler");
        }

        if (alt.version !== daten.version) {
            await supabase.from("update_verlauf").insert({
                eintrag_id: id,
                alte_version: alt.version,
                neue_version: daten.version,
                notiz: "Version geändert",
            });
        }
    } else {
        // Neu anlegen.
        const { error } = await supabase.from("eintraege").insert(daten);

        if (error) {
            redirect("/bestand?meldung=fehler");
        }
    }

    redirect("/bestand?meldung=gespeichert");
}

// Löscht einen Eintrag. Verlauf und Warnungen dazu verschwinden mit (on delete cascade).
export async function eintragLoeschen(formData: FormData) {
    const { supabase } = await holeHaushalt();
    const id = text(formData, "id");

    const { error } = await supabase.from("eintraege").delete().eq("id", id);

    if (error) {
        redirect("/bestand?meldung=fehler");
    }

    redirect("/bestand?meldung=geloescht");
}

// "Ich habe geprüft": setzt das Prüfdatum auf heute und schreibt den Verlauf.
// Wird eine neue Version angegeben, wird sie übernommen.
export async function pruefungAbhaken(formData: FormData) {
    const { supabase } = await holeHaushalt();
    const id = text(formData, "id");
    const neueVersion = text(formData, "neue_version");

    const { data: eintrag } = await supabase
        .from("eintraege")
        .select("version")
        .eq("id", id)
        .maybeSingle();

    if (!eintrag) {
        redirect("/bestand?meldung=fehler");
    }

    const version = neueVersion || eintrag.version;

    const { error } = await supabase
        .from("eintraege")
        .update({ zuletzt_geprueft_am: heute(), erinnert_am: null, version: version })
        .eq("id", id);

    if (error) {
        redirect("/bestand?meldung=fehler");
    }

    await supabase.from("update_verlauf").insert({
        eintrag_id: id,
        alte_version: eintrag.version,
        neue_version: version,
        notiz: neueVersion ? "Update eingespielt" : "Geprüft, alles aktuell",
    });

    redirect(`/bestand/${id}?meldung=geprueft`);
}

// Knopf "Abgleich jetzt starten".
// Die Übersicht meldet danach getrennt: neue Warnungen (sicher) und neue Fragen (unsicher).
export async function abgleichStarten() {
    const { supabase, haushaltId } = await holeHaushalt();

    let ziel = "/dashboard?abgleich=fehler";

    // Fehlerfall abfangen: BSI nicht erreichbar.
    try {
        const neue = await gleicheAb(supabase, haushaltId);
        const warnungen = neue.filter((warnung) => warnung.sicher).length;
        const fragen = neue.length - warnungen;
        ziel = `/dashboard?abgleich=ok&warnungen=${warnungen}&fragen=${fragen}`;
    } catch {
        // ziel bleibt die Fehlermeldung
    }

    redirect(ziel);
}

// Antwort auf eine Warnung:
//   "ja"       -> Rückfrage bestätigt, die Warnung gilt jetzt als sicher
//   "nein"     -> betrifft mich nicht, wird ausgeblendet
//   "erledigt" -> Update ist eingespielt
export async function warnungBeantworten(formData: FormData) {
    const { supabase } = await holeHaushalt();
    const id = text(formData, "id");
    const antwort = text(formData, "antwort");

    // Zu welchem Eintrag gehört die Warnung? Die Datenbank zeigt nur Warnungen des eigenen Haushalts.
    const { data: warnung } = await supabase
        .from("warnungen")
        .select("eintrag_id")
        .eq("id", id)
        .maybeSingle();
    if (!warnung) {
        return;
    }

    if (antwort === "ja") {
        await supabase.from("warnungen").update({ sicher: true }).eq("id", id);
    }
    // "Betrifft mich nicht" gilt auch für ältere offene Rückfragen zu diesem Eintrag.
    // Sonst käme nach jeder Antwort gleich die nächste Frage zum selben Gerät.
    if (antwort === "nein") {
        await supabase
            .from("warnungen")
            .update({ status: "betrifft_nicht" })
            .eq("eintrag_id", warnung.eintrag_id)
            .eq("status", "offen")
            .eq("sicher", false);
    }
    // Das neueste Update schließt auch alle älteren Lücken.
    // Deshalb sind damit alle offenen Warnungen und Rückfragen zu diesem Eintrag erledigt.
    if (antwort === "erledigt") {
        await supabase
            .from("warnungen")
            .update({ status: "erledigt" })
            .eq("eintrag_id", warnung.eintrag_id)
            .eq("status", "offen");
    }

    revalidatePath("/dashboard");
}

// Eigenen Anzeigenamen im Haushalt ändern.
export async function nameSpeichern(formData: FormData) {
    const { supabase } = await holeHaushalt();

    await supabase.rpc("anzeigename_setzen", { neuer_name: text(formData, "anzeigename", 40) });

    revalidatePath("/haushalt");
}
