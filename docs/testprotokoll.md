# Testprotokoll – Update-Manager (Stand 14.12.2026)

> Veröffentlichte Fassung des Testprotokolls nach den Abschlusstests (Testläufe 48 bis 50, finaler Code-Stand `b39908f`).
> Interne Arbeitsnotizen (Planung, Testdaten, Planung des Mail-Tests) sind nicht enthalten. Verweise auf Anleitungen
> und Notizdateien wie `q5-testplan.md` beziehen sich auf interne QA-Unterlagen, die nicht im Repository liegen.

Grundlage: Testfälle in `docs/testfaelle.md` (M1–M59, von Wesam; M38–M49 seit 29./30.11., M50–M59 bis 07.12.) und ergänzende Testfälle B1–B20 (Benedict, B15–B20 für Q4 und Q5 seit 07.12.).
Getestet wird die Live-App, wenn nicht anders angegeben: bis 26.11. mittags https://update-manager-rho.vercel.app,
danach https://app.update-manager-haushalt.com (die alte Adresse läuft weiter, gleicher Build).
Jeder Testlauf bekommt das echte Datum. Ergebnis: **bestanden**, **teilweise** (einzelne Prüfschritte sind durchgeführt und
erfüllt, weitere Prüfschritte oder Varianten stehen noch aus; was aussteht, steht in der Bemerkung), **nicht bestanden**
(mindestens ein verbindliches Kriterium ist nicht erfüllt oder das Verhalten weicht vom Soll ab),
**offen** (noch nicht getestet) oder **nicht umgesetzt** (Funktion fehlt noch, laut Wesam bekannt).

**Was gilt:** Maßgeblich sind die Übersicht (Abschnitt „Übersicht“) und die Tabelle „Stand der Befunde“. Die Testläufe
unten sind der Verlauf und bleiben unverändert. Ältere Angaben, die durch spätere Tests überholt sind, tragen den
Zusatz „(überholt, …)“ mit Verweis auf den neueren Stand.

(überholt, siehe Stand 30.11. darunter) Stand der Entwicklung laut Wesam (26.11.2026): App online, im Großen und
Ganzen fertig. Offen sind noch die Muss-Anforderungen F1, F5, F6, F7/F10, F8 und F11.

Stand 30.11.2026 (Wesam, Chat 00:28, und Commits `705efd5`, `c79da7a` vom 29.11. abends, `eb8c87c` vom 30.11.):
F1, F5, F6, F7/F10, F8, F11 und die Datenschutzseite sind umgesetzt, N7 ist behoben. Seit 29.11. ist das Repository
öffentlich, und jeder Push auf `main` geht automatisch live. Die neuen Funktionen sind noch nicht getestet
(Testfälle M38–M49, siehe Testläufe 17 bis 23). Nachtrag 30.11., 10:46: N15 und N16 behoben
(Commit `9945d7d`, Testfälle M50 und M51).

## Übersicht

Stand: 14.12.2026 nach Testlauf 50 (Abschlusstests am finalen Stand `b39908f`, Testlauf 48 bis 50). Insgesamt **77 Testfälle**: M1–M59 ohne M21 und M22, die seit `764d8de` entfallen
(keine Rückfragen mehr), dazu B1–B20. M58 ist neu seit `20291b2` (N19), M59 seit `22bae2e` (F13). B15–B20 (Q4 und Q5) sind seit 07.12.
festgelegt und alle gelaufen (B16 Teil 2 am 12.12., Testlauf 47).
- Bestanden: 77.
- Teilweise: 0. B16 ist seit 12.12. bestanden (Tutor-Testkonten, Testlauf 47).
- Offen: 0. M53 ist seit 10.12. bestanden, B17 seit 09.12.
- Nicht bestanden: 0. B18 und B19 sind seit dem Nachtest am 08.12. bestanden (N23, N24 behoben).
N9 (Spam, R10) ist seit 02.12. akzeptiert. Die Einrichtung ist vollständig (SPF, DKIM, DMARC, eigene Domain, Spam-Hinweise in der App). Ob Postfächer die Mails als Spam einstufen, liegt nicht in der Hand des Teams. Der Ordner wird nicht mehr protokolliert.
Offene Befunde: keine. N1–N8, N10–N12 und N14–N24 sind behoben und nachgetestet, N9 ist akzeptiert, N13
zurückgezogen. Zuletzt erledigt: N22 (Datenschutzerklärung, `c52015a`, live nachgetestet am 08.12., Testlauf 38).

### Konto und Haushalt

| Nr. | Was | Anf. | Ergebnis | Datum | Bemerkung |
|---|---|---|---|---|---|
| M1 | `/dashboard` ohne Anmeldung | F1 | bestanden | 26.11. | 307 nach `/anmelden`, auch `/bestand`, `/haushalt` (Testlauf 1). **14.12.:** am finalen Stand wiederholt, bestanden (Testlauf 48) |
| M2 | Registrieren mit neuer Adresse | F1 | bestanden | 26.11. | von Benedict aus seiner eigenen Registrierung bestätigt (Bestätigungsmail, dann „Dein Haushalt“); Ablauf im Code nachvollzogen (Testlauf 4). Frischer Durchlauf durch ein Teammitglied am 27.11. bestanden, jetzt mit Knopf „Jetzt bestätigen“ (Testlauf 12) |
| M3 | Registrieren mit benutzter Adresse | F1 | bestanden | 26.11. | von Benedict selbst getestet: „Fast geschafft: Wir haben dir eine E-Mail geschickt …“ – „Confirm email“ ist also eingeschaltet (Testlauf 4). Nachtest N8 (26.11., Benedict): Nach dem Absenden erscheint der neue Zusatzsatz „Keine Mail da? Schau auch im Spam-Ordner nach. Vielleicht hast du schon ein Konto …“, N8 behoben (Testlauf 5) |
| M4 | Anmelden mit falschem Passwort | F1 | bestanden | 26.11. | von Benedict selbst getestet: „E-Mail oder Passwort stimmt nicht.“ (Testlauf 4) |
| M37 | Passwort vergessen, Link aus Mail | F1 | bestanden | 26.11. | von Benedict selbst getestet: Mail kam sofort (aber im Spam, Befund N9), neues Passwort gesetzt, Übersicht, zweiter Klick auf den Link: „abgelaufen“ (Testlauf 4) **14.12.:** Nachgefragt: Nach dem Zurücksetzen hat die Anmeldung mit dem neuen Passwort geklappt (laut Benedict). Passt dazu, dass er sich am selben Tag in Testlauf 5 wieder mit Konto A angemeldet hat |
| M5 | Haushalt anlegen | F2 | bestanden | 26.11. | von Benedict aus seiner eigenen Einrichtung bestätigt (danach Übersicht); im Code: `haushalt_anlegen`, dann `/dashboard` (Testlauf 4) |
| M6 | Seite „Haushalt“ | F2/F3 | bestanden | 26.11. | Name, Einladungscode, „Mitglied (du) – Verwaltet den Haushalt“ (Testlauf 3) |
| M7 | Beitritt per Code, drei Schreibweisen | F3 | bestanden | 27./30.11. | Variante „von der Seite Haushalt kopiert und eingefügt“ bestanden: Konto B ist Mitglied, beide Konten zeigen „2 Mitglieder“ (Testlauf 11). „Ohne Leerzeichen abgetippt“ bestanden (Wegwerf-Konto „Tom“, Testlauf 19). „Mit Leerzeichen getippt“ bestanden (Wegwerf-Konto, Testlauf 22). Passt zum Code: Die App und die Datenbankfunktion `haushalt_beitreten` entfernen alles außer Buchstaben und Ziffern und machen Großbuchstaben daraus |
| M8 | Falscher Code | F3 | bestanden | 26.11. | von Benedict mit seinem zweiten Konto (ohne Haushalt) getestet: Code „ABCD123“, Meldung, dass es diesen Code nicht gibt (Testlauf 6) |
| M9 | Fremder Haushalt sieht nichts | Q2 | bestanden | 27.11. | Ein Teammitglied mit eigenem Testhaushalt: auf Übersicht, Geräte und Haushalt nichts von Haushalt A (Testlauf 12) |
| M10 | Abmelden, dann „Zurück“ | F1 | bestanden | 26.11. | von Benedict selbst getestet: Anmeldeseite, keine Haushaltsdaten nach „Zurück“ (Testlauf 4) |
| M29 | Angemeldet `/` aufrufen | – | bestanden | 26.11. | Weiterleitung auf `/dashboard` (Testlauf 3) |
| M30 | Unbekannte Adresse `/abc` | – | bestanden | 26.11. | 404 mit „Diese Seite gibt es nicht.“ und „Zur Übersicht“ (Testlauf 1). **14.12.:** am finalen Stand wiederholt, bestanden (Testlauf 48) |
| M33 | Eigenen Namen ändern | F1 | bestanden | 10.12. | von Benedict selbst getestet: „Gespeichert.“, neuer Name in der Mitgliederliste, auch beim zweiten Speichern, Name nur aus Leerzeichen abgelehnt (Testlauf 4). Sprung nach oben zum Hinweis beim zweiten Speichern am iPhone nachgetestet (Testlauf 46) |
| M38 | Admin-Rolle übertragen | F11 | bestanden | 02.12. | Wegwerf-Konten: Paula überträgt an Tom, „Die Admin-Rolle ist übertragen.“, Tom verwaltet, „Haushalt löschen“ bei Paula weg (Testlauf 19) **02.12.:** Seit `764d8de` heißt es „Verwaltung abgeben“ mit neuem Hinweistext. Nachtest mit Wesams Testkonten bestanden: „Erledigt. Jetzt verwaltet die andere Person den Haushalt.“, das andere Mitglied verwaltet, beim alten Verwalter sind „Verwaltung abgeben“ und „Haushalt löschen“ weg (Testlauf 29) |
| M39 | Admin mit Mitgliedern: „Konto löschen“ | F11 | bestanden | 02.12. | Haushalt A (2 Mitglieder): unter „Konto löschen“ kein Knopf, nur „Du verwaltest diesen Haushalt. Übertrage zuerst die Admin-Rolle an ein anderes Mitglied, dann kannst du dein Konto löschen.“ (Testlauf 18) **02.12., neuer Text:** „Du verwaltest diesen Haushalt. Gib zuerst die Verwaltung an ein anderes Mitglied ab …“, kein Knopf (Testlauf 28). Ebenso beim neuen Verwalter nach „Verwaltung abgeben“ (Testlauf 29) |
| M40 | Mitglied löscht sein Konto | F11 | bestanden | 30.11. | Paula (jetzt Mitglied): ohne Häkchen verlangt der Browser das Kästchen; mit Häkchen „Dein Konto ist gelöscht.“, Anmelden klappt nicht mehr. Bei Tom: Paula fehlt, Haushalt und Testrouter da, Testrouter jetzt „Alle im Haushalt“ (Testlauf 19) |
| M41 | Einziges Mitglied (Admin) löscht Konto | F11 | bestanden | 30.11. | Oberfläche bestanden: Tom mit neuem „Testhaushalt 2“, Hinweis „Du bist das einzige Mitglied …“, mit Häkchen „Dein Konto ist gelöscht.“, Anmelden klappt nicht mehr (Testlauf 19). Offen war: Prüfung in der Datenbank durch Wesam, dass Haushalt, Einträge, Verlauf und Warnungen weg sind (laut Code ja, `delete from households` mit `on delete cascade`). Die Oberfläche allein belegt das nicht **Datenbank 30.11. (Wesam, 12:57):** keine Reste, alle drei Testhaushalte vollständig gelöscht, keine leeren Haushalte, keine verwaisten Einträge (Testlauf 23). |
| M42 | Admin löscht Haushalt | F11 | bestanden | 30.11. | Oberfläche bestanden: Tom löscht „Testhaushalt Löschen“, weiter zu „Haushalt einrichten“, alter Code gilt nicht mehr, Konto bleibt (neu anmelden klappt, landet bei „Haushalt einrichten“) (Testlauf 19). Mit zwei Mitgliedern bestanden: Nach „Haushalt löschen“ landen beide auf „Haushalt einrichten“, vom Gerät ist nichts mehr zu sehen (Testlauf 22). Offen war: Datenbank-Prüfung durch Wesam (Einträge, Verlauf, Warnungen weg). „Konto löschen“ ohne Haushalt seit 30.11. vorhanden (N16 behoben) **Datenbank 30.11. (Wesam, 12:57):** keine Reste, alle drei Testhaushalte vollständig gelöscht, keine leeren Haushalte, keine verwaisten Einträge (Testlauf 23). |
| M43 | Datenschutzseite | Q3 | bestanden | 08.12. | Seite „Datenschutz.“ mit gespeicherten Daten, Speicherorten (Supabase und Vercel Frankfurt, Resend EU/Irland), Löschen und Rechten. Link im Fuß (Anmelden, Registrieren) und im Formular „Konto anlegen“. Es fehlt eine Kontaktmöglichkeit (Befund N15) (Testlauf 17). (überholt: Kontakt seit 30.11. ergänzt, M51 bestanden) **08.12.:** Soll von Wesam an N22 angepasst (`c52015a`). Live: Die Seite nennt die Verarbeitung in den USA bei Vercel und Resend mit Grundlage (Data Privacy Framework, bei Resend auch Standardvertragsklauseln). Bestanden (Testlauf 38) |
| M45 | Name bei der Registrierung | F1 | bestanden | 30.11. | Registrierung mit „Paula“: auf „Haushalt“ steht „Paula (du)“ statt „Mitglied“; ebenso „Tom“ beim Beitritt (Testlauf 19) |

### Bestand und Aktualisierung

| Nr. | Was | Anf. | Ergebnis | Datum | Bemerkung |
|---|---|---|---|---|---|
| M11 | Leere Übersicht | F7 | bestanden | 10.12. | Neuer Haushalt eines Teammitglieds: „Trag dein erstes Gerät ein.“ und „Erstes Gerät eintragen“ (Testlauf 12). Leere Leiste und „So funktioniert's“ nachgetestet (Testlauf 46) |
| M12 | Gerät eintragen (FRITZ!Box) | F4 | bestanden | 26.11. | steht unter „Geräte“ (Testlauf 3) |
| M13 | Programm eintragen (Firefox) | F5 | bestanden | 26.11. | steht unter „Programme und Apps“; Zuordnung zu einem Gerät fehlt (F5, nicht umgesetzt). (überholt: Zuordnung seit 29.11. umgesetzt, M46 bestanden am 30.11.) |
| M14 | Vorschläge beim Feld „Art“ | F4 | bestanden | 26.11. | Vorschläge stehen schon vor dem Tippen als Tasten unter dem Feld |
| M15 | „Ich habe geprüft“ ohne neue Version | F10 | bestanden | 26.11. | „Danke! Die Prüfung ist eingetragen.“, Prüfdatum heute, Verlauf „Geprüft, alles aktuell“ |
| M16 | „Ich habe geprüft“ mit neuer Version | F10 | bestanden | 04.12. | Dell 1.20.0 → 1.21.0, Verlauf „Update eingespielt“, Warnung erledigt, nächste Prüfung 26.12. **02.12.:** Seit `764d8de` bleibt die Warnung rot, bis das Häkchen „Die Warnung ist damit erledigt“ gesetzt ist. Nachtest am 04.12. mit Mozilla Thunderbird **04.12.:** Ohne Häkchen: „Zuletzt geprüft am 04.12.2026“, Verlauf „Update eingespielt 140.0 → 141.0“, Thunderbird bleibt rot. Mit Häkchen: grün (Testlauf 35) |
| M17 | Angaben ändern | F4 | bestanden | 14.12. | „Chrome“ → „Chrome Beta“, steht so in der Liste. **14.12.:** „Aktualisiert sich von selbst“ und Erinnerung „Jede Woche“ geändert, beides wird angezeigt (Testlauf 49) |
| M18 | Eintrag löschen mit/ohne Häkchen | F4 | bestanden | 26.11. | ohne Häkchen verlangt der Browser das Kästchen; mit Häkchen „Der Eintrag wurde gelöscht.“ |
| M31 | Hersteller nur Leerzeichen | F4 | bestanden | 26.11. | nicht gespeichert, andere Eingaben bleiben. Anmerkung: Chrome zeigt zuerst „Deine Eingabe muss mit dem geforderten Format übereinstimmen.“, erst darunter „Bitte trag hier etwas ein.“ (Befund N3). Nachtest 26.11.: nur noch „Bitte trag hier etwas ein.“, N3 behoben (Testlauf 5) |
| M34 | Titel im Browser-Tab | – | bestanden | 26.11. | z. B. „Apple Iphone 16 Pro – Update-Manager“, „Dell XPS 13 – Update-Manager“ |
| M59 | Sicherheitstipps je Gerätetyp (neu, `22bae2e`) | F13 | bestanden | 08.12. | Neu seit 07.12. (F13, Kann). Erwartet: Router „Sicherheitstipps für Router“ mit drei Tipps, der erste „Ändere das Standardpasswort des Routers …“. Handy „… für Handys und Tablets“, Browser „… für Browser“, Spielkonsole „… für Geräte“, jeweils andere Tipps. Prüft Benedict im Nachtest nach `22bae2e` **08.12.:** Router, Handy, Browser und Spielkonsole zeigen die passenden Tipps (Testlauf 39) |
| M46 | Programm einem Gerät zuordnen | F5 | bestanden | 30.11. | Firefox → Dell XPS 13: Firefox „Läuft auf: Dell XPS 13“, Dell „Programme darauf: Mozilla Firefox“. Die Auswahl zeigt nur Geräte, beim Gerät selbst ohne sich selbst. Wegwerf-Gerät mit Thunderbird darauf gelöscht: Thunderbird bleibt, „Keinem Gerät zugeordnet“ (Testlauf 18) |
| M56 | Gerät wird Programm: zugeordnete Programme verlieren die Zuordnung (neu, `764d8de`) | F5 | bestanden | 02.12. | Beispiel Testlaptop mit Beispiel Testbrowser („Läuft auf: Testlaptop“), Testlaptop auf „Ein Programm oder eine App“ umgestellt: Beim Testbrowser steht „Läuft auf: Keinem Gerät zugeordnet“. Wesams Erwartung („kein ‚Läuft auf‘ mehr“) ist im Text ungenau, laut Code ist „Keinem Gerät zugeordnet“ richtig. Beide gelöscht (Testlauf 28) **07.12.:** Soll von Wesam angepasst (`c52015a`): „Läuft auf: Keinem Gerät zugeordnet“. Passt jetzt zum Ergebnis |
| M47 | Neuer Eintrag wird sofort geprüft | F6 | bestanden | 30.11. | „Microsoft Edge“ gespeichert → sofort Übersicht mit „Abgleich fertig: 1 neue Warnung.“ (WID-TW-2026-0377), ohne „Abgleich jetzt starten“. „Beispiel Thunderbird“ → „Abgleich fertig: 1 neue Frage.“ (WID-TW-2026-0380). Ohne Treffer weiter zur Liste mit „Gespeichert.“ (Testlauf 18) |

### Warnungen und Erinnerungen

| Nr. | Was | Anf. | Ergebnis | Datum | Bemerkung |
|---|---|---|---|---|---|
| M19 | „Abgleich jetzt starten“ mit Firefox | F6/F12 | bestanden | 26.11. | „Abgleich fertig: 1 neue Warnung und 1 neue Frage.“, „Firefox braucht ein Update.“, Schritte, Link zu WID-TW-2026-0380. Seit 29.11. (F7) neue Erwartung „… ist möglicherweise betroffen.“ mit „So prüfst du es“: live gesehen am 30.11. bei Chrome (Testlauf 18) |
| M20 | Rückfrage bei „Unbekannt / Chrome“ | F6 | bestanden | 02.12. | „Betrifft dich das?“ zu WID-TW-2026-0377 (Google Chrome / Microsoft Edge) **02.12., neue Fassung (`764d8de`):** Es gibt keine Rückfragen mehr. Leiste und Legende auf der Anmeldeseite zeigen nur „Nichts offen“, „Prüfung fällig“ und „Warnung“ (Testlauf 28) |
| M21 | Rückfrage „Nein“ | F10 | entfällt | 02.12. | erneuter Abgleich: „keine neuen Warnungen“, Rückfrage kommt nicht wieder. Kein Verlaufseintrag (Befund N1). Nachtest 26.11.: Verlauf „Meldung betrifft dieses Gerät nicht“, N1 behoben (Testlauf 5, siehe auch N11) **Seit `764d8de` entfällt der Fall**, weil es keine Rückfragen mehr gibt. Er wird nicht mehr mitgezählt |
| M22 | Rückfrage „Ja“ | F10 | entfällt | 02.12. | Dell XPS 13 (Rückfrage zu „Dell BIOS“) wird Warnung mit Schritten unter „Als Nächstes“ **Seit `764d8de` entfällt der Fall**, weil es keine Rückfragen mehr gibt. Er wird nicht mehr mitgezählt |
| M23 | „Update ist eingespielt“ | F10 | bestanden | 14.12. | Warnung weg, Leuchten und Wortmarke wechseln, „Abgleich fertig“ verschwindet. Aber: kein Verlauf, Prüfdatum bleibt „noch nie“, Eintrag danach „Prüfung fällig“ (Befund N1). Nachtest 26.11.: Verlauf „Update eingespielt“, zuletzt geprüft heute, Eintrag danach „aktuell“, N1 behoben (Testlauf 5) **02.12., neue Fassung:** LibreOffice (The Document Foundation) war nach dem Speichern sofort rot. „Update ist eingespielt“ zeigte „Erledigt. Die Warnung ist geschlossen, die Prüfung ist eingetragen.“, die Leuchte wurde grün. Danach gelöscht (Testlauf 28) **14.12.:** Auch bei einem Eintrag mit zwei offenen Warnungen schließt ein Klick beide (Testlauf 50) |
| M24 | Neuer Eintrag ohne Prüfdatum | F7/F9 | bestanden | 14.12. | gelb schraffiert mit „fällig“, Aufgabe auf der Übersicht. **14.12.:** Ein Eintrag wird auch nach Ablauf eines kürzeren Intervalls sofort fällig (Testlauf 49) |
| M25 | Leuchten und Satz „x von y …“ | F7/F14 | bestanden | 02.12. | „2 von 5 …“, „4 von 6 … sind aktuell.“; bei lauter Grün „Alles ist aktuell. Alle 2 Geräte und Programme sind auf dem neuesten Stand.“ Die Erwartung von M25 widerspricht F7, siehe B6. Seit Commit `69b534d` (26.11., 13:12) lautet der Satz „Für alle … gibt es keinen offenen Hinweis und keine fällige Prüfung.“ (laut Code, live noch nicht gesehen) **02.12., neue Fassung (F14):** „6 von 8 Geräten und Programmen ohne offenen Sicherheitshinweis. Zwei Prüfungen sind fällig.“ Darunter steht immer „Grün heißt: …“ mit beiden Teilen (Testlauf 28) |
| M32 | Eintrag mit Warnung öffnen | F7 | bestanden | 26.11. | „Für dieses Programm gibt es eine Warnung. Die Schritte stehen auf der Übersicht.“, „Zur Übersicht“, Ändern und Löschen da |
| M35 | Schmale Bildschirme in der Vorschau | Q6 | bestanden | 27.11. | lokal, 375 und 320 px: „viele Einträge“ und Gerät mit langem Namen nicht seitlich verschiebbar, nichts abgeschnitten, 20 Leuchten ohne Namen. „Überwachungskamera“ bricht ohne Trennstrich um (N14, geringfügig) (Testlauf 14) N14 seit 30.11. behoben (Testlauf 23). |
| M36 | Zwei Mitglieder, gleiche Rückfrage | F3/F10 | bestanden | 02.12. | Konto A antwortet „Nein“, danach Konto B auf der alten Seite „Ja“: keine Warnung, Rückfrage weg, Verlauf nur „Meldung betrifft dieses Programm nicht“ (Testlauf 13) **02.12., neue Fassung:** Beispiel Thunderbird war in beiden Konten rot. Das Konto A drückte „Trifft nicht zu“, danach das Konto B auf der alten Seite „Update ist eingespielt“. Die Seite lud neu, die Warnung war weg, im Verlauf stand kein „Update eingespielt“ (Testlauf 28) |
| M48 | Rote Warnung „Trifft nicht zu“ | F10 | bestanden | 02.12. | Edge (Warnung) mit „Trifft nicht zu“ beantwortet: Warnung weg, Leuchte von Rot auf „fällig“ (Edge wurde noch nie geprüft, „Zuletzt geprüft: noch nie“), Verlauf „01.12.2026 Meldung betrifft dieses Programm nicht“, Übersicht „Zwei Warnungen sind offen.“ (Testlauf 25). Der Text „… ist möglicherweise betroffen.“ mit „So prüfst du es“ steht bei der Warnung (N2 behoben). Dass ein neuer Abgleich die Meldung nicht zurückbringt, zeigt der Abruf am 02.12. (Edge darf nicht in der Mail stehen). **02.12.:** Edge stand nicht in der Mail, die Meldung kam nicht wieder (Testlauf 27). Seit `764d8de` setzt „Trifft nicht zu“ auch das Prüfdatum: Die Leuchte wird Grün statt Gelb. Dafür steht ein Nachtest aus **02.12., neue Fassung:** Beispiel Thunderbird mit „Trifft nicht zu“: Hinweis „Notiert: …“, die Leuchte wurde grün statt gelb, im Verlauf stand „Meldung betrifft dieses Programm nicht“ (Testlauf 28) |
| M49 | Gelöschter Eintrag, alte Adresse | – | bestanden | 30.11. | Gelöschtes Wegwerf-Gerät, Zurück-Knopf: Liste mit „Diesen Eintrag gibt es nicht mehr. Vielleicht wurde er gelöscht.“ (als `role=alert`). Ebenso bei einer unbekannten ID und bei `/bestand/abc`. N7 behoben (Testlauf 18) |
| M50 | Konto ohne Haushalt löschen (Seite „Haushalt einrichten“) | F11/Q3 | bestanden | 30.11. | Neues Wegwerf-Konto ohne Haushalt: unten auf „Haushalt einrichten“ steht „Konto löschen“ mit Häkchen „Ja, ich möchte mein Konto löschen.“ und Knopf „Konto endgültig löschen“. Ohne Häkchen passiert nichts, mit Häkchen Anmeldeseite mit „Dein Konto ist gelöscht.“, Anmelden geht danach nicht mehr. N16 behoben (Testlauf 21) |
| M55 | Anzeigenamen ändern, Haushalt löschen, neuen Haushalt anlegen (neu, `764d8de`) | F1 | bestanden | 02.12. | Name „Mitglied“ auf „Testname Neu“ geändert, Haushalt gelöscht, neuer Haushalt angelegt: In der Liste steht „Testname Neu (du)“ (Testlauf 29) |
| M57 | „Haushalt löschen“ als Verwalter (neu, `764d8de`) | F11 | bestanden | 02.12. | Ohne Häkchen passiert nichts. Mit Häkchen: „Haushalt einrichten“ mit „Der Haushalt ist gelöscht, mit allen Einträgen.“ Das andere Mitglied landet nach dem Neuladen auch dort (Testlauf 29) |
| M51 | Datenschutzseite: Kontakt | Q3 | bestanden | 30.11. | Abschnitt „Kontakt“ mit einer Adresse für Auskunft, Löschung und alle Fragen zum Datenschutz (als Mail-Link) und dem Satz, dass man Konto und Haushalt auch selbst löschen kann. Unter „So löschst du deine Daten“ steht jetzt auch der Weg ohne Haushalt. N15 behoben (Testlauf 20) |

### Täglicher Abruf und E-Mail

| Nr. | Was | Anf. | Ergebnis | Datum | Bemerkung |
|---|---|---|---|---|---|
| M26 | Cron ohne Passwort | – | bestanden | 26.11. | 401 „Nicht erlaubt“, auch mit falschem Passwort (Testlauf 1). **14.12.:** am finalen Stand wiederholt, bestanden (Testlauf 48) |
| M27 | Mail zu neuer Warnung | F8 | bestanden | 27./28.11. | Mail „Wichtiges Update für Google Chrome“ kam am 27.11. um 07:11 (Testlauf 10). Am 28.11. keine zweite Mail zur selben Warnung (Testlauf 16) |
| M28 | Erinnerungsmail bei fälliger Prüfung | F9 | bestanden | 27./28.11. | „Bitte prüfen: Google Chrome“ und „Bitte prüfen: Mozilla Firefox“ kamen am 27.11. um 07:11 (Testlauf 10). Am 28.11. keine zweite Erinnerung (Testlauf 16). Laut Code kommt die nächste frühestens nach 7 Tagen, also am 04.12. **04.12.:** „Mozilla Firefox wartet auf eine Prüfung.“ kam um 07:11, genau 7 Tage nach der letzten Erinnerung (Testlauf 34) |
| M44 | Sammelmail: mehrere Punkte, eine Mail | F8 | bestanden | 01.12. | Genau eine Mail „Update-Manager: 1 Warnung und 2 Prüfungen“ am 01.12. um 07:11 mit allen drei Punkten, sonst keine Mail; nichts an Konto B (Testlauf 24). Lag im Spam (N9). Inhalt weicht von MS1 ab (N17, N18). Zweiter Abruf am selben Tag nicht prüfbar. **01.12.:** Wesam hat die Erwartung in `docs/testfaelle.md` an N18 angepasst („1 Warnung und 1 Prüfung“, der Eintrag mit Warnung steht nur einmal da). Nachtest mit der nächsten echten Sammelmail **03.12.:** Sammelmail „2 Warnungen und 2 Prüfungen“: Mozilla Thunderbird (Warnung, Prüfung fällig) steht nur einmal da, als Warnung. N18 live bestätigt (Testlauf 32) |
| M52 | Sammelmail: Prüfanleitung und BSI-Link je Warnung (neu, `f474370`) | F8 | bestanden | 03.12. | Erwartet: Bei jeder Warnung stehen „So prüfst du es“ und der Link „Meldung des BSI ansehen“, nicht „Update einspielen“ ohne Prüfung (N17). Lokale Mail-Vorschau am 01.12. stimmt (Testlauf 26). **03.12.:** echte Sammelmail um 07:11: Bei Google Chrome und Mozilla Thunderbird stehen je „So prüfst du es: …“ und „Meldung des BSI ansehen“ (Testlauf 32) |
| M54 | Version in Warn- und Sammelmail (neu, `764d8de`) | F6 | bestanden | 03.12. | Einzelmail: „Bei dir eingetragen: Version 140.0.“ steht über der Prüfanleitung (Testlauf 27). **03.12.:** Sammelmail: „Bei dir eingetragen: Version 140.0.“ (Chrome) und „Version 128.0.“ (Thunderbird) (Testlauf 32) |
| M53 | Zweiter Abruf am selben Tag: keine zweite Mail (neu, `764d8de`) | F8 | bestanden | 10.12. | Den Abruf kann nur Wesam von Hand auslösen, laut seiner Nachricht vom 01.12. (23:34) macht er das. Benedict prüft danach den Posteingang: Am Tag der Morgenmail kommt keine zweite. **09.12. vorbereitet (Testlauf 43):** Das Q5-Konto hat um 7:11 seine Morgenmail bekommen, danach ist 7-Zip angelegt (0394). Wesam löst den Abruf einmal aus (Nachricht 13). **09.12. abends (Testlauf 44):** Wesam hat den Abruf um 19:45 und 19:46 ausgelöst, beide ohne Fehler. Keine zweite Mail. **10.12. (Testlauf 45):** Mail um 7:11 mit 7-Zip und den fünf Warnungen, die am 09.12. tagsüber neu dazukamen. Bestanden. Laut Code sperrt `household_members.letzte_mail_am` die zweite Mail (Testlauf 27) |
| M58 | Warnung und fällige Prüfung am selben Eintrag: am nächsten Tag keine Erinnerung (neu, `20291b2`) | F8/F9 | bestanden | 04.12. | Tag 1 war der 03.12.: Mozilla Thunderbird (noch nie geprüft) und Google Chrome (fällig, zuletzt erinnert am 27.11.) kamen nur als Warnung (Testlauf 32). Erwartet am 04.12.: keine Erinnerung zu diesen beiden (N19). **04.12.:** Um 07:11 kam nur die Einzelmail zu Mozilla Firefox. Da jedes Mitglied höchstens eine Mail am Tag bekommt und mehrere Punkte in eine Sammelmail kommen, stand für Benedict sonst nichts an: keine Erinnerung zu Thunderbird und Chrome. N19 erledigt (Testlauf 34) |

### Ergänzende Testfälle (Benedict)

| Nr. | Schritte | Erwartet | Anf. | Ergebnis |
|---|---|---|---|---|
| B1 | Mitglied löscht sein Konto | Konto weg, Haushalt und Einträge bleiben für die anderen | F11 | bestanden (30.11., mit M40, Testlauf 19) |
| B2 | Admin will Konto löschen, es gibt weitere Mitglieder | App verlangt erst, die Admin-Rolle zu übertragen; danach Löschen möglich | F11 | bestanden (30.11.): App verlangt erst die Rollenübergabe (M39, Testlauf 18), nach der Übergabe klappt das Löschen (M38/M40, Testlauf 19) |
| B3 | Einziges Mitglied löscht Konto | Haushalt mit allen Daten ist gelöscht | F11 | bestanden (30.11., mit M41, Testlauf 19): Oberfläche bestanden, Datenbank-Prüfung durch Wesam offen **Datenbank 30.11. (Wesam, 12:57):** keine Reste, alle drei Testhaushalte vollständig gelöscht, keine leeren Haushalte, keine verwaisten Einträge (Testlauf 23). |
| B4 | Admin löscht Haushalt | Haushalt, Einträge, Verlauf, Warnungen und Einladungscode sind weg | F11 | bestanden (30.11., mit M42, Testlauf 19): Oberfläche bestanden, auch mit zwei Mitgliedern (Testlauf 22), Datenbank-Prüfung durch Wesam offen. (überholt: Konto ohne Haushalt löschen geht seit 30.11., N16 behoben) **Datenbank 30.11. (Wesam, 12:57):** keine Reste, alle drei Testhaushalte vollständig gelöscht, keine leeren Haushalte, keine verwaisten Einträge (Testlauf 23). |
| B5 | Registrieren | Formular fragt einen frei wählbaren Anzeigenamen ab | F1 | bestanden (30.11., mit M45, Testlauf 19). Vorher nicht umgesetzt (nur E-Mail und Passwort; überall steht „Mitglied“, z. B. „Mitglied kümmert sich darum.“). Live gesehen am 27.11.: Das neue Mitglied heißt „Mitglied (du)“ mit der Rolle „Mitglied“ darunter, also zweimal dasselbe Wort |
| B6 | Übersicht mit lauter grünen Einträgen | Hinweis: Grün sagt nichts über die neueste Version und schließt nicht aus, dass ein Hinweis nicht zugeordnet wurde | F7 | bestanden (02.12., Testlauf 28): Seit `764d8de` steht unter der Leiste immer „Grün heißt: Das BSI hat keine Lücke gemeldet, die die App deinem Eintrag zuordnen konnte, und keine Prüfung ist fällig. Grün heißt nicht, dass die neueste Version installiert ist. Es kann auch sein, dass die App eine Meldung nicht zuordnen konnte …“. Damit ist die Team-Frage erledigt. Vorher teilweise: Seit `69b534d` (26.11.) sagt Grün nur noch „kein offener Hinweis und keine fällige Prüfung“, Legende live gesehen. Dass ein Hinweis auch unerkannt bleiben kann, steht nicht da (mit dem Team klären, ob das reicht). Vorher live: „Alle 2 Geräte und Programme sind auf dem neuesten Stand.“ |
| B7 | Mehrere Einträge bekommen am selben Tag eine Warnung oder Erinnerung | Jedes Mitglied bekommt höchstens eine gesammelte Mail an diesem Tag | F8 | bestanden (01.12., mit M44, Testlauf 24): eine Sammelmail an Konto A mit 3 Punkten, das zweite Mitglied (Konto B) bekam nichts, weil alle Punkte Benedict zugeordnet sind. Vorher nicht umgesetzt, am 27.11. nachgewiesen: 3 einzelne Mails um 07:11 statt einer gesammelten (Testlauf 10) |
| B8 | Programm erfassen | Programm lässt sich einem Gerät zuordnen | F5 | bestanden (30.11., mit M46, Testlauf 18) |
| B9 | Als Haushalt B die Adresse `/bestand/<id>` eines Eintrags von Haushalt A aufrufen | keine Daten von A | Q2 | bestanden (27.11., Teammitglied, Testlauf 12): Direktlink auf die FRITZ!Box aus Haushalt A zeigt keine Daten, Weiterleitung auf die eigene Liste. Vorher schon: unbekannte und gelöschte IDs ohne Daten |
| B10 | Live-App in Chrome, Firefox, Safari und auf einem echten Smartphone | Alles bedienbar, nichts seitlich verschoben | Q6 | bestanden (02.12., Testlauf 30 und 31). Vorher teilweise: Chromium am Laptop und als Handy 375/320 px (Testlauf 2), echtes iPhone mit Safari (Testlauf 9), Safari am Mac kurz bei Testlauf 6. **02.12.:** angemeldeter Bereich in Chromium (Claude-Browser), breit 1280 px und schmal 375/320 px: alles bedienbar, keine Seite seitlich schiebbar (Testlauf 30). Chrome ist auf dem Mac nicht installiert, Edge kann Claude Code nicht steuern; Chromium ist dieselbe Engine. **02.12.:** Firefox am Mac (Benedict): alles bedienbar, auch schmal (Testlauf 31) **07.12.:** Chrome am Windows-Rechner (Benedict), angemeldet: alles bedienbar, nichts seitlich verschoben (Testlauf 36). Damit sind alle Browser aus MS3 geprüft |
| B11 | Testperson ohne IT-Kenntnisse legt Haushalt und Gerät an und erklärt einen Hinweis | ohne Hilfe in unter 5 Minuten | Q1/F12 | bestanden (27.11., Testperson 1, Testlauf 15): ohne Probleme, unter 5 Minuten; Bestätigungsmail lag im Spam. **07.12.:** Wiederholung in Sprint S4 wie in MS3 geplant, mit einer zweiten Testperson (Testperson 2): 4 Minuten, ohne Hilfe, iPhone eingetragen, Warnung gut erklärt, nirgends gestockt (Testlauf 37) |
| B12 | Datenschutzerklärung | Link auf Anmelden, Registrieren und im angemeldeten Bereich | Q3 | bestanden (30.11., Testlauf 17 und 18): Link auf Anmelden und Registrieren (Fuß und Formular) und im angemeldeten Bereich (Fuß der Übersicht) |
| B14 | Übersicht, „Neu eintragen“ und „Haushalt“ nur mit der Tastatur bedienen (Tab, Umschalt+Tab, Enter, Leertaste, Pfeiltasten) | Alles erreichbar, sinnvolle Reihenfolge, Fokus immer sichtbar, Felder und Gruppen haben Namen | Q1/Q6 | bestanden (26.11., Testlauf 8): alles erreichbar und sichtbar; Pfeiltasten in den Auswahlkarten von Benedict mit echter Tastatur bestätigt. Hinweis: kein Sprunglink (unkritisch) |
| B13 | Bestätigungslink aus der Registrierungsmail ein zweites Mal öffnen | verständlicher Hinweis, z. B. „Dein Konto ist schon bestätigt. Melde dich an.“ | F1/Q1 | bestanden (27.11., Teammitglied, Testlauf 12): ein nicht mehr gültiger Bestätigungslink führt nach „Jetzt bestätigen“ auf die Anmeldeseite mit „Der Bestätigungslink ist abgelaufen oder wurde schon benutzt …“. Vorher (26.11.): Anmeldeseite ohne Hinweis (N10) |
| B15 | Live-Adresse mit https und mit http aufrufen, Zertifikat ansehen (seit 07.12.) | Öffentlich über HTTPS ohne Installation erreichbar, http wird auf https umgeleitet | Q4 | bestanden (08.12., Testlauf 40): https mit HSTS, http wird mit 308 umgeleitet, gültiges Zertifikat von Let's Encrypt bis 24.02.2027. Bei den Abschlusstests kurz wiederholen **14.12.:** am finalen Stand wiederholt, bestanden (Testlauf 48) |
| B16 | Neue Adresse registrieren, vor der Bestätigung anmelden, nach der Bestätigung anmelden. Mit jedem Tutor-Testkonto anmelden (seit 07.12.) | Registrierung und Anmeldung funktionieren, unbestätigte Konten kommen nicht hinein, Testkonten funktionieren mit der richtigen Rolle | Q4 | bestanden (12.12., Testlauf 47). Teil 1 am 08.12. (Testlauf 41): Registrierung mit neuer Adresse geklappt, vor der Bestätigung kein Zugang, nach „Jetzt bestätigen“ Anmeldung möglich. Teil 2 am 12.12.: Anmeldung mit allen drei Tutor-Testkonten, Rollen wie in Wesams Liste (laut Benedict) |
| B17 | Bestätigungsmail und täglichen Abruf abwarten (seit 07.12.) | Bestätigungsmails, Warnungen und Erinnerungen kommen an | Q4 | bestanden (09.12., Testlauf 43): Sammelmail „25 Warnungen und 5 Prüfungen“ um 7:11 im Postfach des Q5-Kontos, passt zur Übersicht. Bestätigungsmail schon bei B16 (Testlauf 41). Vorarbeit: M2, M27, M28, M44 |
| B18 | Einträge passend zu echten, kurz vorher ausgewählten Meldungen des BSI anlegen, Abgleich starten (seit 07.12.) | Die Meldungen werden den passenden Einträgen zugeordnet, auch ohne Hersteller im Titel | Q5 | bestanden (08.12., Testlauf 42, Nachtest nach `b39908f`): „Vigor 2960“ bekommt jetzt 0375 wie „Vigor2960“, „Galaxy S 23“ wie „Galaxy S23“, „Apache Open Office“ bekommt 0387. Vorher nicht bestanden (Testlauf 41, N23) |
| B19 | Einträge, die nicht passen dürfen (anderes Modell, anderes Produkt desselben Herstellers, andere Plattform), Abgleich starten (seit 07.12.) | Keine falsche Zuordnung | Q5 | bestanden (08.12., Testlauf 42, Nachtest nach `b39908f`): „Firefox für iOS“ und Firefox auf dem iPhone bekommen 0351 (iOS), VLC auf dem Galaxy S23 bekommt 0329 (Android). Vorher nicht bestanden (Testlauf 41, N24) |
| B20 | Festgelegte unklare Beispiele, Abgleich starten, jeden Treffer untersuchen (seit 07.12.) | Unklare Treffer sind untersucht, bewertet und mit Begründung dokumentiert | Q5 | bestanden (08.12., Testlauf 41 und 42): 7 unklare Fälle untersucht und bewertet (6 in Testlauf 41, dazu Chrome auf dem iPhone in Testlauf 42, `q5-testplan.md`). Hinweis an Wesam: Pixel Watch bekommt die Patchdays für Android-Handys (eher zu weit, kein Befund) |

## Befunde aus den Testläufen (für Wesam)

**Fehlerklassen** (einheitlich seit 30.11.2026; seit 07.12.2026 in der Fassung von MS3, Tabelle 18):

| Fehlerklasse | Bedeutung | Bisher | Befunde |
|---|---|---|---|
| Kritisch | Die Anwendung ist nicht nutzbar, oder es bestehen erhebliche Sicherheits- oder Datenschutzrisiken, z. B. ein unberechtigter Zugriff auf fremde Haushaltsdaten | – | keiner |
| Schwerwiegend | Eine Kernfunktion oder Muss-Anforderung ist nicht oder nur erheblich eingeschränkt nutzbar, und es gibt keinen zumutbaren Umweg, z. B. Ausfall des BSI-Abgleichs oder des Versands der Benachrichtigungen | wichtig | keiner (N9 bis 07.12.) |
| Mittel | Eine Funktion weicht ab, ist aber mit Einschränkungen oder über einen Umweg weiter nutzbar | mittel | N1, N2, N9, N10, N12, N15, N16, N17, N20, N22, N23, N24 |
| Geringfügig | Text, Darstellung, Komfort oder ein seltener Sonderfall mit einfachem Umweg; die Nutzung ist nicht eingeschränkt | klein, sehr klein | N3–N8, N11, N14, N18, N19, N21 |

Die Testläufe bis 30.11.2026 und `2026-11-26_pruefung-gegen-ms1.md` verwenden noch die alten Bezeichnungen
(Spalte „Bisher“). Die Testläufe bleiben als Verlauf unverändert.

| Nr. | Befund | Anf. | Fehlerklasse |
|---|---|---|---|
| N9 (akzeptiert, R10) | Alle Mails der App (Konto bestätigen, Passwort zurücksetzen) landen bei Benedict im Spam-Ordner, kommen aber sofort an. Warnungen und Erinnerungen (F8, F9) sind der Kern der App; im Spam werden sie übersehen. Das ist Risiko R10 aus MS1 („E-Mail im Spam-Ordner“), es ist eingetreten. Prüfung 26.11. (Absender `konto@mail.update-manager-haushalt.com`): DNS-Einträge für SPF, DKIM und DMARC (`p=none`) vorhanden. Die Kopfzeilen einer echten Mail im privaten Postfach zeigen `spf=pass`, `dkim=pass`, `dmarc=pass` und `iprev=pass` (Versand über Amazon SES in Irland im Auftrag von Resend). Die Einrichtung ist also in Ordnung. Wahrscheinlichste Ursache: Die Domain wurde laut whois erst am **25.11.2026** registriert und hat noch keinen Ruf. Dazu kommt: Die Hauptdomain zeigt auf eine Parkseite, und die Links in den Mails führen auf `update-manager-rho.vercel.app`, also auf eine andere Domain als der Absender. Vorschläge: App unter der eigenen Domain erreichbar machen (Vercel-Domain, kostenlos) und `APP_ADRESSE` sowie Supabase-URLs anpassen; in der App „Schau auch im Spam-Ordner nach“ anzeigen; DMARC später verschärfen. **Ergänzung 26.11. nachmittags (Testlauf 6):** An die Hochschul-Adresse von Konto B (Microsoft 365) kommt gar keine Mail an, auch nicht im Junk-Ordner (Passwort vergessen). Ein Quarantäne-Bericht der Hochschule (14:58) zeigt den Grund: Die Bestätigungsmail wurde als **„hohe Phishingwahrscheinlichkeit“** eingestuft und in Quarantäne gelegt. Wahrscheinlich wegen der zwei Tage alten Domain zusammen mit einer typischen Mail „Bitte bestätige deine E-Mail-Adresse“ mit Link. Folge für den Tutor: Mit einer Hochschul-Adresse bekäme er weder Bestätigung noch Warnungen. Vorschlag: Für den Tutor ein fertig bestätigtes Testkonto bereitstellen (AP 3.8) und in der Abgabe darauf hinweisen. **02.12.:** akzeptiert. Die Einrichtung ist vollständig (SPF, DKIM, DMARC, eigene Domain, Spam-Hinweise in der App). Ob Postfächer die Mails als Spam einstufen, liegt nicht in der Hand des Teams. Der Ordner wird ab jetzt nicht mehr protokolliert. Das fertige Tutor-Testkonto (AP 3.8) bleibt. **07.12.:** nach MS3 Tabelle 18 von schwerwiegend auf mittel gesetzt (Entscheidung Benedict, an Wesam mit Nachricht 9, bleibt mittel laut Benedict am 10.12.). Die Mails werden verschickt und kommen an, es gibt einen Umweg (Hinweise in der App, fertiges Tutor-Testkonto). Schwerwiegend wäre laut MS3 erst ein Ausfall des Versands. | F8/F9, R10, Q4 | Mittel (bis 07.12. Schwerwiegend) |
| N1 (behoben) | „Update ist eingespielt“ (Übersicht) und „Nein, betrifft mich nicht“ schreiben nichts in den Verlauf und setzen das Prüfdatum nicht. Danach steht der Eintrag auf „Prüfung fällig – noch nie geprüft“, obwohl man gerade aktualisiert hat. „Ich habe geprüft“ auf der Eintragsseite macht es richtig. | F10 | Mittel (laut Wesam F10 offen) |
| N2 (behoben) | Rote Warnung sagt „Firefox braucht ein Update.“ und „Installiere das neueste Update, dann ist die Lücke geschlossen.“ MS1: Rot heißt nur „möglicherweise betroffen“, dazu eine Anleitung, wie man prüft, ob man betroffen ist (z. B. Version mit der BSI-Meldung vergleichen). Die Schritte hängen an der Geräteart, nicht an der Meldung: Für „Dell BIOS“ steht „Windows Update“ da. **01.12.:** Nachtest M48 bestanden (Testlauf 25). | F7/F8 | Mittel. **29.11.:** laut Commit `c79da7a` umgesetzt („möglicherweise betroffen“, Prüfanleitung, „Trifft nicht zu“). Live gesehen 30.11.: „Chrome ist möglicherweise betroffen.“ mit „So prüfst du es: Vergleiche deine Version mit den Versionen in der Meldung des BSI …“. Rest mit M48 |
| N3 (behoben) | Bei Pflichtfeldern mit nur Leerzeichen zeigt Chrome zuerst die technische Browsermeldung „Deine Eingabe muss mit dem geforderten Format übereinstimmen.“ Vorschlag: eigene Meldung setzen (`setCustomValidity`). | Q1 | Geringfügig |
| N4 (behoben) | Zwei gleiche Knöpfe „Update ist eingespielt“ auf der Übersicht, ohne Hinweis für Screenreader, zu welchem Eintrag sie gehören (z. B. `aria-label="Update für Firefox ist eingespielt"`). | Q1 | Geringfügig |
| N5 (behoben) | Passwort braucht nur 6 Zeichen (Supabase-Standard). Vorschlag: mindestens 8. | Q3 | Geringfügig |
| N6 (behoben) | Legende auf Anmelden/Registrieren: „Aktuell – Alles in Ordnung. Nichts zu tun.“ Bei F7 mit anpassen. | F7 | Geringfügig |
| N7 (behoben) | Unbekannte oder gelöschte Eintragsadresse leitet ohne Hinweis auf die Liste um. **30.11.:** behoben (Commit `eb8c87c`), Nachtest M49 bestanden (Testlauf 18). | – | Geringfügig |
| N8 (behoben) | Registrieren mit einer Adresse, zu der es schon ein Konto gibt: Die App sagt „Wir haben dir eine E-Mail geschickt“, es kommt aber keine. Wer vergessen hat, dass er schon ein Konto hat, wartet vergeblich. Dass die App nicht „Adresse schon benutzt“ anzeigt, ist richtig (sonst könnten Fremde testen, wer die App nutzt). Vorschlag: Hinweis ergänzen, z. B. „Keine Mail bekommen? Vielleicht hast du schon ein Konto. Dann melde dich an oder nutze ‚Passwort vergessen?‘.“ | F1/Q1 | Geringfügig (Hinweis von Benedict, Vorschlag mit ihm abgestimmt) |
| N11 (behoben) | Bei „Nein, betrifft mich nicht“ steht im Verlauf „Meldung betrifft dieses Gerät nicht“, auch bei einem Programm (Testlauf 5). Beim Löschen unterscheidet die App schon („dieses Programm löschen“ / „dieses Gerät löschen“). Vorschlag: dort genauso, oder neutral „Meldung betrifft diesen Eintrag nicht“. | Q1 | Geringfügig |
| N12 (behoben) | Konto B (Hochschul-Adresse) wurde am **26.11. vormittags** angelegt (laut Quarantäne-Bericht ging um 09:17 UTC eine Bestätigungsmail raus, Benedict erinnert sich an etwa 12 Uhr). Die Adresse wurde nie bestätigt, dort kam nie eine Mail der App an. Trotzdem lässt sich das Konto anmelden (Testlauf 6). Bei eingeschaltetem „Confirm email“ dürfte das nicht gehen („Bitte bestätige zuerst deine E-Mail-Adresse“). Bei der Registrierung war die Bestätigung an (es ging eine Bestätigungsmail raus, sie liegt in der Quarantäne der Hochschule). Das Konto ist also unbestätigt und kommt trotzdem hinein. Mögliche Ursache: „Confirm email“ wurde später ausgeschaltet (vielleicht beim Umzug auf die neue Adresse 12:25–12:32) und lässt seitdem auch unbestätigte Konten herein. Dagegen spricht: Beim Nachtest von N8 (gegen 13:15) kam „Fast geschafft“, das passt eher zu eingeschalteter Bestätigung. Klären kann es nur Wesam in Supabase. **Geklärt am 26.11., 15:08 (Wesam, Commit `6723af9`):** „Confirm email“ war an. Ursache war ein Link-Scanner: Microsoft 365 der Hochschule öffnet Links in Mails vorab, um sie zu prüfen. Weil der alte Link den Code schon beim Öffnen einlöste, hat der Scanner das Konto bestätigt, ohne dass Benedict etwas tat. Jetzt öffnet der Link nur eine Seite mit dem Knopf „Jetzt bestätigen“, erst der Klick löst den Code ein. Das schützt auch den Passwort-Link, den ein Scanner sonst verbrauchen würde. Folge, falls aus: Jeder kann sich mit einer fremden Adresse registrieren, und die Warn-Mails gehen an Fremde. Fragen an Wesam: Ist „Confirm email“ jetzt an, und war es heute zwischendurch aus? In Supabase unter Authentication → Users beim Konto „created“ und „confirmed“ ansehen. Gegenprobe: Ein Teammitglied registriert sich mit einer frischen Adresse und darf erst nach dem Klick in der Mail hinein. Die öffentliche Abfrage der Supabase-Einstellung durch Claude Code war gesperrt und wurde nicht gemacht. | F1/Q3 | Mittel, behoben am 26.11. |
| N13 (zurückgezogen) | ~~Bei „Wer kümmert sich darum?“ liest ein Screenreader „B Benedict (du)“.~~ **Fehlalarm, kein Befund.** Der Namenskreis ist im Code schon mit `aria-hidden="true"` ausgeblendet (`src/components/ui/Initiale.tsx`), der Barrierefreiheitsbaum zeigt nur „Benedict (du)“. Meine Prüfung in Testlauf 8 hatte den sichtbaren Text des Labels gelesen, der den ausgeblendeten Buchstaben mitzählt. Am 26.11. beim Erklären bemerkt und zurückgenommen. | Q1 | – |
| N14 (behoben) | Lange Wörter brechen mitten im Wort ohne Trennstrich um, z. B. „Überwachungskamer / a“ (375 px) oder „Überwachungska / mera“ (320 px) in der Überschrift. Nichts ist abgeschnitten, es sieht nur unruhig aus. Vorschlag: `hyphens: auto` für Überschriften (die Seite hat schon `lang="de"`), dann trennt der Browser „Überwachungs-kamera“ (Testlauf 14). **30.11.:** behoben (Commit `6aeda5a`, `hyphens: auto`), Nachtest bestanden: „Reolink Überwa- / chungskamera“ bei 320 und 375 px (Testlauf 23). | Q1 | Geringfügig |
| N15 (behoben) | Die Datenschutzseite nennt als Verantwortliche nur „das Projektteam“, ohne Kontakt. Unter „Deine Rechte“ steht, dass man Auskunft und Löschung verlangen kann, aber nicht, wo. Vorschlag: eine Kontaktmöglichkeit ergänzen, z. B. eine Team-Adresse (keine privaten Adressen, das Repo ist öffentlich). (Testlauf 17) **30.11.:** behoben (Commit `9945d7d`), Nachtest M51 bestanden (Testlauf 20). | Q3 | Mittel (bis 10.12. Geringfügig; wie N22: Pflichtangabe nach Art. 13 DSGVO fehlte) |
| N16 (behoben) | Ein Konto ohne Haushalt lässt sich nicht löschen. „Konto löschen“ gibt es nur auf der Seite „Haushalt“, ohne Haushalt landet man immer bei „Haushalt einrichten“, und dort fehlt es. Betrifft alle Mitglieder nach „Haushalt löschen“ und alle, die sich registrieren, aber keinen Haushalt anlegen. Umweg: neuen Haushalt anlegen und dann das Konto löschen. Die Datenschutzseite verspricht das Löschen ohne diese Einschränkung. Vorschlag: „Konto löschen“ auch auf „Haushalt einrichten“ (die Datenbankfunktion `konto_loeschen` kann das schon). Testlauf 19, im Code bestätigt. **30.11.:** umgesetzt (Commit `9945d7d`): „Konto löschen“ mit Häkchen unten auf „Haushalt einrichten“, Hinweis darauf auch auf der Datenschutzseite. Nachtest M50 bestanden (Testlauf 21). | F11/Q3 | Mittel (bis 10.12. Geringfügig; Muss-Anforderung F11 nur über einen Umweg nutzbar) |
| N17 (behoben) | Die Sammelmail (mehrere Punkte an einem Tag) enthält keinen Link zur Meldung des BSI und keine Anleitung zur Prüfung, nur „Auf der Übersicht stehen zu jedem Punkt die Schritte und die Meldung des BSI“. MS1 F8 verlangt eine gesammelte Mail „mit Links zu den Hinweisen des Bürger-CERT und einer kurzen, verständlichen Anleitung zur Prüfung“. Die Einzelmail (`warnMail`) hat beides, die Sammelmail (`sammelMail` in `src/lib/mailinhalte.ts`) nicht. Außerdem steht bei Warnungen „möglicherweise betroffen, Update einspielen.“, seit N2 soll zuerst geprüft werden. Vorschlag: je Warnung den BSI-Link und einen Satz „Vergleiche deine Version mit der Meldung“ in die Liste. (Testlauf 24, im Code bestätigt) **01.12.:** im Code behoben (Commit `f474370`, 11:46): Jede Warnung hat jetzt einen eigenen Abschnitt mit „So prüfst du es: …“ und dem Link „Meldung des BSI ansehen“. Die lokale Mail-Vorschau zeigt das richtig (Testlauf 26). Der Nachtest mit einer echten Sammelmail fehlt noch (M52). **03.12.:** Nachtest bestanden, echte Sammelmail mit Prüfanleitung und BSI-Link je Warnung (M52, Testlauf 32). | F8 | Mittel |
| N18 (behoben) | Ein Eintrag mit Warnung steht in der Sammelmail zweimal, z. B. „Microsoft Edge: möglicherweise betroffen, Update einspielen.“ und „Microsoft Edge: Prüfung fällig.“ Die Übersicht zeigt bei Edge nur „Warnung“, weil Rot Vorrang vor Gelb hat (F7). Vorschlag: In der Mail die Prüfung weglassen, wenn derselbe Eintrag schon eine Warnung hat. (Testlauf 24) **01.12.:** im Code behoben (Commit `f474370`): `verteile` lässt die Prüfung weg, wenn derselbe Eintrag eine Warnung hat. Ein Unit-Test deckt das ab. Der Nachtest mit einer echten Sammelmail fehlt noch. Folgefehler siehe N19. **03.12.:** Nachtest bestanden, Mozilla Thunderbird stand trotz fälliger Prüfung nur als Warnung in der Sammelmail (Testlauf 32). | F7/F8 | Geringfügig |
| N19 (behoben) | Folge der Korrektur von N18 (Commit `f474370`): Die weggelassene Prüfung wird nicht als erinnert vermerkt, `erinnert_am` bekommen nur Punkte, die in der Mail standen. Damit gilt die Prüfung weiter als fällig und nicht erinnert. Der nächste Abruf schickt deshalb zum selben Eintrag eine eigene Erinnerung „Bitte prüfen: …“, ohne Trigger einen Tag später. Ein zweiter Abruf am selben Tag (M44: „schickt nichts mehr“) würde sie sofort schicken. Gefunden im Code (`src/app/api/cron/abgleich/route.ts`, Schritt 3), live noch nicht beobachtet (Testlauf 26). Vorschlag: Wenn die Warnung zugestellt ist, auch `erinnert_am` des Eintrags setzen, falls seine Prüfung fällig war. **02.12.:** Seit `764d8de` sperrt `household_members.letzte_mail_am` jede zweite Mail am selben Tag, dieser Teil ist erledigt. Die eigene Erinnerung am nächsten Tag bleibt (Testlauf 27). **02.12., 14:24:** behoben in `20291b2`: Ist die Warnung zugestellt und die Prüfung fällig, wird auch `erinnert_am` gesetzt. Neuer Testfall M58, Nachtest am 04.12. (Testlauf 32). **04.12.:** Nachtest bestanden, am Tag nach der Warnung kam keine Erinnerung zu Thunderbird und Chrome (M58, Testlauf 34). | F8/F9 | Geringfügig |
| N20 (behoben) | Seit `764d8de` prüft der Abgleich, ob der Titel ein anderes Modell derselben Reihe meint (Q5, z. B. „FRITZ!Box 7490“ bei einer FRITZ!Box 7590). Er schaut dabei nur auf das erste Vorkommen. Steht das eigene Modell in einer Aufzählung an zweiter Stelle, gibt es keinen Treffer mehr, z. B. FRITZ!Box 7590 bei „AVM FRITZ!Box 7490 und 7590“, Windows 11 bei „Microsoft Windows 10 und 11“, Galaxy S23 bei „Samsung Galaxy S24 und S23“. Mit `f474370` waren das Treffer. Die Warnung fehlt dann ohne Hinweis. Gefunden im Code und mit `findeTreffer` nachgestellt (Testlauf 27). Echte Titel aus dem Feed mit Aufzählung ohne Modellnummer treffen weiter. Vorschlag: alle Vorkommen prüfen; Treffer, sobald irgendwo das eigene Modell folgt (`andereModellreihe` in `src/lib/abgleich.ts`), dazu ein Unit-Test. | F6/Q5 | Mittel |
| N21 (behoben) | Folge der Korrektur von N20 (Commit `20291b2`): `andereModellreihe` zählt jetzt jeden weiteren Teil des eigenen Modells, der irgendwo im Titel steht, als Treffer, auch Wörter wie „Pro“ oder „Ultra“. Damit trifft ein fremdes Modell derselben Reihe wieder, z. B. „Apple Iphone 16 Pro“ bei „Apple iPhone 15 Pro“, Pixel 8 Pro bei „Google Pixel 9 Pro“, Galaxy S23 Ultra bei „Samsung Galaxy S24 Ultra“. Mit `764d8de` waren das keine Treffer (Q5). Die Warnung ist dann unnötig, Umweg „Trifft nicht zu“. Echte Titel im Feed nennen solche Modelle bisher nicht (meist „Apple iOS und iPadOS“). Gefunden mit `findeTreffer` und nachgestellten Titeln (Testlauf 32). Vorschlag: In `genauer` nur Teile mit Ziffer zählen (`/\d/.test(teil)`). In einer lokalen Kopie treffen die drei Fälle damit nicht mehr, N20 bleibt behoben, 71 von 71 Unit-Tests bestanden. **03.12., 09:10:** behoben in `ceda911` (Wesam hat den Modellvergleich neu aufgebaut: Die Modellnummer entscheidet, Zusätze wie „Pro“ oder „Ultra“ nicht; Unit-Test A40). Nachtest bestanden (Testlauf 33). | Q5 | Geringfügig |
| N10 (behoben) | Der Bestätigungslink aus der Registrierung läuft nicht über `/auth/confirm` wie der Passwort-Link, sondern direkt über Supabase (`{{ .ConfirmationURL }}` in `supabase/mail-vorlagen/konto-bestaetigen.html`). Ein schon benutzter oder abgelaufener Link führt deshalb **ohne Hinweis** auf die Anmeldeseite (B13, getestet 26.11.). Für bestätigte Konten ist das harmlos. Für noch **nicht** bestätigte Konten ist es laut Code eine Sackgasse: Die Anmeldung meldet „Bitte bestätige zuerst deine E-Mail-Adresse. Den Link dazu findest du in deinem Postfach.“, der Link ist aber abgelaufen, und die App bietet keinen neuen an (kein „Mail erneut senden“). Zusammen mit N9 (Mails im Spam, werden spät gefunden) ist das realistisch, auch für den Tutor. Vorschlag: Bestätigungsmail wie die Passwort-Mail über `/auth/confirm` führen (`token_hash`, `type=email`) und bei einem Fehler passend hinweisen; Knopf „Bestätigungsmail erneut senden“ (`supabase.auth.resend`). Positiv: `/auth/confirm` leitet nur auf Seiten der App weiter (Zeile 15–17). Hinweis: Die erste Vermutung aus dem Code (Landung auf „Passwort vergessen“) war falsch, der Test hat das richtiggestellt. | F1/Q1/Q4 | Mittel |
| N22 (behoben) | Gefunden bei der AVV-Prüfung am 07.12. (`avv-pruefung.md`, MS3 Kapitel 3.7). Die Datenschutzerklärung (`src/app/datenschutz/page.tsx`, „Wo die Daten liegen“) nennt nur Standorte in der EU: Supabase Frankfurt, Vercel Frankfurt, Resend „Versand über … Irland“. Laut Resend steuert die Region aber nur den Versand. Konto-Daten, Metadaten der Mails, Logs und API-Daten liegen immer in den USA, darunter auch die Empfängeradressen. Vercel verarbeitet laut AVV hauptsächlich in den USA. Es fehlen der Hinweis auf die Übermittlung in die USA und ihre Grundlage: Standardvertragsklauseln, bei Resend auch das EU-US Data Privacy Framework (Art. 13 Abs. 1 lit. f DSGVO). Vorschlag: Im Abschnitt „Wo die Daten liegen“ einen Satz dazu ergänzen. **07.12.:** an Wesam (Nachricht 10). **08.12.:** behoben in `c52015a` (07.12.): Die Seite nennt jetzt die USA bei Vercel und Resend, als Grundlage das Data Privacy Framework (Art. 45 DSGVO), bei Resend zusätzlich die Standardvertragsklauseln (Art. 46 DSGVO). Live geprüft, Testlauf 38 | Q3 | Mittel |
| N23 (behoben) | Gefunden am 08.12. bei B18 (Testlauf 41, `q5-testplan.md`). Die Schreibweise des Modells entscheidet über den Treffer. „DrayTek Vigor 2960“ mit Leerzeichen bekommt nur die Meldung zur ganzen Reihe (WID-TW-2026-0326 „DrayTek Vigor: …“), nicht die Meldungen genau zu diesem Modell (0375 und 0364 „DrayTek Vigor2960: …“). „Vigor2960“ ohne Leerzeichen bekommt sie. Umgekehrt bekommt „Vigor2865“ ohne Leerzeichen die Meldung zur Reihe nicht, „Vigor 2865“ schon. Erwartet: Modell mit und ohne Leerzeichen gleich behandeln. **08.12.:** an Wesam (Nachricht 12). **08.12.:** behoben in `b39908f` (10:31): Modell mit und ohne Leerzeichen gleich, auch kurze Vorsilben („Galaxy S 23“, „DS 220+“), Unit-Tests A47–A49. Live nachgetestet (Testlauf 42): „Vigor 2960“ bekommt 0375. | Q5, F6 | Mittel (wie N20: passende Meldung fehlt; an Wesam mit Nachricht 12, von ihm behoben) |
| N24 (behoben) | Gefunden am 08.12. bei B19 (Testlauf 41). Die Plattform wird nur in eine Richtung erkannt. „Mozilla Firefox für iOS“ (App) bekommt alle Meldungen für Firefox am Computer, als neueste 0380 „Mozilla Firefox, Firefox ESR und Thunderbird“. Firefox für iOS ist davon nicht betroffen. „Mozilla Firefox“ als App, die auf einem iPhone läuft (F5), bekommt ebenfalls 0380, und die iOS-Meldung 0351 „Mozilla Firefox für iOS“ fehlt ganz. Erwartet: Steht iOS oder Android im Namen oder läuft die App auf einem iPhone oder Android-Gerät, nur die Meldungen für diese Plattform. **08.12.:** an Wesam (Nachricht 12). **08.12.:** behoben in `b39908f`: Plattform in beide Richtungen, Unit-Tests A44–A46. Live nachgetestet (Testlauf 42): „Firefox für iOS“ und Firefox auf dem iPhone bekommen 0351, VLC auf dem Android-Handy 0329. Grenze laut Wesam: Gibt es keine eigene Meldung des BSI für iOS oder Android (z. B. Chrome auf dem iPhone), gilt die allgemeine. | Q5, F5, F6 | Mittel (falsche Meldung und passende fehlt; an Wesam mit Nachricht 12, von ihm behoben) |

## Stand der Befunde (aktuell, 14.12.2026, nach Testlauf 50; seit Testlauf 42 kein neuer Befund)

Diese Tabelle ist der gültige Stand aller Befunde. Der Text direkt darunter beschreibt Wesams erste Korrektur am 26.11.

Wesam hat am 26.11. um 12:42 geantwortet. Commit `ff05425` (12:25) „Befunde aus Benedicts Testlauf“ und Commit
12:32 (neue Adresse). Danach Commit `69b534d` (13:12): Grün heißt „kein offener Hinweis, keine fällige Prüfung“,
auch in der Legende (gehört zu F7, B6 und N6). Um 14 Uhr war `69b534d` live. Dann Commit `6723af9` (15:08):
Bestätigungs- und Passwort-Link erst per Knopf einlösen (Schutz vor Link-Scannern, N12), Verlauf nennt Gerät oder
Programm (N11). Um 15:20 live. Die App läuft jetzt unter **https://app.update-manager-haushalt.com** (DNS `CNAME` auf Vercel,
HTTPS-Zertifikat von Let's Encrypt). Die alte Adresse `update-manager-rho.vercel.app` läuft weiter. Beide liefern
denselben Build aus (Kennung `DnZqkwpgk…`, vorher `YLBVYrqZav…`).

| Befund | Stand laut Code | Live geprüft | Nachtest |
|---|---|---|---|
| N1 „Update eingespielt“ / „Nein“ ohne Verlauf | behoben: Verlauf + Prüfdatum bei „Update eingespielt“, Verlauf „Meldung betrifft dieses Gerät nicht“ bei „Nein“ | ja, 26.11. (Testlauf 5) | erledigt (neuer Kleinbefund N11) |
| N2 Rot klingt zu sicher, Schritte passen nicht | umgesetzt in `c79da7a` (29.11.): „möglicherweise betroffen“, Prüfanleitung, „Trifft nicht zu“ | Text ja, 30.11. (Testlauf 18); „Trifft nicht zu“ 01.12. (Testlauf 25) | erledigt (M48) |
| N3 technische Browsermeldung bei Leerzeichen | behoben: eigene Meldung (`Pflichtmeldung.tsx`) | ja, 26.11. (Testlauf 5) | erledigt |
| N4 gleiche Knöpfe ohne Namen | behoben: Name des Eintrags für Screenreader | ja, 26.11. (Testlauf 5, im DOM) | erledigt; mit VoiceOver noch nicht angehört |
| N5 Passwort ab 6 Zeichen | behoben: ab 8 Zeichen | ja, 26.11.: „Mindestens 8 Zeichen“ | erledigt |
| N6 Legende „Alles in Ordnung“ | behoben in `69b534d`: „Kein offener Hinweis, keine Prüfung fällig.“ | ja, 26.11. (Testlauf 5) | erledigt |
| N7 stumme Weiterleitung | behoben in `eb8c87c` (30.11.) | ja, 30.11. (Testlauf 18) | erledigt |
| N8 „Mail geschickt“, aber keine kommt | behoben: Zusatzsatz mit Spam-Ordner und „schon ein Konto?“ | ja, 26.11. (Testlauf 5: Text im Live-Code, Anzeige von Benedict bestätigt) | erledigt |
| N9 Mails im Spam | Ursache bleibt (Domain-Alter, laut Wesam normal). Spam-Hinweise eingebaut, App unter eigener Domain | eigene Domain: ja; Spam-Hinweise im Live-Code (Registrierung, Passwort vergessen) | akzeptiert (02.12.), wird nicht weiter beobachtet. Bis dahin: Mail-Test 27./28.11. (Testlauf 10, 16): Mails kommen an, im privaten Postfach aber im Spam, an IU-Adressen in Quarantäne. Nächste Beobachtung 01./02.12. (R10) Sammelmail am 01.12. wieder im Spam (Testlauf 24). |
| N10 abgelaufener Bestätigungslink | behoben: Vorlage über `/auth/confirm`, Meldung und Knopf „Bestätigungsmail neu senden“ | ja, 26.11.: Meldung und Knopf auf `/anmelden?meldung=bestaetigung-abgelaufen`; ganzer Ablauf 27.11. (Teammitglied, Testlauf 12) | erledigt |
| N11 Verlauf sagt „Gerät“ auch bei Programmen | behoben in `6723af9`: „Meldung betrifft dieses Programm nicht“ | ja, 26.11. (Testlauf 8) | erledigt |
| N12 unbestätigtes Konto kommt hinein | Ursache: Link-Scanner der Hochschule hat den Link geöffnet. Behoben in `6723af9`: Seite mit Knopf „Jetzt bestätigen“ | ja, 26.11. (Testlauf 7): Link öffnet nur die Seite mit Knopf; Gegenprobe 27.11. (Teammitglied, Testlauf 12): ohne Klick auf den Link „Bitte bestätige zuerst …“ | erledigt |
| N13 Screenreader „B Benedict“ | zurückgezogen, Fehlalarm | – | – |
| N14 Trennung langer Wörter | behoben in `6aeda5a` (30.11.): `hyphens: auto` für Überschriften | ja, 30.11. (Testlauf 23) | erledigt |
| N15 Datenschutzseite ohne Kontakt | behoben in `9945d7d` (30.11.): Abschnitt „Kontakt“ mit Adresse | ja, 30.11. (Testlauf 20) | erledigt (M51) |
| N16 Konto ohne Haushalt nicht löschbar | behoben in `9945d7d` (30.11.): „Konto löschen“ auf „Haushalt einrichten“ | ja, 30.11. (Testlauf 21) | erledigt (M50) |
| N17 Sammelmail ohne BSI-Link und Prüfanleitung | behoben in `f474370` (01.12., 11:46): Abschnitt je Warnung mit Prüfanleitung und BSI-Link | ja, 01.12. (Testlauf 24, im Code bestätigt); lokale Vorschau richtig (Testlauf 26); echte Sammelmail 03.12. (Testlauf 32) | erledigt (M52) |
| N18 Edge doppelt in der Sammelmail | behoben in `f474370`: Prüfung fällt weg, wenn der Eintrag eine Warnung hat (Unit-Test) | ja, 01.12. (Testlauf 24); echte Sammelmail 03.12.: Thunderbird nur als Warnung (Testlauf 32) | erledigt (M44) |
| N19 weggelassene Prüfung kommt als eigene Erinnerung nach | neu in `f474370`, behoben in `20291b2` (02.12., 14:24): Ist die Warnung zugestellt und die Prüfung fällig, wird `erinnert_am` gesetzt | ja, 04.12.: keine Erinnerung zu Mozilla Thunderbird und Google Chrome (Testlauf 34) | erledigt (M58) |
| N20 Modell in einer Aufzählung ohne Treffer | neu in `764d8de`, behoben in `20291b2`: jedes Vorkommen zählt, Unit-Test A39 | nachgestellt mit `findeTreffer` (Testlauf 32); live nicht nachstellbar, kein passender Titel im Feed | erledigt; Folgefehler N21 |
| N21 fremdes Modell mit „Pro“ oder „Ultra“ trifft wieder | neu in `20291b2`, behoben in `ceda911` (03.12.): Modellnummer entscheidet, Unit-Test A40 | nachgestellt mit `findeTreffer` (Testlauf 33) | erledigt |
| N22 Datenschutzerklärung nennt die USA nicht | neu 07.12. (AVV-Prüfung), behoben in `c52015a` (07.12.) | 08.12.: USA und Grundlage stehen auf `/datenschutz` (Testlauf 38) | erledigt |
| N23 Schreibweise des Modells (Vigor 2960) | neu 08.12. (B18), behoben in `b39908f` (08.12.) | Testlauf 42: „Vigor 2960“ bekommt 0375 | erledigt |
| N24 Plattform nur in eine Richtung (Firefox für iOS) | neu 08.12. (B19), behoben in `b39908f` (08.12.) | Testlauf 42: Firefox für iOS und auf dem iPhone bekommen 0351 | erledigt |
| `npm ci` scheitert | behoben: Sperrdatei ergänzt | lokal geprüft 26.11.: läuft, Tests 60/60 | erledigt |

(überholt, Stand 26.11.) Nicht angefasst und weiter offen laut Wesam: F7 (N2, Rot klingt zu sicher; B6 nur teilweise), F8 (B7), F1, F5, F6, F11. Seit 29.11. sind alle umgesetzt und ab Testlauf 17 getestet.

## Testläufe

### Testlauf 1 – 26.11.2026 – Live-App ohne Login (curl)

Siehe `2026-11-26_pruefung-gegen-ms1.md`, Abschnitt „Testlauf 1“. Bestanden: M1, M26, M30, Vorschau online aus,
HTTPS und Weiterleitung, Region Frankfurt, Sicherheits-Header.

### Testlauf 2 – 26.11.2026 – Öffentliche Seiten im Browser, Farbkontraste

Tester: Benedict (mit Claude Code), Browser-Bereich der Claude-App (Chromium).

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| Anmelden, Registrieren, Passwort vergessen laden | bestanden | Titel im Tab passt („Anmelden – Update-Manager“ usw.), Sprache `de` |
| Handy 375 px und 320 px: seitlich schiebbar? | bestanden | Nein. Kleinste Schrift 16 px, Knöpfe und Felder 56 px hoch |
| `/passwort-neu` ohne Link | bestanden | Weiterleitung mit Hinweis „Der Link ist abgelaufen …“ |
| Farbkontraste in `globals.css` (Text ≥ 4,5 : 1, Rahmen/Grafik ≥ 3 : 1) | bestanden | Alle Text-Farben auf allen Hintergründen 4,7 bis 17,6 : 1; Rahmen 3,3 bis 3,9 : 1; `--linie` nur Schmuck |
| Anzeigename bei der Registrierung (F1) | nicht umgesetzt | Formular hat nur E-Mail und Passwort |
| Datenschutz-Link auf Anmelden/Registrieren (Q3) | nicht umgesetzt | geplant AP 3.8 |

Neue Befunde: N5 (Passwortlänge), N6 (Legende).

### Testlauf 3 – 26.11.2026 – Live-App mit Login

Tester: Benedict (Anmeldung selbst), Durchführung der Klicks durch Claude Code im Browser-Bereich (Chromium,
Fenster 722 px breit). Konto A und Haushalt A.

Reihenfolge: M29, M6, M14, M12, M13, Eintrag „Unbekannt / Chrome“, M24, M25 (Zwischenstand), M19 + M20 (ein
Abgleich), M32, M34, M21, Eintrag „Dell XPS 13“, Abgleich, M22, M23, M15, M16, M17, M18, M31, B9 (teilweise),
Eintrag „Google Chrome“ für den Mail-Test, M25 (Endstand). Ergebnisse stehen in der Übersicht oben.

Geklärt (kein Fehler): iPhone und MacBook blieben beim Abgleich grün, obwohl der Feed drei Apple-Meldungen enthält.
Grund: Benedict hatte die Apple-Warnungen vorher schon mit „Update eingespielt“ erledigt (Verlauf 26.11.). Eine
erledigte Meldung legt der Abgleich nicht neu an (`ignoreDuplicates` in `src/lib/abgleich-ausfuehren.ts`).

Neue Befunde: N1, N2, N3, N4, N7.

### Testlauf 4 – 26.11.2026 – Tests, die Benedict selbst durchführt

Tester: Benedict, Live-App, eigenes Konto. Ergebnisse so eingetragen, wie Benedict sie gemeldet hat.

| Nr. | Ergebnis | Bemerkung |
|---|---|---|
| M33 | bestanden | „passt alles“: Hinweis „Gespeichert.“, Name in der Mitgliederliste, zweites Speichern, Name nur aus Leerzeichen abgelehnt |
| M10 | bestanden | „passt alles“: nach Abmelden und „Zurück“ Anmeldeseite, keine Daten des Haushalts sichtbar |
| M4 | bestanden | „passt“: Meldung „E-Mail oder Passwort stimmt nicht.“ |
| M3 | bestanden | Screenshot: Hinweis „Fast geschafft: Wir haben dir eine E-Mail geschickt. Öffne den Link darin und melde dich danach an.“ Es kam keine Mail an (bei einem schon bestätigten Konto verschickt Supabase nichts). Siehe Befund N8 |

| M2 | bestanden | aus Benedicts eigener Registrierung bestätigt. Code: Link aus der Mail → `/auth/confirm` → `/dashboard` → ohne Haushalt weiter nach `/haushalt/einrichten` |
| M5 | bestanden | aus Benedicts eigener Einrichtung bestätigt. Code: `haushalt_anlegen`, danach `/dashboard` |
| B13 | teilweise | alten Bestätigungslink aus der Registrierungsmail erneut geöffnet: Anmeldeseite ohne Hinweis (Befund N10) |
| M37 | bestanden | „Hat alles geklappt“: Mail sofort da, neues Passwort gespeichert, Link beim zweiten Mal „abgelaufen“. Alle Mails der App landen bei Benedict im Spam-Ordner (Befund N9) |

Erkenntnis aus M3: In Supabase ist „Confirm email“ eingeschaltet. Damit gilt die im README genannte Grenze („niemand
prüft, ob eine E-Mail-Adresse der Person gehört“) für die Live-App nicht mehr. Außerdem verrät die Registrierung nicht,
ob es zu einer Adresse schon ein Konto gibt. Das schützt davor, dass Fremde fremde Adressen ausprobieren.

### Testlauf 5 – 26.11.2026, ca. 13:30–14:00 – Nachtest nach Wesams Korrektur

Tester: Benedict (Anmeldung selbst), Klicks durch Claude Code im Browser-Bereich (Chromium, Fenster 722 px breit).
Adresse: https://app.update-manager-haushalt.com. Live-Stand = `main`, Commit `69b534d`.
Damit die Chrome-Warnung für den Mail-Test unberührt bleibt, wurde vor jedem Klick auf einen Warnungsknopf geprüft,
welcher Knopf an der Stelle liegt.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| N6: Legende auf `/anmelden` | bestanden | „Aktuell – Kein offener Hinweis, keine Prüfung fällig.“ |
| N3 (M31): Hersteller nur Leerzeichen | bestanden | Meldung des Feldes: „Bitte trag hier etwas ein.“ (keine technische Browsermeldung mehr), Fokus im Feld, nichts gespeichert, Art und Modell bleiben stehen |
| Testeinträge anlegen | – | „Microsoft Edge“ (soll eine Warnung bekommen) und „Beispiel Thunderbird“ (falscher Hersteller, soll eine Rückfrage bekommen) |
| Abgleich jetzt starten | bestanden | „Abgleich fertig: 2 neue Warnungen und 1 neue Frage.“ Chrome und Edge: Warnung zu WID-TW-2026-0377, Thunderbird: Rückfrage zu WID-TW-2026-0380, Firefox: nichts Neues (diese Meldung ist schon erledigt) |
| N4: zwei Knöpfe „Update ist eingespielt“ | bestanden | Name der Knöpfe laut DOM: „Update ist eingespielt: Google Chrome“ und „Update ist eingespielt: Microsoft Edge“. Der Zusatz ist unsichtbar (`sr-only`). Mit einem echten Screenreader noch nicht angehört (optional: VoiceOver, Cmd+F5) |
| N1 (M23): „Update ist eingespielt“ bei Edge | bestanden | Warnung weg, Edge in der Leiste „aktuell“. Eintragsseite: „Zuletzt geprüft am 26.11.2026“, nächste Prüfung am 26.12.2026, Verlauf „Update eingespielt“. Chrome-Warnung unverändert |
| N1 (M21): „Nein, betrifft mich nicht“ bei Thunderbird | bestanden | Rückfrage weg, Eintrag wieder „Prüfung fällig“ (richtig: „Nein“ ist keine Prüfung). Verlauf „Meldung betrifft dieses Gerät nicht“, obwohl es ein Programm ist (neuer Befund N11) |
| Testeinträge löschen | bestanden | beide mit Häkchen und „Endgültig löschen“ gelöscht, „Der Eintrag wurde gelöscht.“ Danach 6 Einträge wie vorher |
| N8 (M3 noch einmal) und Spam-Hinweise | bestanden | Im ausgelieferten JavaScript stehen „Keine Mail da? Schau auch im Spam-Ordner nach. Vielleicht hast du schon ein Konto. Dann melde dich an oder nutze „Passwort vergessen?“.“ (Registrierung) und „… eine Stunde. Keine Mail da? Schau auch im Spam-Ordner nach.“ (Passwort vergessen). Benedict hat M3 mit seiner eigenen Adresse wiederholt: Der neue Satz erscheint nach dem Absenden |

Endstand der Übersicht: „Chrome braucht ein Update.“, 4 von 6 aktuell, Chrome Warnung, Firefox fällig.
Der Satz „Chrome braucht ein Update.“ und „dann ist die Lücke geschlossen“ sind weiter Befund N2 (F7, laut Wesam offen).

Neuer Befund: N11 (sehr klein).

### Testlauf 6 – 26.11.2026, nachmittags – Versuch N10 mit zweiter Adresse

Tester: Benedict, privates Fenster (Safari), Hochschul-Adresse.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| Registrieren mit der Hochschul-Adresse | wie erwartet | Es kam keine Mail, auch nicht im Junk-Ordner. Grund: Mit der Adresse gab es schon ein Konto von früher. |
| Anmelden mit dem neuen Passwort | wie erwartet | „E-Mail oder Passwort stimmt nicht.“ Eine zweite Registrierung ändert das alte Passwort nicht. |
| Anmelden mit dem alten Passwort (Konto angelegt am 26.11. gegen 12 Uhr) | auffällig | Anmeldung klappt, Seite „Dein Haushalt“ (Haushalt anlegen oder mit Code beitreten). Benedict hat die Adresse aber **nie bestätigt** und an ihr nie eine Mail der App bekommen. Trotzdem gilt das Konto als bestätigt. Deshalb kommt bei einer neuen Registrierung auch keine Mail (Befund N12). |
| M8: Beitreten mit falschem Code „ABCD123“ | bestanden | Meldung, dass es diesen Code nicht gibt (erwartet: „Diesen Code gibt es nicht.“) |
| Abmelden, „Passwort vergessen?“ an die Hochschul-Adresse | nicht bestanden | Es kam keine Mail, auch nicht im Junk-Ordner. Das Konto gibt es nachweislich, Supabase müsste also eine Mail verschicken. Im privaten Postfach kommen dieselben Mails sofort an (M37) |
| Quarantäne-Bericht der Hochschule (14:58) | Ursache gefunden | Microsoft 365 der Hochschule hat die Bestätigungsmail vom Vormittag als Phishing eingestuft und in Quarantäne verschoben. Die Passwort-Mail von 14:25 stand noch nicht im Bericht |

Ergebnis: N10 ließ sich mit dieser Adresse nicht testen, weil sie nicht neu ist. Den Test macht ein Teammitglied bei seiner
Registrierung (M9) mit einer Adresse, die noch nie benutzt wurde.
**An der Hochschul-Adresse (Microsoft 365) kommt keine Mail der App an**, weder Bestätigung noch Passwort-Link.
**Ursache laut Quarantäne-Bericht:** Microsoft 365 der Hochschule stuft die Mails als **„hohe
Phishingwahrscheinlichkeit“** ein und hält sie in der Quarantäne fest. Das ist die strengste Stufe. Freigeben kann
man sie als Nutzer meist nicht selbst, nur über „Freigabe anfordern“ bei der IT der Hochschule. Wichtig für R10,
weil der Tutor vermutlich eine Hochschul-Adresse nutzt (Befund N9, Ergänzung).

**Wichtig für N12:** Der Bericht zeigt eine Bestätigungsmail an die Hochschul-Adresse vom 26.11. um 09:17:04 (vermutlich
UTC). Supabase hat also eine Bestätigung verlangt, „Confirm email“ war zu dem Zeitpunkt an. Das Konto entstand
demnach wohl schon am Vormittag (Benedicts Erinnerung: gegen 12 Uhr). Bestätigt wurde es nie, denn die Mail liegt
bis heute in der Quarantäne. Trotzdem lässt es sich anmelden. N12 wird damit eher wahrscheinlicher.

### Testlauf 7 – 26.11.2026, ca. 15:20 – Prüfung von Commit `6723af9` (curl, ohne Anmeldung)

Geprüft mit einem erfundenen Code, der nichts einlösen kann. Es wurde kein Knopf gedrückt.

| Aufruf | Ergebnis | Bemerkung |
|---|---|---|
| `/auth/confirm` ohne Code | bestanden | 307 auf `/anmelden?meldung=bestaetigung-abgelaufen` |
| `/auth/confirm?token_hash=…&type=email` | bestanden | 200, Seite „E-Mail-Adresse bestätigen.“, „Tippe auf den Knopf, dann ist dein Konto fertig und du kommst zur Übersicht.“, Knopf „Jetzt bestätigen“. Das Öffnen allein löst nichts ein |
| `/auth/confirm?token_hash=…&type=recovery` | bestanden | 200, Seite „Neues Passwort festlegen.“, Knopf „Weiter“ |

Folge für die Tests: Bei M2, M37, B13 und N10 kommt jetzt nach dem Link ein Zwischenschritt mit Knopf. Die Anleitung
für das Teammitglied ist angepasst. Noch offen: ganzer Ablauf mit echtem Link (Teammitglied), N11 (Rückfrage bei einem Programm).

### Testlauf 8 – 26.11.2026, ca. 16 Uhr – Nachtest N11 und Tastatur-Check (B14)

Tester: Benedict (angemeldet), Klicks und Tasten durch Claude Code im Browser-Bereich (Chromium, 722 px breit).
Live-Stand: Commit `6723af9`.

**N11:** Test-Eintrag „Beispiel Thunderbird“ (Programm, Hersteller passt nicht) angelegt, Abgleich: „Abgleich fertig:
1 neue Frage.“ (Chrome und Firefox ohne Neues). „Nein, betrifft mich nicht“, danach Verlauf auf der Eintragsseite:
„Meldung betrifft dieses **Programm** nicht“. **Bestanden.** Eintrag danach gelöscht (Häkchen, Tab, Enter), wieder 6
Einträge. Die Chrome-Warnung für den Mail-Test blieb unberührt.

**Tastatur-Check (B14):**

| Seite / Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| Übersicht: Reihenfolge | bestanden | 9 Tab-Stopps: Logo, Abmelden, „Update ist eingespielt“, „Meldung des BSI ansehen“, Firefox-Aufgabe, „Abgleich jetzt starten“, dann Übersicht/Geräte/Haushalt unten. Danach wieder von vorn, keine Falle |
| Übersicht: Fokus sichtbar | bestanden | überall 3-px-Rahmen, bei dunklen Knöpfen mit Abstand (gut sichtbar) |
| Übersicht: Struktur | bestanden | Sprache `de`, h1 → h2 → h3 sauber, Bereiche Kopf/Navigation/Inhalt, aktiver Menüpunkt mit `aria-current="page"`, Logo-Link heißt „Update-Manager, zur Übersicht, Stand: Warnung“, Symbole für Screenreader ausgeblendet |
| Sprunglink „Zum Inhalt“ | fehlt | unkritisch: Vor dem Inhalt liegen nur 2 Tab-Stopps, und es gibt Bereiche und Überschriften |
| Neu eintragen: Felder und Gruppen | bestanden | Alle Felder haben ein Label. Die drei Auswahlgruppen stehen in `fieldset` mit `legend` („Was ist es?“ usw.) |
| Neu eintragen: Vorschlagstasten | bestanden | Enter auf „Browser“ füllt „Art“ und setzt den Fokus zurück ins Feld. Hinweis: 15 Vorschlagstasten heißen 15 zusätzliche Tab-Stopps |
| Neu eintragen: Schalter „Aktualisiert sich von selbst“ | bestanden | Leertaste schaltet, Text wechselt „Nein“ ↔ „Ja“ |
| Neu eintragen: Pfeiltasten in Auswahlkarten | bestanden | Simuliert: Pfeil nach unten setzt nur den Fokus, die Auswahl blieb bei „Jeden Monat“ (die simulierte Taste wird sofort losgelassen). Benedict hat mit echter Tastatur nachgeprüft: Pfeil nach unten wählt „Alle drei Monate“ mit aus |
| Neu eintragen: Zuständig | bestanden | Name der Auswahl „Benedict (du)“. Zunächst als N13 gemeldet, das war ein Fehlalarm (siehe N13) |
| Haushalt | bestanden | Tab-Stopps: Feld „Name“, „Namen speichern“, Navigation. Einladungscode als Text, ohne Kopier-Knopf (Kopieren über Markieren, siehe M7) |
| Eintrag löschen nur mit Tastatur | bestanden | Häkchen setzen, Tab auf „Endgültig löschen“, Enter |

Kein neuer Befund (N13 war ein Fehlalarm und ist zurückgezogen). Pfeiltasten mit echter Tastatur von Benedict bestätigt, B14 damit bestanden.

### Testlauf 9 – 26.11.2026, 15:54–15:55 – Echtes Smartphone (B10)

Tester: Benedict, eigenes iPhone, Safari, angemeldet auf https://app.update-manager-haushalt.com.
Übersicht, Geräte und Haushalt durchgeklickt, drei Bildschirmfotos.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| Übersicht, Geräte, Haushalt bedienbar | bestanden | „hab alles geklickt, nichts aufgefallen“ |
| Seitlich verschiebbar, abgeschnitten? | bestanden | Nein. Kopfzeile mit „Abmelden“ und die untere Navigation bleiben stehen, der Inhalt läuft darunter. Lange Zeilen brechen um |
| Untere Navigation und Safari-Leiste | bestanden | Die Navigation sitzt über der Adressleiste von Safari, nichts verdeckt. Der aktive Punkt ist hervorgehoben |
| Einladungscode | bestanden | Die Zeichen stehen einzeln in Kästchen, die letzte Vierergruppe bricht in eine neue Zeile. Gut lesbar |

Anmerkung: Auf dem Foto der Übersicht steht noch „Beispiel Thunderbird“. Das war der Test-Eintrag aus Testlauf 8, der
um 15:54 noch bestand. Um 16:05 geprüft: Er ist gelöscht, die Übersicht zeigt wieder „1 offen“ (Firefox).

### Testlauf 10 – 27.11.2026 – Mail-Test (täglicher Abruf)

Tester: Benedict, privates Postfach, Bildschirmfotos der Mail-Liste und der Warnungs-Mail. Live-Stand `6723af9`
(seit 26.11. 15:08 keine Änderung, F8 also nicht neu).

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| Anzahl der Mails | wie laut Code erwartet: 3 | 1. „Wichtiges Update für Google Chrome“ (Warnung), 2. „Bitte prüfen: Google Chrome“ (Erinnerung), 3. „Bitte prüfen: Mozilla Firefox“ (Erinnerung) |
| F8: höchstens eine gesammelte Mail pro Tag (B7) | nicht erfüllt | drei einzelne Mails zur selben Minute |
| Uhrzeit | bestanden | alle drei um 07:11 (Abruf läuft 6:00 UTC, Vercel startet ihn innerhalb der Stunde) |
| Absender | bestanden | „Update-Manager“ `hinweis@mail.update-manager-haushalt.com` (Kontomails kommen von `konto@…`) |
| Ordner | Spam (R10) | Alle drei im Spam-Ordner, von Benedict bestätigt (die Warnungs-Mail zeigt im Postfach auch den Knopf „Kein Spam“). Nicht auf „Kein Spam“ geklickt, damit sich beobachten lässt, ob sich die Einstufung mit dem Alter der Domain von selbst bessert |
| Inhalt der Warnung | bestanden, mit Befund N2 | Kopf „WARNUNG“, „Google Chrome braucht ein Update.“, „Für Google Chrome wurde eine Sicherheitslücke gemeldet. Installiere das neueste Update, dann ist die Lücke geschlossen.“, Schritte „So geht’s beim Browser“ (1–3), grüner Knopf „Zur Übersicht“, „Quelle: Meldung des BSI ansehen“. Die zu sichere Formulierung aus N2 (F7) steht also auch in der Mail |
| Link „Zur Übersicht“ | bestanden | Ziel beginnt mit `app.update-manager-haushalt.com` (von Benedict per Mauszeiger abgelesen). Absender und Links gehören damit zur selben Domain (Maßnahme 2 aus R10 wirkt auch in den Mails) |

Am 28.11. prüfen: keine zweite Mail zur Chrome-Warnung (M27), keine zweite Erinnerung zu Chrome und Firefox (M28,
höchstens einmal pro Woche).

### Testlauf 11 – 27.11.2026, vormittags – Beitritt per Code (M7)

Tester: Benedict. Code mit dem Konto A auf der Seite „Haushalt“ markiert und kopiert, im privaten Fenster mit dem
Konto B (ohne Haushalt) bei „Mit Code beitreten“ eingefügt.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| Beitritt mit kopiertem Code | bestanden | Seite „Haushalt“ in Konto B: Name des Haushalts, „2 Mitglieder“, „Benedict – Verwaltet den Haushalt“ und „Mitglied (du) – Mitglied“ |
| Anzeigename des neuen Mitglieds | wie erwartet (B5) | „Mitglied“, weil die Registrierung keinen Namen abfragt. Name und Rolle lauten gleich |

Damit ist auch M36 (zwei Mitglieder beantworten dieselbe Rückfrage) möglich. Mail-Test am 28.11.: Es werden keine
Mails erwartet (Warnung schon gemailt, Erinnerungen höchstens wöchentlich), der Beitritt ändert daran nichts.

### Testlauf 12 – 27.11.2026, bis 13:33 – Registrierung durch ein Teammitglied (nach interner Anleitung)

Tester: ein Teammitglied, eigene private Adresse (noch nie für die App benutzt), privates Browserfenster, neuer eigener Haushalt.
Rückmeldung 13:33 im Team-Chat: „Bei mir hat alles so funktioniert wie es in der Anleitung steht.“ Damit gelten alle
neun erwarteten Ergebnisse als erreicht. Details wie Uhrzeit, Spam ja/nein und Mail-Anbieter hat das Teammitglied nicht gemeldet.

| Schritt | Testfall | Ergebnis |
|---|---|---|
| 1 Registrieren: „Fast geschafft …“, nicht direkt in der App | N12-Gegenprobe | bestanden |
| 2 Anmelden ohne Bestätigung: „Bitte bestätige zuerst …“ und Knopf „Bestätigungsmail neu senden“ | N10, N12-Gegenprobe | bestanden |
| 3 Mail da, Link beginnt mit `https://app.update-manager-haushalt.com/auth/confirm` | N9, Vorlage aktiv | bestanden |
| 4 „Bestätigungsmail neu senden“: zweite Mail kommt | N10 | bestanden |
| 5 Link aus der ersten Mail, „Jetzt bestätigen“: Hinweis „abgelaufen oder schon benutzt“ | N10, B13 | bestanden |
| 6 Link aus der zweiten Mail, „Jetzt bestätigen“: angemeldet, „Dein Haushalt“ | M2 | bestanden |
| 7 Eigenen Testhaushalt anlegen: „Trag dein erstes Gerät ein.“ | M5, M11 | bestanden |
| 8 Übersicht, Geräte, Haushalt: nichts von Haushalt A | M9 | bestanden |
| 9 Direktlink auf die FRITZ!Box aus Haushalt A: keine Daten, eigene Liste | B9 | bestanden |

Ergebnis: N10 und N12 sind vollständig erledigt, der Zugriffsschutz zwischen zwei Haushalten (Q2) ist im Live-Betrieb
bestätigt. Nachgefragt für R10: Auch beim Teammitglied lagen beide Bestätigungsmails im Spam-Ordner.

### Testlauf 13 – 27.11.2026, nachmittags – Zwei Mitglieder, dieselbe Rückfrage (M36)

Tester: Benedict mit zwei Konten im selben Haushalt. Konto A im Browser-Bereich (Klicks durch Claude Code, neue
Adresse), Konto B („Mitglied“) im privaten Safari-Fenster über die alte Adresse `update-manager-rho.vercel.app`
(gleiche Datenbank).

| Schritt | Ergebnis | Bemerkung |
|---|---|---|
| Test-Eintrag „Beispiel Thunderbird“ (Programm) anlegen, Abgleich in Konto A | bestanden | „Abgleich fertig: 1 neue Frage.“ Keine neuen Warnungen für Chrome oder Firefox |
| Konto B öffnet die Übersicht mit der Rückfrage, klickt noch nicht | – | Rückfrage „Betrifft dich das? Beispiel Thunderbird“ zu WID-TW-2026-0380 sichtbar |
| Konto A antwortet „Nein, betrifft mich nicht“ | bestanden | Rückfrage weg, Thunderbird wieder „Prüfung fällig“ |
| Konto B klickt auf der alten Seite „Ja, das betrifft mich“ | bestanden | Seite lädt neu: keine Rückfrage, keine Warnung, Thunderbird „Prüfung fällig“ |
| Kontrolle auf der Eintragsseite (Konto A) | bestanden | Verlauf mit genau einem Eintrag: „Meldung betrifft dieses Programm nicht“. Keine Warnung |
| Aufräumen | bestanden | Test-Eintrag gelöscht. Übersicht wieder „4 von 6“, „1 offen“ (Firefox). Chrome-Warnung und Firefox für den Mail-Test am 28.11. unberührt |

### Testlauf 14 – 27.11.2026, ca. 17 Uhr – Schmale Bildschirme in der Vorschau (M35, lokal)

Tester: Claude Code für Benedict. App lokal gestartet (`npm run dev -- -p 3101` in einem Terminal-Tab), Prüfung im
Browser-Bereich mit simulierter Handy-Breite 375 × 812 und 320 × 700. Stand des Codes: `6723af9`. Vorschau mit
Beispieldaten („Familie Berger“), keine Verbindung zur Live-Datenbank.

Vorarbeit: Ein alter lokaler Entwicklungsserver vom 26.11. (11:03, Port 3100) blockierte den Start. Benedict hat ihn
mit `kill 71339` beendet. Danach lieferte die App Fehler 500 („Cannot find module …/@tailwindcss/turbopack/dist/index.js“),
weil der Zwischenspeicher `.next` noch vom alten Stand der Pakete stammte. `.next` in den Arbeitsordner von Claude Code
verschoben (wird neu erzeugt), danach lief alles.

| Seite / Breite | Ergebnis | Bemerkung |
|---|---|---|
| `/vorschau/viele`, 375 px | bestanden | Seite 375 px breit, kein Element ragt hinaus. Leiste mit 20 Leuchten, Namen nur für Screenreader („Acrobat Reader aktuell“ usw.) |
| `/vorschau/viele`, 320 px | bestanden | dito, Leuchten je 14 px breit, Zustände an Farbe und Muster unterscheidbar. „Überwachungskamera“ bricht um (N14) |
| Gerät mit langem Namen, 320 px | bestanden | Überschrift „Reolink Überwachungska / mera“, nichts abgeschnitten, nichts verschiebbar. Hinweis „Für dieses Gerät gibt es eine Warnung …“ gut lesbar (blendet beim Laden kurz ein) |
| Gerät mit langem Namen, 375 px | bestanden | Seite 375 px breit, kein Element ragt hinaus |

Server danach gestoppt, Terminal-Tab geschlossen, Ansicht zurückgesetzt. Neuer Befund: N14 (sehr klein).

### Testlauf 15 – 27.11.2026 – Testperson ohne IT-Kenntnisse (B11)

Tester: Benedict, Testperson 1 (keine IT-Vorkenntnisse), Live-App, eigenes neues Konto und eigener Haushalt.
Rückmeldung von Benedict am 28.11.: „er hatte keine Probleme“.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| Registrieren, Haushalt anlegen, Gerät eintragen, Hinweis erklären, ohne Hilfe | bestanden | laut Benedict ohne Probleme |
| Dauer unter 5 Minuten | bestanden | laut Benedict unter 5 Minuten |
| Bestätigungsmail | im Spam (R10) | Die Mail lag im Spam-Ordner, die Registrierung klappte trotzdem ohne Hilfe |

Name und Adresse der Testperson stehen bewusst nicht im Protokoll.

### Testlauf 16 – 28.11.2026 – Mail-Test, zweiter Tag (M27, M28)

Tester: Benedict, privates Postfach. Am Haushalt wurde seit dem 27.11. nichts geändert, was Chrome oder Firefox betrifft
(Chrome-Warnung offen, Firefox weiter fällig).

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| Keine zweite Mail zur Chrome-Warnung (M27) | bestanden | laut Benedict keine neue Mail vom Update-Manager |
| Keine zweite Erinnerung zu Chrome und Firefox (M28) | bestanden | dito. Nächste Erinnerung laut Code frühestens am 04.12. (höchstens einmal pro Woche) |

Damit ist der Mail-Test abgeschlossen. Die Testdaten bleiben laut Benedict bis nach MS4 (Beispieldaten für Abgabe und Tutor).
Optional: Am 04.12. prüfen, ob die wöchentliche Erinnerung zu Firefox wieder kommt (falls Firefox dann noch fällig ist).

### Testlauf 17 – 30.11.2026 – Neue Funktionen: Code, öffentliches Repo und öffentliche Seiten

Tester: Claude Code für Benedict. Repo-Klon auf `eb8c87c` gebracht (fast-forward). Live-App ohne Anmeldung (curl und
Browser), das Browser-Fenster war abgemeldet.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| Neuer Stand live | ja | `/datenschutz` 200, `/registrieren` hat das Feld „Dein Name“ (`anzeigename`), `/vorschau/mails` weiter 404 |
| Öffentliches Repo ohne Geheimnisse | bestanden | Git-Historie ohne Schlüssel, `.env.example` ohne Werte, nur Beispiel-Adressen; `qa/` nicht im Repo |
| M43 Datenschutzseite | bestanden | Inhalt vollständig bis auf die Kontaktmöglichkeit (Befund N15) |
| B12 Links zur Datenschutzseite | teilweise | Anmelden (Fuß), Registrieren (Fuß und Formular). Angemeldeter Bereich folgt |

### Testlauf 18 – 30.11.2026 – Neue Funktionen mit Konto A

Tester: Claude Code im Browser-Fenster, Benedict hat sich selbst angemeldet. Live-Stand `eb8c87c`.
Ausgangslage: Chrome mit offener Warnung (jetzt „Chrome ist möglicherweise betroffen.“), Firefox „Prüfung fällig“,
4 Einträge aktuell. Für den Abruf heute früh (erster mit Sammelmail) war in Haushalt A laut Code nichts
fällig. Nachtrag 30.11. (Benedict hat nachgesehen): Es kam keine Mail. Das passt zur Erwartung: Der Abruf verschickt
nichts, wenn nichts fällig ist.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| B12 im angemeldeten Bereich | bestanden | Fuß der Übersicht: „Datenschutz“ → `/datenschutz` |
| M49 (unbekannte ID, `/bestand/abc`, gelöschter Eintrag mit Zurück-Knopf) | bestanden | Liste mit „Diesen Eintrag gibt es nicht mehr. Vielleicht wurde er gelöscht.“, Screenreader bekommt den Hinweis (`role=alert`) |
| M39 | bestanden | kein Knopf „Konto löschen“, Satz zur Rollenübergabe. „Haushalt endgültig löschen“ ist für den Admin da und wurde **nicht** gedrückt |
| M46 | bestanden | Firefox auf Dell; Wegwerf-Gerät mit Thunderbird gelöscht, Thunderbird bleibt ohne Zuordnung |
| M47 | bestanden | Edge → sofort „1 neue Warnung“, Thunderbird → sofort „1 neue Frage“ |
| Mail-Test M44 vorbereitet | – | Edge (Warnung offen, noch ohne Mail) und Thunderbird (Rückfrage), beide neu und damit fällig, beide zuständig Benedict |

**Erwartung Mail-Test (laut Code):**
- **01.12. früh:** genau **eine** Mail an Benedict, Sammelmail „1 Warnung und 2 Prüfungen“: Warnung Edge, Prüfung Edge,
  Prüfung Thunderbird. Keine Mail an das Konto B (beide Einträge gehören Benedict). Firefox und Chrome sind
  erst am 04.12. wieder dran. Kommt bis dahin eine neue BSI-Meldung zu Chrome oder Firefox dazu, steht sie mit in
  derselben Mail.
- Danach: Rückfrage zu Thunderbird mit „Ja“ beantworten.
- **02.12. früh:** **eine Einzelmail** nur zur Thunderbird-Warnung.

Festhalten: Uhrzeit, Betreff, Spam ja/nein, ob alle Punkte drin sind, ob die Links stimmen.

Hinweis zur App: Die Übersicht zeigt Edge als Warnung und Thunderbird als Frage, nicht als „Prüfung fällig“ („Eine
Prüfung ist fällig“ = nur Firefox). Die Sammelmail wird Edge und Thunderbird trotzdem auch als Prüfung nennen (so in M44
vorgesehen). Beim Lesen der Mail darauf achten, ob das verwirrt.

Hinweis zum Werkzeug: Im ausgeblendeten Browser-Fenster ging mehrmals der erste Tastendruck nach einem Seitenwechsel
verloren. Jede Eingabe wurde deshalb vor dem Speichern geprüft, nichts wurde doppelt gespeichert.

### Testlauf 19 – 30.11.2026 – Lösch-Tests mit zwei Wegwerf-Konten (Anleitung `anleitung-loeschtests.md`)

Tester: Benedict, in zwei getrennten privaten Browserfenstern, mit zwei privaten Adressen, die noch nie in der App
waren. Wegwerf-Konto „Paula“ (Haushalt „Testhaushalt Löschen“, Gerät „Beispiel Testrouter“, zuständig Paula), Wegwerf-Konto
„Tom“. Rückmeldung von Benedict: „hat alles so geklappt wie beschrieben“.

| Schritt | Testfall | Ergebnis |
|---|---|---|
| Registrierung mit Namen, Haushalt anlegen: „Paula (du)“ | M45, B5 | bestanden |
| Tom tritt mit dem Code bei, ohne Leerzeichen abgetippt: 2 Mitglieder | M7 (2. Schreibweise) | bestanden |
| Paula überträgt die Admin-Rolle an Tom | M38, B2 | bestanden |
| Paula löscht ihr Konto (ohne Häkchen gesperrt, mit Häkchen gelöscht, Anmelden klappt nicht mehr) | M40, B1 | bestanden |
| Bei Tom: Paula weg, Testrouter noch da und jetzt „Alle im Haushalt“ | M40, B1 | bestanden |
| Tom löscht den Haushalt: „Haushalt einrichten“, alter Code ungültig, Konto bleibt | M42, B4 | Oberfläche bestanden (Datenbank offen) |
| Auf „Haushalt einrichten“ gibt es kein „Konto löschen“ | – | wie im Code erwartet: Befund **N16** |
| Tom legt „Testhaushalt 2“ an und löscht als einziges Mitglied sein Konto | M41, B3 | Oberfläche bestanden (Datenbank offen) |

Nicht geprüft: ob die Daten in der Datenbank wirklich weg sind (nur Wesam in Supabase) und M42 mit mehreren
Mitgliedern. M41, M42, B3 und B4 stehen deshalb auf „teilweise“, bis Wesam die Datenbank geprüft hat. Beide Wegwerf-Konten und beide Haushalte sind gelöscht, es bleibt nichts aufzuräumen.

### Testlauf 20 – 30.11.2026, ca. 11:35 – Nachtest N15 und N16 (Commit `9945d7d`)

Tester: Claude Code (Code gelesen, öffentliche Seite per curl ohne Anmeldung). Anlass: Wesams Nachricht von 11:03,
N15 und N16 sind live, Testfälle M50 und M51 in `docs/testfaelle.md`.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| M51 Datenschutzseite live | bestanden | Abschnitt „Kontakt“ mit Adresse (Mail-Link) für Auskunft, Löschung und alle Fragen zum Datenschutz; Satz, dass man Konto und Haushalt auch selbst löschen kann. Unter „So löschst du deine Daten“ neu der Weg ohne Haushalt. Für die Domain sind Mailserver eingetragen (MX). Dass die Weiterleitung ankommt, hat Wesam getestet, wir nicht |
| N16 im Code | umgesetzt | Unten auf „Haushalt einrichten“: Abschnitt „Konto löschen“, Pflicht-Häkchen „Ja, ich möchte mein Konto löschen.“, Knopf „Konto endgültig löschen“. Ein Fehler erscheint auf derselben Seite. Die Datenbankfunktion `konto_loeschen` löscht ohne Haushalt nur das Konto, eine neue Migration ist nicht nötig |
| M50 live | offen | braucht ein neues Konto ohne Haushalt (Wegwerf-Konto, Benedict registriert selbst). Am selben Tag bestanden, siehe Testlauf 21 |

Auswirkung auf den Mail-Test: keine. Der Commit ändert weder den täglichen Abruf noch die Mails.

### Testlauf 21 – 30.11.2026, mittags – Konto ohne Haushalt löschen (M50, Nachtest N16)

Tester: Benedict in Safari, mit einem neuen Wegwerf-Konto ohne Haushalt (Name und Adresse hier nicht notiert).
Benedict hat sich selbst registriert und die Mail bestätigt. Rückmeldung:
„ist da und hat alles geklappt wie du sagst“, dazu ein Screenshot der Seite „Haushalt einrichten“.

| Schritt | Ergebnis | Bemerkung |
|---|---|---|
| Unten auf „Haushalt einrichten“ gibt es „Konto löschen“ | bestanden | Screenshot: Überschrift „Konto löschen“, Satz „Du möchtest die App doch nicht nutzen? …“, Häkchen „Ja, ich möchte mein Konto löschen.“, roter Knopf „Konto endgültig löschen“ |
| „Konto endgültig löschen“ ohne Häkchen | bestanden | Browser verlangt das Häkchen, nichts passiert |
| mit Häkchen | bestanden | Anmeldeseite mit „Dein Konto ist gelöscht.“ |
| Anmelden mit derselben Adresse | bestanden | klappt nicht mehr |

Ergebnis: M50 bestanden, N16 behoben. Das Wegwerf-Konto ist gelöscht, einen Haushalt gab es nicht, es bleibt nichts
aufzuräumen. Haushalt A war nicht beteiligt (Mail-Test unberührt).

### Testlauf 22 – 30.11.2026, mittags – Zweiter Lösch-Test mit zwei Wegwerf-Konten (Anleitung `anleitung-loeschtests-2.md`)

Tester: Benedict, in zwei getrennten privaten Fenstern, mit zwei Wegwerf-Konten (A = Admin, B = Mitglied). A legt
„Testhaushalt 3“ an und trägt ein Gerät ein (Beispiel Testrouter). Rückmeldung von Benedict: „die Lösch-Tests haben
funktioniert und sind erledigt“, also alle Schritte wie in der Anleitung erwartet.

| Schritt | Testfall | Ergebnis |
|---|---|---|
| B tritt mit dem Code bei, abgetippt mit Leerzeichen zwischen den Vierergruppen: 2 Mitglieder | M7 (3. Schreibweise) | bestanden |
| A löscht den Haushalt: A landet auf „Haushalt einrichten“ | M42, B4 | bestanden (Oberfläche) |
| B lädt neu: landet auch auf „Haushalt einrichten“, vom Testrouter nichts mehr zu sehen | M42 (mehrere Mitglieder) | bestanden (Oberfläche) |
| A und B löschen ihr Konto unten auf „Haushalt einrichten“: „Dein Konto ist gelöscht.“ | M50 | bestanden (zweimal) |

Ergebnis: M7 jetzt vollständig bestanden (alle drei Schreibweisen). M42 und B4 in der Oberfläche vollständig, bleiben
„teilweise“ bis zur Datenbank-Prüfung durch Wesam (dazu kommt jetzt „Testhaushalt 3“). Beide Konten und der Haushalt
sind gelöscht, es bleibt nichts aufzuräumen. Haushalt A war nicht beteiligt (Mail-Test unberührt).

### Testlauf 23 – 30.11.2026, ca. 13:10 – Datenbank-Prüfung (Wesam), F12/F13, Nachtest N14

Anlass: Wesams Antwort auf Nachricht 5 (Chat, 12:57). Die Datenbank hat Wesam in Supabase geprüft, wir haben dort
keinen Zugriff. N14 hat Claude Code im Browser-Fenster nachgetestet.

| Punkt | Ergebnis | Bemerkung |
|---|---|---|
| Datenbank nach den Lösch-Tests (M41, M42, B3, B4) | bestanden (laut Wesam) | „keine Reste“: Die drei Testhaushalte („Testhaushalt Löschen“, „Testhaushalt 2“, „Testhaushalt 3“) sind vollständig gelöscht, keine leeren Haushalte, keine verwaisten Einträge (0) |
| F12, F13 (Kann) | Auskunft | F12 teilweise (einfache Sprache, Prüfanleitung, Schritte je Gerätetyp; keine eigene Erklärung pro BSI-Meldung), F13 nicht umgesetzt. Passt zum Blick in den Code am 30.11. |
| N14 Nachtest (Commit `6aeda5a`) | bestanden | Live-CSS: `h1, h2, h3` mit `hyphens: auto` (auch `-webkit-hyphens`). Auf der öffentlichen Datenschutzseite die Überschrift vorübergehend durch „Reolink Überwachungskamera“ ersetzt (nur im Browser, nichts gespeichert, danach neu geladen). 320 px: „Reolink / Überwa- / chungskamera“, 375 px: „Reolink Überwa- / chungskamera“, jeweils mit Trennstrich an der Silbe. Vorher „Überwachungska / mera“ ohne Trennstrich (Testlauf 14) |
| Testkonto für den Tutor (AP 3.8) | offen | Wesams Punkt 4 ist leer. Laut MS1 gehört es zu AP 3.8 in KW 51 |

Damit sind alle Befunde außer N9 behoben und M41, M42, B3, B4 bestanden.

### Testlauf 24 – 01.12.2026 – Mail-Test mit Sammelmail (M44, B7), Rückfrage Thunderbird

Tester: Benedict (Postfach und Übersicht in Konto A, je ein Screenshot). Auswertung und Abgleich mit dem Code:
Claude Code. Live-Stand `6aeda5a`. Erwartung aus Testlauf 18: genau eine Mail „1 Warnung und 2 Prüfungen“.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| Sammelmail an Konto A (M44) | bestanden | 01.12.2026, 07:11. Absender „Update-Manager“ `hinweis@mail.update-manager-haushalt.com`, Betreff „Update-Manager: 1 Warnung und 2 Prüfungen“, Kopf „Warnung“, Titel „Heute stehen 3 Dinge an.“. Liste „Das steht an“: „Microsoft Edge: möglicherweise betroffen, Update einspielen.“, „Microsoft Edge: Prüfung fällig.“, „Beispiel Thunderbird: Prüfung fällig.“, Knopf „Zur Übersicht“. Am 27.11. kamen dafür noch 3 einzelne Mails (Testlauf 10) |
| Nur eine Mail, Ordner, Konto B (M44, B7) | bestanden | laut Benedict: nur diese eine Mail; das Konto B bekam nichts (alle Punkte sind Benedict zugeordnet). Die Mail lag im **Spam** (privates Postfach, N9) |
| Inhalt gegen MS1 F8 | Abweichung (N17) | kein Link zur Meldung des BSI, keine Prüfanleitung, nur Verweis auf die Übersicht. Im Code bestätigt: `sammelMail` setzt keine `quelle`, die Einzelmail `warnMail` schon. „Update einspielen“ statt erst prüfen (vgl. N2) |
| Edge doppelt in der Liste | Abweichung (N18) | Warnung und „Prüfung fällig“ für denselben Eintrag; die Übersicht zeigt bei Edge nur „Warnung“ |
| Firefox nicht in der Mail | wie erwartet | Firefox ist „fällig“, wurde aber am 27.11. erinnert. Der Abruf erinnert frühestens nach 7 Tagen wieder (`tageSeit(erinnert_am) < 7`), also ab 04.12. |
| Zweiter Abruf am selben Tag | nicht prüfbar | Den Abruf kann nur Wesam auslösen. Laut Code setzt eine zugestellte Mail `gemailt_am` bzw. `erinnert_am`, ein zweiter Lauf fände die Punkte nicht mehr |
| Rückfrage Thunderbird mit „Ja, das betrifft mich“ beantwortet (M22) | bestanden | Benedict am 01.12. Danach auf der Übersicht unter „Als Nächstes“: „Warnung“ Beispiel Thunderbird, „Dein Gerät oder Programm ist möglicherweise betroffen. So prüfst du es: …“, Schritte „So geht’s“, „Update ist eingespielt“ und „Trifft nicht zu“, Link „Meldung des BSI ansehen“ zu WID-TW-2026-0380. Leiste: Chrome, Edge, Thunderbird „Warnung“, Firefox „fällig“, die anderen vier „aktuell“ |

Erwartung für den Abruf am 02.12.: genau eine **Einzelmail** „Sicherheitswarnung: Beispiel Thunderbird ist möglicherweise
betroffen“ mit Link zur Meldung des BSI, nur an das Konto A (zuständig Benedict). Sonst nichts: Die Edge-Warnung ist
gemailt, Edge und Thunderbird sind seit heute erinnert, Firefox erst ab 04.12. wieder. M48 an Edge folgte noch am 01.12. (Testlauf 25).

### Testlauf 25 – 01.12.2026 – „Trifft nicht zu“ an Edge (M48, Nachtest N2)

Tester: Benedict mit Konto A, zwei Screenshots (Seite von Edge, Übersicht). Live-Stand `6aeda5a`. M48 vorgezogen,
weil die Edge-Warnung in der Sammelmail schon geprüft ist (Testlauf 24). Laut Code ändert das nichts an der
Einzelmail zu Thunderbird am 02.12.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| Edge: „Trifft nicht zu“ | bestanden | Warnung weg. Seite von Edge zeigt jetzt „Gibt es ein Update?“ mit „Zuletzt geprüft: noch nie.“ und „Ich habe geprüft“ |
| Leuchte | bestanden | Edge von Rot auf „fällig“ (gelb gestreift), nicht Grün: richtig, weil Edge noch nie geprüft wurde |
| Verlauf | bestanden | „1 Eintrag“: „01.12.2026 Meldung betrifft dieses Programm nicht“ |
| Übersicht | bestanden | „Zwei Warnungen sind offen.“, „4 von 8 Geräten und Programmen sind aktuell. Zwei Prüfungen sind fällig.“ Leiste: Edge und Firefox „fällig“, Chrome und Thunderbird „Warnung“, vier „aktuell“ |
| Text der Warnung (N2) | bestanden | bei Thunderbird: „Dein Gerät oder Programm ist möglicherweise betroffen. So prüfst du es: Vergleiche deine Version mit den Versionen in der Meldung des BSI. Im Zweifel installiere das neueste Update …“, dazu „Meldung des BSI ansehen“ |
| Neuer Abgleich bringt die Meldung nicht wieder | folgt 02.12. | Der Abruf morgen gleicht neu ab. Steht Edge nicht in der Mail und bleibt „fällig“, ist auch dieser Teil bestanden |

Ergebnis: M48 bestanden, N2 behoben. Damit sind alle 65 Testfälle durchgeführt, offen ist keiner mehr.

### Testlauf 26 – 01.12.2026 – Code-Prüfung `f474370` (N17, N18)

Tester: Benedict mit Claude Code. Benedict hat den Commit auf GitHub gesehen, Wesam hatte sich noch nicht gemeldet.
Commit `f474370` von Wesam, 01.12. um 11:46: „N17 Sammelmail mit Prüfanleitung und BSI-Link je Warnung, N18 Eintrag mit
Warnung steht nicht zusätzlich als fällige Prüfung in der Mail“. Geprüft wurden der Code, die Unit-Tests und die lokale
Mail-Vorschau (`/vorschau/mails`, nur lokal). Eine echte Mail gab es noch nicht.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| Unit-Tests | bestanden | 64 von 64 (`npm test`), Typprüfung (`tsc --noEmit`) ohne Fehler. Der Test zu N18 wurde umgeschrieben: Chrome steht nur noch als Warnung da, Firefox als Prüfung |
| N17 im Code | behoben | `sammelMail` bekommt je Warnung den Link der neuesten Meldung. Jede Warnung hat einen eigenen Abschnitt mit „So prüfst du es: Vergleiche deine Version …“, „Trifft nicht zu“ wird erwähnt, und der Link steht nur da, wenn er auf eine Seite des BSI zeigt (`istSeiteDesBsi`). Auch die reine Textfassung der Mail enthält den Link |
| N17 in der lokalen Vorschau | bestanden | Sammelmail „1 Warnung und 2 Prüfungen“: „Mozilla Firefox: möglicherweise betroffen“ mit Prüfanleitung und „Meldung des BSI ansehen“ (Link auf wid.cert-bund.de). „Update einspielen“ ohne Prüfung kommt nicht mehr vor. Einleitung: „Ob sie dich wirklich betreffen, prüfst du selbst, wie unten beschrieben.“ |
| N18 im Code | behoben | `verteile` (`src/lib/sammeln.ts`) lässt die Prüfung weg, wenn derselbe Eintrag eine Warnung hat. Bleibt danach nur ein Punkt, kommt die Einzelmail mit BSI-Link |
| Folgefehler | Abweichung (N19) | Die weggelassene Prüfung bekommt kein `erinnert_am`. Der nächste Abruf schickt dann eine eigene Erinnerung zum selben Eintrag |
| Neue Testfälle | – | Wesam hat M44 an N18 angepasst und M52 (Prüfanleitung und BSI-Link in der Sammelmail) ergänzt. Damit gibt es 66 Testfälle |

Ergebnis: N17 und N18 sind im Code behoben, der Nachtest mit einer echten Sammelmail (M44, M52) fehlt noch. Neu ist N19
(geringfügig).

Die Erwartung für den Abruf am 02.12. bleibt gleich (siehe Testlauf 24): Thunderbird ist der einzige Punkt, also kommt die
Einzelmail. Die Änderung betrifft nur die Sammelmail.

### Testlauf 27 – 02.12.2026 – Einzelmail zu Thunderbird (M48 Rest, M54), Commit `764d8de` entdeckt

Tester: Benedict mit Konto A, ein Screenshot der Mail (Postfach im Browser).

Live war schon Wesams Commit `764d8de` vom 01.12. um 19:53. Wesam hatte ihn nicht angekündigt, die Version in der Mail hat ihn
verraten. Der Commit ändert unter anderem:
- Es gibt keine Rückfragen mehr, jeder Treffer ist Rot.
- Pro Person und Tag kommt höchstens eine Mail (`letzte_mail_am`, Migration 0008).
- Die Mails nennen die eingetragene Version.
- „Trifft nicht zu“ setzt das Prüfdatum.
- Die Testfälle in `docs/testfaelle.md` hat Wesam angepasst.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| Einzelmail Thunderbird | bestanden | 02.12.2026, 07:11, Absender „Update-Manager“ `hinweis@mail.update-manager-haushalt.com`, Betreff „Sicherheitswarnung: Beispiel Thunderbird ist möglicherweise betroffen“, Kopf „Warnung“, Text mit „So prüfst du es“, „So geht’s“ in 3 Schritten, unten der Link „Meldung des BSI ansehen“ (laut Benedict) |
| Nur diese eine Mail | bestanden | laut Benedict kam sonst nichts. Edge steht nicht darin, die Meldung zu Edge kam also nach „Trifft nicht zu“ nicht wieder (Rest von M48) |
| Version in der Mail (M54) | bestanden (Einzelmail) | „Bei dir eingetragen: Version 140.0.“ vor der Erklärung. Für die Sammelmail fehlt der Nachweis noch |
| Ordner | Spam (N9, R10) | dritter Abruf in Folge im Spam des privaten Postfachs |
| N19 nach `764d8de` | teilweise behoben | Den zweiten Abruf am selben Tag sperrt jetzt `letzte_mail_am`. Die zusätzliche Erinnerung am nächsten Tag bleibt (Code geprüft) |
| Code-Prüfung `764d8de` | durchgeführt | `npm test`: 70 von 70 bestanden (vorher 64). Gelesen: Abruf und Mailsperre, Abgleich, Server-Aktionen, Migration 0008, Übersicht |
| Abgleich mit echten Titeln aus dem Feed | bestanden | Nachgestellt mit `findeTreffer`: Thunderbird bei „Mozilla Firefox und Thunderbird“, Firefox bei „Mozilla Firefox, Firefox ESR, und Thunderbird“, MacBook bei „Apple iOS, iPadOS und macOS“, iPhone und iPad bei „Apple iOS und iPadOS“, FRITZ!Box 7590 bei „AVM FRITZ!Box, FRITZ!Repeater“, Pixel beim Android-Patchday: alle Treffer |
| Modell in einer Aufzählung | Abweichung (N20) | Kein Treffer mehr für FRITZ!Box 7590 bei „AVM FRITZ!Box 7490 und 7590“, Windows 11 bei „Microsoft Windows 10 und 11“, Galaxy S23 bei „Samsung Galaxy S24 und S23“ (nachgestellte Titel, mit `f474370` waren es Treffer) |
| Hinweise (nicht als Befund) | – | (a) „Trifft nicht zu“ schließt nur die angeklickte Meldung. Hat ein Eintrag zwei offene Warnungen, bleibt er rot (für M48 mit nur einer Warnung testen). Das ist eher richtig, weil die zweite Meldung zutreffen kann. (b) Ein Punkt gilt erst als erledigt, wenn alle Empfänger ihn bekommen haben. Scheitert der Versand an eine Adresse dauerhaft, bekommen die anderen ihn täglich neu (plausibel, Resend nimmt normale Adressen aber an). (c) Titel, die auf „iOS“ enden („Apple macOS und iOS“), treffen ein MacBook nicht mehr. Ein solcher echter Titel ist nicht bekannt |

Ergebnis: M48 vollständig bestanden (für den Stand vor `764d8de`). M54 bei der Einzelmail bestanden. Für `764d8de` steht ein
Nachtest aus (Anleitung folgt).

### Testlauf 28 – 02.12.2026 – Nachtest `764d8de`, Teil 1 (M20, M25, B6, M36, M48, M23, M56, M39), Aufbau der Sammelmail

Tester: Benedict, Konto A und Konto B (zwei Fenster), nach `anleitung-nachtest-764d8de.md`. Zwei Screenshots
(Übersicht vorher, Liste „Geräte und Programme“ am Ende). Die App lief unter der alten Adresse `update-manager-rho.vercel.app`,
das ist derselbe Build. Die Legende auf der Anmeldeseite hat Claude Code ohne Anmeldung angesehen.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| M20 Nur Grün, Gelb, Rot | bestanden | Leiste: 4 × „nichts offen“, Edge und Firefox „fällig“, Chrome und Thunderbird „Warnung“. Legende auf der Anmeldeseite: „Nichts offen“, „Prüfung fällig“, „Warnung“, keine Rückfrage |
| M25 Satz und Grün-Hinweis (F14) | bestanden | „Zwei Warnungen sind offen.“, „6 von 8 Geräten und Programmen ohne offenen Sicherheitshinweis. Zwei Prüfungen sind fällig.“, darunter „Grün heißt: …“ mit beiden Teilen |
| B6 Hinweis zu Grün | bestanden | siehe M25. Die offene Team-Frage ist damit erledigt |
| M48 „Trifft nicht zu“ (neue Fassung) | bestanden | Beispiel Thunderbird: Hinweis „Notiert: …“, die Leuchte wurde grün (nicht gelb), im Verlauf stand „Meldung betrifft dieses Programm nicht“ |
| M36 Zwei Mitglieder, dieselbe Warnung | bestanden | Das Konto B drückte danach auf der alten Seite „Update ist eingespielt“. Die Seite lud neu, die Warnung war weg, im Verlauf stand kein „Update eingespielt“ |
| M23 „Update ist eingespielt“ (neue Fassung) | bestanden | LibreOffice (The Document Foundation) war nach dem Speichern sofort rot. Danach kam „Erledigt. Die Warnung ist geschlossen, die Prüfung ist eingetragen.“ und die Leuchte wurde grün. LibreOffice ist gelöscht |
| M56 Gerät wird Programm | bestanden | Beim Testbrowser steht nach dem Umstellen des Testlaptops „Läuft auf: Keinem Gerät zugeordnet“. Beide sind gelöscht |
| M39 Verwalter mit Mitgliedern | bestanden | kein Knopf, neuer Satz „Du verwaltest diesen Haushalt. Gib zuerst die Verwaltung an ein anderes Mitglied ab …“ |
| Aufräumen | erledigt | „Microsoft Edge“ und „Beispiel Thunderbird“ sind gelöscht (Ende des Mail-Tests seit 30.11., R15) |
| Aufbau Sammelmail | erledigt | neu „Mozilla Thunderbird“ (Browser, Version 128.0, Warnung, noch nie geprüft) und „Beispiel Testlampe“ (Lampe, Prüfung fällig, noch nie geprüft), beide zuständig Benedict. Bis 04.12. nicht anfassen |

Endstand im Haushalt: Geräte Beispiel Testlampe (fällig), Apple Iphone 16 Pro, Apple MacBook Pro, AVM FRITZ!Box 7590 und
Dell XPS 13 (alle „nichts offen“). Programme Google Chrome (Warnung), Mozilla Thunderbird (Warnung) und Mozilla Firefox (fällig).

Erwartung für den Abruf am **03.12.**: genau eine Sammelmail „Update-Manager: 1 Warnung und 1 Prüfung“ an das Konto A.
- „Mozilla Thunderbird: möglicherweise betroffen“ mit „Bei dir eingetragen: Version 128.0.“, „So prüfst du es“ und „Meldung
  des BSI ansehen“ (M52, M54, N17).
- Mozilla Thunderbird steht nicht noch einmal als Prüfung da (N18, M44).
- „Beispiel Testlampe: Prüfung fällig“.
- Chrome und Firefox nicht, sie wurden vor weniger als sieben Tagen erinnert.

Erwartung für den **04.12.**: Ist N19 noch nicht behoben, steht „Mozilla Thunderbird: Prüfung fällig“ in der Mail, dazu Firefox
(und Chrome, je nach Tag der letzten Erinnerung). Ist N19 behoben, fehlt Mozilla Thunderbird.

### Testlauf 29 – 02.12.2026 – Nachtest `764d8de`, Teil 2 (M38, M39, M55, M57)

Tester: Benedict in Safari, drei private Tabs mit drei Testkonten von Wesam (A, B, C; C blieb unbenutzt), nach
`anleitung-nachtest-764d8de-teil2.md`. Namen und Adressen der Konten sind hier nicht notiert. Das Konto A blieb
unberührt, damit die Mails am 03. und 04.12. nicht gestört werden. Adresse `update-manager-rho.vercel.app` (derselbe
Build). Zwei Screenshots (Schritt 4 bei A, Schritt 8 bei B). Die Konten hatten keinen Namen hinterlegt und hießen deshalb
beide „Mitglied“ (Standardname laut `HaushaltEinrichten.tsx`).

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| Vorab | erledigt | A und B ohne Haushalt („Haushalt einrichten“) |
| Aufbau | erledigt | A legt „Testteil 2“ an, B tritt mit dem Code bei, beide zeigen 2 Mitglieder |
| M38 Verwaltung abgeben | bestanden | A gibt an B ab: „Erledigt. Jetzt verwaltet die andere Person den Haushalt.“ B „Verwaltet den Haushalt“, A „Mitglied“. Bei A sind „Verwaltung abgeben“ und „Haushalt löschen“ weg, bei „Konto löschen“ steht „Dein Konto und deine Anmeldung werden gelöscht. Der Haushalt und seine Einträge bleiben für die anderen.“ |
| M39 beim neuen Verwalter | bestanden | B nach dem Neuladen: „Verwaltung abgeben“ (Auswahl A) und „Haushalt löschen“ da, bei „Konto löschen“ kein Knopf, nur der Satz zur Verwaltung |
| M55 Name, Teil 1 | bestanden | B ändert „Mitglied“ auf „Testname Neu“: „Gespeichert.“, in beiden Tabs steht der neue Name |
| M57 Haushalt löschen | bestanden | Ohne Häkchen passiert nichts. Mit Häkchen: „Haushalt einrichten“ mit „Der Haushalt ist gelöscht, mit allen Einträgen.“ A landet nach dem Neuladen auch auf „Haushalt einrichten“ |
| M55 Name, Teil 2 | bestanden | B legt „Test Teil 2b“ an: In der Liste steht „Testname Neu (du)“, nicht „Mitglied“ |
| Aufräumen | erledigt | Name von B wieder „Mitglied“ (jetzt als Name im Konto gespeichert, vorher war keiner hinterlegt; sichtbar ist dasselbe). „Test Teil 2b“ gelöscht. Alle drei Konten sind ohne Haushalt, die Konten bleiben |

Ergebnis: M38, M55 und M57 bestanden, M39 auch aus Sicht des neuen Verwalters. Damit ist der Nachtest von `764d8de` bis
auf M16 (04.12.), M52 (Sammelmail 03.12.) und M53 (Wesam) durch. Die Auswertung der Sammelmail am 03.12. bekommt die nächste freie Nummer.

### Testlauf 30 – 02.12.2026 – B10 angemeldeter Bereich in Chromium

Tester: Claude Code im Browser-Bereich der Claude-App (Chromium), mit einem Testkonto von Wesam. Benedict hat sich dort
selbst angemeldet. Adresse `app.update-manager-haushalt.com`. Eigener Haushalt „Test Chromium“, am Ende gelöscht; das
Konto A blieb unberührt. Geprüft wurde, ob alles bedienbar ist und ob eine Seite seitlich schiebbar ist
(`scrollWidth` gleich Fensterbreite, kein Element ragt über den Rand). Statt Edge, weil Claude Code Edge nicht steuern
kann und Chrome nicht installiert ist. Edge und Chrome nutzen dieselbe Engine.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| Haushalt anlegen | bestanden | „Test Chromium“, danach leere Übersicht mit „Trag dein erstes Gerät ein.“ |
| Gerät anlegen | bestanden | Beispiel Testgerät (Laptop, ohne Version): „Gespeichert.“, gelb („Prüfung fällig“) |
| Programm anlegen | bestanden | Mozilla Firefox 100.0 auf Beispiel Testgerät: sofort „Abgleich fertig: 1 neue Warnung.“, rot, Karte mit Prüfanleitung und BSI-Link |
| Übersicht breit (1280 px) | bestanden | Leiste mit Namen darunter, Satz „1 von 2 Geräten und Programmen ohne offenen Sicherheitshinweis.“, „Grün heißt: …“ darunter |
| „Trifft nicht zu“ | bestanden | „Notiert: Die Meldung betrifft diesen Eintrag nicht. Die Prüfung ist eingetragen.“, Firefox grün |
| Bearbeiten | bestanden | Version 1.0 eingetragen: „Gespeichert.“, Verlauf „Version geändert“ |
| „Ich habe geprüft“ | bestanden | „Danke! Die Prüfung ist eingetragen.“, grün, nächste Prüfung 01.01.2027, Verlauf „Geprüft, alles aktuell“ |
| Seite „Haushalt“ | bestanden | Mitglieder, Einladungscode, Name, „Haushalt löschen“, „Konto löschen“ |
| Schmal 375 und 320 px | bestanden | Übersicht, Liste, Gerät, „Neu eintragen“ und „Haushalt“: auf keiner Seite seitlich schiebbar. Untere Leiste (Übersicht, Geräte, Haushalt) funktioniert. Unter 640 px stehen keine Namen unter der Leiste, das ist so gewollt (`max-sm:hidden`, für Screenreader im Text) |
| Aufräumen | erledigt | Haushalt mit Häkchen gelöscht: „Der Haushalt ist gelöscht, mit allen Einträgen.“ Wesams Testkonto ist ohne Haushalt und im Claude-Browser noch angemeldet |

Ergebnis: Der angemeldete Bereich läuft in Chromium breit und schmal ohne Fehler. B10 bleibt „teilweise“, es fehlt nur
noch Firefox (Benedict, `anleitung-firefox-b10.md`).

### Testlauf 31 – 02.12.2026 – B10 in Firefox

Tester: Benedict, Firefox am Mac (privates Fenster), mit einem von Wesams Testkonten in einem eigenen Haushalt, nach
`anleitung-firefox-b10.md` (Anmeldeseite, Haushalt, Gerät, Programm, „Trifft nicht zu“, Bearbeiten, „Ich habe geprüft“,
Seite „Haushalt“, schmale Ansicht 375 px, Haushalt löschen). Das Konto A blieb unberührt.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| B10 Firefox | bestanden | laut Benedict „läuft auch alles“: bedienbar, nichts seitlich verschoben. Ohne Screenshot |
| Aufräumen | erledigt | laut Benedict sind alle Testhaushalte gelöscht. Wesams Testkonten sind ohne Haushalt |

Ergebnis: B10 ist bestanden. Damit sind Safari (Mac und iPhone), Chromium (Engine von Chrome und Edge) und Firefox
abgedeckt.

### Testlauf 32 – 03.12.2026 – Sammelmail (M52, M54, N17, N18), Commit `20291b2` entdeckt

Tester: Benedict mit Konto A, zwei Screenshots der Mail (Postfach im Browser, oberer und unterer Teil). Abweichungen
und neuer Commit geprüft von Claude Code.

Live war schon Wesams Commit `20291b2` vom 02.12. um 14:24 („N19 Fällige Prüfung gilt mit zugestellter Warnung als
erinnert, N20 eigenes Modell auch hinten in einer Aufzählung erkennen“). Wesam hatte ihn nicht angekündigt. Neu ist
der Testfall M58 (N19). `npm test`: 71 von 71 bestanden (vorher 70).

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| Eine Sammelmail | bestanden | 03.12.2026, 07:11, Absender „Update-Manager“ `hinweis@mail.update-manager-haushalt.com`, Betreff „Update-Manager: 2 Warnungen und 2 Prüfungen“, Kopf „Warnung“, „Heute stehen 4 Dinge an.“, Knopf „Zur Übersicht“, Fußzeile „… an fällige Prüfungen erinnern wir höchstens einmal pro Woche.“ |
| M52 / N17 Prüfanleitung und BSI-Link je Warnung | bestanden | Google Chrome und Mozilla Thunderbird: je „möglicherweise betroffen“, „So prüfst du es: Vergleiche deine Version mit den Versionen in der Meldung des BSI …“, der Hinweis auf „Trifft nicht zu“ und der Link „Meldung des BSI ansehen“. Kein „Update einspielen“ ohne Prüfung |
| M54 Version in der Sammelmail | bestanden | „Bei dir eingetragen: Version 140.0.“ (Chrome) und „Version 128.0.“ (Thunderbird) |
| M44 / N18 Eintrag nur einmal | bestanden | Mozilla Thunderbird (noch nie geprüft, also fällig) steht nur als Warnung da, nicht zusätzlich als Prüfung |
| Beispiel Testlampe | bestanden | „Beispiel Testlampe: Prüfung fällig“ mit „Schau nach, ob es ein Update gibt, und hake die Prüfung danach in der App ab.“ |
| Abweichung: Google Chrome | richtig | Erwartet war Chrome nicht. Das BSI hat am 02.12. um 11:38 eine neue Meldung veröffentlicht: „Google Chrome: Mehrere Schwachstellen ermöglichen nicht spezifizierten Angriff“ (öffentlicher Feed, am 03.12. abgerufen). Eine neue Warnung gehört in die Mail |
| Abweichung: Apple Iphone 16 Pro „Prüfung fällig“ | richtig | Am 02.12. war das iPhone „nichts offen“ (Testlauf 28), im Feed gibt es keine neue Apple-Meldung. Laut Code wird es am 03.12. nur mit der Erinnerung „Jede Woche“ und der letzten Prüfung am 26.11. fällig (die App kennt 7, 30, 90 und 180 Tage). Die Seite des iPhones bestätigt das (Screenshot): „Zuletzt geprüft am 26.11.2026“, Erinnerung „Jede Woche“, Verlauf „Update eingespielt“ am 26.11. Nächste Erinnerung frühestens am 10.12. |
| N20 (behoben in `20291b2`) | bestanden | Mit `findeTreffer` nachgestellt: FRITZ!Box 7590 bei „AVM FRITZ!Box 7490 und 7590“, Windows 11 bei „Microsoft Windows 10 und 11“, Galaxy S23 bei „Samsung Galaxy S24 und S23“ sind Treffer. „AVM FRITZ!Box 7490“, „Samsung Galaxy S24“, „Samsung Galaxy Watch“ und „Microsoft Windows Server 2022“ sind keine. Echte Titel („AVM FRITZ!Box, FRITZ!Repeater“, „Apple iOS und iPadOS“) treffen weiter |
| Folgefehler | Abweichung (N21) | „Apple Iphone 16 Pro“ trifft jetzt „Apple iPhone 15 Pro“, ebenso Pixel 8 Pro bei „Google Pixel 9 Pro“ und Galaxy S23 Ultra bei „Samsung Galaxy S24 Ultra“ (nachgestellte Titel). Mit `764d8de` waren das keine Treffer. Ursache: Die neue Prüfung zählt auch „Pro“ oder „Ultra“ als Teil des eigenen Modells. Mit „nur Teile mit Ziffer“ in einer lokalen Kopie: alle drei Fälle richtig, N20 weiter behoben, 71 von 71 Tests bestanden |
| N19 (behoben in `20291b2`) | Nachtest 04.12. | Heute nicht sichtbar. Thunderbird und Chrome waren fällig und kamen nur als Warnung. Laut neuem Code gelten beide damit als erinnert (M58) |

Erwartung für den **04.12.** (ersetzt die Erwartung aus Testlauf 28, weil N19 behoben ist):
- Keine Erinnerung zu Mozilla Thunderbird und Google Chrome (M58, N19).
- Keine zu Beispiel Testlampe und Apple Iphone 16 Pro, beide wurden heute erinnert.
- Mozilla Firefox ja, zuletzt erinnert am 27.11. Ist das der einzige Punkt, kommt die Einzelmail „Bitte prüfen: Mozilla
  Firefox“.
- Kommt eine neue BSI-Meldung oder eine weitere fällige Prüfung dazu, steht sie mit in der Mail.

Danach M16 mit Mozilla Thunderbird, dann Mozilla Thunderbird und Beispiel Testlampe löschen.

Ergebnis: M52 und M54 bestanden, N17 und N18 live bestätigt und erledigt. N20 ist behoben, dafür gibt es den neuen
Befund N21 (geringfügig). Offen: M16 und M58 (04.12.), M53 (Wesam).

### Testlauf 33 – 03.12.2026 – Code-Prüfung `ceda911`, `be80d79`, `a646d53` (N21, A43, Produktdatenbank)

Tester: Claude Code für Benedict, lokal im Klon (Stand `a646d53`). Anlass: Wesams Nachricht vom 03.12. („Zwei Sachen sind
live (a646d53) …“). Die drei Commits kamen am 03.12. zwischen 09:10 und 09:29.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| Unit-Tests | bestanden | 75 von 75 (`npm test`), vorher 71. Neu sind A40 bis A43 |
| N21 (behoben in `ceda911`) | bestanden | Die 13 nachgestellten Fälle aus Testlauf 32 stimmen alle: „Apple iPhone 15 Pro“ trifft das Iphone 16 Pro nicht mehr, ebenso Pixel 9 Pro / 8 Pro und Galaxy S24 Ultra / S23 Ultra. N20 bleibt behoben (FRITZ!Box 7590, Windows 11, Galaxy S23 hinten in einer Aufzählung treffen). Auch „Dell XPS 15 und Latitude 13“ trifft das XPS 13 jetzt nicht mehr |
| A43 Titel ohne Hersteller (`a646d53`) | bestanden | „VLC media player“, „LibreOffice 7.6“, „7-Zip“ und „GIMP 2.10“ bekommen die Meldungen „VLC: …“, „LibreOffice: …“, „7-Zip: …“, „GIMP: …“. Mit `764d8de` bekam „LibreOffice 7.6“ keine. „Open WebUI“ und „PDF Reader“ (Unbekannt) bekommen keine fremden Meldungen (Open Office, Foxit) |
| Eigener Probelauf mit dem echten Feed (Q5) | bestanden | 32 typische Einträge gegen die 100 Titel im Feed vom 03.12. (18.09. bis 02.12.2026). Kein Eintrag bekam die Meldung eines anderen Produkts. Beispiele: iPhone und MacBook nur „Apple iOS, iPadOS und macOS“; Galaxy S23 und Tab S9 „Samsung Android“ und Android-Patchday; Pixel 8 „Google Android Pixel“ und Pixel-Patchday; Synology DS220+ „Synology DiskStation Manager“; Windows 11 die Microsoft-Patchdays; FRITZ!Box 7590 und HP OfficeJet nichts |
| Produktdatenbank (`be80d79`) | keine Abweichung | Wesam baut bewusst keine Produktdatenbank (README, „Bekannte Grenzen“). MS1 verlangt sie nicht: F6 und Q5 gleichen auf Produktebene ab, ein Abgleich über CPE und Versionsbereiche (NVD) ist laut MS1 eine mögliche Erweiterung für den Projektbericht. Laut MS1 sollte in MS3 entschieden werden, ob der CSAF-Feed genutzt wird |
| Wesams Liste „Offen bei dir: M53, M57, M58“ | Abweichung in der Liste | M57 ist seit 02.12. bestanden (Testlauf 29). Offen sind M16 und M58 (04.12.) und M53 (Wesam löst den Abruf aus) |
| Hinweise (nicht als Befund) | – | (a) Steht als Art „Office“ (freies Feld), gilt ein Eintrag „Microsoft Word“ als Office-Paket und bekommt auch Meldungen zu PowerPoint, OneNote und Outlook. Mit der Art „Programm“ nicht. Das war schon mit `764d8de` so. (b) Die BSI-Meldung vom 14.10. schreibt „Thunderbrid“, Thunderbird bekommt sie deshalb nicht (Tippfehler beim BSI, in MS1 als Grenze beschrieben). (c) „Norton 360“ bekommt „Norton Antivirus“ nicht (andere Produktbezeichnung) |

Ergebnis: N21 behoben, A43 richtig, eigener Probelauf ohne Fehlalarm. Der Probelauf ist eine gute Grundlage für den
Q5-Testfall (bis 13.12.).

### Testlauf 34 – 04.12.2026 – Mail am Tag nach der Warnung (M58, Nachtest N19)

Tester: Benedict mit Konto A, ein Screenshot der Mail (Postfach im Browser). Ausgewertet von Claude Code. Live ist
weiter `a646d53`, es gibt keinen neueren Commit.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| Genau eine Mail | bestanden | 04.12.2026, 07:11, Absender „Update-Manager“ `hinweis@mail.update-manager-haushalt.com`. Einzelmail „Prüfung fällig“: „Mozilla Firefox wartet auf eine Prüfung.“, „Schau bitte nach, ob Mozilla Firefox auf dem neuesten Stand ist. …“, „So geht's beim Browser“ mit drei Schritten, Knopf „Prüfung abhaken“, Fußzeile „… an fällige Prüfungen erinnern wir höchstens einmal pro Woche.“ Der Betreff ist auf dem Screenshot nicht zu sehen, laut Code „Bitte prüfen: Mozilla Firefox“ |
| M58 / N19 keine Erinnerung zu Thunderbird und Chrome | bestanden | Beide hatten am 03.12. eine Warnung bei fälliger Prüfung. Jedes Mitglied bekommt höchstens eine Mail am Tag, mehrere Punkte kommen in eine Sammelmail. Eine Einzelmail heißt also: Firefox war der einzige Punkt für Benedict |
| M28 wöchentliche Erinnerung | bestanden | Firefox wurde zuletzt am 27.11. erinnert und kam genau 7 Tage später wieder |
| Beispiel Testlampe, Apple Iphone 16 Pro | richtig | nicht in der Mail, beide wurden am 03.12. erinnert |
| Knopf „Prüfung abhaken“ (Code) | richtig | Er führt auf die Seite des Eintrags (`/bestand/<id>`), dort trägt man die Prüfung erst mit „Ich habe geprüft“ ein. Ein Link-Scanner, der den Link öffnet, hakt also nichts ab (vgl. N12) |

Ergebnis: M58 bestanden, N19 erledigt. Damit ist kein Befund mehr offen. Offen bleiben M16 (heute, mit Mozilla
Thunderbird, Anleitung `anleitung-m16.md`) und M53 (Wesam).

### Testlauf 35 – 04.12.2026, vormittags – Nachtest M16 mit Mozilla Thunderbird (Anleitung `anleitung-m16.md`)

Tester: Benedict mit Konto A (über die alte Adresse `update-manager-rho.vercel.app`, gleicher Build), Screenshots der
Liste und der Seite des Eintrags. Ausgewertet von Claude Code. Ausgang: Mozilla Thunderbird, Version 128.0, offene
Warnung, noch nie geprüft.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| Version zuerst über „Bearbeiten“ | kein Testschritt | Die Liste zeigte „Browser, Version 140.0. Noch nie geprüft.“ Eine Änderung über „Bearbeiten“ ist keine Prüfung (laut Code Verlauf „Version geändert“, kein Prüfdatum). Danach über „Ich habe geprüft“ weitergemacht |
| Ohne Häkchen, neue Version 141.0 | bestanden | „Zuletzt geprüft am 04.12.2026.“, Version 141.0, Verlauf mit 3 Einträgen, oben „Update eingespielt 140.0 → 141.0“, darunter „Geprüft, alles aktuell“. Die Warnung bleibt offen: „Warnung“ in Rot, das Häkchen „Die Warnung ist damit erledigt …“ steht weiter da |
| Mit Häkchen | bestanden | Thunderbird ist danach grün (laut Benedict, ohne Screenshot) |

Ergebnis: M16 bestanden (F7, F10). Damit ist nur noch M53 offen (Wesam). Aufräumen erledigt: Mozilla Thunderbird und
Beispiel Testlampe sind gelöscht (Screenshot der Liste).

### Testlauf 36 – 07.12.2026 – B10 in Chrome (Windows)

Tester: Benedict, Google Chrome auf seinem Windows-Rechner, angemeldet. Ergebnis so eingetragen, wie Benedict es
gemeldet hat (ohne Screenshot).

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| B10 Chrome | bestanden | laut Benedict „hat alles gepasst“: angemeldet, alles bedienbar, nichts seitlich verschoben |

Ergebnis: Damit ist B10 in allen Browsern aus MS3 geprüft: Chrome (Windows), Firefox und Safari (Mac) und ein echtes
Smartphone (iPhone mit Safari). Die Abweichung „Chromium statt Chrome“ entfällt.

### Testlauf 37 – 07.12.2026 – Benutzertest in Sprint S4, zweite Testperson (B11)

Tester: Benedict. Testperson 2, nicht die Person aus Testlauf 15. Live-App, eigenes neues
Konto der Testperson. Anlass: MS3 plant den Benutzertest in Sprint S4 (07. bis 13.12.). Ergebnis so eingetragen, wie
Benedict es gemeldet hat.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| Haushalt und Gerät anlegen, ohne Hilfe | bestanden | ohne Hilfe, nirgends gestockt. Eingetragen: iPhone |
| Warnung erklären | bestanden | laut Benedict gut erklärt |
| Zeit unter 5 Minuten | bestanden | 4 Minuten |

Ergebnis: B11 (Q1) bestanden, jetzt mit zwei Testpersonen (27.11. und 07.12.). Testdaten: Konto und Haushalt der
Testperson, nach MS4 löschen (siehe „Testdaten“). (überholt: von der Testperson selbst gelöscht, gemeldet am 07.12.)

### Testlauf 38 – 08.12.2026 – Nachtest `c52015a` und `22bae2e` (N22, M43, M56, B15–B20, F13)

Tester: Claude Code für Benedict. Repo-Klon auf `22bae2e` gebracht (fast-forward), Live-App ohne Anmeldung (curl).
Anlass: Wesams Nachricht vom 07.12. um 20:50 (Antwort auf Nachricht 10 und 11).

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| N22 live (`/datenschutz`) | bestanden | „Vercel ist ein Unternehmen aus den USA und kann Daten auch dort verarbeiten.“ Bei Resend: Kontodaten und Protokolle in den USA, „darunter deine E-Mail-Adresse“. Grundlage: Data Privacy Framework (Art. 45 DSGVO), bei Resend zusätzlich Standardvertragsklauseln (Art. 46 DSGVO). N22 behoben |
| Angabe „Vercel ist nach dem Data Privacy Framework zertifiziert“ | stimmt | Vercel Privacy Notice (gültig ab 01.06.2026), Abschnitt „Data Privacy Framework“: Vercel ist für das EU-U.S. DPF zertifiziert |
| M43 mit neuem Soll | bestanden | siehe N22. Link im Fuß unverändert |
| B15–B20 in `docs/testfaelle.md` | übernommen | Wortgleich mit Nachricht 11, Abschnitt „Erreichbarkeit und Abgleich (Q4, Q5)“ |
| Soll von M56 | angepasst | „Bei Firefox steht ‚Läuft auf: Keinem Gerät zugeordnet‘ …“, passt zum Ergebnis vom 02.12. |
| http → https | bestanden | `http://app.update-manager-haushalt.com` antwortet mit 308 auf https (Vorarbeit für B15) |
| `npm test` auf `22bae2e` | bestanden | 77 von 77 (vorher 75): zwei neue Tests für die Sicherheitstipps (F13) |
| `22bae2e` gelesen | neuer Testfall | F13 Sicherheitstipps je Gerätetyp auf der Seite des Eintrags, neuer Testfall M59. Dazu Reste der Rückfrage entfernt (Übersicht, Leuchten, Anlage). Die Übersicht ist stark umgebaut: kurzer Nachtest durch Benedict nötig (R14), dabei M59 |

Vercel-Plan laut Wesam: Hobby, also kein AVV. Wird im Bericht als Abweichung begründet (`avv-pruefung.md`).
R10 laut Wesam: Wahrscheinlichkeit 3, Auswirkung bleibt 2.

### Testlauf 39 – 08.12.2026 – Nachtest `22bae2e`: Übersicht und Sicherheitstipps (M59)

Tester: Benedict mit Konto A, nach den Schritten aus dem Chat mit Claude Code. Ergebnis so eingetragen, wie
Benedict es gemeldet hat („1–5 ja“, ohne Screenshot).

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| Umgebaute Übersicht | bestanden | sieht normal aus, nur Grün, Gelb und Rot |
| Router (AVM FRITZ!Box 7590) | bestanden | „Sicherheitstipps für Router“, erster Tipp „Ändere das Standardpasswort …“ |
| Handy (Apple iPhone 16 Pro) | bestanden | „Sicherheitstipps für Handys und Tablets“ |
| Browser | bestanden | „Sicherheitstipps für Browser“ |
| Spielkonsole (Beispiel Spielkonsole, kurz angelegt) | bestanden | „Sicherheitstipps für Geräte“. Danach gelöscht |

Ergebnis: M59 bestanden (F13). Die umgebaute Übersicht zeigt keine Auffälligkeiten. Offen sind noch M53 (Wesam) und
B15–B20 (Abschlusstests).

### Testlauf 40 – 08.12.2026 – B15 (Q4) und Vorbereitung von B18–B20 (Q5)

Tester: Claude Code für Benedict, ohne Anmeldung (curl, Python, Browser-Bereich der Claude-App). Lokaler Klon auf
`22bae2e`.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| B15 https | bestanden | `https://app.update-manager-haushalt.com` antwortet mit 200, dazu `Strict-Transport-Security` (2 Jahre) |
| B15 http → https | bestanden | `http://…` antwortet mit 308 auf `https://…/` |
| B15 Zertifikat | bestanden | Let's Encrypt, ausgestellt für `app.update-manager-haushalt.com`, gültig vom 26.11.2026 bis 24.02.2027, TLS 1.2. Der Browser lädt die Seite ohne Warnung |
| B15 ohne Installation | bestanden | Webanwendung im Browser, Anmeldeseite lädt direkt |
| Q5: Feed des BSI geholt | erledigt | 100 Meldungen (24.09. bis 07.12.2026) |
| Q5: Vorhersage mit `findeTreffer` | 2 Auffälligkeiten | 20 Einträge geplant (`q5-testplan.md`). 18 wie erwartet. Abweichend: „Firefox für iOS“ bekommt die Meldungen für Firefox am Computer (Q5-16), „Vigor 2960“ mit Leerzeichen bekommt die Meldung zu „Vigor2960“ nicht (Q5-10). Live-Test folgt |

Ergebnis: B15 bestanden (Q4).

### Testlauf 41 – 08.12.2026 – B16 (Teil 1), B18–B20 (Q5) live

Tester: Benedict hat das neue Konto für B16 selbst registriert, bestätigt und sich im Browser-Bereich der Claude-App
angemeldet. Danach Klicks durch Claude Code: Haushalt „Testhaushalt Q5“, 22 Einträge nach `q5-testplan.md`. Jeder
neue Eintrag wird beim Speichern sofort abgeglichen (M47). Abgelesen auf der Übersicht (Meldung je Eintrag).
Feed des BSI vom 08.12. (100 Meldungen).

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| B16 Teil 1 (Benedict) | bestanden | Neue Adresse registriert. Anmelden vor dem Klick auf den Bestätigungslink: kein Zugang (laut Benedict). Nach „Jetzt bestätigen“ Anmeldung möglich. Teil 2 (Tutor-Testkonten) folgt |
| B18 richtige Treffer (Q5-01 bis Q5-10, Q5-21) | 10 von 11 richtig | VLC 0390, LibreOffice 7.6 0385 (beide Titel ohne Hersteller), Chrome 0388, Edge 0377, Thunderbird 0380, Galaxy S23 0389, Synology DS220+ 0374, Foxit PDF Reader 0386, Vigor2960 0375, iPhone 16 Pro 0352. **Abweichend:** „Vigor 2960“ mit Leerzeichen bekommt 0326 (Reihe) statt 0375 (Befund N23) |
| B19 keine falschen Treffer (Q5-11 bis Q5-16, Q5-22) | 5 von 7 richtig | Ohne Warnung wie erwartet: Vigor2865 (nicht 0375/0364), Xbox Series X, Acrobat Reader, VirtualBox, EdgeRouter X. **Abweichend:** „Firefox für iOS“ und „Firefox“ als App auf dem iPhone bekommen 0380 für Firefox am Computer (Befund N24) |
| B20 unklare Fälle | untersucht | siehe `q5-testplan.md`, Abschnitt „Bewertung der unklaren Fälle“ |
| Vergleich mit der Vorhersage aus Testlauf 40 | stimmt | Alle 22 Einträge zeigen live dieselbe Meldung wie lokal mit `findeTreffer` berechnet |
| Farbe | bestanden | 16 Warnungen, alle rot mit „… ist möglicherweise betroffen.“ |

Ergebnis: B16 teilweise (Teil 1 bestanden), B18 und B19 nicht bestanden (N23, N24, an Wesam), B20 bestanden. Der Haushalt bleibt bis zum Abruf am
09.12. stehen: Die Sammelmail an das neue Konto ist der Test für B17. Danach Haushalt und Konto löschen.

### Testlauf 42 – 08.12.2026, vormittags – Nachtest `b39908f` (N23, N24, B18, B19)

Tester: Claude Code für Benedict, im Testhaushalt Q5 (Konto aus B16, angemeldet im Browser-Bereich der Claude-App).
Anlass: Wesams Nachricht vom 08.12. um 10:33. Repo-Klon auf `b39908f`, `npm test`: 83 von 83 bestanden (vorher 77, neu
A44–A49). Vorhersage mit `findeTreffer` für alle Einträge: wie erwartet. Die alten Einträge blieben stehen, die
betroffenen Fälle wurden zusätzlich neu angelegt (Q5-23 bis Q5-30 in `q5-testplan.md`).

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| N23: „Vigor 2960“ neu angelegt | bestanden | 0375 „DrayTek Vigor2960“, wie „Vigor2960“ |
| N23: „Vigor2865“ neu angelegt | wie erwartet | 0326 „DrayTek Vigor“ (Reihe), jetzt gleich wie „Vigor 2865“ |
| N23: „Galaxy S 23“ neu angelegt | bestanden | 0389, wie „Galaxy S23“ |
| N24: „Firefox für iOS“ neu angelegt | bestanden | 0351 „Mozilla Firefox für iOS“ statt 0380 |
| N24: „Firefox“ als App auf dem iPhone 16 Pro | bestanden | 0351 statt 0380 |
| N24: „VLC media player“ als App auf dem Galaxy S23 | bestanden | 0329 „VLC für Android“ |
| Grenze: „Chrome“ als App auf dem iPhone | wie von Wesam beschrieben | 0388 „Google Chrome“ (Meldung zum Computer), weil das BSI keine eigene iOS-Meldung zu Chrome hat |
| „Apache Open Office“ neu angelegt | bestanden | 0387 „Apache OpenOffice“ (Wesams Korrektur zum Probelauf vom 25.11.) |
| Alle übrigen Einträge aus Testlauf 41 | unverändert richtig | Die Übersicht zeigt je Eintrag eine Meldung. Die alten Einträge zu N23 und N24 zeigen jetzt auch die richtige (0375, 0351, 0326) |
| Ohne Warnung | bestanden | Acrobat Reader, VirtualBox, Xbox Series X, EdgeRouter X, Ryzen 5 3600 |

Ergebnis: N23 und N24 behoben, B18 und B19 bestanden. Stand im Testhaushalt: 30 Einträge, 25 mit Warnung, 5 Prüfungen
fällig. Hinweis: Schon gespeicherte falsche Warnungen bleiben laut Wesam stehen, bis man sie erledigt. Das betrifft nur
Einträge, die vor `b39908f` angelegt wurden.

### Testlauf 43 – 09.12.2026, morgens – B17 Sammelmail, Vorbereitung M53

Tester: Benedict (Postfach des Q5-Kontos), Claude Code für Benedict (Testhaushalt Q5, Browser-Bereich der Claude-App).
Anlass: B17, der normale tägliche Abruf am Morgen. Nachricht 13 an Wesam war noch nicht verschickt, deshalb kam die
erste Mail mit dem Abruf um 7:11 statt am Vorabend.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| B17: Mail aus dem täglichen Abruf | bestanden | 09.12., 7:11, Absender Update-Manager. Betreff „Update-Manager: 25 Warnungen und 5 Prüfungen“, Überschrift „Heute stehen 30 Dinge an.“ Passt zur Übersicht (25 Warnungen, 5 Prüfungen fällig) |
| B17: Inhalt | bestanden | Je Eintrag „möglicherweise betroffen“, Hinweis ohne eingetragene Version, Link „Meldung des BSI ansehen“ (gesehen: Samsung Galaxy S 23, Google Pixel Watch 3) |
| M53 vorbereitet: „7-Zip“ neu angelegt | wie erwartet | Programm, Hersteller Igor Pavlov, ohne Gerät. „Abgleich fertig: 1 neue Warnung“, Treffer 0394 „7-Zip“. Am 08.12. war 0367 die neueste 7-Zip-Meldung, 0394 ist seitdem neu im Feed. Jetzt 31 Einträge, 26 Warnungen offen |

Ergebnis: B17 bestanden (Q4). Offen ist nur noch M53: Wesam löst den Abruf heute einmal aus (Nachricht 13). Erwartet:
keine zweite Mail am 09.12., die Mail zu 7-Zip kommt am 10.12. morgens. Bei nur einem Punkt ist das die ausführliche
Einzelmail.

### Testlauf 44 – 09.12.2026, abends – M53 zweiter Abruf am selben Tag

Tester: Wesam (Abruf ausgelöst), Benedict (Postfach des Q5-Kontos).
Anlass: Nachricht 13. Das Q5-Konto hatte am 09.12. um 7:11 seine Morgenmail (Testlauf 43), danach wurde 7-Zip angelegt.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| Abruf von Hand, 19:45 | ohne Fehler | laut Wesam: ok, 0 fehlgeschlagen |
| Abruf von Hand, 19:46 | ohne Fehler | dritter Abruf am selben Tag |
| M53: keine zweite Mail am selben Tag | bestanden | Benedict: keine neue Mail im Postfach des Q5-Kontos nach 19:45 |
| M53: neue Warnung kommt am nächsten Tag | offen | Mail zu 7-Zip (0394) am 10.12. gegen 7:11 erwartet |

Ergebnis: M53 Teil 1 bestanden. M53 bleibt offen bis zur Mail am 10.12.

### Testlauf 45 – 10.12.2026, morgens – M53 Mail am nächsten Tag

Tester: Benedict (Postfach des Q5-Kontos), Claude Code für Benedict (Übersicht im Testhaushalt Q5, BSI-Feed).
Anlass: M53 Teil 2. Erwartet war eine Mail zu 7-Zip. Seit dem 09.12. morgens hat das BSI aber noch vier neue Meldungen
veröffentlicht, die zum Testhaushalt passen. Wesams Abrufe am Abend (Testlauf 44) haben sie gespeichert, aber nicht gemailt.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| Mail am 10.12. | bestanden | 7:11, Betreff „Update-Manager: 6 Warnungen“, „Heute stehen 6 Dinge an.“ Keine Prüfungen, die kamen schon am 09.12. |
| 7-Zip in der Mail | bestanden | „Igor Pavlov 7-Zip: möglicherweise betroffen“, Übersicht: 0394 |
| Die übrigen fünf | richtig | Alle aus Meldungen vom 09.12., tagsüber veröffentlicht, also nach der Morgenmail: ThinkPad E14 → 0402 „Lenovo Computer (MediaTek WLAN)“ (vertretbar wie bei B20), Chrome und Chrome auf dem iPhone → 0401 „Google Chrome“ (Grenze wie bei B20), Thunderbird → 0397 „Mozilla Firefox, Mozilla Firefox ESR und Mozilla Thunderbird“, Acrobat Reader → 0399 „Adobe Acrobat, Acrobat Reader und Acrobat 2024“ |
| Nicht in der Mail | richtig | Die beiden „Firefox“-Einträge laufen auf dem iPhone und behalten 0351 (iOS), die neue Meldung für den Computer gilt nicht für sie (N24). Edge, Ryzen 5 3600 und Dell XPS 13 haben keine neue Meldung (Patchday von Microsoft, AMD Video BIOS und Adobe Creative Cloud passen nicht) |

Ergebnis: M53 bestanden. Alle neuen Warnungen vom 09.12. kamen nicht am selben Abend, sondern gesammelt am nächsten Morgen
in einer Mail. Acrobat Reader war bei B19 ohne Warnung, weil es damals nur Meldungen zu anderen Adobe-Produkten gab. 0399
nennt Acrobat Reader ausdrücklich, die Warnung ist also richtig.

**Aufräumen am 10.12. (nach Testlauf 45, Benedicts OK im Chat):** Claude Code hat im Browser-Bereich der Claude-App
zuerst den „Testhaushalt Q5“ gelöscht („Der Haushalt ist gelöscht, mit allen Einträgen.“), danach das Testkonto aus B16
(„Dein Konto ist gelöscht.“). Damit sind alle 31 Einträge aus `q5-testplan.md` weg. Weg wie bei M42 und M41.

### Testlauf 46 – 10.12.2026, ca. 10:20 – Nachtest M11 und M33 (Review des Berichts)

Tester: Benedict, am iPhone (Safari), mit einem neuen Wegwerf-Konto und einem leeren Haushalt. Aufgerufen über die
alte Adresse `update-manager-rho.vercel.app` (gleicher Build wie die eigene Domain).
Anlass: Beim Review fiel auf, dass Teile des Solls von M11 und M33 nicht belegt waren. Nach MS3 Tabelle 17 heißt
„Bestanden“, dass das Soll vollständig erfüllt ist.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| M11: Überschrift und Knopf | bestanden | „Trag dein erstes Gerät ein.“, „Erstes Gerät eintragen“ (laut Benedict) |
| M11: leere Leiste | bestanden | sechs gestrichelte Platzhalter, darunter „Hier bekommt jedes Gerät und jedes Programm seine eigene Leuchte. …“ (laut Benedict) |
| M11: „So funktioniert's“ | bestanden | Eintragen, Abgleichen, Erledigen (laut Benedict) |
| M33: Namen speichern, gleich noch einmal | bestanden | Beide Male springt die Seite nach oben zu „Gespeichert.“, neuer Name in der Liste (laut Benedict) |
| M33: Name nur aus Leerzeichen | bestanden | abgelehnt mit „Bitte trag hier etwas ein.“ (Screenshot) |

Ergebnis: M11 und M33 jetzt vollständig belegt. Das Wegwerf-Konto hat Benedict danach selbst gelöscht (der Haushalt
wurde mitgelöscht, laut Benedict am 10.12.).

### Testlauf 47 – 12.12.2026 – B16 Teil 2: Tutor-Testkonten

Tester: Benedict, Anmeldung selbst mit den drei Tutor-Testkonten aus Wesams Liste (Login und Rolle; die Passwörter
kamen getrennt und stehen nicht im Protokoll). Ergebnis so eingetragen, wie Benedict es gemeldet hat. Nur angesehen,
nichts geändert oder gelöscht: Die Konten sind für den Tutor eingerichtet. Testdaten laut Wesam: „Testhaushalt A“ mit
FRITZ!Box 7590, HP DeskJet 2720, Galaxy S23, Firefox 120.0 und Windows 11, „Testhaushalt B“ mit Chrome und LG webOS TV.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| Anmeldung mit Tutor A, B und C | bestanden | alle drei Konten kommen hinein (laut Benedict) |
| Rolle auf „Haushalt“ | bestanden | Tutor A verwaltet „Testhaushalt A“, Tutor B ist Mitglied in „Testhaushalt A“, Tutor C verwaltet „Testhaushalt B“, wie in der Liste (laut Benedict) |
| A und B sehen dieselben Einträge (F3) | bestanden | laut Benedict |
| C sieht nichts von „Testhaushalt A“ (Q2) | bestanden | laut Benedict |
| Warnungen nach dem täglichen Abgleich | bestanden | laut Benedict; Abgleich laut Wesam um 07:35 Uhr gelaufen |

Ergebnis: B16 bestanden (Teil 1 am 08.12. in Testlauf 41, Teil 2 heute). Damit sind alle 77 Testfälle bestanden. Die
Tutor-Testkonten bis nach MS4 nicht ändern und nicht löschen. Passwörter und Link zum GitHub-Repository liegen Benedict
vor; daraus entsteht das einseitige Abgabedokument (MS3, Kapitel 2.3).

### Testlauf 48 – 14.12.2026 – Abschlusstests am finalen Stand `b39908f` einschließlich Prüfung der Git-Historie (69 Commits), Datensparsamkeit und automatisierter Softwaretests

Tester: Benedict mit Claude Code. Nach dem Feature-Freeze am 13.12. gibt es auf GitHub keinen neueren Commit als
`b39908f` (08.12.), damit ist das der finale Stand. Live-App ohne Anmeldung (curl, openssl), lokaler Klon auf `b39908f`
für Code, Git-Historie, Tests, ESLint und Build. Die angemeldeten Bereiche sind am selben Stand in Testlauf 47 (12.12.)
mit den Tutor-Testkonten geprüft. An Konten und Daten wurde nichts geändert.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| Finaler Stand | bestanden | `origin/main` = `b39908f`, keine weiteren Zweige. GitHub meldet für `b39908f` „Vercel: Deployment has completed“ |
| B15 https | bestanden | 200 mit `Strict-Transport-Security` (2 Jahre), dazu `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` |
| B15 http → https | bestanden | 308 auf `https://app.update-manager-haushalt.com/` |
| B15 Zertifikat | bestanden | Let's Encrypt, gültig bis 24.02.2027, TLS 1.3, Prüfung „ok“ |
| M1 ohne Anmeldung | bestanden | `/dashboard`, `/bestand`, `/haushalt`: 307 nach `/anmelden` |
| M26 Schutz des Abrufs | bestanden | `/api/cron/abgleich` ohne Passwort: 401 „Nicht erlaubt“ |
| M30 unbekannte Adresse | bestanden | 404 |
| Öffentliche Seiten | bestanden | Start, Anmelden, Registrieren, Passwort vergessen, Datenschutz: 200, ohne Cookies. Vorschau-Seiten im Betrieb aus (404). Abgelaufene Links leiten mit Meldung weiter |
| Git-Historie (MS3 Tabelle 19) | bestanden | 69 Commits durchsucht: keine Schlüssel von Supabase oder Resend, keine JWTs, keine Passwörter für die Datenbank, keine privaten Schlüssel, keine `.env` außer `.env.example` ohne Werte. „service_role“ kommt nur als Rollenname im SQL vor |
| Q3 Datensparsamkeit (MS3 Tabelle 20) | bestanden | Erhoben werden nur E-Mail, Passwort (nur bei Supabase, verschlüsselt), ein frei wählbarer Anzeigename (Pflichtfeld, höchstens 40 Zeichen, „dein echter Name ist nicht nötig“), Haushaltsname und Gerätedaten (Art, Typ, Hersteller, Modell, Version, Intervall, Prüfdatum, Zuständigkeit). Keine Postanschrift, keine Seriennummer, keine Telefonnummer, kein Klarname als Pflicht. Der Verlauf enthält nur feste Texte der App. Die Datenschutzseite nennt genau diese Daten |
| `npm test` | bestanden | 83 von 83 (Ausgabe in `werkzeuge/ausgaben/2026-12-14_b39908f_npm-test.txt`) |
| ESLint (`npm run lint`) | bestanden | 0 Fehler, 0 Warnungen in 115 Dateien |
| Build (`npm run build`) | bestanden | Next.js 16.4.6, Exit-Code 0 |

Ergebnis: Alle Abschlusstests am finalen Stand bestanden. Seit Testlauf 42 kein neuer Befund. Damit sind 77 von 77
Testfällen bestanden, kein Befund ist offen (N9 als Restrisiko akzeptiert).

**Nachtrag 14.12.:** Auf Wesams Bitte liegen jetzt eine öffentliche Fassung dieses Protokolls und die AVV-Prüfung im
Repository (`docs/testprotokoll.md`, `docs/avv-pruefung.md`, Commit `2dc45fe`, nur Dokumentation, Code unverändert
`b39908f`). Vercel meldet die Bereitstellung als erfolgreich, danach App 200, `/anmelden` 200, Abruf ohne Passwort 401.

### Testlauf 49 – 14.12.2026 – Ergänzende Nachweise zu F4 (Auto-Update) und F9 (Prüfintervall)

Tester: Benedict mit Claude Code. Benedict hat sich im Browser-Bereich der Claude-App selbst angemeldet (Konto B, Mitglied
in Haushalt A), die Klicks hat Claude Code gemacht. Finaler Stand `b39908f`. Anlass: Die Akzeptanzkriterien aus MS3
nennen bei F4 die Angabe, ob automatische Updates aktiv sind, und bei F9 das einstellbare Prüfintervall (1 bis 365 Tage,
Standard 30). Dafür gab es bisher keinen eigenen Nachweis. Geprüft am Eintrag „Dell XPS 13“, danach zurückgestellt.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| Ausgangswerte | notiert | „Nichts offen“, Erinnerung „Jeden Monat“, „Von selbst aktuell: Nein“, zuletzt geprüft am 26.11.2026, nächste Prüfung am 26.12.2026, Verlauf mit einem Eintrag |
| F4: „Aktualisiert sich von selbst“ einschalten und speichern | bestanden | „Gespeichert.“ In der Liste „Aktualisiert sich von selbst.“, auf dem Typenschild „Von selbst aktuell: Ja“, dazu der Hinweis „Dieses Gerät aktualisiert sich von selbst. Schau trotzdem regelmäßig nach, ob das wirklich geklappt hat.“ |
| F9: Erinnerung „Jede Woche“ | bestanden | Typenschild „Erinnerung: Jede Woche“. Weil die letzte Prüfung (26.11.) länger als 7 Tage zurückliegt, steht der Eintrag sofort auf „Prüfung fällig“ (gelb) mit „Schau nach, ob es ein Update gibt, und hake die Prüfung dann ab.“ |
| F9: Standard bei „Neu eintragen“ | bestanden | „Jeden Monat“ (30 Tage) ist vorausgewählt, „Aktualisiert sich von selbst“ steht auf „Nein“. Zur Wahl stehen 7, 30, 90 und 180 Tage; die Datenbank lässt 1 bis 365 Tage zu (`0004_bestand.sql`). Eine freie Eingabe gibt es nicht |
| Zurückgestellt | erledigt | Auto-Update aus, „Jeden Monat“: wieder „Nichts offen“, nächste Prüfung am 26.12.2026, Verlauf unverändert (ein Eintrag), keine neue Warnung |

Ergebnis: Die ergänzenden Nachweise für F4 und F9 sind erbracht. F4 ist damit vollständig belegt (Erfassen M12, Bearbeiten
M17, Löschen M18, Vorschläge M14, Pflichtfelder M31, Auto-Update hier). F9 ebenso (Intervall einstellbar mit Standard 30
hier, fällig und gelb M24 und hier, Erinnerung M28 und M58). Das Intervall wird aus vier Stufen innerhalb des in MS3
festgelegten Bereichs gewählt. Kein neuer Befund.

**Nachtrag 14.12.:** Die öffentliche Fassung in `docs/testprotokoll.md` ist um Testlauf 49 ergänzt (Commit `c1c8d3d`,
erzeugt mit `werkzeuge/oeffentliche_fassung.py`, nur Dokumentation). Vercel meldet die Bereitstellung als erfolgreich,
danach App 200, `/anmelden` 200, Abruf ohne Passwort 401.

### Testlauf 50 – 14.12.2026 – Ergänzender Nachweis zu M23: „Update ist eingespielt“ bei mehreren offenen Warnungen

Tester: Benedict mit Claude Code. Benedict war im Browser-Bereich der Claude-App selbst angemeldet (Konto B, Mitglied in
Haushalt A), die Klicks hat Claude Code gemacht. Finaler Stand `b39908f`. Anlass: Das Akzeptanzkriterium zu F10 in MS3
verlangt, dass „Update ist eingespielt“ alle offenen Warnungen eines Eintrags erledigt. M23 war bisher nur mit Einträgen
mit einer Warnung belegt (Edge in Testlauf 5, LibreOffice in Testlauf 28). Der Code schließt alle offenen Warnungen des
Eintrags (`warnungBeantworten`, `src/app/aktionen.ts`). Geprüft mit einem eigenen Test-Eintrag, die bestehenden Einträge
„Google Chrome“ und „Mozilla Firefox“ blieben unberührt.

| Prüfung | Ergebnis | Bemerkung |
|---|---|---|
| Ausgangsstand Übersicht | notiert | „Zwei Warnungen sind offen.“, „5 von 7 Geräten und Programmen ohne offenen Sicherheitshinweis. Zwei Prüfungen sind fällig.“ |
| Test-Eintrag anlegen: Programm, Browser, Google, Chrome, Version „M23-Test“ | wie erwartet | „Abgleich fertig: 1 neue Warnung.“ Ein neuer Eintrag bekommt nur die neueste passende Meldung, mehrere Warnungen sammeln sich sonst über die Tage an |
| Zweite Warnung am selben Eintrag: Hersteller und Name auf „Mozilla Firefox“ geändert, gespeichert | wie erwartet | „Abgleich fertig: 1 neue Warnung.“ Die Warnung zur Chrome-Meldung bleibt dabei offen (beim Ändern schließt die App keine Warnung). Der Test-Eintrag hat damit zwei offene Warnungen zu zwei verschiedenen Meldungen |
| „Update ist eingespielt“ am Test-Eintrag | bestanden | „Erledigt. Die Warnung ist geschlossen, die Prüfung ist eingetragen.“ Der Test-Eintrag steht auf „Nichts offen“, für ihn gibt es keine Aufgabe mehr. Beide Warnungen sind also mit einem Klick geschlossen; bliebe eine offen, stünde der Eintrag weiter auf „Warnung“. Übersicht: „Zwei Warnungen sind offen.“, „6 von 8 …“ |
| Eintragsseite | bestanden | „Zuletzt geprüft am 14.12.2026“, nächste Prüfung am 13.01.2027, Verlauf „14.12.2026 Update eingespielt“, kein Warnhinweis |
| Aufräumen | erledigt | Test-Eintrag gelöscht („Der Eintrag wurde gelöscht.“). Übersicht wie vorher: „Zwei Warnungen sind offen.“, „5 von 7 …“, die Warnungen zu Chrome und Firefox unverändert |

Ergebnis: M23 ist jetzt auch für einen Eintrag mit mehreren offenen Warnungen nachgewiesen. Das Akzeptanzkriterium zu F10
(„Update ist eingespielt“ erledigt alle offenen Warnungen des Eintrags) ist live belegt. Kein neuer Befund.
