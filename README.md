# Nightline Coaches

Nightline Coaches is a bus booking website for Indian intercity travel. Passengers can browse operator listings, select seats, and manage reservations. Travel companies can register their fleet, upload photos of their buses, publish departures, and view passenger lists.

[Open the hosted Nightline Coaches site](https://nightline-coaches-dp6096.merryvole32768.chatgpt.site/) · [Operator portal](https://nightline-coaches-dp6096.merryvole32768.chatgpt.site/operator.html)

The hosted site requires access and may be ahead of this repository snapshot.

## What’s included

- **Passenger booking** — Search by route and date, compare fares and availability, select seats, and choose boarding and drop-off stops. The server holds selected seats for up to five minutes during checkout.
- **Reservation management** — Receive a booking reference, view and print reservations, and cancel before departure.
- **Operator portal** — Register a company, add coach photos and amenities, publish departures, view passenger lists, and pause new bookings.
- **3D coach demo** — Explore a guided tour or walk freely, customize the cabin, and preview or record camera clips in supported browsers.
- **Premium coach gallery** — Browse credited reference photos of Indian intercity buses. Operator listings use the photos uploaded for those buses.

This snapshot supports a **2+2 seat layout**. Sample departures are labeled separately. Operator reservations do not collect online payment.

## Build and test

Use **Node.js 24**. The build and tests use Node.js built-in modules, so there are no npm dependencies to install.

```bash
git clone https://github.com/drpatel6096-dot/nightline-coaches.git
cd nightline-coaches
node scripts/build.mjs
node scripts/validate-artifact.mjs
node scripts/test-booking.mjs
```

The build writes the Worker entry point to `dist/server/index.js`. The booking tests use an in-memory SQLite database and cover seat holds, duplicate booking prevention, cancellation, and operator access.

To preview the 3D demo and photo gallery locally, serve the static files with Python 3.

```bash
python3 -m http.server 8000 --bind 127.0.0.1 --directory public
```

Open [localhost:8000](http://localhost:8000). The static preview serves the frontend only. Booking and operator actions require the hosted backend or a compatible Worker environment.

## Project structure

| Path | Purpose |
| --- | --- |
| `public/` | Passenger website, operator portal, 3D demo, and coach images |
| `worker/index.mjs` | Worker entry point, trip search, seat holds, and reservation API |
| `worker/operators.mjs` | Operator profiles, fleet, schedules, and passenger lists |
| `drizzle/` | SQLite database migrations |
| `scripts/` | Build, artifact validation, and backend tests |

## Deployment

The current deployment uses **ChatGPT Sites** with a **Cloudflare D1** binding named `DB`. Apply the migrations under `drizzle/` in order and use the generated Worker as the entry point. The backend uses signed-in visitor identity supplied by the hosting platform for reservation ownership and operator access. If deploying elsewhere, configure trusted server-side authentication before exposing the booking API.

## Credits

The photo gallery includes photographer and license links next to each image. The bundled Three.js license is in [`public/three-license.txt`](public/three-license.txt).
