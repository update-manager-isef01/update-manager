# Testfälle – Update-Manager

Spalte „Ergebnis“ beim Testen ausfüllen: bestanden / nicht bestanden, Datum, wer getestet hat.

## Automatische Tests

Start mit `npm test`. Stand 25.11.2026: 43 von 43 bestanden.

Die Abgleich-Tests nutzen echte Titel aus dem Bürger-CERT-Feed des BSI (abgerufen am 25.11.2026).

**Abgleich und Feed** (`src/lib/abgleich.test.ts`)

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
| A9 | Firefox am Computer passt nicht auf „Firefox für iOS“, „(iOS)“ oder „iOS“ |
| A10 | VLC am Computer passt nicht auf „VLC für Android“, VLC für Android schon |
| A11 | iPhone passt auf „Apple iOS, iPadOS und macOS“, aber nicht auf „Firefox für iOS“ |
| A12 | MacBook passt auf die macOS-Meldung |
| A13 | Samsung-Handy passt auf „Samsung Android“ und den Android Patchday, nicht auf „VLC für Android“ |
| A14 | Pixel passt auf „Pixel Patchday“ und „Google Android Pixel“ |
| A15 | Windows passt auf den Microsoft Patchday, Office auf Outlook und PowerPoint, nicht auf Edge |
| A16 | Synology-NAS passt auf „Synology DiskStation Manager“ |
| A17 | Dell-Laptop bekommt bei BIOS-Meldungen nur eine Rückfrage |
| A18 | „Google Chrome / Microsoft Edge“ trifft Chrome und Edge |
| A19 | Mehrere Meldungen zum selben Eintrag: nur die neueste zählt |
| A20 | Eine sichere Meldung schlägt eine neuere unsichere |
| A21 | Bürger-CERT-Feed wird gelesen: Kennung aus `<id>`, Datum, keine Risikostufe |
| A22 | Älterer Feed ohne `<id>`: Kennung aus dem Link, Risiko aus `<category>` |
| A23 | Kaputter Feed: leere Liste statt Absturz |
| A24 | Prüfung fällig: nie geprüft oder Intervall abgelaufen |

**Übersicht und Sätze** (`src/lib/stand.test.ts`, 18 Tests): Reihenfolge der Leuchten, erledigte und ausgeblendete
Warnungen, Leuchte des Haushalts, leerer Haushalt, alles im grünen Bereich, Familie Berger wie im Entwurf, Einzahl und
Mehrzahl, Lagebericht, Reihenfolge der Aufgaben, nur eine Aufgabe je Eintrag (auch wenn sich über die Wochen mehrere
Meldungen gesammelt haben), Sätze zu Einträgen, Zahlwörter, bereinigte Titel, nächste Prüfung.

**Anleitungen** (`src/lib/anleitungen.test.ts`, 1 Test): „So geht’s beim …“ nur bei Arten, zu denen es passt.

**Probelauf mit dem echten Feed (25.11.2026, 100 Meldungen):** Ein Beispielhaushalt mit 19 Geräten und Programmen
bekam keinen Fehlalarm. iPhone, iPad, Mac, Galaxy, Pixel, Windows, Office, Chrome, Firefox, Photoshop, Synology und
UniFi bekamen je eine Meldung (die neueste), LibreOffice, 7-Zip und der Dell-Laptop je eine Rückfrage. FRITZ!Box,
Smart-TV, PlayStation und Drucker bekamen keine Meldung, weil das BSI dazu im Zeitraum nichts veröffentlicht hat.

## Tests zum Durchklicken

### Konto und Haushalt

| Nr. | Schritte | Erwartet | Ergebnis |
|---|---|---|---|
| M1 | Ohne Anmeldung `/dashboard` aufrufen | Weiterleitung auf die Anmeldeseite | |
| M2 | Mit neuer E-Mail-Adresse registrieren | Weiterleitung auf „Dein Haushalt“ | |
| M3 | Mit schon benutzter Adresse registrieren | Meldung „Mit dieser E-Mail-Adresse gibt es schon ein Konto.“ | |
| M4 | Mit falschem Passwort anmelden | Meldung „E-Mail oder Passwort stimmt nicht.“ | |
| M5 | Haushalt mit Namen anlegen | Weiterleitung auf die Übersicht | |
| M6 | Seite „Haushalt“ öffnen | Name, Einladungscode und man selbst als Verwalter | |
| M7 | Zweites Konto: mit dem Code beitreten | Zweites Konto steht in der Mitgliederliste | |
| M8 | Mit falschem Code beitreten | Meldung „Diesen Code gibt es nicht“ | |
| M9 | Drittes Konto mit eigenem Haushalt: Sieht es Daten des ersten Haushalts? | Nein, weder Mitglieder noch Geräte | |
| M10 | Abmelden | Weiterleitung auf die Anmeldeseite, `/dashboard` nicht mehr erreichbar | |

### Bestand und Aktualisierung

| Nr. | Schritte | Erwartet | Ergebnis |
|---|---|---|---|
| M11 | Übersicht ohne Einträge öffnen | Überschrift „Trag dein erstes Gerät ein.“, Knopf „Erstes Gerät eintragen“, leere Leiste und „So funktioniert's“ | |
| M12 | Gerät eintragen (Router, AVM, FRITZ!Box 7590) | Steht in der Liste unter „Geräte“ | |
| M13 | Programm eintragen (Browser, Mozilla, Firefox) | Steht in der Liste unter „Programme und Apps“ | |
| M14 | Beim Feld „Art“ tippen | Vorschläge erscheinen | |
| M15 | Eintrag öffnen, „Ich habe geprüft“ ohne neue Version | Prüfdatum ist heute, Verlauf: „Geprüft, alles aktuell“ | |
| M16 | „Ich habe geprüft“ mit neuer Version | Version ist geändert, Verlauf zeigt alt → neu | |
| M17 | Angaben ändern und speichern | Änderung steht in der Liste | |
| M18 | Eintrag löschen | Eintrag ist aus der Liste verschwunden | |

### Warnungen und Erinnerungen

| Nr. | Schritte | Erwartet | Ergebnis |
|---|---|---|---|
| M19 | Mit Eintrag „Mozilla Firefox“: „Abgleich jetzt starten“ | Hinweis „Abgleich fertig“ mit Zahl der neuen Warnungen; Überschrift „Firefox braucht ein Update.“, Platte „Als Nächstes“ mit Erklärung und Schritten | |
| M20 | Mit Eintrag „Unbekannt / Chrome“: Abgleich starten | Rückfrage „Betrifft dich das?“ | |
| M21 | Rückfrage mit „Nein“ beantworten, Abgleich erneut starten | Die Rückfrage kommt nicht wieder | |
| M22 | Rückfrage mit „Ja“ beantworten | Sie erscheint jetzt unter „Warnungen“ | |
| M23 | Bei einer Warnung „Update ist eingespielt“ | Alle offenen Warnungen und Rückfragen zu diesem Eintrag verschwinden, Ampel ändert sich | |
| M24 | Neuer Eintrag ohne Prüfdatum | Leuchte in der Haushaltsleiste gelb schraffiert mit „fällig“; Eintrag steht als Aufgabe auf der Übersicht | |
| M25 | Leuchten bei: alles aktuell / Prüfung fällig / Warnung offen (F7) | Jeder Eintrag als Leuchte in der Haushaltsleiste: grün mit Haken / gelb schraffiert / rot mit „!“; Satz „x von y … sind aktuell.“ stimmt; Wortmarke zeigt die dringendste Leuchte | |

### Täglicher Abruf und E-Mail (erst nach dem Deployment)

| Nr. | Schritte | Erwartet | Ergebnis |
|---|---|---|---|
| M26 | `/api/cron/abgleich` ohne Passwort aufrufen | Antwort 401 „Nicht erlaubt“ | |
| M27 | Abruf mit `CRON_SECRET` auslösen, neue Warnung vorhanden | E-Mail an die zuständige Person | |
| M28 | Abruf auslösen, Prüfung fällig | Erinnerungs-E-Mail, am nächsten Tag keine zweite | |
