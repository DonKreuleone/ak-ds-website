# Website AK Digital Solutions (ak-ds.com)

Statische Website ohne Baukasten, ohne Cookies und ohne externe Dienste.
Alle Dateien liegen im Ordner `site/`.

| Datei | Inhalt |
|---|---|
| `site/index.html` | Startseite mit Leistungen, Ablauf, Notuvox, Über mich, Kontakt |
| `site/impressum.html` | Impressum |
| `site/datenschutz.html` | Datenschutzerklärung |
| `site/assets/style.css` | Gestaltung (hell und dunkel) |
| `site/assets/notuvox-logo.png` | Notuvox-Logo aus dem App-Projekt |

## Vor dem Livegang

- [ ] Texte final abstimmen (Leistungen, „ich“-Form, Antwortzeit „zwei Werktage“)
- [ ] Entscheiden, ob die Wohnanschrift im Impressum stehen soll (Pflichtangabe, ladungsfähige Anschrift)
- [x] E-Mail `kontakt@ak-ds.com` eingerichtet und getestet (mailbox.org, siehe unten)
- [ ] Datenschutzerklärung prüfen lassen oder mit einem Generator abgleichen
- [ ] In allen drei HTML-Dateien die Zeile `<meta name="robots" content="noindex, nofollow">` entfernen

## Veröffentlichen über Cloudflare Pages (kostenlos)

1. Im Cloudflare-Dashboard **Workers & Pages** öffnen, dann **Erstellen** und **Pages**.
2. **Assets hochladen** (Direct Upload) wählen, Projektname `ak-ds`.
3. Den Ordner `site` hochladen und bereitstellen. Die Seite ist danach unter `ak-ds.pages.dev` erreichbar.
4. Im Pages-Projekt unter **Benutzerdefinierte Domains** `ak-ds.com` und `www.ak-ds.com` hinzufügen.
   Da die Domain bei Cloudflare liegt, setzt Cloudflare die DNS-Einträge und das HTTPS-Zertifikat selbst.

Späteres Aktualisieren geht über dasselbe Projekt mit einem neuen Upload
oder per Kommandozeile mit `npx wrangler pages deploy site --project-name ak-ds`.

## Geschäftliche E-Mail

**Entscheidung 07.12.2026: Postfach bei mailbox.org.** Cloudflare Email Routing deshalb NICHT
aktivieren, es würde die MX-Einträge von mailbox.org überschreiben. Der Abschnitt unten ist nur
noch die verworfene Alternative.

Adressen (alle externe Aliasse im Postfach `ak-ds@mailbox.org`, Stand 07.12.2026)

- `kontakt@` öffentlich, Website und Impressum
- `andre@` persönlich
- `rechnung@` Buchhaltung
- `datenschutz@` Datenschutzerklärung
- `ak@` Kurzadresse
- Catch-all `@ak-ds.com` fängt jede andere Adresse auf. Gedacht für eine eigene Adresse pro Dienst,
  etwa `instagram@ak-ds.com`. Spam an einzelne Adressen per Filter wegsortieren.
- Absicherung (Stand 07.12.2026) SPF `include:mailbox.org ~all`, DKIM über vier CNAMEs zu mailbox.org,
  DMARC `p=quarantine` mit Berichten an `dmarc@`, TLS-RPT mit Berichten an `tls-reports@`, DNSSEC aktiv (DS-Eintrag seit 08.12.2026 sichtbar).
  Testmail an Gmail bestand SPF, DKIM und DMARC.
- Ein neuer Dienst, der im Namen von @ak-ds.com Mails verschickt (Newsletter, Rechnungsprogramm,
  Kontaktformular), muss vorher in SPF und DKIM eingetragen werden, sonst landen seine Mails im Spam.
- Die Domain muss dauerhaft verlängert werden, weil Konten daran hängen (Auto-Renew bei Cloudflare).

### Verworfene Alternative: Cloudflare Email Routing (kostenlos)

1. Im Dashboard die Domain `ak-ds.com` öffnen, dann **E-Mail** und **Email Routing** aktivieren.
2. Weiterleitungsregel `kontakt@ak-ds.com` an das eigene Gmail-Postfach anlegen und die Bestätigungsmail anklicken.
3. Optional weitere Adressen wie `rechnung@` oder `andre@` auf dasselbe Postfach leiten.

Email Routing kann nur **empfangen**. Zum **Senden** als `kontakt@ak-ds.com` braucht es zusätzlich
einen Versandweg, etwa „Senden als“ in Gmail über einen SMTP-Dienst oder ein echtes Postfach
mit monatlichen Kosten (z. B. Google Workspace, Preis vor Abschluss prüfen). Das ist noch zu entscheiden.
