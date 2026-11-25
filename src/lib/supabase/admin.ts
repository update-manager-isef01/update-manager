import { createClient } from "@supabase/supabase-js";

// Verbindung mit dem geheimen Schlüssel. Sie umgeht alle Regeln (RLS).
// Nur für den täglichen Abruf auf dem Server, niemals im Browser.
// Der Name SUPABASE_SECRET_KEY hat kein NEXT_PUBLIC_, deshalb gelangt
// der Schlüssel nie in den Browser.
export function createAdminClient() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SECRET_KEY!,
        { auth: { persistSession: false, autoRefreshToken: false } }
    );
}
