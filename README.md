# Update-Manager für IT im Haushalt

Prototyp für ein Uni-Projekt. Die App hilft Haushalten ohne IT-Kenntnisse, ihre Geräte und Programme aktuell zu halten:

- **Bestand:** Geräte und Programme erfassen (Art, Hersteller, Modell, Version).
- **Aktualisierung:** installierte Version, „zuletzt geprüft am“, automatische Updates, Verlauf.
- **Warnungen:** täglicher Abgleich mit den Sicherheitshinweisen des BSI, Warnung im Dashboard und per E-Mail.
- **Erinnerungen:** regelmäßige Prüfung nach einstellbarem Intervall, auch für Geräte mit Auto-Update.
- **Sicherheitstipps:** auf der Seite jedes Eintrags feste Tipps je Gerätetyp, zum Beispiel beim Router „Standardpasswort ändern“ (F13).
- **Einfach:** wenige Felder, einfache Sprache, Vorschläge beim Tippen, konkrete Schritte statt Fachbegriffen.

## Technik

Next.js 16 (App Router, TypeScript), Tailwind CSS, Supabase (Anmeldung und Postgres-Datenbank), Deployment auf Vercel.

## Einrichten

Voraussetzung ist Node.js 22.18 oder neuer (entwickelt mit Node 24). Mit älteren Versionen starten die Tests nicht.

1. Pakete installieren:

   ```bash
   npm install
   ```

2. `.env.example` nach `.env.local` kopieren und die Werte eintragen. Für den Start reichen die ersten zwei (Supabase-Adresse und Publishable Key).

3. Datenbank anlegen: In Supabase im SQL Editor die Dateien aus `supabase/migrations` **der Reihe nach** ausführen, von `0001` bis `0008`.

4. E-Mail-Bestätigung: Für den ersten Start ohne eigenen Mailversand in Supabase unter „Authentication → Sign In / Providers → Email“ die Option „Confirm email“ ausschalten. Sobald der Mailversand über Resend eingerichtet ist (siehe unten), die Option wieder einschalten. Die App kommt mit beiden Einstellungen zurecht: Mit Bestätigung zeigt sie nach der Registrierung den Hinweis, dass eine E-Mail unterwegs ist.

5. Starten:

   ```bash
   npm run dev
   ```

   Die App läuft unter `http://localhost:3000`.

## Prüfen

```bash
npm test
```

```bash
npm run lint
```

```bash
npm run build
```

Die Testfälle zum Durchklicken stehen in `docs/testfaelle.md`.

## Bereitstellen auf Vercel

1. Das GitHub-Repository in Vercel importieren („Add New… → Project“). Framework: Next.js, sonst nichts ändern.
2. Vor dem ersten Deploy unter „Environment Variables“ alle Namen aus `.env.example` mit Werten anlegen.
   `SUPABASE_SECRET_KEY`, `CRON_SECRET` und `RESEND_API_KEY` sind geheim und stehen nur dort, nie im Code.
   `APP_ADRESSE` ist die Adresse der App für die Links in den E-Mails (zum Beispiel
   `https://app.update-manager-haushalt.com`, so ist sie auch gesetzt). Auf Vercel darf sie fehlen, dann nimmt die App die Adresse des Projekts.
   Nach jeder Änderung an den Variablen einmal neu deployen („Redeploy“), sonst gelten die alten Werte weiter.
3. Die Funktionen laufen in Frankfurt (`"regions": ["fra1"]` in `vercel.json`), passend zur Supabase-Region.
4. In Supabase unter „Authentication → URL Configuration“ die Vercel-Adresse als Site URL eintragen und bei
   „Redirect URLs“ zusätzlich `http://localhost:3000/**` erlauben.
5. Der tägliche Abgleich (`vercel.json`, „crons“) läuft nur in der Production-Version, einmal am Tag zwischen 6 und 7 Uhr
   UTC. Vercel schickt dabei `CRON_SECRET` mit. Von Hand auslösen: in Vercel unter „Settings → Cron Jobs“ auf „Run“.
6. Das Repository gehört der Organisation `update-manager-isef01`, ist öffentlich und mit Vercel verbunden. Jeder Push
   auf `main` wird automatisch veröffentlicht (Production), andere Branches bekommen eine eigene Vorschau-Adresse.
   Die App läuft unter https://app.update-manager-haushalt.com.

## E-Mails über Resend

E-Mails kommen von zwei Stellen, beide über den Dienst Resend:

- **Warnungen und Erinnerungen** verschickt die App selbst im täglichen Abruf, über die Resend-API (`RESEND_API_KEY`,
  `MAIL_ABSENDER`, Code in `src/lib/mail.ts`). Die Mails kommen als HTML im Stil der App und zusätzlich als reiner Text
  (Vorlage in `src/lib/mailvorlage.ts`, Inhalte in `src/lib/mailinhalte.ts`, ansehen unter `/vorschau/mails`).
  Jedes Mitglied bekommt pro Tag höchstens eine Mail (F8): Gibt es nur eine neue Warnung oder fällige Prüfung, kommt
  die ausführliche Einzelmail, bei mehreren eine Sammelmail mit Liste (`src/lib/sammeln.ts`, `sammelMail()`).
  Zu jeder Warnung geht nur einmal eine Mail raus, auch wenn sie über den Knopf „Abgleich jetzt starten“ gefunden
  wurde; scheitert der Versand, versucht es der Abruf am nächsten Tag wieder. Pro Haushalt und Tag sind es höchstens
  20 Mails.
- **Die Bestätigungsmail nach der Registrierung** verschickt Supabase, sobald „Confirm email“ eingeschaltet ist. Der
  eingebaute Versand von Supabase schickt nur wenige Mails pro Stunde und nur an Adressen aus dem eigenen
  Supabase-Team. Deshalb in Supabase unter „Authentication → SMTP Settings“ Resend eintragen: Host `smtp.resend.com`,
  Port `465`, Benutzer `resend`, Passwort = API-Key.
  Die Vorlagen für diese Mails (Konto bestätigen, Passwort zurücksetzen) haben dasselbe Aussehen wie die Mails der App.
  Sie entstehen mit `node scripts/supabase-mails.ts` in `supabase/mail-vorlagen/` und werden in Supabase unter
  „Authentication → Emails → Templates“ eingefügt (Betreff steht oben in jeder Datei).

Resend verschickt nur von einer eigenen, bestätigten Domain. Dafür bei Resend unter „Domains“ eine Subdomain anlegen
(zum Beispiel `mail.eure-domain.de`, Region Irland) und die angezeigten DNS-Einträge beim Anbieter der Domain
eintragen. `MAIL_ABSENDER` sieht dann so aus: `Update-Manager <hinweis@mail.eure-domain.de>`.

## Datenquelle

Die App liest die technischen Sicherheitshinweise des BSI für Verbraucher (Bürger-CERT) aus dem RSS-Feed
`https://wid.cert-bund.de/content/public/buergercert/rss`. Der Feed enthält die letzten 100 Hinweise (rund zehn Wochen),
nennt Hersteller und Produkt im Titel, aber keine Versionen und keine Risikostufe. Weil viele Geräte dort beim
Betriebssystem oder beim monatlichen Sammel-Update heißen („Apple iOS“, „Microsoft Patchday“), übersetzt
`suchbegriffe()` in `src/lib/abgleich.ts` häufige Haushaltsgeräte in diese Begriffe. Leerzeichen zwischen Reihe und
Modellnummer zählen nicht: „Vigor 2960“ im Eintrag findet „DrayTek Vigor2960“. Pro Eintrag zählt nur die neueste
passende Meldung, denn ein neues Update schließt auch die älteren Lücken. Aus demselben Grund zeigt die Übersicht pro
Eintrag nur eine Aufgabe, auch wenn sich über die Wochen mehrere Meldungen gesammelt haben, und „Update ist
eingespielt“ erledigt alle offenen Warnungen dieses Eintrags auf einmal.

## Aufbau

```
src/app                    Seiten. Jeder Ordner ist eine Adresse. Eine Seite lädt nur Daten.
  page.tsx                 Startseite mit Anmeldung (dieselbe Seite wie /anmelden)
  anmelden/                Anmeldung
  registrieren/            Konto anlegen
  passwort-vergessen/      Link für ein neues Passwort anfordern
  passwort-neu/            Neues Passwort festlegen (Ziel des Links aus der Mail)
  auth/confirm/            Löst den Code aus den Mails von Supabase erst per Knopf ein (Schutz vor Link-Scannern)
  datenschutz/              Datenschutzerklärung (Q3)
  haushalt/einrichten/     Haushalt anlegen oder per Code beitreten
  dashboard/               Übersicht: was als Nächstes zu tun ist, Haushaltsleiste, weitere Aufgaben
  bestand/                 Liste, neu eintragen, einzelner Eintrag
  haushalt/                Mitglieder, Einladungscode, eigener Name
  vorschau/                Nur lokal: alle Seiten mit Beispieldaten, ohne Anmeldung (siehe unten)
  aktionen.ts              Alles, was Formulare und Knöpfe auslösen
  api/cron/abgleich/       Täglicher Abruf (BSI-Abgleich und E-Mails)
  layout.tsx               Rahmen jeder Seite: Sprache, Schriften
  not-found.tsx            Seite „nicht gefunden“ (404) auf Deutsch
  error.tsx                Fehlerseite auf Deutsch mit „Noch einmal versuchen“
  icon.svg                 Symbol im Browser-Tab (die grüne Leuchte)
  globals.css              Das ganze Design: Farben, Größen, die Leuchte

src/proxy.ts               Läuft vor jedem Seitenaufruf und verlängert die Anmeldung (Next.js 16: proxy statt middleware)

src/lib                    Logik ohne Oberfläche
  haushalt.ts              Prüft Anmeldung und Haushalt (holeHaushalt), lädt den Stand (holeStand) und die Mitglieder
  stand.ts                 Leuchte je Eintrag, Aufgaben und Sätze der Übersicht (ohne Datenbank, mit Tests)
  bsi.ts                   Ruft die Meldungen des BSI ab
  abgleich.ts              Vergleicht Bestand und Meldungen
  abgleich-ausfuehren.ts   Abgleich für einen Haushalt, speichert neue Warnungen
  status.ts                Wann ist eine Prüfung fällig?
  anleitungen.ts           „Was heißt das für mich?“, die Schritte und die Sicherheitstipps je Gerätetyp (F13)
  meldungen.ts             Texte für die Rückmeldung nach einer Aktion
  typen.ts                 Formen der Daten aus der Datenbank und die drei Zustände der Leuchte
  mail.ts                  E-Mail-Versand
  utils.ts                 cn(): setzt Klassennamen zusammen (gehört zu den 21st.dev-Komponenten)
  supabase/                Verbindungen zur Datenbank (Browser, Server, Admin)
  *.test.ts                Automatische Tests (npm test)

src/components             Formulare mit eigener Logik: Anmelden, Konto anlegen, Eintrag,
                           Haushalt einrichten, Abmelden
src/components/ansichten   Eine Ansicht je Seite: bekommt alle Daten von außen und zeigt sie an
src/components/ui          Das Design: Bausteine und die Komponenten von 21st.dev
supabase/migrations        Die Datenbank als SQL, durchnummeriert
docs                       Testfälle, Lernkarten, Fehlerprotokoll
```

## Design austauschen

Das Design heißt „Klartext mit Kontrollleuchten“. Jedes Gerät und Programm hat eine Leuchte wie die LED an einem
Haushaltsgerät: grün mit Haken (nichts offen), bernsteinfarben schraffiert (Prüfung fällig) und rot mit
Ausrufezeichen (Warnung), immer mit einem Wort daneben. Die Übersicht zeigt alle Leuchten in
einer Reihe (Haushaltsleiste), darüber steht als Überschrift, was als Nächstes zu tun ist. Farbe zeigt nur Zustände;
Text, Knöpfe und Links sind dunkle Tinte auf hellem Grund. Es gibt nur ein helles Farbschema.

Der Code ist in drei Schichten geteilt:

1. **Seiten** (`src/app/**/page.tsx`) laden nur Daten (`holeHaushalt()`, `holeStand()` und die Abfragen an Supabase)
   und geben sie an eine Ansicht weiter. Sie enthalten keine Design-Klassen.
2. **Ansichten** (`src/components/ansichten`) bekommen alle Daten als Props und setzen die Seite aus Bausteinen
   zusammen. Sie laden selbst nichts.
3. **Bausteine** (`src/components/ui`) bestimmen das Aussehen. Ihre Farben, Größen und die Leuchte kommen aus
   `src/app/globals.css`, die Schriften aus `src/app/layout.tsx`.

| Ansicht | Seite |
|---|---|
| `UebersichtAnsicht.tsx` | `/dashboard`: offene Aufgaben, alles aktuell oder noch nichts eingetragen |
| `BestandAnsicht.tsx` | `/bestand` |
| `NeuAnsicht.tsx` | `/bestand/neu` |
| `EintragAnsicht.tsx` | `/bestand/[id]` |
| `HaushaltAnsicht.tsx` | `/haushalt` |

Die Bausteine in `src/components/ui`:

| Datei | Bausteine |
|---|---|
| `Seite.tsx` | Rahmen jeder Seite im angemeldeten Bereich: Kopfleiste, Titel, Inhalt, Tab-Leiste. Name und Leuchte im Kopf kommen über die Prop `kopf` |
| `SchmaleSeite.tsx` | Rahmen ohne Navigation: Start, Anmelden, Konto anlegen, Haushalt einrichten |
| `Marke.tsx` | Wortmarke „Update-Manager“, im Bindestrich die Leuchte des ganzen Haushalts |
| `Navigation.tsx` | `NavigationOben` (ab 1024 px), `NavigationUnten` (Tab-Leiste am Handy) |
| `Leuchte.tsx` | Die Leuchte in den drei Zuständen (dazu `info` und `aus`) |
| `Haushaltsleiste.tsx` | Alle Leuchten des Haushalts in einer Reihe |
| `Lage.tsx`, `UebersichtOben.tsx`, `AlsNaechstes.tsx` | Oberer Teil der Übersicht: Satz als Überschrift, Leiste, Platte „Als Nächstes“ |
| `Karte.tsx` | `Karte` (Abschnitt mit Linie oben), `Platte` (die eine weiße Fläche pro Bildschirm), `Hinweis`, `Status`, `Kennzahl`, `Kacheln` |
| `Liste.tsx` | `Liste`, `ListenZeile`, `EintragSymbol` |
| `Piktogramme.tsx` | Eigene Geräte-Zeichnungen mit eingebauter Lampe, `symbolName()`, `LeisteSymbol` |
| `Knopf.tsx`, `KnopfClient.tsx`, `knopfStil.ts` | `Knopf` (mit Wartezustand), `KnopfLink`, `Zurueck` |
| `Feld.tsx`, `VorschlagTasten.tsx` | `Feld` (mit Vorschlagstasten, `daneben` für einen Knopf in derselben Zeile), `Auswahl`, `Haken` |
| `Wahl.tsx`, `Schalter.tsx` | Auswahlkarten statt Auswahlliste, Ja/Nein-Schalter |
| `Schritte.tsx`, `Anlage.tsx`, `Tipps.tsx` | „So geht’s“, Link zur Meldung des BSI, Sicherheitstipps je Gerätetyp (F13) |
| `Typenschild.tsx`, `Verlauf.tsx` | Seite eines Geräts: Angaben wie auf einem Typenschild, Verlauf als Zeitleiste |
| `Leer.tsx`, `LeererHaushalt.tsx` | Leere Zustände |
| `Spalten.tsx`, `ZweiWege.tsx` | Raster: zwei Spalten (7 und 5 von 12), zwei Wege mit „oder“ |
| `Initiale.tsx`, `Einladungscode.tsx`, `Zahl.tsx` | Anfangsbuchstabe, Code in Zellen, Ziffern in der Ziffernschrift (`mitZahlen()`) |

Das Grundgerüst der Bausteine sind acht Komponenten von 21st.dev. Sie liegen **unverändert** im selben Ordner: Kopiert
wurde nur der Code der Komponente, von Hand und nicht über die shadcn-CLI. Jede Datei beginnt mit drei Zeilen zur
Quelle. Angepasst wird nur in den Bausteinen (Klassen) und in `globals.css` (die Kopien lesen ihre Farben aus den
shadcn-Namen wie `--primary`).

| Datei | Komponente (id auf 21st.dev) | Quelle | genutzt von |
|---|---|---|---|
| `button.tsx` | „Button“ von originui (247) | https://21st.dev/@originui/components/button | `Knopf`, `KnopfLink`, `Zurueck` |
| `input.tsx` | „Input“ von originui (164) | https://21st.dev/@originui/components/input | `Feld` |
| `card.tsx` | „Card“ von shadcn (1551) | https://21st.dev/@shadcn/components/card | `Platte` |
| `alert.tsx` | „Alert“ von shadcn (701, Demo „Minimalist“) | https://21st.dev/@shadcn/components/alert | `Hinweis` |
| `partition-bar.tsx` | „Partition Bar“ von 8starlabs (26545) | https://21st.dev/@8starlabs/components/partition-bar | `Haushaltsleiste` |
| `radio-group.tsx` | „Radio Group“ von originui (747, Demo „Card“) | https://21st.dev/@originui/components/radio-group | `Wahl` |
| `switch.tsx` | „Switch“ von shadcn (1364) | https://21st.dev/@shadcn/components/switch | `Schalter` |
| `empty.tsx` | „Empty“ von cnippet-dev (19745) | https://21st.dev/@cnippet-dev/components/cnippet-empty | `Leer`, `LeererHaushalt` |

Dazu gehören die Pakete `@radix-ui/react-slot`, `@radix-ui/react-radio-group`, `@radix-ui/react-switch` und
`class-variance-authority`. Zwei Kopien bringen `dark:`-Klassen mit; `globals.css` hängt `dark:` an eine Klasse `.dark`,
die es in der App nie gibt, deshalb greifen sie nie. Die Schriften sind Atkinson Hyperlegible Next (Text, 19 px) und
Barlow Semi Condensed (Überschriften und Ziffern). Die kleinen Symbole kommen aus dem Paket `lucide-react`, die
Geräte-Zeichnungen aus `Piktogramme.tsx`.

Um das Design zu ändern, werden nur `globals.css`, `layout.tsx` (Schriften) und die Dateien in `src/components/ui`
angepasst. Solange die Namen und Props der Bausteine gleich bleiben, muss keine Ansicht und keine Seite geändert werden.

### Vorschau ohne Anmeldung (nur lokal)

Mit `npm run dev` und `http://localhost:3000/vorschau` lassen sich alle Seiten ohne Anmeldung ansehen, gefüllt mit den
Beispieldaten von „Familie Berger“ (Stand 15.11.2026, in `src/app/vorschau/beispiel.ts`). Die Vorschau-Seiten
benutzen dieselben Ansichten wie die echten Seiten, nur die Daten sind andere. `/vorschau/viele` zeigt die Übersicht
eines großen Haushalts mit 20 Einträgen; mit `?anzahl=12` lässt sich die Zahl ändern (1 bis 30). Daran sieht man, wie
die Leiste mit vielen Leuchten aussieht und ob lange Namen am Handy umbrechen.

Auf Vercel gibt es die Vorschau nicht. Vercel setzt die Umgebungsvariable `VERCEL`; dann antworten alle Adressen unter
`/vorschau` mit „nicht gefunden“ (404). Die Prüfung steht in `src/app/vorschau/nur-lokal.ts` und wird im Layout und in
jeder Vorschau-Seite aufgerufen.

In der Vorschau wird nichts gespeichert und niemand abgemeldet. `src/app/vorschau/VorschauRahmen.tsx` fängt jedes
Formular ab und zeigt nur einen Hinweis. Links zu echten Seiten führen zur passenden Vorschau-Seite, zum Beispiel vom
Reiter „Geräte“ nach `/vorschau/bestand` und von einer Zeile der Liste nach `/vorschau/geraet?id=…`.

## Sicherheit und Datenschutz

- **Nur der eigene Haushalt:** Jede Tabelle hat Row Level Security. Die Datenbank selbst gibt nur Zeilen des eigenen Haushalts heraus, unabhängig vom Code der App.
- **Rollen legt die Datenbank fest:** Haushalt anlegen, beitreten, Admin-Rolle übertragen, Haushalt löschen und Konto löschen laufen über geprüfte Funktionen (`0005`, `0006`), nicht über direktes Schreiben.
- **Löschen (F11):** Auf der Seite „Haushalt“ löscht jedes Mitglied sein Konto. Der Admin löscht den Haushalt mit allen Daten. Ein Admin mit weiteren Mitgliedern überträgt vor dem Löschen seines Kontos die Rolle; ist er allein, verschwindet der Haushalt mit.
- **Datenschutzerklärung:** `/datenschutz`, verlinkt im Fuß jeder Seite und bei „Konto anlegen“.
- **Bestätigungs- und Passwort-Links** werden erst per Knopf eingelöst (`src/app/auth/confirm/`). Programme, die Links in Mails vorab öffnen (z. B. Microsoft 365), bestätigen so kein Konto und verbrauchen keinen Link.
- **Wenig Daten:** Gespeichert werden die E-Mail-Adresse, der Name des Haushalts, ein frei gewählter Anzeigename und die Geräteliste mit Verlauf und Warnungen. Keine Adressen.
- **Geheime Schlüssel** stehen nur in `.env.local` beziehungsweise in den Einstellungen von Vercel, nie im Repository.
- **E-Mails:** Hersteller und Name eines Geräts tippen Nutzer selbst ein. In E-Mails steht davon nur ein bereinigter, kurzer Name ohne Links (`mailName()` in `src/lib/mail.ts`). Der Link zur Meldung steht nur darin, wenn er zum BSI führt.
- **Abmelden** löscht die Anmeldung auf dem Server und leert die im Browser gemerkten Seiten. Der Zurück-Pfeil zeigt danach keine Daten des Haushalts mehr.
- **Antwort-Header** (`next.config.ts`): Die App lässt sich nicht in fremde Seiten einbetten (`X-Frame-Options`), der Browser rät keine Dateitypen (`X-Content-Type-Options`), fremde Seiten erfahren nur die Adresse der App (`Referrer-Policy`), und Kamera, Mikrofon und Standort sind abgeschaltet (`Permissions-Policy`).

## Bekannte Grenzen

- Der Abgleich vergleicht Hersteller und Produktname mit dem Titel der BSI-Meldung. Versionsnummern werden nicht ausgewertet. Deshalb heißt Rot „möglicherweise betroffen“, mit einer Anleitung zum Selbstprüfen und dem Knopf „Trifft nicht zu“. Jeder Treffer ist Rot (F7).
- Eine Produktdatenbank gibt es bewusst nicht (Entscheidung vom 03.12.2026, nach Prüfung). Das BSI nennt in seinen Meldungen Produkte wie „Apple iOS“ oder „Samsung Android“, keine Gerätemodelle. Titel wie „iPhone 15 Pro“ kommen im Feed nicht vor, und der Bürger-CERT-Feed liefert keine Produktliste, an die sich Einträge fest binden ließen. Eine Datenbank wäre deshalb nur eine Eingabehilfe (Vorschlagsliste beim Anlegen). MS 1 verlangt sie nicht; sie ist ein möglicher Ausbau nach der Abgabe. Der Probelauf dazu steht in `docs/testfaelle.md`.
- Der tägliche Abruf speichert die Meldungen in der Tabelle `meldungen` (F6). Ein neuer oder geänderter Eintrag wird sofort gegen diese Liste geprüft. Programme lassen sich einem Gerät zuordnen (F5, `eintraege.geraet_id`).
- Ein Programm auf dem iPhone oder einem Android-Gerät (zugeordnet oder mit „für iOS“ im Namen) bekommt nur die Meldungen für seine Plattform, wenn das BSI eigene nennt („Mozilla Firefox für iOS“). Sonst gilt die Meldung ohne Plattform, zum Beispiel bei Chrome auf dem iPhone, obwohl sie meist die Version am Computer meint. Eine App ohne zugeordnetes Gerät zählt wie ein Programm am Computer.
- Das BSI meldet vor allem Programme und Betriebssysteme. Für viele Haushaltsgeräte (Fernseher, Drucker) gibt es selten Meldungen. Deshalb gibt es zusätzlich die regelmäßige Prüf-Erinnerung.
- Die Liste der Suchbegriffe (`suchbegriffe()` in `src/lib/abgleich.ts`) kennt nur häufige Geräte. Für andere gilt nur der Vergleich von Hersteller und Name.
- Mails an Adressen der Hochschule (Microsoft 365) landen dort in einer Quarantäne. Für Tests deshalb private Adressen nutzen.
- Der Einladungscode läuft nicht ab und lässt sich nicht erneuern. Wer ihn kennt, kann dem Haushalt beitreten. Ein Mitglied kann der Admin nicht entfernen; es kann nur selbst sein Konto löschen.
- Das Support-Ende des Herstellers (F15, Kann-Anforderung) wird nicht erfasst. Die App erinnert also nicht daran, dass ein Gerät bald keine Updates mehr bekommt.
- Die Zahl der Einträge je Haushalt ist nicht begrenzt.
- Eine Content-Security-Policy gibt es noch nicht. Next.js braucht dafür einen eigenen Schlüssel je Anfrage (Nonce); das wäre ein eigener Arbeitsschritt.
- `cacheComponents` von Next.js ist bewusst ausgeschaltet (Begründung in `next.config.ts`).
