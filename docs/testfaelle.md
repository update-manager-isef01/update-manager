# Testfälle – Update-Manager

Spalte „Ergebnis“ beim Testen ausfüllen: bestanden / nicht bestanden, Datum, wer getestet hat.

## Automatische Tests

Start mit `npm test`. Stand 29.11.2026: 64 von 64 bestanden.

Viele Titel in den Abgleich-Tests stammen aus dem Bürger-CERT-Feed des BSI (abgerufen am 25.11.2026). Die
Gegenbeispiele sind ausgedacht, zum Beispiel „Microsoft Xbox“, „Dell Chrome XPS“ oder „Foo & Bar“.

**Abgleich und Feed** (`src/lib/abgleich.test.ts`, 32 Tests)

| Nr. | Was wird geprüft |
|---|---|
| A1 | Produktname wird aus dem Titel geholt, mit und ohne Marken wie „[NEU]“ |
| A2 | Hersteller und Modell passen: sicherer Treffer |
| A3 | Erstes Wort des Modells und Hersteller passen: sicherer Treffer („FRITZ!Box“ aus „FRITZ!Box 7590“) |
| A4 | Nur das ganze Modell passt: unsicherer Treffer (Rückfrage) |
| A5 | Nur das erste Wort passt, ohne Hersteller: kein Treffer („Smart TV“ nicht auf „Juniper Session Smart Router“) |
| A6 | Nur der Hersteller passt: kein Treffer |
| A7 | Teilwörter zählen nicht („Box“ passt nicht auf „Xbox“) |
| A8 | Leerer Bestand: keine Treffer, kein Fehler |
| A9 | Hersteller steht noch einmal im Namen („Microsoft 365“ von Microsoft): Es zählt das Wort danach, nicht jede Meldung des Herstellers passt |
| A10 | Hersteller mit zwei Buchstaben zählt (HP, LG) |
| A11 | FRITZ!Box in jeder Schreibweise („Fritzbox“, „Fritz Box“, „Fritz-Box“) |
| A12 | Firefox am Computer passt nicht auf „Firefox für iOS“, „(iOS)“ oder „iOS“ |
| A13 | VLC am Computer passt nicht auf „VLC für Android“, VLC für Android schon |
| A14 | iPhone passt auf „Apple iOS, iPadOS und macOS“, aber nicht auf „Firefox für iOS“ |
| A15 | MacBook passt auf die macOS-Meldung |
| A16 | Samsung-Handy passt auf „Samsung Android“ und den Android Patchday, nicht auf „VLC für Android“ |
| A17 | Pixel passt auf „Pixel Patchday“ und „Google Android Pixel“ |
| A18 | Windows passt auf den Microsoft Patchday, Office auf Outlook und PowerPoint, nicht auf Edge |
| A19 | Office, Mac und Windows nur, wenn das Produkt selbst gemeint ist („Open Office“ bekommt nichts von Outlook, „iTunes für Windows“ nichts vom Patchday) |
| A20 | Ein iPhone oder Windows-Tablet ist kein Android-Gerät, auch bei falsch geschriebenem Hersteller |
| A21 | Synology-NAS passt auf „Synology DiskStation Manager“ |
| A22 | Dell-Laptop bekommt bei BIOS-Meldungen nur eine Rückfrage |
| A23 | „Google Chrome / Microsoft Edge“ trifft Chrome und Edge |
| A24 | Mehrere Meldungen zum selben Eintrag: nur die neueste zählt |
| A25 | Eine sichere Meldung schlägt eine neuere unsichere |
| A26 | Bürger-CERT-Feed wird gelesen: Kennung aus `<id>`, Datum, keine Risikostufe |
| A27 | Älterer Feed ohne `<id>`: Kennung aus dem Link, Risiko aus `<category>` |
| A28 | Kaputter Feed: leere Liste statt Absturz |
| A29 | Nur Meldungen mit https-Link zählen |
| A30 | Nur Adressen des BSI gelten als „Meldung des BSI“ |
| A31 | Titel in CDATA und Zeichen-Nummern, die es nicht gibt |
| A32 | Prüfung fällig: nie geprüft oder Intervall abgelaufen |

**Übersicht und Sätze** (`src/lib/stand.test.ts`, 18 Tests): Reihenfolge der Leuchten, erledigte und ausgeblendete
Warnungen, Leuchte des Haushalts, leerer Haushalt, alles im grünen Bereich, Familie Berger wie im Entwurf, Einzahl und
Mehrzahl, Lagebericht, Reihenfolge der Aufgaben, nur eine Aufgabe je Eintrag (auch wenn sich über die Wochen mehrere
Meldungen gesammelt haben), Sätze zu Einträgen, Zahlwörter, bereinigte Titel, nächste Prüfung.

**Datum** (`src/lib/status.test.ts`, 3 Tests): „Heute“ ist der Tag in Deutschland, auch kurz nach Mitternacht und in
der Sommerzeit; Tage zwischen zwei Daten; Datum zum Lesen, im Verlauf in deutscher Zeit.

**Anleitungen** (`src/lib/anleitungen.test.ts`, 2 Tests): „So geht’s beim …“ nur bei Arten, zu denen es passt, auch
klein getippt; die Schritte passen zur Art (App im Store, Programm im Menü, Gerät in den Einstellungen).

**Rückmeldungen** (`src/lib/meldungen.test.ts`, 2 Tests): Bekannte Kürzel werden zu Sätzen; unbekannte Kürzel in der
Adresse (auch „constructor“) ergeben keine Rückmeldung.

**Sammelmail (F8)** (`src/lib/sammeln.test.ts`, 4 Tests): Mehrere Punkte an einem Tag landen pro Person in einer
Liste, Warnungen zuerst. Die zuständige Person bekommt ihre Punkte allein; gibt es sie nicht mehr, geht der Punkt an
alle. Ohne Punkte keine Mail.

**E-Mails** (`src/lib/mail.test.ts`, 3 Tests): Die HTML-Vorlage zeigt Text nur als Text (kein eingeschleustes HTML) und setzt nur https-Links. Der Name eines Eintrags in E-Mails: normale Namen bleiben, wie sie
sind; Links, Zeilenumbrüche und lange Texte kommen nicht durch.

**Probelauf mit dem echten Feed (25.11.2026, 100 Meldungen):** Ein Beispielhaushalt mit 25 Geräten und Programmen
bekam keinen Fehlalarm. Firefox, Chrome, iPhone, iPad, MacBook, Galaxy, Pixel, Windows 11, Microsoft 365, Photoshop
und Synology bekamen je eine Warnung (die neueste Meldung), LibreOffice, 7-Zip und der Dell-Laptop je eine Rückfrage.
„Open Office“, „iTunes für Windows“ und ein „Office Jet“-Drucker bekamen zu Recht nichts. FRITZ!Box, Smart-TV,
PlayStation und Drucker bekamen keine Meldung, weil das BSI dazu im Zeitraum nichts veröffentlicht hat.

## Tests zum Durchklicken

### Konto und Haushalt

| Nr. | Schritte | Erwartet | Ergebnis |
|---|---|---|---|
| M1 | Ohne Anmeldung `/dashboard` aufrufen | Weiterleitung auf die Anmeldeseite | |
| M2 | Mit neuer E-Mail-Adresse registrieren | Weiterleitung auf „Dein Haushalt“. Ist in Supabase „Confirm email“ eingeschaltet: Hinweis „Fast geschafft: Wir haben dir eine E-Mail geschickt …“, nach dem Klick auf den Link anmelden | |
| M3 | Mit schon benutzter Adresse registrieren | Meldung „Mit dieser E-Mail-Adresse gibt es schon ein Konto.“ (mit „Confirm email“ erscheint stattdessen der Hinweis auf die E-Mail) | |
| M4 | Mit falschem Passwort anmelden | Meldung „E-Mail oder Passwort stimmt nicht.“ | |
| M37 | Auf „Anmelden“ „Passwort vergessen?“ wählen, Adresse eingeben, Link aus der Mail öffnen, neues Passwort zweimal eingeben | Mail „Neues Passwort für den Update-Manager“ kommt an; nach dem Speichern Übersicht; Anmelden klappt mit dem neuen Passwort. Ein zweites Mal geöffnet, führt der Link zu „Der Link ist abgelaufen …“ | |
| M5 | Haushalt mit Namen anlegen | Weiterleitung auf die Übersicht | |
| M6 | Seite „Haushalt“ öffnen | Name, Einladungscode und man selbst als Verwalter | |
| M7 | Je ein neues Konto (ein Konto kann nur einmal beitreten): mit dem Code beitreten, einmal ohne Leerzeichen, einmal mit den Leerzeichen, wie er angezeigt wird, und einmal von der Seite „Haushalt“ kopiert und eingefügt | Jedes dieser Konten steht in der Mitgliederliste | |
| M8 | Mit falschem Code beitreten | Meldung „Diesen Code gibt es nicht.“ | |
| M9 | Drittes Konto mit eigenem Haushalt: Sieht es Daten des ersten Haushalts? | Nein, weder Mitglieder noch Geräte | |
| M10 | Abmelden, danach im Browser „Zurück“ drücken | Weiterleitung auf die Anmeldeseite; `/dashboard` ist nicht mehr erreichbar, auch „Zurück“ zeigt keine Daten des Haushalts | |
| M29 | Angemeldet die Startseite `/` aufrufen | Weiterleitung auf die Übersicht statt Anmeldeformular | |
| M30 | Eine Adresse aufrufen, die es nicht gibt, z. B. `/abc` | Seite „Diese Seite gibt es nicht.“ mit Knopf „Zur Übersicht“ | |
| M33 | Auf „Haushalt“ den eigenen Namen ändern und „Namen speichern“ drücken, am Handy danach gleich noch einmal | Oben steht der Hinweis „Gespeichert.“, der neue Name steht in der Mitgliederliste. Auch beim zweiten Mal springt die Seite nach oben zum Hinweis. Ein Name nur aus Leerzeichen wird vom Browser abgelehnt | |
| M38 | Als Admin mit weiteren Mitgliedern auf „Haushalt“ unter „Admin-Rolle übertragen“ ein Mitglied wählen und übertragen | Hinweis „Die Admin-Rolle ist übertragen.“; in der Mitgliederliste verwaltet jetzt das andere Mitglied den Haushalt; „Haushalt löschen“ ist für mich verschwunden | |
| M39 | Als Admin mit weiteren Mitgliedern „Konto löschen“ ansehen | Kein Knopf, nur der Satz „Übertrage zuerst die Admin-Rolle …“ | |
| M40 | Als Mitglied (nicht Admin) „Konto löschen“ ohne Häkchen drücken, dann mit Häkchen | Ohne Häkchen verlangt der Browser das Kästchen. Mit Häkchen: Anmeldeseite mit „Dein Konto ist gelöscht.“; Anmelden mit den alten Daten klappt nicht; bei den anderen fehlt das Mitglied in der Liste, Haushalt und Einträge sind noch da, Einträge mit dieser Zuständigkeit stehen auf „alle“ | |
| M41 | Als einziges Mitglied (Admin) „Konto löschen“ mit Häkchen | Anmeldeseite mit „Dein Konto ist gelöscht.“; Haushalt, Einträge, Verlauf und Warnungen sind in der Datenbank weg | |
| M42 | Als Admin „Haushalt löschen“ mit Häkchen | Weiter zu „Haushalt einrichten“; alle Mitglieder landen beim nächsten Aufruf dort; Einträge, Verlauf, Warnungen und Einladungscode sind weg; die Konten gibt es noch | |
| M50 | Neues Konto ohne Haushalt: auf „Haushalt einrichten“ unten „Konto endgültig löschen“ ohne Häkchen drücken, dann mit Häkchen | Ohne Häkchen meldet das Formular das Pflichtfeld, nichts passiert; mit Häkchen Anmeldeseite mit „Dein Konto ist gelöscht.“, Anmelden mit diesem Konto geht nicht mehr (Benedicts N16) | |
| M51 | /datenschutz öffnen | Abschnitt „Kontakt“ mit einer E-Mail-Adresse für Auskunft und Löschung und dem Satz, dass sich Konto und Haushalt auch selbst löschen lassen (Benedicts N15) | |
| M43 | Fuß einer beliebigen Seite: „Datenschutz“; außerdem der Link unter „Konto anlegen“ | Seite „Datenschutz.“ mit gespeicherten Daten, Speicherorten (Supabase und Vercel Frankfurt, Resend EU), Löschen und Rechten | |
| M45 | „Konto anlegen“ mit Namen „Paula“, bestätigen, Haushalt anlegen (oder beitreten) | Auf „Haushalt“ steht „Paula (du)“ statt „Mitglied“ (F1) | |

### Bestand und Aktualisierung

| Nr. | Schritte | Erwartet | Ergebnis |
|---|---|---|---|
| M11 | Übersicht ohne Einträge öffnen | Überschrift „Trag dein erstes Gerät ein.“, Knopf „Erstes Gerät eintragen“, leere Leiste und „So funktioniert's“ | |
| M12 | Gerät eintragen (Router, AVM, FRITZ!Box 7590) | Steht in der Liste unter „Geräte“ | |
| M13 | Programm eintragen (Browser, Mozilla, Firefox) | Steht in der Liste unter „Programme und Apps“ | |
| M14 | Beim Feld „Art“ tippen | Vorschläge erscheinen | |
| M15 | Eintrag öffnen, „Ich habe geprüft“ ohne neue Version | Prüfdatum ist heute, Verlauf: „Geprüft, alles aktuell“ | |
| M16 | „Ich habe geprüft“ mit neuer Version | Version ist geändert, Verlauf zeigt „Update eingespielt“ und alt → neu. Gab es zu dem Eintrag eine Warnung, ist sie damit erledigt (Leuchte nicht mehr rot) | |
| M17 | Angaben ändern und speichern | Änderung steht in der Liste | |
| M18 | Eintrag löschen: erst ohne Häkchen auf „Endgültig löschen“, dann mit Häkchen | Ohne Häkchen passiert nichts; mit Häkchen ist der Eintrag aus der Liste verschwunden | |
| M31 | Beim Eintragen im Feld „Hersteller“ nur Leerzeichen eingeben und speichern | Der Browser meldet „Bitte trag hier etwas ein.“, die anderen Eingaben bleiben stehen | |
| M46 | Programm „Firefox“ eintragen und bei „Auf welchem Gerät läuft es?“ den Laptop wählen | Seite von Firefox: Typenschild „Läuft auf: … Laptop“; Seite des Laptops: „Programme darauf: Mozilla Firefox“. Wird der Laptop gelöscht, bleibt Firefox ohne Zuordnung (F5) | |
| M47 | Nach einem täglichen Abruf (Meldungen gespeichert) einen neuen Eintrag anlegen, zu dem es eine Meldung gibt, z. B. „Mozilla Firefox“ | Nach dem Speichern sofort die Übersicht mit „Abgleich fertig: 1 neue Warnung“, ohne „Abgleich jetzt starten“ (F6) | |
| M34 | Zwei Einträge in zwei Tabs des Browsers öffnen | Jeder Tab zeigt Hersteller und Name des Eintrags im Titel, z. B. „AVM FRITZ!Box 7590 – Update-Manager“ | |

### Warnungen und Erinnerungen

| Nr. | Schritte | Erwartet | Ergebnis |
|---|---|---|---|
| M19 | Mit Eintrag „Mozilla Firefox“: „Abgleich jetzt starten“ | Hinweis „Abgleich fertig“ mit Zahl der neuen Warnungen; Überschrift „Firefox ist möglicherweise betroffen.“ (F7), Erklärung mit „So prüfst du es“, Platte „Als Nächstes“ mit Erklärung und Schritten | |
| M20 | Mit Eintrag „Unbekannt / Chrome“: Abgleich starten | Rückfrage „Betrifft dich das?“ | |
| M21 | Rückfrage mit „Nein“ beantworten, Abgleich erneut starten | Die Rückfrage kommt nicht wieder | |
| M22 | Rückfrage mit „Ja“ beantworten | Der Eintrag steht jetzt als Warnung (rote Leuchte) mit Schritten unter „Als Nächstes“ oder „Weitere Aufgaben“ | |
| M23 | Bei einer Warnung „Update ist eingespielt“ | Alle offenen Warnungen und Rückfragen zu diesem Eintrag verschwinden; die Leuchte des Eintrags und die der Wortmarke ändern sich; der Hinweis „Abgleich fertig …“ steht nicht mehr da | |
| M48 | Bei einer roten Warnung „Trifft nicht zu“ drücken | Warnung verschwindet, Leuchte wechselt, im Verlauf steht „Meldung betrifft dieses … nicht“; ein neuer Abgleich bringt dieselbe Meldung nicht wieder (F10) | |
| M49 | Einen Eintrag löschen, dann mit dem Zurück-Knopf (oder einem alten Link aus einer Mail) seine Seite öffnen | Weiter zur Liste, dort der Hinweis „Diesen Eintrag gibt es nicht mehr. Vielleicht wurde er gelöscht.“ (Benedicts N7) | |
| M24 | Neuer Eintrag ohne Prüfdatum | Leuchte in der Haushaltsleiste gelb schraffiert mit „fällig“; Eintrag steht als Aufgabe auf der Übersicht | |
| M25 | Leuchten bei: alles aktuell / Prüfung fällig / Warnung offen (F7) | Jeder Eintrag als Leuchte in der Haushaltsleiste: grün mit Haken / gelb schraffiert / rot mit „!“. Mit offenen Aufgaben stimmt der Satz „x von y … sind aktuell.“; ist alles aktuell, steht dort (ab zwei Einträgen) „Alle y Geräte und Programme sind auf dem neuesten Stand.“ Die Wortmarke zeigt die dringendste Leuchte | |
| M32 | In „Geräte und Programme“ einen Eintrag mit Warnung anklicken | Die Seite des Eintrags öffnet sich, oben der Hinweis „Für dieses … gibt es eine Warnung.“ mit Link „Zur Übersicht“; Ändern und Löschen sind möglich | |
| M35 | Am Handy (oder mit schmalem Fenster, 320 bis 375 px) auf der Startseite der Vorschau (`/vorschau`) „Übersicht mit vielen Einträgen“ öffnen, danach „Seite eines Geräts mit langem Namen“ | Beide Seiten lassen sich nicht seitlich schieben. Das lange Wort „Überwachungskamera“ bricht um, nichts ist abgeschnitten. Die Leiste der Übersicht zeigt 20 Leuchten ohne Namen | |
| M36 | Zwei Mitglieder haben die Übersicht mit derselben Rückfrage offen. Das erste antwortet „Nein“, danach drückt das zweite auf seiner alten Seite „Ja“ | Beim zweiten ändert sich nichts mehr an der Rückfrage: Die Übersicht lädt neu und zeigt den Stand von jetzt (die Rückfrage ist weg) | |

### Täglicher Abruf und E-Mail (erst nach dem Deployment)

| Nr. | Schritte | Erwartet | Ergebnis |
|---|---|---|---|
| M26 | `/api/cron/abgleich` ohne Passwort aufrufen | Antwort 401 „Nicht erlaubt“ | |
| M27 | Es gibt eine neue Warnung (vom Abruf selbst oder vorher über „Abgleich jetzt starten“ gefunden). Abruf mit `CRON_SECRET` auslösen | E-Mail an die zuständige Person. Ein zweiter Abruf schickt zur selben Warnung keine weitere | |
| M44 | Am selben Tag gibt es für ein Mitglied mehrere Punkte (z. B. Warnung zu Chrome, Prüfung von Chrome und Firefox fällig). Abruf auslösen | Genau eine Mail „Update-Manager: 1 Warnung und 1 Prüfung“: Chrome steht nur einmal, als Warnung (Benedicts N18), Firefox als Prüfung; ein zweiter Abruf am selben Tag schickt nichts mehr | |
| M52 | Sammelmail aus M44 öffnen | Bei der Warnung stehen „So prüfst du es“ und der Link „Meldung des BSI ansehen“, kein „Update einspielen“ ohne Prüfung (Benedicts N17) | |
| M28 | Abruf auslösen, Prüfung fällig | Erinnerungs-E-Mail, am nächsten Tag keine zweite | |
