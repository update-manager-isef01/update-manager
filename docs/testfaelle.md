# Testfälle – Update-Manager

Spalte „Ergebnis“ beim Testen ausfüllen: bestanden / nicht bestanden, Datum, wer getestet hat.

## Automatische Tests

Start mit `npm test`. Stand 15.11.2026: 9 von 9 bestanden.

| Nr. | Was wird geprüft |
|---|---|
| A1 | Produktname wird aus dem Titel einer BSI-Meldung geholt |
| A2 | Hersteller und Modell passen: sicherer Treffer |
| A3 | Nur das Modell passt: unsicherer Treffer (Rückfrage) |
| A4 | Nur der Hersteller passt: kein Treffer (kein Fehlalarm) |
| A5 | Teilwörter zählen nicht („Box“ passt nicht auf „Xbox“) |
| A6 | Leerer Bestand: keine Treffer, kein Fehler |
| A7 | BSI-Feed wird richtig gelesen |
| A8 | Kaputter Feed: leere Liste statt Absturz |
| A9 | Prüfung fällig: nie geprüft oder Intervall abgelaufen |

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
| M23 | Bei einer Warnung „Update ist eingespielt“ | Warnung verschwindet, Ampel ändert sich | |
| M24 | Neuer Eintrag ohne Prüfdatum | Leuchte in der Haushaltsleiste gelb schraffiert mit „fällig“; Eintrag steht als Aufgabe auf der Übersicht | |
| M25 | Leuchten bei: alles aktuell / Prüfung fällig / Warnung offen (F7) | Jeder Eintrag als Leuchte in der Haushaltsleiste: grün mit Haken / gelb schraffiert / rot mit „!“; Satz „x von y … sind aktuell.“ stimmt; Wortmarke zeigt die dringendste Leuchte | |

### Täglicher Abruf und E-Mail (erst nach dem Deployment)

| Nr. | Schritte | Erwartet | Ergebnis |
|---|---|---|---|
| M26 | `/api/cron/abgleich` ohne Passwort aufrufen | Antwort 401 „Nicht erlaubt“ | |
| M27 | Abruf mit `CRON_SECRET` auslösen, neue Warnung vorhanden | E-Mail an die zuständige Person | |
| M28 | Abruf auslösen, Prüfung fällig | Erinnerungs-E-Mail, am nächsten Tag keine zweite | |
