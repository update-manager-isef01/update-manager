<!-- Stand 10.12.2026, abgeschlossen (Benedict mit Claude Code, begonnen am 07.12.2026). MS3 Kapitel 3.7: Prüfung der Auftragsverarbeitungsverträge (AVV)
     von Supabase, Vercel und Resend bis zur internen Frist MS4 am 17.12.2026, Ergebnis in die Betriebsdokumentation.
     Grundlage: öffentliche Vertragstexte der Anbieter, abgerufen am 07.12.2026 (Quellen unten).
     Stand 08.12.2026: Vercel-Plan geklärt (Hobby), N22 behoben. 10.12.: Vercel als bleibende Abweichung formuliert. -->

# AVV-Prüfung: Supabase, Vercel, Resend

## Ergebnis auf einen Blick

| Dienst | Wofür in der App | AVV (Art. 28 DSGVO) | Wie geschlossen | Übermittlung in die USA | Ergebnis |
|---|---|---|---|---|---|
| Supabase | Datenbank und Anmeldung: alle Konto-, Haushalts- und Gerätedaten | ja, „Data Processing Addendum“ | Teil der Nutzungsbedingungen, gilt mit deren Annahme, keine Unterschrift nötig | Standardvertragsklauseln (Module 2 und 3). Datenbank und Backups liegen in der gewählten Region (Frankfurt), Metadaten und Logs können woanders verarbeitet werden | erfüllt |
| Vercel | Hosting der App, Funktionen in Frankfurt. Eingaben laufen durch, Zugriffe werden protokolliert | nur für die Pläne **Pro und Enterprise** | bei Pro und Enterprise Teil der Bedingungen | Hauptverarbeitung in den USA. Standardvertragsklauseln nur im AVV. Vercel ist nach dem EU-US Data Privacy Framework zertifiziert | **Abweichung, kein AVV:** Das Team nutzt den kostenlosen Plan Hobby (Wesam, 07.12.), dafür gibt es keinen AVV. Die Gründe des Teams ersetzen keinen AVV, die Abweichung bleibt bestehen |
| Resend | Versand der Mails: Empfängeradresse und Inhalt | ja, „Data Processing Addendum“ | Teil der Nutzungsbedingungen. Eine unterschriebene Fassung gibt es im Resend-Dashboard | Standardvertragsklauseln und EU-US Data Privacy Framework. Versand über Irland, aber **Metadaten, Logs und API-Daten liegen in den USA**, egal welche Region | erfüllt. Datenschutzerklärung seit 07.12. ergänzt (N22 behoben) |

## Geklärte Punkte

1. **Vercel-Plan (geklärt am 07.12.):** Laut Wesam läuft der Plan Hobby. Dafür gibt es keinen AVV, und Hobby ist nur
   für persönliche oder nicht-kommerzielle Nutzung erlaubt. Im Testabschlussbericht und in der Betriebsdokumentation
   als bleibende Abweichung dokumentiert, die Gründe ersetzen keinen AVV. Der Update-Manager ist
   ein nicht-kommerzieller Prototyp aus dem Studium, die Daten der App liegen bei Supabase und nicht bei Vercel, die
   Funktionen laufen in Frankfurt. Der Wechsel auf Pro (20 US-Dollar im Monat) passt nicht zum Budget von 0 €.
2. **Datenschutzerklärung (Befund N22, Q3, mittel, behoben):** Wesam hat die Seite am 07.12. ergänzt (`c52015a`), live
   geprüft am 08.12. (Testlauf 38). Sie nennt jetzt die USA bei Vercel und Resend, als Grundlage das Data Privacy
   Framework, bei Resend zusätzlich die Standardvertragsklauseln. Ursprünglicher Befund: Der Abschnitt „Wo die Daten liegen“ nennt nur Standorte in
   der EU. Dabei fehlen zwei Dinge:
   - **USA:** Bei Resend liegen Metadaten und Logs in den USA, darunter auch Empfängeradressen. Vercel verarbeitet
     hauptsächlich in den USA. Es fehlt der Hinweis auf diese Übermittlung und auf ihre Grundlage
     (Standardvertragsklauseln, bei Resend auch Data Privacy Framework).
   - **Backups (am 07.12. nachgelesen, kein Befund):** Die 365 Tage im AVV von Supabase (Abschnitt 11.2 b) gelten
     nur, wenn das ganze Projekt oder das Supabase-Konto des Teams gelöscht wird. Dann dürfen Backups und Logs
     höchstens 365 Tage bleiben. Für das Löschen in der App gilt das nicht. Automatische tägliche Backups gibt es laut
     Supabase erst ab dem Plan Pro, dort 7 Tage lang. Der Satz in der Datenschutzerklärung bleibt deshalb so stehen.
     Für die Betriebsdokumentation: Nach dem Projektende das Supabase-Projekt löschen, Reste in Backups und Logs
     sind dann nach höchstens 365 Tagen weg.

Nicht in MS3 genannt und nicht geprüft: Hostinger (nur Domain und DNS) und ImprovMX (leitet eingehende Mails an die
Domain weiter).

## Text für die Betriebsdokumentation

> Die Anwendung nutzt drei Auftragsverarbeiter. Supabase (Datenbank und Anmeldung, Region Frankfurt) und Resend
> (Mailversand über Irland) stellen einen Auftragsverarbeitungsvertrag nach Art. 28 DSGVO bereit, der mit den
> Nutzungsbedingungen gilt. Übermittlungen in die USA sind über Standardvertragsklauseln abgesichert, bei Resend
> zusätzlich über das EU-US Data Privacy Framework. Vercel bietet einen solchen Vertrag nur in den Plänen Pro und
> Enterprise an. Das Team nutzt den kostenlosen Plan Hobby. Das ist eine bewusste Abweichung: Der Update-Manager ist
> ein nicht-kommerzieller Prototyp aus dem Studium, die Daten der App liegen bei Supabase in Frankfurt, und die
> Funktionen laufen bei Vercel ebenfalls in Frankfurt. Für Übermittlungen in die USA ist Vercel nach dem EU-US Data
> Privacy Framework zertifiziert. Ein Wechsel auf Pro (20 US-Dollar im Monat) passt nicht zum Budget von 0 €. Diese
> Gründe ersetzen keinen AVV, die Abweichung bleibt bestehen. Stand der Prüfung: 10.12.2026.

## Quellen (abgerufen am 07.12.2026)

- Supabase: https://supabase.com/legal/dpa (Fassung „Version 2 — December 1, 2026“, Abschnitt 6.1 Region, Abschnitt
  11.2 b Löschung), Backups: https://supabase.com/docs/guides/platform/backups, Unterauftragsverarbeiter: https://supabase.com/legal/customer-resources/subprocessor-list
- Vercel: https://vercel.com/legal/dpa (Abschnitt 1: Geltung für Pro und Enterprise), https://vercel.com/legal/terms
  (Abschnitt 4: Hobby nur persönlich oder nicht-kommerziell), https://vercel.com/docs/plans/hobby,
  https://vercel.com/legal/privacy-notice (Abschnitt „Data Privacy Framework“, gültig ab 01.06.2026, abgerufen am 08.12.)
- Resend: https://resend.com/legal/dpa, https://resend.com/legal/subprocessors,
  https://resend.com/docs/dashboard/domains/regions (Region steuert nur den Versand, Kontodaten liegen in den USA)
