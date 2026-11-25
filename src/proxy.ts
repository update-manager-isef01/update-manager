import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Läuft vor jedem Seitenaufruf. Einzige Aufgabe: die Anmeldung verlängern.
// Die "Eintrittskarte" läuft nach einer Stunde ab. Hier wird sie erneuert
// und als frisches Cookie an den Browser zurückgegeben.
export async function proxy(request: NextRequest) {
    let antwort = NextResponse.next({ request });

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll();
                },
                setAll(cookiesToSet, headers) {
                    // Neue Cookies an die Seite weitergeben, die gleich gebaut wird ...
                    cookiesToSet.forEach(({ name, value }) =>
                        request.cookies.set(name, value)
                    );
                    antwort = NextResponse.next({ request });
                    // ... und an den Browser zurückschicken.
                    cookiesToSet.forEach(({ name, value, options }) =>
                        antwort.cookies.set(name, value, options)
                    );
                    // Verhindert, dass Zwischenspeicher die Antwort mit Cookie aufbewahren.
                    Object.entries(headers ?? {}).forEach(([name, wert]) =>
                        antwort.headers.set(name, wert)
                    );
                },
            },
        }
    );

    // Dieser Aufruf erneuert die Anmeldung, falls sie abgelaufen ist.
    await supabase.auth.getClaims();

    return antwort;
}

// Für Bilder und andere feste Dateien ist das nicht nötig.
export const config = {
    matcher: ["/((?!_next/static|_next/image|favicon.ico|api/cron).*)"],
};
