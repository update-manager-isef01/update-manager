# Testfälle – Update-Manager

Spalte „Ergebnis“ beim Testen ausfüllen: bestanden / nicht bestanden, Datum, wer getestet hat.

## Automatische Tests

Start mit `npm test`. Stand 08.12.2026: 83 von 83 bestanden.

Viele Titel in den Abgleich-Tests stammen aus dem Bürger-CERT-Feed des BSI (abgerufen am 25.11.2026). Die
Gegenbeispiele sind ausgedacht, zum Beispiel „Microsoft Xbox“, „Dell Chrome XPS“ oder „Foo & Bar“.

**Abgleich und Feed** (`src/lib/abgleich.test.ts`, 49 Tests)

| Nr. | Was wird geprüft |
|---|---|
| A1 | Produktname wird aus dem Titel geholt, mit und ohne Marken wie „[NEU]“ |
| A2 | Hersteller und Modell passen: Treffer (Rot, „möglicherweise betroffen“) |
| A3 | Erstes Wort des Modells und Hersteller passen: Treffer („FRITZ!Box“ aus „FRITZ!Box 7590“) |
| A4 | Nur das ganze Modell passt: Treffer nur, wenn der Titel mit dem Modell beginnt („WhatsApp“ von Meta); „LG Smart TV“ trifft „Samsung Smart TV“ nicht |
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
| A22 | Dell-Laptop ist bei BIOS-Meldungen möglicherweise betroffen (Rot) |
| A23 | „Google Chrome / Microsoft Edge“ trifft Chrome und Edge |
| A24 | Mehrere Meldungen zum selben Eintrag: nur die neueste zählt |
| A25 | Zwei Meldungen zum Dell-Laptop: die neueste zählt |
| A26 | Bürger-CERT-Feed wird gelesen: Kennung aus `<id>`, Datum, keine Risikostufe |
| A27 | Älterer Feed ohne `<id>`: Kennung aus dem Link, Risiko aus `<category>` |
| A28 | Kaputter Feed: leere Liste statt Absturz |
| A29 | Nur Meldungen mit https-Link zählen |
| A30 | Nur Adressen des BSI gelten als „Meldung des BSI“ |
| A31 | Titel in CDATA und Zeichen-Nummern, die es nicht gibt |
| A32 | Prüfung fällig: nie geprüft oder Intervall abgelaufen |
| A33 | Alle Treffer sind Rot, es gibt keine unsicheren Treffer (blaue Rückfrage) mehr (F7) |
| A34 | Anderes Modell derselben Reihe: kein Treffer (FRITZ!Box 7490 bei 7590, Galaxy Watch bei Galaxy S23, Pixel Watch, Echo Show bei Echo Dot, Windows Server bei Windows 11) (Q5) |
| A35 | Dieselbe Reihe ohne Modellnummer, mit eigenem Modell oder in einer Aufzählung: Treffer („AVM FRITZ!Box, FRITZ!Repeater“, „Galaxy S23 Ultra“) |
| A36 | Hersteller mit Zusatz oder anderer Schreibweise: „Mozilla Foundation“, „Google LLC“, „Apple Inc.“, „Hewlett-Packard“ (= HP) |
| A37 | Office passt nicht auf „Outlook für Android“ oder „Word für iOS“ (Q5) |
| A38 | Edge und EdgeRouter (auch „Edge Router“), Office und LibreOffice werden nicht verwechselt |
| A39 | Eigenes Modell hinten in einer Aufzählung: Treffer („AVM FRITZ!Box 7490 und 7590“ bei 7590, „Microsoft Windows 10 und 11“ bei Windows 11); fehlt es, kein Treffer (Benedicts N20) |
| A40 | Titel nennt ein bestimmtes Modell: Die Nummer entscheidet, Zusätze wie „Pro“ oder „Ultra“ nicht. „Apple iPhone 15 Pro“ trifft das iPhone 16 Pro nicht, ebenso Pixel 9 Pro / Pixel 8 Pro und Galaxy S24 Ultra / S23 Ultra; „Apple iPhone 16“ und „iPhone 15 Pro und 16 Pro“ treffen (Benedicts N21, Q5) |
| A41 | Ein Wort zwischen Reihe und Nummer ändert nichts: „Echo Dot 4“ trifft Echo Dot 5 nicht, „Galaxy Tab S8“ nicht das Tab S9, „Windows Server 2022“ nicht Server 2019, „Surface Laptop Go 3“ nicht das Surface Pro 9. Schwesterreihen in beide Richtungen („Galaxy Z Fold 5“ / Galaxy S23, „Galaxy S9“ / Galaxy Tab S9). „5G“ ist keine Modellnummer |
| A42 | Eintrag ohne Modellnummer: Der Zusatz muss passen („MacBook Pro 14“ trifft MacBook Air nicht, „MacBook Air M2“ schon). Eintrag nur „FRITZ!Box“ oder „Fritz Box“: jedes Modell der Reihe trifft. Zusatz ohne Nummer im Titel („Windows Kernel“, „Firefox ESR“): Treffer |
| A43 | Titel ohne Hersteller nennt nur das Produkt („VLC“, „LibreOffice“, „GIMP“, „7-Zip“, „ClamAV und …“): Das erste Wort des Namens reicht, auch bei „VLC media player“ oder „LibreOffice 7.6“. Steht mehr dahinter („Open WebUI“ bei „Open Office“) oder ein Hersteller davor („Mozilla Firefox“ bei Firefox von „Unbekannt“), kein Treffer; „VLC für Android“ trifft das Programm am Computer nicht (Q5) |
| A44 | Firefox für iOS (im Namen oder als App auf dem iPhone, F5) bekommt „Mozilla Firefox für iOS“, nicht die Meldung zu Firefox am Computer; Firefox auf dem Laptop umgekehrt nur die Meldung zum Computer (Benedicts N24, Q5) |
| A45 | VLC auf dem Android-Handy (oder „VLC für Android“) bekommt „VLC für Android“, VLC am Computer nur „VLC“ (N24) |
| A46 | Nennt das BSI zu einem Programm keine eigene Meldung für iOS oder Android (WhatsApp), gilt die Meldung ohne Plattform auch auf dem iPhone. Das iPhone selbst bekommt die Meldungen zu Firefox nicht (N24) |
| A47 | „Vigor 2960“ und „Vigor2960“ sind dasselbe Modell: beide treffen „DrayTek Vigor2960“, „DrayTek Vigor 2960“ und die Meldung zur Reihe „DrayTek Vigor“; „Vigor 2860“ trifft in keiner Schreibweise (Benedicts N23, Q5) |
| A48 | Vigor 2960 bekommt die neuere Meldung zum Modell (WID-TW-2026-0375), nicht die ältere zur Reihe (WID-TW-2026-0326) (N23) |
| A49 | Kurze Vorsilbe gehört zur Nummer: „Galaxy S 23“ wie „S23“, „DS 220+“ wie „DS220+“, „Archer AX 55“ in „AX21 und AX55“; „A23“ trifft „S23“ nicht, „Note 2“ nicht „Note 20“. Aufzählung „Note 20 und Note 10“ trifft Note 10, nicht Note 9 (N23) |

**Übersicht und Sätze** (`src/lib/stand.test.ts`, 18 Tests): Reihenfolge der Leuchten (Rot vor Gelb vor Grün, jede offene
Warnung ist Rot, F7), erledigte und ausgeblendete Warnungen, Leuchte des Haushalts, leerer Haushalt, alles im grünen Bereich, Familie Berger wie im Entwurf, Einzahl und
Mehrzahl, Lagebericht, Reihenfolge der Aufgaben, nur eine Aufgabe je Eintrag (auch wenn sich über die Wochen mehrere
Meldungen gesammelt haben), Sätze zu Einträgen, Zahlwörter, bereinigte Titel, nächste Prüfung.

**Datum** (`src/lib/status.test.ts`, 3 Tests): „Heute“ ist der Tag in Deutschland, auch kurz nach Mitternacht und in
der Sommerzeit; Tage zwischen zwei Daten; Datum zum Lesen, im Verlauf in deutscher Zeit.

**Anleitungen** (`src/lib/anleitungen.test.ts`, 4 Tests): „So geht’s beim …“ nur bei Arten, zu denen es passt, auch
klein getippt; die Schritte passen zur Art (App im Store, Programm im Menü, Gerät in den Einstellungen).
Sicherheitstipps je Gerätetyp (F13): Der Router bekommt „Standardpasswort ändern“ wie im Beispiel aus MS 1; jede Art
aus dem Formular hat eigene Tipps (zwei bis drei), andere Arten bekommen allgemeine Tipps für Geräte oder Programme.

**Rückmeldungen** (`src/lib/meldungen.test.ts`, 2 Tests): Bekannte Kürzel werden zu Sätzen; unbekannte Kürzel in der
Adresse (auch „constructor“) ergeben keine Rückmeldung.

**Sammelmail (F8)** (`src/lib/sammeln.test.ts`, 4 Tests): Mehrere Punkte an einem Tag landen pro Person in einer
Liste, Warnungen zuerst. Die zuständige Person bekommt ihre Punkte allein; gibt es sie nicht mehr, geht der Punkt an
alle. Ohne Punkte keine Mail.

**E-Mails** (`src/lib/mail.test.ts`, 3 Tests): Die HTML-Vorlage zeigt Text nur als Text (kein eingeschleustes HTML) und setzt nur https-Links. Der Name eines Eintrags in E-Mails: normale Namen bleiben, wie sie
sind; Links, Zeilenumbrüche und lange Texte kommen nicht durch.

**Probelauf mit dem echten Feed (25.11.2026, 100 Meldungen):** Ein Beispielhaushalt mit 25 Geräten und Programmen
bekam keinen Fehlalarm. Firefox, Chrome, iPhone, iPad, MacBook, Galaxy, Pixel, Windows 11, Microsoft 365, Photoshop
und Synology bekamen je eine Warnung (die neueste Meldung), LibreOffice, 7-Zip und der Dell-Laptop je eine Rückfrage
(seit 01.12.2026 gibt es keine Rückfragen mehr, diese drei wären heute Warnungen).
„iTunes für Windows“ und ein „Office Jet“-Drucker bekamen zu Recht nichts. „Open Office“ bekam ebenfalls nichts;
das war falsch gewertet, siehe Probelauf vom 08.12.2026. FRITZ!Box, Smart-TV,
PlayStation und Drucker bekamen keine Meldung, weil das BSI dazu im Zeitraum nichts veröffentlicht hat.

**Probelauf mit dem echten Feed (03.12.2026, 230 Titel aus den Feeds des BSI):** 58 typische Geräte und Programme,
vom „iPhone 16 Pro“ bis „LibreOffice“. Kein Eintrag bekam die Meldung eines fremden Produkts. Die Modellprüfung
(A40 bis A42) ändert bei den echten Titeln nichts, weil das BSI Produkte wie „Apple iOS“ nennt und keine
Gerätemodelle. Deshalb gibt es keine Produktdatenbank (siehe README, „Bekannte Grenzen“).
Abweichung (am selben Tag behoben, A43): Nannte der Titel keinen Hersteller („VLC“, „LibreOffice“, „GIMP“, „7-Zip“)
und stand im Eintrag mehr als der Produktname („VLC media player“, „LibreOffice 7.6“), gab es keinen Treffer.
Nach der Korrektur bekommen diese Einträge ihre Meldungen (9 Treffer mehr im Probelauf), kein Fehlalarm kam dazu.

**Probelauf mit dem echten Feed (08.12.2026, 238 Titel, Benedicts N23 und N24):** dieselben Einträge wie am 03.12.,
dazu DrayTek-Router in beiden Schreibweisen und Programme auf iPhone, Android-Handy und Laptop (F5). Kein neuer
Fehlalarm. Neu richtig: „Vigor 2960“ bekommt „DrayTek Vigor2960“ (WID-TW-2026-0375) statt der älteren Meldung zur Reihe
(0326). „Firefox für iOS“ und Firefox auf dem iPhone bekommen „Mozilla Firefox für iOS“ (0351) statt der Meldung zu
Firefox am Computer (0380). VLC auf dem Android-Handy bekommt „VLC für Android“. „Open Office“ bekommt jetzt die
Meldungen zu „Apache OpenOffice“, die es schon am 25.11. gab: Das BSI schreibt den Namen zusammen.
Grenze: Nennt das BSI keine eigene Meldung für iOS oder Android (Firefox auf dem Android-Handy, Chrome oder VLC auf dem
iPhone), gilt die Meldung ohne Plattform weiter („möglicherweise betroffen“). Bei einer App ohne zugeordnetes Gerät kennt
die App die Plattform nicht; sie zählt wie ein Programm am Computer.
Schon gespeicherte Warnungen bleiben stehen. Vor dem erneuten Test von B18 und B19 die betroffenen Einträge löschen und
neu anlegen.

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
| M38 | Als Verwalter mit weiteren Mitgliedern auf „Haushalt“ unter „Verwaltung abgeben“ ein Mitglied wählen und abgeben | Hinweis „Erledigt. Jetzt verwaltet die andere Person den Haushalt.“; in der Mitgliederliste verwaltet jetzt das andere Mitglied den Haushalt | |
| M39 | Als Verwalter mit weiteren Mitgliedern „Konto löschen“ ansehen | Kein Knopf, nur der Satz „Du verwaltest diesen Haushalt. Gib zuerst die Verwaltung an ein anderes Mitglied ab …“ | |
| M40 | Als Mitglied (nicht Admin) „Konto löschen“ ohne Häkchen drücken, dann mit Häkchen | Ohne Häkchen verlangt der Browser das Kästchen. Mit Häkchen: Anmeldeseite mit „Dein Konto ist gelöscht.“; Anmelden mit den alten Daten klappt nicht; bei den anderen fehlt das Mitglied in der Liste, Haushalt und Einträge sind noch da, Einträge mit dieser Zuständigkeit stehen auf „alle“ | |
| M41 | Als einziges Mitglied (Admin) „Konto löschen“ mit Häkchen | Anmeldeseite mit „Dein Konto ist gelöscht.“; Haushalt, Einträge, Verlauf und Warnungen sind in der Datenbank weg | |
| M42 | Als Admin „Haushalt löschen“ mit Häkchen | Weiter zu „Haushalt einrichten“; alle Mitglieder landen beim nächsten Aufruf dort; Einträge, Verlauf, Warnungen und Einladungscode sind weg; die Konten gibt es noch | |
| M50 | Neues Konto ohne Haushalt: auf „Haushalt einrichten“ unten „Konto endgültig löschen“ ohne Häkchen drücken, dann mit Häkchen | Ohne Häkchen meldet das Formular das Pflichtfeld, nichts passiert; mit Häkchen Anmeldeseite mit „Dein Konto ist gelöscht.“, Anmelden mit diesem Konto geht nicht mehr (Benedicts N16) | |
| M55 | Auf „Haushalt“ den Anzeigenamen ändern, dann „Haushalt löschen“ und einen neuen Haushalt anlegen | Im neuen Haushalt steht der geänderte Name, nicht der aus der Registrierung (F1) | |
| M56 | Laptop anlegen, Firefox mit „Läuft auf: Laptop“ anlegen, dann den Laptop auf „Ein Programm oder eine App“ umstellen | Bei Firefox steht „Läuft auf: Keinem Gerät zugeordnet“, der Laptop ist nicht mehr zugeordnet (F5) | |
| M57 | Als Verwalter „Haushalt löschen“ | Weiter zu „Haushalt einrichten“ mit dem Hinweis „Der Haushalt ist gelöscht, mit allen Einträgen.“ | |
| M51 | /datenschutz öffnen | Abschnitt „Kontakt“ mit einer E-Mail-Adresse für Auskunft und Löschung und dem Satz, dass sich Konto und Haushalt auch selbst löschen lassen (Benedicts N15) | |
| M43 | Fuß einer beliebigen Seite: „Datenschutz“; außerdem der Link unter „Konto anlegen“ | Seite „Datenschutz.“ mit gespeicherten Daten, Speicherorten (Supabase und Vercel Frankfurt, Resend Versand über Irland), dem Hinweis auf die Verarbeitung in den USA bei Vercel und Resend mit Grundlage (Data Privacy Framework, bei Resend auch Standardvertragsklauseln; Benedicts N22), Löschen und Rechten | |
| M45 | „Konto anlegen“ mit Namen „Paula“, bestätigen, Haushalt anlegen (oder beitreten) | Auf „Haushalt“ steht „Paula (du)“ statt „Mitglied“ (F1) | |

### Bestand und Aktualisierung

| Nr. | Schritte | Erwartet | Ergebnis |
|---|---|---|---|
| M11 | Übersicht ohne Einträge öffnen | Überschrift „Trag dein erstes Gerät ein.“, Knopf „Erstes Gerät eintragen“, leere Leiste und „So funktioniert's“ | |
| M12 | Gerät eintragen (Router, AVM, FRITZ!Box 7590) | Steht in der Liste unter „Geräte“ | |
| M13 | Programm eintragen (Browser, Mozilla, Firefox) | Steht in der Liste unter „Programme und Apps“ | |
| M14 | Beim Feld „Art“ tippen | Vorschläge erscheinen | |
| M15 | Eintrag öffnen, „Ich habe geprüft“ ohne neue Version | Prüfdatum ist heute, Verlauf: „Geprüft, alles aktuell“ | |
| M16 | „Ich habe geprüft“ mit neuer Version | Version ist geändert, Verlauf zeigt „Update eingespielt“ und alt → neu. Eine offene Warnung bleibt rot, solange das Häkchen „Die Warnung ist damit erledigt“ nicht gesetzt ist (F7) | |
| M17 | Angaben ändern und speichern | Änderung steht in der Liste | |
| M18 | Eintrag löschen: erst ohne Häkchen auf „Endgültig löschen“, dann mit Häkchen | Ohne Häkchen passiert nichts; mit Häkchen ist der Eintrag aus der Liste verschwunden | |
| M31 | Beim Eintragen im Feld „Hersteller“ nur Leerzeichen eingeben und speichern | Der Browser meldet „Bitte trag hier etwas ein.“, die anderen Eingaben bleiben stehen | |
| M46 | Programm „Firefox“ eintragen und bei „Auf welchem Gerät läuft es?“ den Laptop wählen | Seite von Firefox: Typenschild „Läuft auf: … Laptop“; Seite des Laptops: „Programme darauf: Mozilla Firefox“. Wird der Laptop gelöscht, bleibt Firefox ohne Zuordnung (F5) | |
| M47 | Nach einem täglichen Abruf (Meldungen gespeichert) einen neuen Eintrag anlegen, zu dem es eine Meldung gibt, z. B. „Mozilla Firefox“ | Nach dem Speichern sofort die Übersicht mit „Abgleich fertig: 1 neue Warnung“, ohne „Abgleich jetzt starten“ (F6) | |
| M59 | Seite eines Routers öffnen, danach die Seite eines Handys, eines Browsers und einer Spielkonsole | Unter dem Typenschild steht „Sicherheitstipps für Router“ mit drei Tipps, der erste: „Ändere das Standardpasswort des Routers. Nimm ein eigenes, langes Passwort.“ Beim Handy steht „Sicherheitstipps für Handys und Tablets“, beim Browser „Sicherheitstipps für Browser“, bei der Spielkonsole „Sicherheitstipps für Geräte“, jeweils mit anderen Tipps (F13) | |
| M34 | Zwei Einträge in zwei Tabs des Browsers öffnen | Jeder Tab zeigt Hersteller und Name des Eintrags im Titel, z. B. „AVM FRITZ!Box 7590 – Update-Manager“ | |

### Warnungen und Erinnerungen

| Nr. | Schritte | Erwartet | Ergebnis |
|---|---|---|---|
| M19 | Mit Eintrag „Mozilla Firefox“: „Abgleich jetzt starten“ | Hinweis „Abgleich fertig“ mit Zahl der neuen Warnungen; Überschrift „Firefox ist möglicherweise betroffen.“ (F7), Erklärung mit „So prüfst du es“, Platte „Als Nächstes“ mit Erklärung und Schritten | |
| M20 | Nach einem Abgleich die Haushaltsleiste und die Legende auf der Startseite ansehen | Es gibt nur Grün („nichts offen“), Gelb („fällig“) und Rot („Warnung“), keine blaue „Rückfrage“ mehr (F7) | |
| M21 | entfällt seit 01.12.2026 (keine Rückfragen mehr, siehe M20) | | |
| M22 | entfällt seit 01.12.2026 (keine Rückfragen mehr, siehe M20) | | |
| M23 | Bei einer Warnung „Update ist eingespielt“ | Hinweis „Erledigt. Die Warnung ist geschlossen, die Prüfung ist eingetragen.“; alle offenen Warnungen zu diesem Eintrag verschwinden; die Leuchte des Eintrags und die der Wortmarke ändern sich; der Hinweis „Abgleich fertig …“ steht nicht mehr da | |
| M48 | Bei einer roten Warnung „Trifft nicht zu“ drücken | Hinweis „Notiert: Die Meldung betrifft diesen Eintrag nicht …“; Warnung verschwindet, die Leuchte wird grün (nicht gelb, das Prüfdatum ist heute); im Verlauf steht „Meldung betrifft dieses … nicht“; ein neuer Abgleich bringt dieselbe Meldung nicht wieder (F10) | |
| M49 | Einen Eintrag löschen, dann mit dem Zurück-Knopf (oder einem alten Link aus einer Mail) seine Seite öffnen | Weiter zur Liste, dort der Hinweis „Diesen Eintrag gibt es nicht mehr. Vielleicht wurde er gelöscht.“ (Benedicts N7) | |
| M24 | Neuer Eintrag ohne Prüfdatum | Leuchte in der Haushaltsleiste gelb schraffiert mit „fällig“; Eintrag steht als Aufgabe auf der Übersicht | |
| M25 | Leuchten bei: nichts offen / Prüfung fällig / Warnung offen (F7) | Jeder Eintrag als Leuchte in der Haushaltsleiste: grün mit Haken / gelb schraffiert / rot mit „!“. Unter der Leiste steht immer der Satz „Grün heißt: …“ mit beiden Teilen (keine neueste Version garantiert, Meldung kann nicht zugeordnet sein). Mit offenen Aufgaben steht „x von y Geräten und Programmen ohne offenen Sicherheitshinweis.“ (F14) | |
| M32 | In „Geräte und Programme“ einen Eintrag mit Warnung anklicken | Die Seite des Eintrags öffnet sich, oben der Hinweis „Für dieses … gibt es eine Warnung.“ mit Link „Zur Übersicht“; Ändern und Löschen sind möglich | |
| M35 | Am Handy (oder mit schmalem Fenster, 320 bis 375 px) auf der Startseite der Vorschau (`/vorschau`) „Übersicht mit vielen Einträgen“ öffnen, danach „Seite eines Geräts mit langem Namen“ | Beide Seiten lassen sich nicht seitlich schieben. Das lange Wort „Überwachungskamera“ bricht um, nichts ist abgeschnitten. Die Leiste der Übersicht zeigt 20 Leuchten ohne Namen | |
| M36 | Zwei Mitglieder haben die Übersicht mit derselben Warnung offen. Das erste drückt „Trifft nicht zu“, danach drückt das zweite auf seiner alten Seite „Update ist eingespielt“ | Beim zweiten ändert sich nichts mehr an der Warnung: Die Übersicht lädt neu und zeigt den Stand von jetzt (die Warnung ist weg) | |

### Täglicher Abruf und E-Mail (erst nach dem Deployment)

| Nr. | Schritte | Erwartet | Ergebnis |
|---|---|---|---|
| M26 | `/api/cron/abgleich` ohne Passwort aufrufen | Antwort 401 „Nicht erlaubt“ | |
| M27 | Es gibt eine neue Warnung (vom Abruf selbst oder vorher über „Abgleich jetzt starten“ gefunden). Abruf mit `CRON_SECRET` auslösen | E-Mail an die zuständige Person. Ein zweiter Abruf schickt zur selben Warnung keine weitere | |
| M44 | Am selben Tag gibt es für ein Mitglied mehrere Punkte (z. B. Warnung zu Chrome, Prüfung von Chrome und Firefox fällig). Abruf auslösen | Genau eine Mail „Update-Manager: 1 Warnung und 1 Prüfung“: Chrome steht nur einmal, als Warnung (Benedicts N18), Firefox als Prüfung; ein zweiter Abruf am selben Tag schickt nichts mehr | |
| M53 | Ein Mitglied hat heute schon eine Mail bekommen. Neuen Eintrag mit Treffer anlegen und den Abruf am selben Tag noch einmal auslösen | Keine zweite Mail an diese Person; die neue Warnung kommt mit dem Abruf am nächsten Tag (F8) | |
| M58 | Ein Eintrag hat eine neue Warnung und ist gleichzeitig zur Prüfung fällig. Abruf auslösen, am nächsten Tag noch einmal | Am ersten Tag eine Mail mit der Warnung; am nächsten Tag keine Erinnerung zu diesem Eintrag (Benedicts N19) | |
| M54 | Warn- oder Sammelmail zu einem Eintrag mit Version (z. B. Firefox 120) öffnen | In der Mail steht „Bei dir eingetragen: Version 120.“ (F6) | |
| M52 | Sammelmail aus M44 öffnen | Bei der Warnung stehen „So prüfst du es“ und der Link „Meldung des BSI ansehen“, kein „Update einspielen“ ohne Prüfung (Benedicts N17) | |
| M28 | Abruf auslösen, Prüfung fällig | Erinnerungs-E-Mail, am nächsten Tag keine zweite | |

### Erreichbarkeit und Abgleich (Q4, Q5)

| Nr. | Schritte | Erwartet | Ergebnis |
|---|---|---|---|
| B15 | Ohne Anmeldung und ohne Installation die Live-Adresse mit https aufrufen, dann dieselbe Adresse mit http, Zertifikat im Browser ansehen | Anwendung ist öffentlich über HTTPS und ohne zusätzliche Installation erreichbar; http wird auf https umgeleitet (Q4) | |
| B16 | Mit neuer Adresse registrieren, vor dem Klick auf den Bestätigungslink anmelden, dann Link öffnen und anmelden. Danach mit jedem Tutor-Testkonto anmelden und auf „Haushalt“ die Rolle ansehen | Registrierung und Anmeldung funktionieren. Unbestätigte Konten erhalten keinen Zugang. Bereitgestellte Testkonten sind funktionsfähig, Rolle wie in der Liste (Q4) | |
| B17 | Testkonto mit einem Eintrag mit Warnung und einem mit fälliger Prüfung: Bestätigungsmail aus B16 und den täglichen Abruf abwarten | Bestätigungsmails, Sicherheitswarnungen und Erinnerungen werden empfangen (Q4) | |
| B18 | Kurz vor dem Test echte Meldungen aus dem Bürger-CERT-Feed auswählen, passende Einträge anlegen (auch eine Meldung ohne Hersteller, z. B. VLC oder LibreOffice), Abgleich starten. Je Variante Meldung, Eintrag und Ergebnis notieren | Reale BSI-Sicherheitshinweise werden den passenden Geräten und Programmen korrekt zugeordnet (Q5) | |
| B19 | Wie B18, dazu Einträge, die nicht passen dürfen: anderes Modell derselben Reihe, anderes Produkt desselben Herstellers, andere Plattform (z. B. iPhone 15 Pro / 16 Pro, Edge / Office, Firefox am Computer / Firefox für iOS) | Sicherheitshinweise zu anderen Herstellern, Produkten oder Modellen werden nicht fälschlicherweise zugeordnet (Q5) | |
| B20 | Festgelegte Beispiele mit unklarer Zuordnung (Meldung nennt nur die Produktreihe oder mehrere Produkte), Abgleich starten, jeden Treffer mit Modell und Version vergleichen | Uneindeutige Treffer werden anhand festgelegter Beispiele untersucht, bewertet und dokumentiert: richtig, zu weit oder falsch, mit Begründung (Q5) | |
