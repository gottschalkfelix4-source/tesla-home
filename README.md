# Tesla Home

Selbst gehostetes Tesla-Dashboard mit Weboberfläche im Stil von Life360. Die App zeigt gefahrene Strecken, Akkuverbrauch, Durchschnittswerte, Temperaturen, Höhenprofile und eine interaktive Karte.

Ohne Tesla-Zugangsdaten startet das Dashboard im Demo-Modus mit lokalen Beispieldaten.

## Technik

- Next.js App Router für Oberfläche und API
- MapLibre mit CARTO/OSM-Kacheln
- SQLite (`node:sqlite`) unter `DATA_DIR`
- Tesla Fleet API mit Refresh-Token-Rotation
- Multi-Stage Docker Image und Unraid-Template

## Lokal starten

```bash
cp .env.example .env.local
npm install
npm run dev
```

Danach [http://localhost:3000](http://localhost:3000) öffnen.

## Docker

```bash
docker compose up --build
```

Die Oberfläche liegt dann auf [http://localhost:8787](http://localhost:8787). Persistente Daten liegen im Volume `tesla-home-data`.

## Tesla Fleet API

1. App unter [developer.tesla.com](https://developer.tesla.com) anlegen.
2. Scopes: `openid`, `offline_access`, `vehicle_device_data`, bei Bedarf `vehicle_location`.
3. Refresh-Token erzeugen und zusammen mit Client-ID und Secret setzen:
   - `TESLA_CLIENT_ID`
   - `TESLA_CLIENT_SECRET`
   - `TESLA_REFRESH_TOKEN`
   - `TESLA_REGION` (`eu`, `na` oder `apac`)
   - optional `TESLA_VIN` und `TESLA_ACCESS_TOKEN`
4. `DEMO_MODE=false` setzen oder die Werte auf der Seite **Tesla** speichern.

Refresh-Tokens von Tesla sind einmalig gültig. Die App speichert den neuen Token nach jedem Refresh in `/data`.

## Unraid

1. Image bauen: `docker build -t tesla-home:latest .`
2. Template `unraid/tesla-home.xml` nach `/boot/config/plugins/dockerMan/templates-user/my-tesla-home.xml` kopieren.
3. In Unraid **Docker → Add Container → Tesla-Home** wählen.
4. Appdata auf `/mnt/user/appdata/tesla-home` legen und die Tesla-Variablen setzen.

Alternativ als root:

```bash
bash -c "$(curl -fsSL https://raw.githubusercontent.com/gottschalkfelix4-source/tesla-home/main/unraid/install.sh)"
```

Das private Repository muss dafür erreichbar sein, sonst das Template und den Build lokal ausführen.
