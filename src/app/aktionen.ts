"use server";

// Alle Aktionen der App: Jede Funktion gehört zu einem Formular oder Knopf.
// Sie laufen auf dem Server. Jede (außer abmelden) prüft zuerst mit holeHaushalt(), wer anfragt.
// Zusätzlich lässt die Datenbank (RLS) nur Zugriffe auf den eigenen Haushalt zu.

import { redirect, RedirectType } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { holeHaushalt } from "@/lib/haushalt";
import { gespeicherteMeldungen, gleicheAb } from "@/lib/abgleich-ausfuehren";
import { ladeMeldungen } from "@/lib/bsi";
import { heute } from "@/lib/status";
import type { Meldung } from "@/lib/typen";

// Liest ein Textfeld aus dem Formular: ohne Leerzeichen am Rand, begrenzte Länge.
function text(formData: FormData, name: string, laenge: number = 80) {
    return String(formData.get(name) ?? "").trim().slice(0, laenge);
}

// Nach jeder Änderung vergisst der Browser alle Seiten, die er sich gemerkt hat.
// Sonst zeigte der Zurück-Pfeil noch den Stand von vor der Änderung, zum Beispiel ein Formular
// mit den alten Werten oder eine Prüfung, die längst abgehakt ist.
function allesNeuLaden() {
    revalidatePath("/", "layout");
}

// Hängt eine wechselnde Zahl an die Adresse, für Aktionen, die auf ihre eigene Seite zurückführen.
// Ohne die Zahl ist die Adresse beim zweiten Mal dieselbe wie vorher („Namen speichern“ zweimal
// hintereinander). Next.js springt dann nicht mehr nach oben, und die Rückmeldung ganz oben auf der
// Seite bliebe am Handy außerhalb des Bildschirms. Die Seiten selbst lesen „nr“ nicht aus.
function mitZaehler(adresse: string) {
    return `${adresse}&nr=${Date.now()}`;
}

// Legt einen Eintrag an oder ändert ihn (wenn eine id mitkommt).
export async function eintragSpeichern(formData: FormData) {
    const { supabase, haushaltId } = await holeHaushalt();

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
        // F5: Nur ein Programm läuft auf einem Gerät. Ob es das Gerät im Haushalt gibt, prüft die Datenbank.
        geraet_id: text(formData, "art") === "anwendung" ? text(formData, "geraet_id", 40) || null : null,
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

        // F5: Wird aus einem Gerät ein Programm, kann darauf kein Programm mehr laufen. Die Zuordnung der
        // Programme fällt weg, sonst zeigten sie weiter auf einen Eintrag, der kein Gerät mehr ist.
        if (daten.art === "anwendung") {
            await supabase.from("eintraege").update({ geraet_id: null }).eq("geraet_id", id);
        }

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

    // F6: Den Eintrag sofort gegen die gespeicherten Meldungen des BSI prüfen, nicht erst beim nächsten
    // täglichen Abruf. Gibt es einen Treffer, geht es zur Übersicht mit dem Hinweis wie nach einem Abgleich.
    let ziel = "/bestand?meldung=gespeichert";
    try {
        const meldungen = await gespeicherteMeldungen(supabase);
        if (meldungen.length > 0) {
            const neue = await gleicheAb(supabase, haushaltId, meldungen);
            if (neue.length > 0) {
                const warnungen = neue.filter((warnung) => warnung.sicher).length;
                ziel = mitZaehler(`/dashboard?abgleich=ok&warnungen=${warnungen}&fragen=${neue.length - warnungen}`);
            }
        }
    } catch {
        // Der Eintrag ist gespeichert. Der tägliche Abruf holt die Prüfung nach.
    }

    allesNeuLaden();
    redirect(ziel);
}

// Löscht einen Eintrag. Verlauf und Warnungen dazu verschwinden mit (on delete cascade).
export async function eintragLoeschen(formData: FormData) {
    const { supabase } = await holeHaushalt();
    const id = text(formData, "id");

    const { error } = await supabase.from("eintraege").delete().eq("id", id);

    if (error) {
        redirect("/bestand?meldung=fehler");
    }

    allesNeuLaden();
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

    // „Update eingespielt“ steht nur im Verlauf, wenn sich die Version wirklich geändert hat.
    // Wer die alte Version noch einmal eintippt, hat nur geprüft.
    const versionGeaendert = neueVersion !== "" && neueVersion !== eintrag.version;

    await supabase.from("update_verlauf").insert({
        eintrag_id: id,
        alte_version: eintrag.version,
        neue_version: version,
        notiz: versionGeaendert ? "Update eingespielt" : "Geprüft, alles aktuell",
    });

    // F7: Rot bleibt, bis die Warnung ausdrücklich als erledigt gekennzeichnet ist. Eine neue Version
    // allein reicht nicht, denn sie kann selbst noch betroffen sein (F6). Deshalb das Häkchen im Formular.
    if (formData.get("warnung_erledigt") === "on") {
        await supabase.from("warnungen").update({ status: "erledigt" }).eq("eintrag_id", id).eq("status", "offen");
        await supabase.from("update_verlauf").insert({ eintrag_id: id, notiz: "Warnung als erledigt gekennzeichnet" });
    }

    // replace: Die neue Adresse ersetzt die alte. So wächst der Verlauf des Browsers nicht mit jedem Klick.
    allesNeuLaden();
    redirect(mitZaehler(`/bestand/${id}?meldung=geprueft`), RedirectType.replace);
}

// Knopf "Abgleich jetzt starten".
// Die Übersicht meldet danach getrennt: neue Warnungen (sicher) und neue Fragen (unsicher).
export async function abgleichStarten() {
    const { supabase, haushaltId } = await holeHaushalt();

    // Fehlerfall 1: Das BSI ist nicht erreichbar.
    let meldungen: Meldung[];
    try {
        meldungen = await ladeMeldungen();
    } catch {
        redirect(mitZaehler("/dashboard?abgleich=fehler"), RedirectType.replace);
    }

    // Fehlerfall 2: Das Speichern klappt nicht. Das soll nicht so aussehen, als läge es am BSI.
    let ziel = "/dashboard?abgleich=problem";
    try {
        const neue = await gleicheAb(supabase, haushaltId, meldungen);
        const warnungen = neue.filter((warnung) => warnung.sicher).length;
        const fragen = neue.length - warnungen;
        ziel = `/dashboard?abgleich=ok&warnungen=${warnungen}&fragen=${fragen}`;
        allesNeuLaden();
    } catch {
        // ziel bleibt die Fehlermeldung
    }

    redirect(mitZaehler(ziel), RedirectType.replace);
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
    // Nur offene zählen: Eine schon beantwortete Warnung wird nicht noch einmal beantwortet.
    const { data: warnung } = await supabase
        .from("warnungen")
        .select("eintrag_id")
        .eq("id", id)
        .eq("status", "offen")
        .maybeSingle();
    // Die Warnung ist nicht mehr offen (jemand anderes aus dem Haushalt hat sie schon beantwortet)
    // oder es gibt sie nicht mehr (der Eintrag wurde gelöscht). Dann ändert der Klick nichts, und die
    // Übersicht zeigt nach dem Neuladen den Stand von jetzt.
    if (!warnung) {
        allesNeuLaden();
        redirect("/dashboard", RedirectType.replace);
    }

    if (antwort === "ja") {
        await supabase.from("warnungen").update({ sicher: true }).eq("id", id);
    }
    // "Betrifft mich nicht" gilt auch für ältere offene Rückfragen zu diesem Eintrag.
    // Sonst käme nach jeder Antwort gleich die nächste Frage zum selben Gerät.
    if (antwort === "nein") {
        // Diese Meldung (auch eine sichere Warnung, F10 „nicht zutreffend“) und alle offenen Rückfragen.
        await supabase.from("warnungen").update({ status: "betrifft_nicht" }).eq("id", id);
        await supabase
            .from("warnungen")
            .update({ status: "betrifft_nicht" })
            .eq("eintrag_id", warnung.eintrag_id)
            .eq("status", "offen")
            .eq("sicher", false);
        // „Gerät“ oder „Programm“, wie beim Löschen.
        const { data: eintrag } = await supabase
            .from("eintraege")
            .select("art")
            .eq("id", warnung.eintrag_id)
            .maybeSingle();
        const wort = eintrag?.art === "anwendung" ? "Programm" : "Gerät";
        // F10: Wer feststellt, dass die Meldung nicht zutrifft, hat den Eintrag geprüft. Der
        // Erinnerungsrhythmus beginnt neu, sonst stünde er gleich danach auf „Prüfung fällig“.
        await supabase
            .from("eintraege")
            .update({ zuletzt_geprueft_am: heute(), erinnert_am: null })
            .eq("id", warnung.eintrag_id);
        await supabase
            .from("update_verlauf")
            .insert({ eintrag_id: warnung.eintrag_id, notiz: `Meldung betrifft dieses ${wort} nicht` });
    }
    // Das neueste Update schließt auch alle älteren Lücken.
    // Deshalb sind damit alle offenen Warnungen und Rückfragen zu diesem Eintrag erledigt.
    // Wer das Update eingespielt hat, hat den Eintrag auch geprüft: Prüfdatum und Verlauf wie bei
    // „Ich habe geprüft“, sonst stünde er gleich danach auf „Prüfung fällig“.
    if (antwort === "erledigt") {
        await supabase
            .from("warnungen")
            .update({ status: "erledigt" })
            .eq("eintrag_id", warnung.eintrag_id)
            .eq("status", "offen");
        const { data: eintrag } = await supabase
            .from("eintraege")
            .select("version")
            .eq("id", warnung.eintrag_id)
            .maybeSingle();
        await supabase
            .from("eintraege")
            .update({ zuletzt_geprueft_am: heute(), erinnert_am: null })
            .eq("id", warnung.eintrag_id);
        await supabase.from("update_verlauf").insert({
            eintrag_id: warnung.eintrag_id,
            alte_version: eintrag?.version ?? "",
            neue_version: eintrag?.version ?? "",
            notiz: "Update eingespielt",
        });
    }

    // Zurück zur Übersicht mit einer kurzen Rückmeldung (Q1), ohne die Zusätze des Abgleichs. Sonst bliebe
    // der Hinweis „Abgleich fertig: 1 neue Warnung.“ stehen, obwohl die Warnung schon beantwortet ist.
    // replace: Die neue Adresse ersetzt die alte, auch der Zurück-Pfeil bringt den alten Hinweis nicht wieder.
    allesNeuLaden();
    const rueckmeldung = antwort === "erledigt" ? "erledigt" : antwort === "nein" ? "trifft-nicht-zu" : "";
    redirect(rueckmeldung ? mitZaehler(`/dashboard?meldung=${rueckmeldung}`) : "/dashboard", RedirectType.replace);
}

// Knopf "Abmelden". Läuft auf dem Server, damit die Cookies der Anmeldung dort gelöscht werden.
// Dabei vergisst auch der Browser die zuletzt geöffneten Seiten: Der Zurück-Pfeil zeigt nach dem
// Abmelden keine alten Seiten mit den Daten des Haushalts mehr an.
export async function abmelden() {
    const supabase = await createClient();

    // scope "local": Die Anmeldung auf diesem Gerät wird gelöscht, auch wenn Supabase gerade
    // nicht erreichbar ist. Auf anderen Geräten bleibt man angemeldet.
    await supabase.auth.signOut({ scope: "local" });

    allesNeuLaden();
    redirect("/anmelden");
}

// Eigenen Anzeigenamen im Haushalt ändern.
export async function nameSpeichern(formData: FormData) {
    const { supabase } = await holeHaushalt();

    const name = text(formData, "anzeigename", 40);
    const { error } = await supabase.rpc("anzeigename_setzen", { neuer_name: name });

    if (error) {
        redirect(mitZaehler("/haushalt?meldung=fehler"), RedirectType.replace);
    }

    // F1/Q3: Der Name aus der Registrierung steht auch im Konto (user_metadata). Dort gilt jetzt der neue,
    // sonst käme der alte Name beim Beitritt zu einem anderen Haushalt zurück.
    await supabase.auth.updateUser({ data: { anzeigename: name } });

    // Der Name steht auf vielen Seiten (Kopfleiste, „… kümmert sich darum“), nicht nur auf „Haushalt“.
    allesNeuLaden();
    redirect(mitZaehler("/haushalt?meldung=gespeichert"), RedirectType.replace);
}

// „Admin-Rolle übertragen“ auf der Seite Haushalt. Die Datenbank prüft, dass die aufrufende Person
// Admin ist und das neue Mitglied zum selben Haushalt gehört.
export async function rolleUebertragen(formData: FormData) {
    const { supabase } = await holeHaushalt();

    const { error } = await supabase.rpc("rolle_uebertragen", { neuer_admin: text(formData, "mitglied", 40) });

    allesNeuLaden();
    redirect(mitZaehler(`/haushalt?meldung=${error ? "fehler" : "rolle"}`), RedirectType.replace);
}

// „Haushalt löschen“ (nur Admin): Haushalt mit Mitgliedschaften, Code, Einträgen, Verlauf und Warnungen.
// Die Konten bleiben. Alle landen beim nächsten Aufruf bei „Haushalt einrichten“.
export async function haushaltLoeschen() {
    const { supabase } = await holeHaushalt();

    const { error } = await supabase.rpc("haushalt_loeschen");

    if (error) {
        redirect(mitZaehler("/haushalt?meldung=fehler"), RedirectType.replace);
    }

    allesNeuLaden();
    redirect(mitZaehler("/haushalt/einrichten?meldung=haushalt-geloescht"), RedirectType.replace);
}

// „Konto löschen“. Ein Admin mit weiteren Mitgliedern muss vorher die Rolle abgeben (prüft die Datenbank).
// Ist der Admin allein, löscht die Datenbank den Haushalt mit. Ohne Haushalt wird nur das Konto gelöscht
// (N16: der Knopf auf „Haushalt einrichten“ schickt von=einrichten mit, damit ein Fehler dort erscheint).
export async function kontoLoeschen(formData: FormData) {
    const supabase = await createClient();
    const zurueck = formData.get("von") === "einrichten" ? "/haushalt/einrichten" : "/haushalt";

    const { error } = await supabase.rpc("konto_loeschen");

    if (error) {
        const ziel = error.message.includes("Admin-Rolle") ? "rolle-zuerst" : "fehler";
        redirect(mitZaehler(`${zurueck}?meldung=${ziel}`), RedirectType.replace);
    }

    // Das Konto gibt es nicht mehr. Die Cookies der Anmeldung auf diesem Gerät werden gelöscht.
    await supabase.auth.signOut({ scope: "local" });
    allesNeuLaden();
    redirect("/anmelden?meldung=konto-geloescht", RedirectType.replace);
}
