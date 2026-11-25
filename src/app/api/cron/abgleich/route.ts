import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { ladeMeldungen } from "@/lib/bsi";
import { gleicheAb } from "@/lib/abgleich-ausfuehren";
import { sendeMail } from "@/lib/mail";
import { erklaerung } from "@/lib/anleitungen";
import { heute, istFaellig, tageSeit } from "@/lib/status";
import type { Eintrag, Meldung } from "@/lib/typen";

// Der Abruf darf bis zu 60 Sekunden dauern: Feed laden, Datenbank lesen, Mails verschicken.
export const maxDuration = 60;

// Die Adresse der App für die Links in den E-Mails, ohne Schrägstrich am Ende.
// APP_ADRESSE gewinnt. Fehlt sie, nimmt die App die Adresse, die Vercel selbst kennt.
function appAdresse() {
    const eigene = (process.env.APP_ADRESSE ?? "").trim().replace(/\/+$/, "");
    if (eigene) {
        return eigene;
    }
    const vonVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
    return vonVercel ? `https://${vonVercel}` : "";
}

// Der tägliche Abruf. Vercel ruft diese Adresse einmal am Tag auf (siehe vercel.json).
// Für jeden Haushalt:
//   1. Bestand mit den BSI-Meldungen abgleichen, bei neuen Warnungen E-Mail schicken
//   2. an fällige Prüfungen erinnern (höchstens einmal pro Woche je Eintrag)
export async function GET(request: Request) {
    // Nur Vercel kennt das Passwort CRON_SECRET. Alle anderen werden abgewiesen.
    const erlaubt = `Bearer ${process.env.CRON_SECRET}`;
    if (!process.env.CRON_SECRET || request.headers.get("authorization") !== erlaubt) {
        return Response.json({ fehler: "Nicht erlaubt" }, { status: 401 });
    }

    // Ohne den geheimen Schlüssel kommt der Abruf nicht an die Haushalte heran.
    if (!process.env.SUPABASE_SECRET_KEY) {
        return Response.json({ fehler: "SUPABASE_SECRET_KEY fehlt" }, { status: 500 });
    }

    // Fehlerfall: BSI nicht erreichbar. Dann wird heute nichts abgeglichen.
    let meldungen: Meldung[];
    try {
        meldungen = await ladeMeldungen();
    } catch {
        return Response.json({ fehler: "BSI nicht erreichbar" }, { status: 502 });
    }

    const supabase = createAdminClient();
    const adresse = appAdresse();

    // Fehlerfall: Datenbank nicht erreichbar oder Schlüssel falsch. Das soll nicht wie ein
    // erfolgreicher Abruf ohne Haushalte aussehen.
    const { data: haushalte, error } = await supabase.from("households").select("id");
    if (error) {
        return Response.json({ fehler: "Datenbank nicht erreichbar" }, { status: 500 });
    }

    let neueWarnungen = 0;
    let erinnerungen = 0;
    let fehlgeschlagen = 0;

    for (const haushalt of haushalte ?? []) {
        // Ein Fehler in einem Haushalt hält die anderen nicht auf.
        try {
            const ergebnis = await bearbeiteHaushalt(supabase, haushalt.id, meldungen, adresse);
            neueWarnungen = neueWarnungen + ergebnis.neueWarnungen;
            erinnerungen = erinnerungen + ergebnis.erinnerungen;
        } catch (fehler) {
            fehlgeschlagen = fehlgeschlagen + 1;
            console.error("Abruf für einen Haushalt fehlgeschlagen:", fehler);
        }
    }

    // Hat ein Haushalt nicht geklappt, meldet der Abruf einen Fehler (500). So fällt es bei Vercel auf.
    return Response.json(
        { ok: fehlgeschlagen === 0, neueWarnungen, erinnerungen, fehlgeschlagen },
        { status: fehlgeschlagen === 0 ? 200 : 500 }
    );
}

// Abgleich und Erinnerungen für einen Haushalt. Gibt zurück, wie viele Warnungen neu sind
// und an wie viele Prüfungen erinnert wurde.
async function bearbeiteHaushalt(
    supabase: SupabaseClient,
    haushaltId: string,
    meldungen: Meldung[],
    adresse: string
) {
    // E-Mail-Adressen der Mitglieder holen (stehen nur in der Benutzerverwaltung).
    const { data: mitglieder } = await supabase
        .from("household_members")
        .select("user_id")
        .eq("household_id", haushaltId);

    const mailVon = new Map<string, string>();
    for (const mitglied of mitglieder ?? []) {
        const { data } = await supabase.auth.admin.getUserById(mitglied.user_id);
        if (data.user?.email) {
            mailVon.set(mitglied.user_id, data.user.email);
        }
    }

    // Schickt eine Mail an die zuständige Person, sonst an alle im Haushalt.
    // Gibt zurück, ob mindestens eine Mail angenommen wurde.
    async function benachrichtige(eintrag: Eintrag, betreff: string, text: string) {
        const zustaendig = eintrag.zustaendig ? mailVon.get(eintrag.zustaendig) : undefined;
        const empfaenger = zustaendig ? [zustaendig] : [...mailVon.values()];

        let verschickt = false;
        for (const an of empfaenger) {
            if (await sendeMail(an, betreff, text)) {
                verschickt = true;
            }
        }
        return verschickt;
    }

    const { data } = await supabase.from("eintraege").select("*").eq("household_id", haushaltId);
    const eintraege = (data ?? []) as Eintrag[];

    // 1. Abgleich. Mail nur bei sicheren, neuen Treffern.
    let neueWarnungen = 0;
    const neue = await gleicheAb(supabase, haushaltId, meldungen);
    for (const warnung of neue.filter((w) => w.sicher)) {
        const eintrag = eintraege.find((e) => e.id === warnung.eintrag_id);
        if (!eintrag) {
            continue;
        }
        neueWarnungen = neueWarnungen + 1;

        const schritte = adresse
            ? `So geht es: ${adresse}/dashboard`
            : "Die Schritte stehen in der App auf der Übersicht.";
        await benachrichtige(
            eintrag,
            `Wichtiges Update für ${eintrag.hersteller} ${eintrag.modell}`,
            `${erklaerung(eintrag)}\n\n${schritte}\n\nMeldung des BSI: ${warnung.link}`
        );
    }

    // 2. Erinnerungen an fällige Prüfungen.
    let erinnerungen = 0;
    for (const eintrag of eintraege) {
        const schonErinnert = eintrag.erinnert_am && tageSeit(eintrag.erinnert_am) < 7;
        if (!istFaellig(eintrag) || schonErinnert) {
            continue;
        }

        const abhaken = adresse
            ? `Danach kannst du die Prüfung hier abhaken: ${adresse}/bestand/${eintrag.id}`
            : "Danach kannst du die Prüfung in der App abhaken.";
        const verschickt = await benachrichtige(
            eintrag,
            `Bitte prüfen: ${eintrag.hersteller} ${eintrag.modell}`,
            `Schau bitte nach, ob ${eintrag.hersteller} ${eintrag.modell} auf dem neuesten Stand ist.\n\n${abhaken}`
        );

        // Nur wenn wirklich eine Mail rausging, gilt die Erinnerung als erledigt.
        // Sonst versucht es der Abruf am nächsten Tag noch einmal.
        if (verschickt) {
            erinnerungen = erinnerungen + 1;
            await supabase.from("eintraege").update({ erinnert_am: heute() }).eq("id", eintrag.id);
        }
    }

    return { neueWarnungen, erinnerungen };
}
