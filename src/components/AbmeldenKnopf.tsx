// Der Knopf „Abmelden“ oben rechts in der Kopfleiste: meldet bei Supabase ab und führt zur Anmeldung.
// Ein leiser Knopf (44 px hoch); der Text bleibt auch auf dem Handy sichtbar.
"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Knopf } from "@/components/ui/Knopf";
import { cn } from "@/lib/utils";

// className: z. B. "-mr-3" in der Kopfleiste, damit der Knopf bündig mit dem Rand abschließt.
export default function AbmeldenKnopf({ className }: { className?: string }) {
    const router = useRouter();

    async function abmelden() {
        const supabase = createClient();
        await supabase.auth.signOut();
        router.push("/anmelden");
    }

    // gap-2: etwas enger als bei großen Knöpfen, damit die Kopfleiste auch bei 320 px Breite passt.
    return (
        <Knopf art="leise" type="button" onClick={abmelden} className={cn("gap-2", className)}>
            <LogOut aria-hidden="true" strokeWidth={1.75} />
            Abmelden
        </Knopf>
    );
}
