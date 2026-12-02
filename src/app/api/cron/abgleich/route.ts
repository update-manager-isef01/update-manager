import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { ladeMeldungen } from "@/lib/bsi";
import { gleicheAb, meldungenSpeichern } from "@/lib/abgleich-ausfuehren";
import { sendeMail } from "@/lib/mail";
import { erinnerungsMail, sammelMail, warnMail } from "@/lib/mailinhalte";
import type { MailInhalt } from "@/lib/mailvorlage";
import { verteile, type Punkt } from "@/lib/sammeln";
import { heute, istFaellig, tageSeit } from "@/lib/status";
import type { Eintrag, Meldung } from "@/lib/typen";

// Der Abruf darf bis zu 60 Sekunden dauern: Feed laden, Datenbank lesen, Mails verschicken.
export const maxDuration = 60;

// Höchstens so viele Mails je Haushalt und Lauf (eine pro Mitglied). Was darüber hinausgeht, kommt am
// nächsten Tag dran. So kann ein sehr großer Haushalt nicht das Mail-Kontingent aller verbrauchen.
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
//   2. neue Warnungen und fällige Prüfungen sammeln (Prüfung höchstens einmal pro Woche je Eintrag)
//   3. jedem Mitglied höchstens eine Mail pro Tag schicken (F8). Die Datenbank merkt sich den Tag der
//      letzten Mail (household_members.letzte_mail_am), auch wenn der Abruf zweimal läuft.
//      Bei nur einem Punkt kommt die ausführliche Einzelmail.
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

    // F6: Meldungen speichern. Neue Einträge prüft die App dann sofort gegen diese Liste.
    // Klappt das nicht, läuft der Abgleich trotzdem weiter.
    try {
        await meldungenSpeichern(supabase, meldungen);
    } catch (fehler) {
        console.error("Meldungen konnten nicht gespeichert werden:", fehler);
    }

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
        .select("user_id, letzte_mail_am")
        .eq("household_id", haushaltId);
    if (fehlerMitglieder) {
        throw new Error(fehlerMitglieder.message);
    }

    const mailVon = new Map<string, string>(); // user_id -> E-Mail-Adresse
    const mitgliedVon = new Map<string, { user_id: string; letzte_mail_am: string | null }>(); // Adresse -> Mitglied
    for (const mitglied of mitglieder ?? []) {
        const { data } = await supabase.auth.admin.getUserById(mitglied.user_id);
        if (data.user?.email) {
            mailVon.set(mitglied.user_id, data.user.email);
            mitgliedVon.set(data.user.email, mitglied);
        }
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

    // 2a. Offene Warnungen, zu denen noch keine Mail rausging (gemailt_am ist leer). Das sind die neuen
    //     von eben, aber auch Warnungen, die der Knopf „Abgleich jetzt starten“ gefunden hat, und solche,
    //     bei denen der Versand beim letzten Mal gescheitert ist.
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

    // Pro Eintrag ein Punkt (zur neuesten Meldung), auch wenn sich mehrere Warnungen angesammelt haben.
    const warnIds = new Map<string, string[]>(); // eintrag_id → ids der Warnungen
    const warnLink = new Map<string, string>(); // eintrag_id → Link der neuesten Meldung
    const punkte: Punkt[] = [];
    for (const warnung of ungemeldet ?? []) {
        const eintrag = eintraege.find((e) => e.id === warnung.eintrag_id);
        if (!eintrag) {
            continue;
        }
        if (!warnIds.has(eintrag.id)) {
            warnIds.set(eintrag.id, []);
            warnLink.set(eintrag.id, warnung.link);
            punkte.push({ art: "warnung", eintrag });
        }
        warnIds.get(eintrag.id)?.push(warnung.id);
    }

    // 2b. Fällige Prüfungen, an die in den letzten sieben Tagen noch nicht erinnert wurde.
    for (const eintrag of eintraege) {
        const schonErinnert = eintrag.erinnert_am && tageSeit(eintrag.erinnert_am) < 7;
        if (istFaellig(eintrag) && !schonErinnert) {
            punkte.push({ art: "pruefung", eintrag });
        }
    }

    // 3. Eine Mail pro Person und Tag. Ein Punkt gilt erst als erledigt, wenn ALLE, an die er gehen sollte,
    //    ihn in einer angenommenen Mail hatten. Fehlt er bei jemandem (Versand gescheitert, heute schon
    //    eine Mail bekommen, Obergrenze erreicht), versucht es der Abruf am nächsten Tag noch einmal.
    const enthalten = new Set<Punkt>();
    const fehlt = new Set<Punkt>();
    let mails = 0;
    for (const [an, seinePunkte] of verteile(punkte, mailVon)) {
        const mitglied = mitgliedVon.get(an);
        if (!mitglied || mails >= HOECHSTENS_MAILS || !(await mailTagBelegen(supabase, mitglied.user_id))) {
            seinePunkte.forEach((punkt) => fehlt.add(punkt));
            continue;
        }
        mails = mails + 1;
        if (await sendeMail(an, mailFuer(seinePunkte, adresse, warnLink))) {
            seinePunkte.forEach((punkt) => enthalten.add(punkt));
        } else {
            // Nicht verschickt: Der Tag ist wieder frei, morgen kommt die Mail.
            await supabase
                .from("household_members")
                .update({ letzte_mail_am: mitglied.letzte_mail_am })
                .eq("user_id", mitglied.user_id);
            seinePunkte.forEach((punkt) => fehlt.add(punkt));
        }
    }
    const zugestellt = [...enthalten].filter((punkt) => !fehlt.has(punkt));

    let erinnerungen = 0;
    for (const punkt of zugestellt) {
        if (punkt.art === "warnung") {
            await supabase
                .from("warnungen")
                .update({ gemailt_am: new Date().toISOString() })
                .in("id", warnIds.get(punkt.eintrag.id) ?? []);
            // N19: War die Prüfung auch fällig, stand sie wegen der Warnung nicht extra in der Mail (N18).
            // Sie gilt trotzdem als erinnert, sonst käme am nächsten Tag noch eine Erinnerung zum selben Eintrag.
            if (istFaellig(punkt.eintrag)) {
                await supabase.from("eintraege").update({ erinnert_am: heute() }).eq("id", punkt.eintrag.id);
            }
        } else {
            erinnerungen = erinnerungen + 1;
            await supabase.from("eintraege").update({ erinnert_am: heute() }).eq("id", punkt.eintrag.id);
        }
    }

    return { neueWarnungen, erinnerungen };
}

// Trägt „heute“ als Tag der letzten Mail ein, aber nur, wenn dort noch nicht heute steht.
// true: Diese Person darf heute ihre Mail bekommen. Laufen zwei Abrufe gleichzeitig, gewinnt nur einer,
// denn die Datenbank prüft die Bedingung und schreibt in einem Schritt.
async function mailTagBelegen(supabase: SupabaseClient, userId: string) {
    const tag = heute();
    const { data, error } = await supabase
        .from("household_members")
        .update({ letzte_mail_am: tag })
        .eq("user_id", userId)
        .or(`letzte_mail_am.is.null,letzte_mail_am.lt.${tag}`)
        .select("user_id");
    if (error) {
        throw new Error(error.message);
    }
    return (data ?? []).length > 0;
}

// Ein Punkt: die ausführliche Einzelmail. Mehrere: die Sammelmail mit einer Liste.
function mailFuer(punkte: Punkt[], adresse: string, warnLink: Map<string, string>): MailInhalt {
    if (punkte.length === 1) {
        const [punkt] = punkte;
        return punkt.art === "warnung"
            ? warnMail(punkt.eintrag, adresse, warnLink.get(punkt.eintrag.id) ?? "")
            : erinnerungsMail(punkt.eintrag, adresse);
    }
    return sammelMail(
        punkte
            .filter((p) => p.art === "warnung")
            .map((p) => ({ eintrag: p.eintrag, link: warnLink.get(p.eintrag.id) ?? "" })),
        punkte.filter((p) => p.art === "pruefung").map((p) => p.eintrag),
        adresse
    );
}
