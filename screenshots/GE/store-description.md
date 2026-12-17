# WebSocket Værktøj — Store-Beschreibung (Deutsch / GE)

> **Chrome Web Store (Yellow-Argon-konform)** und **Microsoft Edge Add-ons** (Deutsch · `de`).  
> In natürlicher Sprache verfasst, ohne überladene Keyword-Ketten oder wiederholte Protokolllisten.

## Basisdaten
- **Name:** `WebSocket Værktøj`
- **Version:** `2.9.0`
- **Kategorie:** `Developer Tools` (Entwicklertools)
- **Website:** `https://websocket.masb.dk/?lang=de`
- **Funktionen:** `https://websocket.masb.dk/features?lang=de`
- **Sicherheitsbericht:** `https://websocket.masb.dk/security?lang=de`
- **Datenschutzerklärung:** `https://websocket.masb.dk/privacy?lang=de`

---

## Kurzbeschreibung (121 / 132 Zeichen)
```text
WebSocket-Verbindungen direkt in den DevTools prüfen, simulieren und debuggen — mit JSON-Ansicht und lokalem Datenschutz.
```

---

## Langbeschreibung (Chrome Web Store & Microsoft Edge Add-ons)
```text
WebSocket Værktøj ist eine Browser-Erweiterung zur Überwachung, Inspektion und Fehlerdiagnose von WebSocket-Verbindungen direkt in Google Chrome und Microsoft Edge. Sie wurde für Entwickler und Tester konzipiert, die einen klaren Einblick darin benötigen, wie Echtzeitverbindungen aufgebaut werden, wie Nachrichten in beide Richtungen fließen und wie Webanwendungen auf eigene Testdaten oder Netzwerkstörungen reagieren. Der gesamte Ablauf vereint ein kompaktes Popup für schnelle Einstellungen mit einem dedizierten DevTools-Panel für detaillierte Analysen.

Die Erweiterung funktioniert auf HTTP- und HTTPS-Seiten einschließlich eingebetteter Iframes und beginnt bereits beim Laden der Seite mit der Beobachtung, sodass frühe Handshakes auch vor dem Öffnen der DevTools nicht verloren gehen. Aus Sicherheitsgründen bleibt die Überwachung standardmäßig auf allen Websites vollständig deaktiviert. Im Popup legen Sie selbst fest, welche Entwicklungs- oder Test-Hosts freigegeben werden; nur auf diesen ausdrücklich erlaubten Seiten wird die Beobachtung über einen privaten, isolierten Kommunikationskanal aktiviert.

Im DevTools-Panel werden ein- und ausgehende Nachrichten übersichtlich zusammen mit dem jeweiligen Frame-Kontext dargestellt, sodass sofort erkennbar ist, welche Seite oder welches Iframe eine Verbindung geöffnet hat. Strukturierte Nachrichten lassen sich als interaktiver, aufklappbarer JSON-Objektbaum erkunden — auch bei verschachtelten JSON-Textfeldern — oder per Klick in einer formatierten Code-Ansicht mit Suchfunktion und Kopierbutton anzeigen. Zudem werden verbreitete Echtzeit-Nachrichtenprotokolle, komprimierte Datenströme sowie schemalose binäre Inhalte mit festen Leistungs- und Größenlimits lesbar aufbereitet, damit der Browser jederzeit flüssig bleibt.

Für eine zügige Fehlersuche können Nachrichtenströme nach Richtung, regulären Ausdrücken oder einzelnen Datenfeldern gefiltert und gruppiert werden. Das Panel ordnet ausgehende Anfragen automatisch den passenden Antworten zu, zeigt die Antwortzeit in Millisekunden an und markiert Zeitüberschreitungen. Eine integrierte Vergleichsansicht hebt genau die Felder hervor, die zwischen zwei Nachrichten hinzugefügt, geändert oder entfernt wurden. Wiederkehrende Keep-Alive-Signale werden platzsparend in einer Statusleiste zusammengefasst, Schließcodes verständlich erklärt und Live-Kennzahlen warnen sofort, wenn eine Seite versehentlich doppelte Verbindungen öffnet.

Um Fehlerfälle zu prüfen, ohne das Backend zu ändern oder neu zu starten, stellt WebSocket Værktøj sichere, auf den aktiven Tab begrenzte Testwerkzeuge bereit. Passende Nachrichten lassen sich vor dem Weiterleiten pausieren und bearbeiten, über temporäre Umschreiberegeln anpassen oder über die schwebende Konsole senden und simulieren. Häufig genutzte Nachrichten können als Favoriten gespeichert und jederzeit erneut abgespielt werden. Darüber hinaus können Sie ausgehenden oder eingehenden Datenverkehr blockieren, manuelle Testverbindungen öffnen sowie Server-Schließungen, Verzögerungen oder instabile Verbindungen lokal im aktiven Tab nachstellen.

Darüber hinaus erleichtert die Erweiterung die Zusammenarbeit im Team und die Prüfung von Datenstrukturen. Aus dem laufenden Datenverkehr lassen sich Typdefinitionen und Schemas ableiten — rein strukturell ohne Rohdatenwerte — inklusive Warnung bei unerwarteten Formatänderungen. Aufgezeichnete Sitzungen werden mit automatischer Schwärzung von Zugangsdaten und Authentifizierungs-Tokens exportiert und können offline im ursprünglichen Zeitverlauf erneut abgespielt werden. Bei extremen Lastspitzen schützt eine automatische Sicherheitsabschaltung die Browser-Leistung.

Hauptfunktionen:
- Dediziertes DevTools-Panel und Popup zur Live-Inspektion von WebSockets auf HTTP-/HTTPS-Seiten und in Iframes.
- Standardmäßig deaktiviert mit ausdrücklicher Liste erlaubter Seiten und isoliertem privatem Steuerkanal.
- Interaktiver JSON-Objektbaum, formatierte Code-Ansicht und lesbare Aufbereitung strukturierter, komprimierter und binärer Nachrichten.
- Live-Filterung, Suche mit regulären Ausdrücken, Gruppierung nach Nachrichtenfeldern und flexibles Split-Layout.
- Automatische Zuordnung von Anfrage und Antwort mit Latenzmessung sowie visueller Zustandsvergleich zwischen Nachrichten.
- Kompakte Zusammenfassung wiederkehrender Heartbeats, verständliche Schließcode-Erklärungen, Live-Durchsatzgrafiken und Warnung bei doppelten Verbindungen.
- Live-Pausieren und Bearbeiten von Nachrichten, temporäre Umschreiberegeln, schwebender Simulator, gespeicherte Favoriten, Traffic-Blockierung und lokale Fehlersimulation.
- Ableitung von Typ- und Schemadefinitionen mit Änderungs-Warnungen sowie automatisch bereinigter Sitzungsexport für Offline-Wiedergabe.

So funktioniert es:
1. Nach der Installation bleibt die Erweiterung auf allen Websites inaktiv, bis Sie sie bewusst einschalten.
2. Öffnen Sie das Popup in der Symbolleiste, aktivieren Sie die Erweiterung und fügen Sie den gewünschten Entwicklungs- oder Test-Host hinzu (z. B. localhost:3000).
3. Laden Sie den Tab neu, damit die Beobachtung ab dem Beginn des Seitenaufrufs aktiv ist.
4. Öffnen Sie die DevTools (F12) und wechseln Sie zum Tab „WebSocket Værktøj“, um aktive und geschlossene Verbindungen samt erfassten Nachrichten anzuzeigen.
5. Prüfen, filtern, vergleichen oder simulieren Sie Nachrichten und Netzwerkfehler direkt im Panel; beim Schließen der DevTools werden aktive Pausen, Blockierungen und Fehlersimulationen automatisch zurückgesetzt.

Datenschutz und Sicherheit:
WebSocket Værktøj arbeitet zu 100 % lokal im Browser und ist Open Source unter der MIT-Lizenz. Es gibt keine externen Server, kein Tracking und keine Telemetrie — Ihre WebSocket-Daten verlassen niemals Ihr Gerät. Der Seitenzugriff erfolgt ausschließlich auf ausdrücklich freigegebenen Hosts in der Liste erlaubter Seiten, und nur lokale Einstellungen, gespeicherte Favoriten sowie bereinigte Host-Verläufe werden im Browser gespeichert. Datenschutzerklärung und Sicherheitsbericht stehen unter https://websocket.masb.dk/privacy?lang=de und https://websocket.masb.dk/security?lang=de bereit.
```
