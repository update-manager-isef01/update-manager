import { createAdminClient } from "@/lib/supabase/admin";
import { ladeMeldungen } from "@/lib/bsi";
import { gleicheAb } from "@/lib/abgleich-ausfuehren";
import { sendeMail } from "@/lib/mail";
import { erklaerung } from "@/lib/anleitungen";
import { heute, istFaellig, tageSeit } from "@/lib/status";
import type { Eintrag, Meldung } from "@/lib/typen";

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

    // Fehlerfall: BSI nicht erreichbar. Dann wird heute nichts abgeglichen.
    let meldungen: Meldung[];
    try {
        meldungen = await ladeMeldungen();
    } catch {
        return Response.json({ fehler: "BSI nicht erreichbar" }, { status: 502 });
    }

    const supabase = createAdminClient();
    const adresse = process.env.APP_ADRESSE ?? "";
    let neueWarnungen = 0;
    let erinnerungen = 0;

    const { data: haushalte } = await supabase.from("households").select("id");

    for (const haushalt of haushalte ?? []) {
        // E-Mail-Adressen der Mitglieder holen (stehen nur in der Benutzerverwaltung).
        const { data: mitglieder } = await supabase
            .from("household_members")
            .select("user_id")
            .eq("household_id", haushalt.id);

        const mailVon = new Map<string, string>();
        for (const mitglied of mitglieder ?? []) {
            const { data } = await supabase.auth.admin.getUserById(mitglied.user_id);
            if (data.user?.email) {
                mailVon.set(mitglied.user_id, data.user.email);
            }
        }

        // Wer bekommt die Mail? Die zuständige Person, sonst alle im Haushalt.
        function empfaenger(eintrag: Eintrag) {
            const zustaendig = eintrag.zustaendig ? mailVon.get(eintrag.zustaendig) : undefined;
            return zustaendig ? [zustaendig] : [...mailVon.values()];
        }

        const { data } = await supabase
            .from("eintraege")
            .select("*")
            .eq("household_id", haushalt.id);
        const eintraege = (data ?? []) as Eintrag[];

        // 1. Abgleich. Mail nur bei sicheren, neuen Treffern.
        const neue = await gleicheAb(supabase, haushalt.id, meldungen);
        for (const warnung of neue.filter((w) => w.sicher)) {
            const eintrag = eintraege.find((e) => e.id === warnung.eintrag_id);
            if (!eintrag) {
                continue;
            }
            neueWarnungen = neueWarnungen + 1;
            for (const an of empfaenger(eintrag)) {
                await sendeMail(
                    an,
                    `Wichtiges Update für ${eintrag.hersteller} ${eintrag.modell}`,
                    `${erklaerung(eintrag)}\n\nSo geht es: ${adresse}/dashboard\n\nMeldung des BSI: ${warnung.link}`
                );
            }
        }

        // 2. Erinnerungen an fällige Prüfungen.
        for (const eintrag of eintraege) {
            const schonErinnert = eintrag.erinnert_am && tageSeit(eintrag.erinnert_am) < 7;
            if (!istFaellig(eintrag) || schonErinnert) {
                continue;
            }
            erinnerungen = erinnerungen + 1;
            for (const an of empfaenger(eintrag)) {
                await sendeMail(
                    an,
                    `Bitte prüfen: ${eintrag.hersteller} ${eintrag.modell}`,
                    `Schau bitte nach, ob ${eintrag.hersteller} ${eintrag.modell} auf dem neuesten Stand ist.\n\n` +
                        `Danach kannst du die Prüfung hier abhaken: ${adresse}/bestand/${eintrag.id}`
                );
            }
            await supabase.from("eintraege").update({ erinnert_am: heute() }).eq("id", eintrag.id);
        }
    }

    return Response.json({ ok: true, neueWarnungen, erinnerungen });
}
