# Insider-News: Ablauf

Ziel: Die Seite wird mehrmals pro Woche aktualisiert. Recherche einmal, Nutzung dreifach:
Fumba Town Radio (täglich), Insider-News auf zanzibarinsider.com (Mo, Mi, Fr), Newsletter (Fr).

## Quellen
1. Radio-Feed: https://fumbatownradio.app/news.php (JSON, `stories[]` mit `cat`, `title`, `text`, `tr.de`, `sources`).
   Relevant sind `cat == "zanzibar"` und Tansania-Meldungen, die Reisende oder Expats betreffen.
2. Eigene Websuche zu Sansibar: Einreise, Visa, Versicherung, Flüge, Fähren, Gesundheit, Sicherheit,
   Mieten und Preise, Recht, Investitionen, Veranstaltungen.
3. Die Links im Radio-Feed sind oft Google-News-Weiterleitungen. Für die Seite immer die Originalquelle suchen und verlinken.

## Regeln für eine Meldung
- Nur was durch mindestens eine seriöse, verlinkte Quelle gedeckt ist. Bei widersprüchlichen Angaben das offen sagen.
- Kurz: Titel, Teaser (1–2 Sätze), 2–3 Absätze, dazu „Was heißt das für dich?“ für Reisende oder Expats.
- Deutsch und Englisch, Sie/du wie auf der Seite (du). Keine Gedankenstriche als Satzzeichen.
- Keine Werbung. FumbaTown Agency nur erwähnen, wenn es sachlich passt.
- Keine Rechts-, Steuer- oder Anlageberatung. Keine Politik-Meinungen.
- Nichts doppelt: vorher `data/news.json` prüfen.

## Technik
- Neue Einträge oben in `data/news.json` unter `items` (Feld-Beschreibung steht in `_info`).
- `id` = `JJJJ-MM-kurzer-slug`, `date` = Veröffentlichungstag, `radio: true` wenn auch im Radio gelaufen.
- `python3 tools/build.py` ausführen, alles committen, als Pull Request einreichen.
- Freigabe: Merge durch Daniel oder Corinna. Danach geht es über Vercel automatisch live.

## Newsletter (freitags)
- MailerLite, Gruppen „Zanzibar Insider Newsletter DE“ und „… EN“, Anmeldung mit Double-Opt-in über die Website.
- Inhalt: die Meldungen der Woche (Titel, ein Satz, Link), neue Verzeichniseinträge, ein Community-Tipp, Wochenende.
- Als Entwurf anlegen, Versand gibt ein Mensch frei.
