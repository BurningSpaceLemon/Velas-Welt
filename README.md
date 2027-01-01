# Velas Welt

Gemeinsamer Makerspace mit Figureneditor V035, Elli-Testwelt V011, Objektwerkstatt V027, Welteditor V004 und Spritebibliothek V001.

## Start

Unter Windows Lokal-starten.cmd öffnen, unter Debian im Projektstamm python3 tools/serve.py ausführen. Im Browser http://127.0.0.1:8769/ öffnen. Die Anwendung benötigt nach dem Download keine externe API. Welten über die JSON-Funktionen des Welteditors separat sichern. Der HTTP-Server schreibt keine Weltdaten.

## Bibliothek neu bauen

Python 3.10+ und Pillow installieren. Die sechs Originaldateien in einem separaten, privaten Ordner belassen. Dazu gehören die HTML-Dateien von Vela V035, Elli V011 und der Werkstatt V027 sowie Velas-Welt_V004.zip und beide Spritebibliothek-V001-Pakete für Vela und Elli.

    python tools/import_project.py ../originale
    python tools/check.py

Für ein neues oder geändertes Objekt das VelaObject-JSON aus der Werkstatt im Originalordner ablegen. Node.js und @napi-rs/canvas müssen für den Exporter verfügbar sein, bei Bedarf NODE_PATH auf das lokale node_modules setzen.

    python tools/package.py ../originale ../originale/meinObjekt.json
    python tools/import_project.py ../originale
    python tools/check.py

Alle aktiven package.json-Dateien bei weiteren Builds behalten. Der Import ersetzt Katalogeinträge anhand der ID. Der Server liefert einen neuen Katalog beim erneuten Öffnen des Editors. Vorher ungesicherte Welten exportieren. Das Manifest wechselt erst am Ende des Imports. Alte Dateien mit anderen Hashes bleiben für bereits geöffnete Seiten erhalten.

## Veröffentlichung

Vor jedem Upload inhaltliche Freigabe und Browserprüfung durchführen. Nur freigegebene Originale verwenden. tools/check.py --stage nimmt die im Manifest referenzierten Dateien in den Git-Index auf. Keine privaten Quellen oder Welten hinzufügen. GitHub Pages aus main und dem Stammverzeichnis veröffentlichen.

## Prüfstand

Der technische Test prüft Dateihashes, Bildpaare, Winkel und Anker. Er ersetzt keine Sichtprüfung. Figurenpakete und Editormodelle müssen als zusammenpassende Versionen bereitgestellt werden. Elli lädt ihre Animationsdaten beim Öffnen der Testwelt. Ein gemeinsamer Schreibdienst ist nicht enthalten.
