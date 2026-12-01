# Krishi-Vaani Backend

Node.js + Express API for the Krishi-Vaani pest-detection platform.
Stores data in `data/db.json` (auto-created, gitignored). No database setup required.

## Run

```bash
cd server
npm install
npm run dev      # starts on http://localhost:4000 (auto-restarts on change)
```

The Vite frontend proxies `/api/*` to this server, so start both:

```bash
# terminal 1
cd server && npm run dev
# terminal 2
npm run dev      # from the krishi-vaani root
```

`npm run reset` (or `POST /api/demo/reset`) restores the seeded demo data.

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/health` | Liveness check |
| GET | `/api/bootstrap` | Everything the app needs in one call (user, farms, sensors, detections, alerts, notifications, sent notifications, analytics) |
| POST | `/api/auth/login` | `{ phone }` — returns the user for that number, creates one if unknown |
| POST | `/api/auth/register` | `{ name, phone, email, state, district, village, language }` |
| GET/PATCH | `/api/user` | Read / update profile |
| GET | `/api/farms` · POST `/api/farms` | List / register a farm (server assigns id) |
| GET | `/api/sensors` | All sensors |
| GET | `/api/detections` · POST `/api/detections` | Sensor webhook: `{ sensorId, status, confidence }`. On `PEST_DETECTED` the server stores the detection, updates the sensor and farm status, and raises an alert + notification with pest intelligence from the pest library |
| GET/PATCH | `/api/alerts/:id` | List / mark `read`, `reviewed`, `smsSent`, `whatsappSent` |
| GET | `/api/notifications` · PATCH `/api/notifications/:id/read` · POST `/api/notifications/read-all` | Notification read state |
| GET | `/api/analytics` | Weekly detections, alerts by zone, confidence, battery — computed live from the data |
| POST | `/api/notify/sms` · `/api/notify/whatsapp` | `{ to, message, farm, sensor, alertId }` — records the delivery and flags the alert. **Simulated**: plug Twilio / MSG91 / Meta Cloud API in here |
| POST | `/api/demo/reset` | Restore the seeded demo data |

## Alert pipeline

`POST /api/detections` is where a real edge device would report in:

```bash
curl -X POST http://localhost:4000/api/detections \
  -H "Content-Type: application/json" \
  -d '{"sensorId":"S02","status":"PEST_DETECTED","confidence":93}'
```

Confidence `>= 75` raises a `CRITICAL` alert, `40–74` a `WARNING`; below 40 the sensor is only kept in `MONITORING`. Alerts are enriched with the pest's life-cycle stage, hours-to-act window, and treatment from `src/pestLibrary.js`.

## Structure

- `src/server.js` — app setup, error handling
- `src/routes.js` — all endpoints
- `src/pipeline.js` — detection ingestion → alert generation
- `src/analytics.js` — charts data computed from the DB
- `src/seed.js` — demo data (timestamps generated relative to "now" so weekly charts always look alive)
- `src/db.js` — JSON-file persistence
- `data/db.json` — the database (created on first run)

## Swapping in real infrastructure later

- **Database**: replace `db.js` with a Postgres/Mongo layer; the routes only use `getDb()`/`persist()`.
- **SMS/WhatsApp**: replace the simulated `send()` in `routes.js` with a Twilio or Meta Cloud API call.
- **Auth**: no passwords are stored yet (prototype); add sessions/JWT before any real deployment.
