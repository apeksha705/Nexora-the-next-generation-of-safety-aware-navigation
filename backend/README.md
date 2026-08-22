# NEXORA — Backend API

Safety-aware navigation API built with Node.js + Express + Supabase.

---

## Quick Start

```bash
cd backend
npm install

# Copy environment template and fill in your values
copy .env.example .env

npm run dev     # development (nodemon)
npm start       # production
```

Server starts on **http://localhost:5000** by default.

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Server port (default `5000`) |
| `SUPABASE_URL` | Yes* | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes* | Supabase service-role key — **backend only, never expose to frontend** |
| `FRONTEND_URL` | No | Allowed CORS origin (default `http://localhost:5173`) |
| `ROUTING_API_URL` | No | OpenRouteService base URL |
| `ROUTING_API_KEY` | No | OpenRouteService API key |
| `USE_MOCK_ROUTING` | No | Set `true` to use synthetic routes (default when no API key is set) |

*The app runs without Supabase credentials — persistence is silently skipped. Route generation still works.

---

## API Reference

### GET /api/health

Liveness check.

**Response**
```json
{
  "success": true,
  "status": "healthy",
  "timestamp": "2026-08-22T10:00:00.000Z"
}
```

---

### POST /api/routes/generate

Generate safety-ranked route alternatives between two coordinates.

**Request Body**

```json
{
  "start": {
    "lat": 23.0225,
    "lng": 72.5714
  },
  "destination": {
    "lat": 23.0395,
    "lng": 72.5660
  },
  "preference": 75,
  "nightMode": false
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `start.lat` | number | Yes | Latitude −90 to 90 |
| `start.lng` | number | Yes | Longitude −180 to 180 |
| `destination.lat` | number | Yes | Latitude −90 to 90 |
| `destination.lng` | number | Yes | Longitude −180 to 180 |
| `preference` | number | Yes | 0 = speed priority · 100 = safety priority |
| `nightMode` | boolean | No | Shifts safety weighting toward lighting and isolation (default `false`) |

**Successful Response — 200**

```json
{
  "success": true,
  "routes": [
    {
      "id": "uuid-v4",
      "category": "safest",
      "geometry": {
        "type": "LineString",
        "coordinates": [[72.5714, 23.0225], ["...more points"]]
      },
      "distance": 4.8,
      "duration": 14,
      "safetyScore": 88,
      "riskLevel": "LOW",
      "factors": {
        "lighting": 90,
        "crowdDensity": 82,
        "cctvCoverage": 70,
        "crimeRisk": 84,
        "isolation": 86
      },
      "explanation": [
        "Good street lighting along this route",
        "Higher pedestrian activity on this path",
        "Lower reported risk in this area",
        "Route stays in well-connected, populated areas"
      ],
      "tradeoff": {
        "additionalMinutes": 4,
        "comparedTo": "fastest"
      }
    },
    {
      "id": "uuid-v4",
      "category": "balanced",
      "...": "..."
    },
    {
      "id": "uuid-v4",
      "category": "fastest",
      "...": "..."
    }
  ]
}
```

**Factor Semantics**

All factor values are normalised **0–100** where **higher always means safer**:

| Factor | 0 means | 100 means |
|---|---|---|
| `lighting` | No street lighting | Excellent lighting |
| `crowdDensity` | Deserted | Busy / well-populated |
| `cctvCoverage` | No coverage | Full CCTV coverage |
| `crimeRisk` | Very high crime risk | Very low crime risk |
| `isolation` | Highly isolated | Not isolated at all |

> `crimeRisk` is a **safety** value — higher = safer area. It is NOT a raw crime count.

**Risk Levels**

| safetyScore | riskLevel |
|---|---|
| 80–100 | `LOW` |
| 60–79 | `MODERATE` |
| 40–59 | `HIGH` |
| 0–39 | `VERY_HIGH` |

**Error Response**

```json
{
  "success": false,
  "error": {
    "code": "INVALID_REQUEST",
    "message": "Field \"preference\" must be a number between 0 (speed) and 100 (safety)."
  }
}
```

**Error Codes**

| Code | HTTP | Meaning |
|---|---|---|
| `INVALID_REQUEST` | 422 | Validation failure |
| `INVALID_LOCATION` | 400 | Bad coordinates |
| `ROUTE_NOT_FOUND` | 404 | No route found between these points |
| `ROUTING_API_ERROR` | 503 | External routing provider unavailable |
| `DATABASE_ERROR` | 500 | Supabase write failed |
| `INTERNAL_ERROR` | 500 | Unexpected server error |
| `NOT_FOUND` | 404 | Undefined API path |

---

## Architecture

```
POST /api/routes/generate
        │
        ▼
route.controller.js      ← validates request, calls service, returns response
        │
        ▼
route.service.js         ← orchestrates full pipeline
        │
        ├──▶ routing.service.js     ← fetches route geometry from ORS / mock
        │
        ├──▶ safety.service.js      ← scores each route, builds explanation
        │         │
        │         └──▶ utils/risk.js  ← weights + thresholds (single source)
        │
        ├──▶ ranks + assigns categories (safest / balanced / fastest)
        │
        └──▶ persistence.service.js ← async Supabase write (non-blocking)
```

### File Structure

```
backend/
├── database/
│   └── schema.sql              ← Run in Supabase SQL Editor to initialise DB
│
├── src/
│   ├── config/
│   │   └── supabase.js         ← Single Supabase client (service-role, backend only)
│   │
│   ├── controllers/
│   │   └── route.controller.js ← Thin HTTP layer
│   │
│   ├── middleware/
│   │   └── errorHandler.js     ← Global 404 + error handler, createError()
│   │
│   ├── routes/
│   │   └── route.routes.js     ← Express router
│   │
│   ├── services/
│   │   ├── route.service.js        ← Main pipeline orchestrator
│   │   ├── routing.service.js      ← ORS integration + fallback logic
│   │   ├── safety.service.js       ← Scoring, explanation, trade-off
│   │   ├── persistence.service.js  ← Supabase writes
│   │   └── mock/
│   │       └── mockRouting.js      ← Synthetic route data (clearly marked)
│   │
│   ├── utils/
│   │   ├── risk.js             ← Safety weights + risk thresholds (single source)
│   │   └── validation.js       ← Request validation
│   │
│   ├── app.js                  ← Express app setup (CORS, middleware, routes)
│   └── server.js               ← Entry point
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## Database Setup

1. Open your Supabase project → **SQL Editor**
2. Paste and run the contents of `database/schema.sql`
3. Tables created: `routes`, `route_factors`, `route_requests`

---

## Routing Provider

The backend supports **OpenRouteService (ORS)** for real routing.

- Sign up at https://openrouteservice.org and get a free API key
- Set `ROUTING_API_URL=https://api.openrouteservice.org` and `ROUTING_API_KEY=<your key>` in `.env`
- Set `USE_MOCK_ROUTING=false`

If no key is provided or ORS is unreachable, the backend automatically falls back to **synthetic mock routes**. Mock routes are clearly documented as non-real data.

---

## Safety Scoring Model

Safety scores are calculated using a transparent weighted model:

**Day mode weights**

| Factor | Weight |
|---|---|
| Lighting | 20% |
| Crowd Density | 20% |
| CCTV Coverage | 15% |
| Crime Risk (safety) | 30% |
| Isolation | 15% |

**Night mode weights** (shifts toward visibility + monitoring factors)

| Factor | Weight |
|---|---|
| Lighting | 30% |
| Crowd Density | 20% |
| CCTV Coverage | 20% |
| Crime Risk (safety) | 20% |
| Isolation | 10% |

**Route Ranking Formula**

```
compositeScore = safetyScore × (preference / 100)
               + speedScore  × (1 − preference / 100)
```

Moving the preference slider genuinely re-ranks routes on the backend.

> **Hackathon note:** Safety factor values in the MVP are **synthetic/simulated**,
> not sourced from real crime databases or live sensor feeds.
> The architecture is designed for real data sources to replace the mock
> generator without changing the API contract.

---

## CORS

The API allows requests only from `FRONTEND_URL` (default `http://localhost:5173`).
Update this in `.env` before deploying.

---

## Disclaimer

NEXORA provides **risk-informed route suggestions based on available safety factors**.
It does not guarantee safety, crime-free routes, or protection of any kind.
Always use personal judgement when travelling.
