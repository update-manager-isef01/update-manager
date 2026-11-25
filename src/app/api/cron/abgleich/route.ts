import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { istSeiteDesBsi, ladeMeldungen } from "@/lib/bsi";
import { gleicheAb } from "@/lib/abgleich-ausfuehren";
import { mailName, sendeMail } from "@/lib/mail";
import { erklaerung } from "@/lib/anleitungen";
import { heute, istFaellig, tageSeit } from "@/lib/status";
import type { Eintrag, Meldung } from "@/lib/typen";

// Der Abruf darf bis zu 60 Sekunden dauern: Feed laden, Datenbank lesen, Mails verschicken.
export const maxDuration = 60;

// Höchstens so viele Mails je Haushalt und Lauf. Was darüber hinausgeht, kommt am nächsten Tag dran.
// So kann ein Haushalt mit sehr vielen Einträgen nicht das Mail-Kontingent aller verbrauchen.
const HOECHSTENS_MAILS = 20;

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
//   1. Bestand mit den BSI-Meldungen abgleichen und neue Treffer speichern
//   2. zu Warnungen, die noch niemand per E-Mail bekommen hat, eine E-Mail schicken
//   3. an fällige Prüfungen erinnern (höchstens einmal pro Woche je Eintrag)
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
    // Steht dort versehentlich der öffentliche Schlüssel, gäbe die Datenbank ohne Fehler eine leere
    // Liste heraus. Der Abruf sähe erfolgreich aus und täte nichts.
    if (process.env.SUPABASE_SECRET_KEY === process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
        return Response.json({ fehler: "SUPABASE_SECRET_KEY ist der öffentliche Schlüssel" }, { status: 500 });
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

// Abgleich, Warn-Mails und Erinnerungen für einen Haushalt. Gibt zurück, wie viele Warnungen neu
// sind und an wie viele Prüfungen erinnert wurde. Bei einem Datenbankfehler wirft die Funktion.
async function bearbeiteHaushalt(
    supabase: SupabaseClient,
    haushaltId: string,
    meldungen: Meldung[],
    adresse: string
) {
    // E-Mail-Adressen der Mitglieder holen (stehen nur in der Benutzerverwaltung).
    const { data: mitglieder, error: fehlerMitglieder } = await supabase
        .from("household_members")
        .select("user_id")
        .eq("household_id", haushaltId);
    if (fehlerMitglieder) {
        throw new Error(fehlerMitglieder.message);
    }

    const mailVon = new Map<string, string>();
    for (const mitglied of mitglieder ?? []) {
        const { data } = await supabase.auth.admin.getUserById(mitglied.user_id);
        if (data.user?.email) {
            mailVon.set(mitglied.user_id, data.user.email);
        }
    }

    // So viele Mails gingen in diesem Lauf schon an diesen Haushalt.
    let mails = 0;

    // Schickt eine Mail an die zuständige Person, sonst an alle im Haushalt.
    // Gibt zurück, ob mindestens eine Mail angenommen wurde.
    async function benachrichtige(eintrag: Eintrag, betreff: string, text: string) {
        const zustaendig = eintrag.zustaendig ? mailVon.get(eintrag.zustaendig) : undefined;
        const empfaenger = zustaendig ? [zustaendig] : [...mailVon.values()];

        let verschickt = false;
        for (const an of empfaenger) {
            if (mails >= HOECHSTENS_MAILS) {
                break;
            }
            mails = mails + 1;
            if (await sendeMail(an, betreff, text)) {
                verschickt = true;
            }
        }
        return verschickt;
    }

    const { data, error: fehlerEintraege } = await supabase
        .from("eintraege")
        .select("*")
        .eq("household_id", haushaltId);
    if (fehlerEintraege) {
        throw new Error(fehlerEintraege.message);
    }
    const eintraege = (data ?? []) as Eintrag[];

    // 1. Abgleich: neue Treffer als Warnungen speichern.
    const neue = await gleicheAb(supabase, haushaltId, meldungen);
    const neueWarnungen = neue.filter((warnung) => warnung.sicher).length;

    // 2. E-Mails zu allen offenen Warnungen, zu denen noch keine rausging (gemailt_am ist leer).
    //    Das sind die neuen von eben, aber auch Warnungen, die der Knopf „Abgleich jetzt starten“
    //    gefunden hat, und solche, bei denen der Versand beim letzten Mal gescheitert ist.
    const { data: ungemeldet, error: fehlerWarnungen } = await supabase
        .from("warnungen")
        .select("id, eintrag_id, link")
        .eq("household_id", haushaltId)
        .eq("status", "offen")
        .eq("sicher", true)
        .is("gemailt_am", null)
        .order("created_at", { ascending: false });
    if (fehlerWarnungen) {
        throw new Error(fehlerWarnungen.message);
    }

    // Einträge, zu denen in diesem Lauf schon eine Mail rausging.
    const gemeldet = new Set<string>();

    for (const warnung of ungemeldet ?? []) {
        const eintrag = eintraege.find((e) => e.id === warnung.eintrag_id);
        if (!eintrag) {
            continue;
        }

        // Pro Eintrag nur eine Mail (zur neuesten Meldung), auch wenn sich mehrere angesammelt haben.
        let verschickt = gemeldet.has(eintrag.id);
        if (!verschickt) {
            const name = mailName(eintrag);
            const schritte = adresse
                ? `So geht es: ${adresse}/dashboard`
                : "Die Schritte stehen in der App auf der Übersicht.";
            // Der Link kommt aus der Datenbank. In die Mail kommt er nur, wenn er wirklich zum BSI führt.
            const quelle = istSeiteDesBsi(warnung.link) ? `\n\nMeldung des BSI: ${warnung.link}` : "";

            verschickt = await benachrichtige(
                eintrag,
                `Wichtiges Update für ${name}`,
                `${erklaerung(eintrag, name)}\n\n${schritte}${quelle}`
            );
        }

        // Nur wenn wirklich eine Mail rausging, gilt die Warnung als gemeldet.
        if (verschickt) {
            gemeldet.add(eintrag.id);
            await supabase.from("warnungen").update({ gemailt_am: new Date().toISOString() }).eq("id", warnung.id);
        }
    }

    // 3. Erinnerungen an fällige Prüfungen.
    let erinnerungen = 0;
    for (const eintrag of eintraege) {
        const schonErinnert = eintrag.erinnert_am && tageSeit(eintrag.erinnert_am) < 7;
        if (!istFaellig(eintrag) || schonErinnert) {
            continue;
        }

        const name = mailName(eintrag);
        const abhaken = adresse
            ? `Danach kannst du die Prüfung hier abhaken: ${adresse}/bestand/${eintrag.id}`
            : "Danach kannst du die Prüfung in der App abhaken.";
        const verschickt = await benachrichtige(
            eintrag,
            `Bitte prüfen: ${name}`,
            `Schau bitte nach, ob ${name} auf dem neuesten Stand ist.\n\n${abhaken}`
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
