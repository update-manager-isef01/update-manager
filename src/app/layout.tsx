// Der äußere Rahmen jeder Seite: Sprache, Schriften und das helle Farbschema.
// Die Schriften kommen als CSS-Variablen in globals.css an (font-sans und font-display).
import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Barlow_Semi_Condensed } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { Pflichtmeldung } from "@/components/Pflichtmeldung";

// Textschrift: Text, Labels, Knöpfe, Navigation, Status, Felder.
// Variable Schrift, deshalb ohne Liste der Gewichte (benutzt werden 400, 600 und 700).
// fallback: Für diese Schrift kennt Next.js keine Maße, um selbst eine Ersatzschrift zu berechnen
// (sonst eine Warnung beim Bauen). Deshalb stehen die Ersatzschriften hier, dieselben wie in globals.css.
const atkinson = Atkinson_Hyperlegible_Next({
    subsets: ["latin"],
    variable: "--font-atkinson",
    display: "swap",
    fallback: ["Segoe UI", "Arial", "sans-serif"],
});

// Überschriften und Ziffern (font-display und zahl). Nur die zwei benutzten Gewichte.
const barlow = Barlow_Semi_Condensed({
    subsets: ["latin"],
    weight: ["500", "600"],
    variable: "--font-barlow",
    display: "swap",
});

export const metadata: Metadata = {
    title: { default: "Update-Manager", template: "%s – Update-Manager" },
    description: "Schütze dich und deine Familie",
};

// Nur hell, auch wenn das Gerät im Dunkelmodus läuft.
// viewportFit "cover": Erst damit wirkt env(safe-area-inset-bottom) in der Navigation (iPhone ohne Home-Knopf).
export const viewport: Viewport = { colorScheme: "light", themeColor: "#ffffff", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html lang="de" className={`${atkinson.variable} ${barlow.variable} h-full antialiased`}>
            <body className="flex min-h-full flex-col">
                <Pflichtmeldung />
                {children}
                {/* Fuß jeder Seite: der Link zum Datenschutz (Q3). */}
                <footer className="border-t border-linie">
                    <p className="rand flex min-h-14 flex-wrap items-center justify-between gap-x-6 py-2 text-sm text-tinte-2">
                        <span>Update-Manager · Studienprojekt ISEF01</span>
                        <Link
                            href="/datenschutz"
                            className="inline-flex min-h-11 items-center font-semibold text-tinte underline underline-offset-4"
                        >
                            Datenschutz
                        </Link>
                    </p>
                </footer>
            </body>
        </html>
    );
}
