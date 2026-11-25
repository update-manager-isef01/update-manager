import type { NextConfig } from "next";

// "cacheComponents" und "partialPrefetching" sind bewusst ausgeschaltet.
// Jede Seite dieser App hängt vom angemeldeten Nutzer ab. Mit Cache Components
// müsste jede Abfrage in <Suspense> verpackt werden. Ohne bleibt der Code einfach:
// Eine Seite liest die Anmeldung und wird bei jedem Aufruf frisch gebaut.
const nextConfig: NextConfig = {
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
