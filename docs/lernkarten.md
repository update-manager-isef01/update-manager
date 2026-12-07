# Lernkarten – Update-Manager

Pro Schritt: was gebaut wurde, die Erklärung in drei Sätzen und zwei Fragen.
Erst die Frage selbst beantworten, dann die Antwort aufklappen.

## Schritt: Funktionen zum Anlegen und Beitreten

**Datei:** `supabase/migrations/0003_funktionen.sql`

**Erklärung:** Die App darf nicht selbst in die Tabellen schreiben, sie ruft stattdessen eine von zwei Datenbank-Funktionen auf. Jede Funktion prüft zuerst, ob der Nutzer angemeldet ist und die Eingabe stimmt, und schreibt erst danach. Dadurch legt die Datenbank fest, wer Admin und wer Mitglied wird.

**Frage 1:** Warum schreibt die App nicht direkt in die Tabelle `household_members`, sondern ruft eine Funktion auf?

<details>
<summary>Antwort</summary>

Könnte der Browser direkt schreiben, könnte sich jeder mit einer selbst gebauten Anfrage als `admin` in einen fremden Haushalt eintragen. Die Funktion trägt immer den angemeldeten Nutzer ein (`auth.uid()`) und legt die Rolle selbst fest. Für direktes Schreiben gibt es keine Regel, also ist es verboten.

</details>

**Frage 2:** Was passiert, wenn jemand, der schon in einem Haushalt ist, einen zweiten Einladungscode eingibt, und welche Stelle sorgt dafür?

<details>
<summary>Antwort</summary>

Der Beitritt scheitert. In der Tabelle `household_members` ist die Spalte `user_id` als `unique` angelegt, deshalb kann jeder Nutzer dort nur einmal stehen. Die Datenbank meldet den Fehler 23505, und die App zeigt „Du bist schon in einem Haushalt.“

</details>

## Schritt: Seite „Haushalt einrichten“

**Dateien:** `src/app/haushalt/einrichten/page.tsx`, `src/components/HaushaltEinrichten.tsx`, `src/app/dashboard/page.tsx`

**Erklärung:** Die Seite besteht aus zwei Teilen: Der Server-Teil prüft, ob der Nutzer angemeldet ist und noch keinen Haushalt hat, der Browser-Teil zeigt die zwei Formulare. Die Formulare rufen mit `supabase.rpc(...)` die Datenbank-Funktionen auf. Das Dashboard schickt jeden, der noch in keinem Haushalt ist, zuerst auf diese Seite.

**Frage 1:** Warum ist die Seite in eine Server-Datei und eine Browser-Datei aufgeteilt?

<details>
<summary>Antwort</summary>

Die Prüfung, wer die Seite sehen darf, muss auf dem Server laufen, weil sich eine Prüfung im Browser umgehen lässt. Die Formulare reagieren auf Eingaben und brauchen `useState`, das geht nur im Browser (`"use client"`). Deshalb macht jede Datei den Teil, den nur sie kann.

</details>

**Frage 2:** Was bedeutet `supabase.rpc("haushalt_anlegen", { haushalt_name: name })`?

<details>
<summary>Antwort</summary>

`rpc` ruft eine Funktion in der Datenbank auf. Der erste Wert ist der Name der Funktion, der zweite sind ihre Eingaben. `haushalt_name` muss genauso heißen wie der Parameter in der SQL-Funktion, `name` ist der Merkzettel aus dem Formular.

</details>

## Schritt: Redesign „Klartext mit Kontrollleuchten“

**Dateien:** `src/app/**/page.tsx`, `src/components/ansichten/*`, `src/components/ui/*`, `src/app/globals.css`, `src/lib/stand.ts`, `src/app/vorschau/*`

**Erklärung:** Der Code ist in drei Schichten geteilt: Die Seite (`page.tsx`) lädt nur Daten, die Ansicht zeigt sie an, die Bausteine in `src/components/ui` bestimmen das Aussehen. Die Bausteine stehen auf unveränderten Komponenten von 21st.dev; Farben und Größen kommen aus `globals.css`. Welche Leuchte ein Eintrag bekommt, rechnet `src/lib/stand.ts` aus, ohne Datenbank und deshalb mit automatischen Tests.

**Frage 1:** Warum sind Seite (`page.tsx`) und Ansicht getrennt?

<details>
<summary>Antwort</summary>

Die Seite holt die Daten (Anmeldung prüfen, Supabase abfragen), die Ansicht bekommt sie als Props und zeigt sie nur an. Dadurch kann die Vorschau unter `/vorschau` dieselbe Ansicht mit Beispieldaten zeigen, ganz ohne Anmeldung. Und wer das Design ändert, muss die Datenabfragen nicht anfassen.

</details>

**Frage 2:** Warum bleiben die 21st.dev-Dateien (`button.tsx`, `switch.tsx`, ...) unverändert, und wo ändert man das Design?

<details>
<summary>Antwort</summary>

So bleibt nachvollziehbar, was von 21st.dev kommt und was selbst geschrieben ist; jede Kopie nennt oben ihre Quelle. Angepasst wird in den eigenen Bausteinen mit deutschen Namen (`Knopf.tsx`, `Schalter.tsx`, ...) über Klassen und in `globals.css` über die Farb-Variablen, die die Kopien lesen (zum Beispiel `--primary`).

</details>

**Frage 3:** Ein Gerät hat eine offene Warnung und eine fällige Prüfung. Welche Leuchte zeigt es, und wo steht diese Regel?

<details>
<summary>Antwort</summary>

Rot (Warnung). In `stufeVon()` in `src/lib/stand.ts` gilt: Das Wichtigste gewinnt, also Warnung vor fälliger Prüfung vor „nichts offen“ (F7: Rot hat Vorrang vor Gelb). Die Leuchte des ganzen Haushalts in der Wortmarke ist die dringendste Leuchte aller Einträge (`haushaltsStufe()`).

</details>

**Frage 4:** Warum gibt es die Vorschau nicht auf Vercel?

<details>
<summary>Antwort</summary>

Vercel setzt die Umgebungsvariable `VERCEL`. Dann ruft `nurLokal()` in `src/app/vorschau/nur-lokal.ts` die Funktion `notFound()` auf, und die Seite antwortet mit 404. Beispieldaten sollen in der echten App nicht öffentlich herumliegen.

</details>

**Frage 5:** Das Anmeldeformular merkt sich fünf Dinge (`useState`). Wozu dienen `wartet` und `falscheDaten`?

<details>
<summary>Antwort</summary>

Solange die Anmeldung läuft, ist `wartet` auf `true`. Der Knopf zeigt dann „Wird angemeldet …“ und lässt sich nicht noch einmal drücken, so wird niemand doppelt angemeldet. `falscheDaten` ist nur dann `true`, wenn E-Mail oder Passwort nicht stimmen: Dann sind beide Felder rot markiert. Ist die Anmeldung dagegen gerade nicht erreichbar, bleiben die Felder normal, und die Meldung sagt genau das. Das Formular steht in `src/components/AnmeldenFormular.tsx`, damit Startseite und `/anmelden` dasselbe benutzen.

</details>

## Schritt: BSI-Abgleich mit dem Bürger-CERT-Feed

**Dateien:** `src/lib/bsi.ts`, `src/lib/abgleich.ts`, `src/lib/stand.ts`, `src/app/aktionen.ts`, `vercel.json`

**Erklärung:** Die App liest jetzt den Feed des Bürger-CERT, wie in MS 1 beschrieben. Er reicht rund zehn Wochen zurück, der alte CERT-Bund-Feed nur einen Tag. Weil das BSI viele Geräte beim Betriebssystem nennt („Apple iOS“ statt „iPhone 15“), übersetzt `suchbegriffe()` häufige Geräte in diese Wörter, und pro Eintrag zählt nur eine Meldung, denn ein Update schließt auch alle älteren Lücken.

**Frage 1:** Warum passt der „Smart TV“ von Samsung nicht mehr auf die Meldung „Juniper Session Smart Router“?

<details>
<summary>Antwort</summary>

Das erste Wort des Modells („Smart“) zählt nur, wenn auch der Hersteller im Titel steht. „Samsung“ steht dort nicht, also gibt es keinen Treffer. Vorher reichte das erste Wort allein, und das war ein Fehlalarm.

</details>

**Frage 2:** Zu Chrome haben sich drei offene Warnungen gesammelt. Was zeigt die Übersicht, und was passiert bei „Update ist eingespielt“?

<details>
<summary>Antwort</summary>

Die Übersicht zeigt für Chrome nur eine Aufgabe, die neueste: `aufgaben()` merkt sich in `schonDabei`, welcher Eintrag schon dran war. „Update ist eingespielt“ setzt alle offenen Warnungen zu Chrome auf erledigt (`warnungBeantworten()`), weil das neueste Update auch die älteren Lücken schließt.

</details>

**Frage 3:** Was bewirkt `"regions": ["fra1"]` in `vercel.json`?

<details>
<summary>Antwort</summary>

Die Server-Funktionen der App laufen in Frankfurt statt in Washington, wo Vercel sie sonst startet. Das passt zur Supabase-Datenbank in Frankfurt (kurze Wege) und zum Datenschutz-Teil von MS 1: Die Daten bleiben in der EU.

</details>

## Schritt: Fehlersuche vor dem ersten Hochladen

**Dateien:** `src/app/aktionen.ts`, `src/app/api/cron/abgleich/route.ts`, `src/lib/abgleich.ts`, `src/lib/status.ts`, `src/lib/mail.ts`, `src/components/ui/Haushaltsleiste.tsx`, `src/app/globals.css`, `supabase/migrations/0005_nachbesserungen.sql`

**Erklärung:** Vor dem ersten Hochladen wurde das ganze Programm Bereich für Bereich durchgesehen: Anmeldung, Datenbank, Aktionen, Abgleich, Übersicht, Oberfläche, Sicherheit und Doku. Die meisten Fehler waren keine Abstürze, sondern Stellen, an denen die App etwas Falsches behauptet hat, zum Beispiel „E-Mail oder Passwort stimmt nicht“, obwohl nur das Netz weg war. Jede Korrektur hat einen Test bekommen, wo das ohne Datenbank und Browser geht.

**Frage 1:** Warum läuft „Abmelden“ über eine Aktion auf dem Server und nicht mehr direkt im Browser?

<details>
<summary>Antwort</summary>

Next.js merkt sich im Browser die zuletzt geöffneten Seiten und zeigt sie beim Zurück-Pfeil wieder an, ohne den Server zu fragen. Nach dem Abmelden standen so Übersicht, Mitglieder und Einladungscode noch da. Löscht eine Aktion auf dem Server die Cookies der Anmeldung, wirft Next.js diesen Speicher weg. `scope: "local"` sorgt dafür, dass die Anmeldung auf diesem Gerät auch dann gelöscht wird, wenn Supabase gerade nicht antwortet.

</details>

**Frage 2:** Jede Aktion ruft vor dem `redirect` die Funktion `allesNeuLaden()` auf. Was würde ohne sie passieren?

<details>
<summary>Antwort</summary>

Derselbe Speicher im Browser: Nach „Speichern“ und einem Klick auf „Zurück“ erschien das Formular mit den alten Werten. Wer dann noch einmal speicherte, schrieb die alten Werte zurück. `revalidatePath("/", "layout")` sagt Next.js, dass alle gemerkten Seiten veraltet sind.

</details>

**Frage 3:** Wozu hat die Tabelle `warnungen` die Spalte `gemailt_am`?

<details>
<summary>Antwort</summary>

Früher gab es eine Mail nur für Warnungen, die der tägliche Abruf selbst neu angelegt hat. Hatte jemand vorher „Abgleich jetzt starten“ gedrückt, war die Warnung für den Abruf nicht mehr neu, und es kam nie eine Mail. Jetzt verschickt der Abruf zu jeder offenen Warnung ohne `gemailt_am` eine Mail und trägt das Datum erst ein, wenn Resend sie angenommen hat. Scheitert der Versand, versucht er es am nächsten Tag wieder.

</details>

**Frage 4:** Warum rechnet `heute()` mit der Zeitzone „Europe/Berlin“?

<details>
<summary>Antwort</summary>

Der Server rechnet in Weltzeit (UTC), und die ist Deutschland ein bis zwei Stunden hinterher. Kurz nach Mitternacht war für den Server noch „gestern“: Wer um 0:30 Uhr „Ich habe geprüft“ drückte, bekam das Datum vom Vortag. Mit der Zeitzone stimmt der Tag.

</details>

**Frage 5:** „Microsoft 365“ von Microsoft bekam eine Warnung zu „Microsoft Edge“. Woran lag das, und wie ist es behoben?

<details>
<summary>Antwort</summary>

Die Regel „Hersteller passt und erstes Wort des Namens passt“ nahm als erstes Wort „Microsoft“, also den Hersteller selbst. Damit passte jede Meldung von Microsoft. `erstesWort()` schneidet den Hersteller jetzt vorn ab und nimmt das Wort danach, hier „365“.

</details>

**Frage 6:** Warum steht in den E-Mails nicht einfach Hersteller und Modell, so wie sie eingetragen wurden?

<details>
<summary>Antwort</summary>

Beide Felder tippt ein Nutzer frei ein, und die Mail geht auch an andere. Jemand könnte dort einen Link oder einen ganzen Satz hineinschreiben, und die App würde ihn mit ihrer Absender-Adresse verschicken. `mailName()` lässt deshalb nur Buchstaben, Ziffern und wenige Zeichen durch und kürzt auf 60 Zeichen.

</details>

**Frage 7:** Ab 17 Einträgen ließ sich die Übersicht am Handy seitlich schieben. Woran lag das?

<details>
<summary>Antwort</summary>

Bei so vielen Einträgen sind die Namen unter der Leiste nur noch für Screenreader da (`sr-only`, 1 px breit). Die übernommene Partition Bar gibt denselben Texten aber `w-fit`, und im fertigen CSS steht `.w-fit` hinter `.sr-only`. Die spätere Regel gewinnt: Die unsichtbaren Texte waren so breit wie ihr Inhalt und ragten rechts aus dem Fenster. Mit `sr-only w-px` ersetzt `tailwind-merge` das `w-fit`, und die Texte sind wieder 1 px breit. Merke: Stehen zwei Klassen für dieselbe Eigenschaft am Element, entscheidet die Reihenfolge im CSS, nicht die im `className`.

</details>

**Frage 8:** Was bewirkt `overflow-wrap: break-word` am `body`, und warum nicht `anywhere`?

<details>
<summary>Antwort</summary>

Ein Wort, das allein nicht in die Zeile passt, bricht um, statt über den Rand zu laufen, zum Beispiel „Überwachungskamera“ in der großen Überschrift am Handy. Mit `anywhere` dürfte der Browser beim Verteilen des Platzes jedes Wort als beliebig teilbar ansehen. Im Typenschild wären dann kurze Wörter wie „Hersteller“ mitten im Wort umbrochen worden, sobald der Wert daneben lang ist. `break-word` greift erst, wenn es wirklich nicht anders geht.

</details>

**Frage 9:** Nach „Namen speichern“ steht in der Adresse `…?meldung=gespeichert&nr=1795…`. Wozu ist die Zahl da?

<details>
<summary>Antwort</summary>

Die Aktion leitet auf ihre eigene Seite zurück. Beim ersten Speichern ändert sich dabei die Adresse, Next.js springt nach oben, und man sieht den Hinweis „Gespeichert.“ Beim zweiten Speichern wäre die Adresse dieselbe wie vorher. Next.js hält das für dieselbe Seite und springt nicht mehr; am Handy bliebe der Hinweis oben außerhalb des Bildschirms. `mitZaehler()` in `src/app/aktionen.ts` hängt deshalb die Uhrzeit als Zahl an, so ist jede Weiterleitung eine neue Adresse. `RedirectType.replace` ersetzt dabei den letzten Eintrag im Verlauf des Browsers, damit er nicht mit jedem Klick wächst. Dasselbe gilt für „Ich habe geprüft“ und „Abgleich jetzt starten“.

</details>
