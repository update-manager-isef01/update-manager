# Fehlerprotokoll – Update-Manager

Hier stehen die Fehler, die beim Programmieren passiert sind, mit Ursache und Merksatz.
Stand: 15.11.2026, 3:28 Uhr.

## Tippfehler und Rechtschreibung

| Wo | Falsch | Richtig | Folge |
|---|---|---|---|
| `src/app/page.tsx` | `Upate-Manager` | `Update-Manager` | Falscher Text auf der Startseite |
| `src/components/AbmeldenKnopf.tsx` | `"use clients"` | `"use client"` | Build-Fehler: `useRouter` nur in Client Components erlaubt |
| SQL, Tabellenname | `housholds_members` | `household_members` | Fehler 42P01: Tabelle existiert nicht |
| SQL, Tabellenname | `houshold_members` | `household_members` | Derselbe Fehler noch einmal |
| SQL, Schlüsselwort | `refernces` | `references` | Syntaxfehler |
| SQL, Funktionsname | `public.mein.haushalt` | `public.mein_haushalt` | Fehler 0A000: „cross-database references are not implemented“, weil der Punkt in SQL Ebenen trennt |

**Merke:** Der Computer vergleicht Namen Zeichen für Zeichen. Namen kopieren statt neu tippen.

## Klammern und Anführungszeichen

| Wo | Fehler | Folge |
|---|---|---|
| `src/lib/supabase/client.ts` | Funktion doppelt verschachtelt (`return function createClient() { ... }`) | `createClient()` hätte eine Funktion statt der Verbindung geliefert |
| `src/app/registrieren/page.tsx` | `className="mt-8" flex flex-col gap-4` – Anführungszeichen zu früh geschlossen | Klassen wurden nicht angewendet |
| `src/app/registrieren/page.tsx` | `flex-col` ohne `flex` | Felder standen nicht untereinander |
| `src/app/anmelden/page.tsx` | `}` zu früh: Seite endete nach den Merkzetteln | Funktion und `return` lagen außerhalb der Komponente |
| `src/app/anmelden/page.tsx` | `<p className="..."{meldung}</p>` – `>` fehlte | Syntaxfehler |
| `src/app/anmelden/page.tsx` | `);` und `}` am Dateiende fehlten | Syntaxfehler |
| `src/lib/supabase/server.ts` | `forEach({ ... }) =>` – eine öffnende Klammer fehlte | Syntaxfehler |

**Merke:** Jede Klammer, die aufgeht, muss wieder zugehen. Strg+Alt+L rückt den Code ein, dann sieht man, was wozu gehört.

## Vergessene Wörter und Zeilen

| Wo | Fehler | Folge |
|---|---|---|
| `src/app/registrieren/page.tsx` | `const supabase = createClient();` stand zweimal | Fehler: Variable doppelt angelegt |
| `src/app/dashboard/page.tsx` | `await` vor `createClient()` fehlte | `supabase` war ein Promise, `supabase.auth` gab es nicht |
| `src/app/dashboard/page.tsx` | Prüfung `if (!data.user)` fehlte zunächst | Dashboard war ohne Anmeldung erreichbar |

**Merke:** Ist eine Funktion `async`, braucht der Aufruf `await`.

## Dateien und Ordner

| Fehler | Folge | Lösung |
|---|---|---|
| `src/app/layout.tsx` komplett geleert | App hatte kein `<html>` und `<body>` mehr | `git restore src/app/layout.tsx` |
| `server.ts` in `src/lib/` und dann in `src/supabase/` statt in `src/lib/supabase/` | Import `@/lib/supabase/server` hätte die Datei nicht gefunden | Datei verschoben |
| `npm run dev` zweimal gestartet | Verwirrung um Port 3000 und 3001 | Nur einen Dev-Server laufen lassen |

**Merke:** Ein Import ist ein Pfad. Liegt die Datei woanders, wird sie nicht gefunden.

## Supabase

| Fehler | Folge | Lösung |
|---|---|---|
| Nach erfolgreicher Registrierung noch einmal auf „Konto anlegen“ geklickt | Meldung „User already registered“ | Kein Fehler im Code: Den Benutzer gab es schon |
| Im Table Editor „New table“ statt SQL Editor geöffnet | Falsches Fenster | SQL Editor benutzen, damit das SQL im Projekt dokumentiert ist |
| Regel „Eigenen Haushalt sehen“ für die Tabelle `households` beim Abtippen ausgelassen | Unter „Policies“ stand bei `households` „No policies created yet“; niemand hätte den Namen seines Haushalts lesen können | Regel einzeln im SQL Editor nachgetragen |
| Tippfehler nur im SQL Editor korrigiert, nicht in den Dateien `0001_haushalte.sql` und `0002_regeln.sql` | Dateien im Projekt passten nicht mehr zur Datenbank | Dateien angeglichen |

**Merke:** Die SQL-Dateien im Projekt sind die Dokumentation der Datenbank. Jede Korrektur im SQL Editor gehört auch in die Datei. Nach dem Ausführen unter „Policies“ kontrollieren, ob alles angekommen ist.
