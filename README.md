# Velas Welt

Entwicklungsstand des Makerspace. Der öffentliche Quellcode enthält derzeit die Navigation und Importwerkzeuge. Die aktuellen Originaleditoren und Spielgrafiken fehlen noch. Es gibt keine Freigabe für Pages.

## Lokaler Aufbau

Python ab 3.10, keine externen Pakete. Im Projektstamm ausführen. Unter Windows je nach Installation python statt python3 verwenden.

    python3 tools/build.py ../originale
    python3 tools/serve.py

Im Browser http://127.0.0.1:8769/ öffnen. Die Quellen bleiben außerhalb des Repositorys. Der Server stellt nur Startseite, web, editors und library bereit. Für die Navigation ohne Originale genügt der zweite Befehl.

Erwartete Dateinamen im Eingabeordner

- Vela_Mesh_Editor_v035.html
- Elli_Testwelt_V011.html
- Vela_Objektwerkstatt_V027.html
- Vela_Welteditor_V004.html

Der Importer erkennt klassische Skripte und große JSON-Konstanten. Er legt Bilder, Tiefenkarten, Kataloge und Skriptfassungen unter SHA-256-Dateinamen ab. Erst am Ende wechselt das Manifest. Der Modus --partial ist ausschließlich für leere Testverzeichnisse vorgesehen. Er kann Module aus dem aktiven Manifest entfernen.

## Objektpakete

Eine Datei pro ID mit Endung .package.json enthält model (VelaObject in cm) und catalog (Weltkatalogeintrag mit id, name, static, tracks, thumb und unveränderten Maß- und Platzierungsdaten). Grafiken als PNG- oder WebP-Daten-URLs einfügen. Alle aktiven Pakete bei jedem Build im Eingabeordner belassen. Gleiche ID ersetzt den Katalogeintrag. Der direkte Export dieses Paketformats aus V027 ist noch offen.

## Freigabe

Generierte Dateien sind standardmäßig von Git ausgeschlossen. Vor der Übernahme Inhalte und Referenzen vollständig prüfen, nur benötigte freigegebene Dateien hinzufügen. Keine Quelldateien, persönlichen Daten, Spielstände oder Zugangsdaten einchecken. Ein Filter allein reicht dafür nicht aus. Ausschließlich einen frischen und abgenommenen Build veröffentlichen.

Noch offen sind der Abgleich der aktuellen Originale, die vollständige Spritebibliothek, das bedarfsgesteuerte Laden der Figuren, Modell- und Paketexporte, die Browserabnahme inklusive Kamin, vier Blickwinkeln und Tiefenkarten sowie der Pages-Test. Welten bleiben lokale JSON-Dateien. Der Server bietet keine Schreibschnittstelle.
