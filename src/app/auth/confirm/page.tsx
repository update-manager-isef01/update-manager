// Ziel der Links in den Mails von Supabase: „E-Mail-Adresse bestätigen“ und „Neues Passwort festlegen“.
// Der Link bringt einen einmaligen Code mit (token_hash). Er funktioniert in jedem Browser, auch wenn die
// Mail auf einem anderen Gerät geöffnet wird.
//
// Bewusst mit Knopf: Manche Postfächer (zum Beispiel Microsoft 365) öffnen jeden Link in einer Mail vorab,
// um ihn auf Schadsoftware zu prüfen. Würde schon das Öffnen den Code einlösen, wäre ein Konto bestätigt,
// ohne dass jemand die Mail gelesen hat, und der Passwort-Link wäre verbraucht. Solche Prüfprogramme
// klicken keine Knöpfe. Eingelöst wird der Code erst in src/app/auth/confirm/aktion.ts.
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SchmaleSeite } from "@/components/ui/SchmaleSeite";
import { Knopf } from "@/components/ui/Knopf";
import { codeEinloesen } from "./aktion";

export const metadata: Metadata = { title: "Bestätigen" };

export default async function Bestaetigen(props: PageProps<"/auth/confirm">) {
    const angaben = await props.searchParams;
    const tokenHash = typeof angaben.token_hash === "string" ? angaben.token_hash : "";
    const art = typeof angaben.type === "string" ? angaben.type : "";
    const weiter = typeof angaben.next === "string" ? angaben.next : "/dashboard";
    const passwort = art === "recovery";

    // Ohne Code gibt es nichts zu bestätigen.
    if (!tokenHash || !art) {
        redirect(passwort ? "/passwort-vergessen?meldung=abgelaufen" : "/anmelden?meldung=bestaetigung-abgelaufen");
    }

    return (
        <SchmaleSeite
            titel={passwort ? "Neues Passwort festlegen." : "E-Mail-Adresse bestätigen."}
            einleitung={
                passwort
                    ? "Tippe auf den Knopf. Danach legst du dein neues Passwort fest."
                    : "Tippe auf den Knopf, dann ist dein Konto fertig und du kommst zur Übersicht."
            }
            platteTitel={passwort ? "Weiter zum neuen Passwort" : "Konto bestätigen"}
        >
            <form action={codeEinloesen} className="flex flex-col gap-5">
                <input type="hidden" name="token_hash" value={tokenHash} />
                <input type="hidden" name="type" value={art} />
                <input type="hidden" name="next" value={weiter} />
                <Knopf type="submit" voll wartenText="Einen Moment …">
                    {passwort ? "Weiter" : "Jetzt bestätigen"}
                </Knopf>
            </form>
        </SchmaleSeite>
    );
}
