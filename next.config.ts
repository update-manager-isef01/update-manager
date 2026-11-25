import type { NextConfig } from "next";

// "cacheComponents" und "partialPrefetching" sind bewusst ausgeschaltet.
// Jede Seite dieser App hängt vom angemeldeten Nutzer ab. Mit Cache Components
// müsste jede Abfrage in <Suspense> verpackt werden. Ohne bleibt der Code einfach:
// Eine Seite liest die Anmeldung und wird bei jedem Aufruf frisch gebaut.
const nextConfig: NextConfig = {
  // Die Antworten verraten nicht, mit welchem Framework die App gebaut ist.
  poweredByHeader: false,

  // Zusätzliche Antwort-Header für jede Seite:
  //  - X-Frame-Options: Die App lässt sich nicht in eine fremde Seite einbetten. So kann niemand
  //    Klicks unterschieben (Clickjacking).
  //  - X-Content-Type-Options: Der Browser rät nicht selbst, was für eine Datei er bekommt.
  //  - Referrer-Policy: Eine fremde Seite (z. B. die Meldung beim BSI) erfährt nur die Adresse der App,
  //    nicht, von welcher Seite der Klick kam.
  //  - Permissions-Policy: Kamera, Mikrofon und Standort braucht die App nie.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
