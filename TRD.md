# Nexora — Technical Requirements Document (TRD)

**Project:** Nexora  
**Product:** Intelligent Safety-Aware Navigation  
**Document:** Technical Requirements Document  
**Version:** 1.0  
**Build Constraint:** 8-hour hackathon  
**Team Size:** 2 members  
**Development Approach:** AI-assisted / vibe coding

---

# 1. Technical Objective

Nexora must provide a working safety-aware navigation experience that:

1. Accepts a start location and destination.
2. Generates route alternatives.
3. Evaluates safety-related factors for each route.
4. Calculates a safety score.
5. Combines safety, distance, and travel time.
6. Ranks routes according to user preference.
7. Displays the result clearly on an interactive map.
8. Explains why a route is considered safer.

The architecture must prioritize **speed of development, simplicity, reliability, and clear separation between frontend, backend, and database responsibilities**.

---

# 2. System Architecture

Nexora will use a client-server architecture.

```text
                    NEXORA
                       │
                       ▼
                 React Frontend
                       │
                REST API / HTTPS
                       │
                       ▼
              Node.js + Express
                       │
          ┌────────────┼────────────┐
          │            │            │
          ▼            ▼            ▼
     Route Service  Safety Engine  Supabase
          │            │            │
          ▼            ▼            ▼
     Routing API   Safety Data   PostgreSQL
                                   │
                              Supabase Auth
```

---

# 3. Technology Stack

## 3.1 Frontend

Required:

- React.js
- Vite
- JavaScript
- Leaflet / React Leaflet
- OpenStreetMap
- CSS / Tailwind CSS

The frontend is responsible for:

- User interface
- Location input
- Map rendering
- Route visualization
- Route comparison
- Safety score visualization
- User preferences
- Loading and error states

---

# 4. Backend

Required:

- Node.js
- Express.js
- JavaScript

The backend is responsible for:

- API endpoints
- Input validation
- Routing service integration
- Safety scoring
- Route ranking
- Safety explanation generation
- Supabase access
- Server-side configuration

The backend must not contain UI logic.

---

# 5. Database

Required:

- Supabase
- PostgreSQL

Supabase will provide:

- PostgreSQL database
- Authentication
- Row Level Security
- Persistent application data

The backend should access protected database functionality securely.

---

# 6. Maps and Routing

## 6.1 Map Provider

The MVP will use:

**OpenStreetMap**

The frontend will render the map using Leaflet.

---

## 6.2 Routing Service

A routing API will be used to obtain route alternatives.

The routing service should provide, where available:

- Route geometry
- Distance
- Estimated duration
- Multiple route alternatives

The backend should act as the abstraction layer between the frontend and the routing provider.

The frontend should not directly depend on provider-specific response structures.

---

# 7. Route Processing Pipeline

The complete technical pipeline:

```text
User Input
    ↓
Frontend Validation
    ↓
POST /api/routes/generate
    ↓
Backend Validation
    ↓
Geocoding / Coordinate Resolution
    ↓
Routing Service
    ↓
Route Alternatives
    ↓
Safety Data Lookup
    ↓
Safety Risk Engine
    ↓
Safety Score
    ↓
Route Ranking Engine
    ↓
Normalized API Response
    ↓
Frontend
    ↓
Map + Route Cards + Explanation
```

---

# 8. Safety Risk Engine

The safety engine is the core intelligence component of Nexora.

The original concept defines safety risk using:

- Crime risk
- Isolation
- Poor lighting
- Low crowd density
- Limited CCTV
- Time of day

The technical design must preserve these factors.

---

## 8.1 Safety Factors

Each relevant route segment may contain:

```text
crimeRisk
isolation
lighting
crowdDensity
cctvCoverage
timeOfDay
```

All factors should be normalized to a common scale.

Recommended internal representation:

```text
0.0 = lowest risk / best condition
1.0 = highest risk / worst condition
```

For positive factors such as lighting and CCTV, the implementation should invert the value when calculating risk.

---

# 9. Safety Score

The system should convert route risk into a user-friendly:

```text
0–100 Safety Score
```

Conceptual model:

```text
Raw Risk
   ↓
Normalize
   ↓
Apply Factor Weights
   ↓
Calculate Route Risk
   ↓
Convert to Safety Score
   ↓
0–100
```

A conceptual formula:

```text
Risk =
  CrimeRisk × Wcrime
+ Isolation × Wisolation
+ PoorLighting × Wlighting
+ LowCrowd × Wcrowd
+ LimitedCCTV × Wcctv
+ TimeRisk × Wtime
```

Then:

```text
SafetyScore = 100 × (1 - Risk)
```

The exact weights should be centralized in configuration rather than scattered throughout the code.

---

# 10. Risk Classification

The system should classify routes into:

```text
80–100 → Safe
50–79  → Moderate
0–49   → High Risk
```

These thresholds must be configurable.

Example:

```javascript
const RISK_THRESHOLDS = {
  safe: 80,
  moderate: 50
};
```

---

# 11. Dynamic Time-Based Risk

Safety risk should change according to travel time.

The original concept explicitly states that risk changes according to the user's travel time.

The backend should therefore pass the relevant journey time/context to the safety engine.

Example:

```text
Daytime
    ↓
Normal safety weighting

Night
    ↓
Higher importance of:
- Lighting
- Isolation
- Crowd density
```

---

# 12. Route Ranking Engine

Nexora must optimize more than shortest distance or fastest time.

The original concept defines the target optimization as:

```text
Safety + Distance + Travel Time
```



The ranking engine should therefore combine normalized:

- Safety
- Travel time
- Distance

---

## 12.1 Preference Model

The frontend sends a preference value.

Recommended representation:

```text
0.0 → Speed priority
0.5 → Balanced
1.0 → Safety priority
```

The backend can derive weights:

```text
SafetyWeight = preference
TimeWeight   = (1 - preference) × 0.6
DistanceWeight = (1 - preference) × 0.4
```

The exact formula may be tuned during implementation.

---

# 13. Route Categories

Routes should be assigned categories based on their characteristics:

```text
Safest
Balanced
Fastest
```

These are **recommendation labels**, not necessarily direct equivalents of risk levels.

For example:

```text
Safest
91 safety
14 min

Balanced
78 safety
12 min

Fastest
62 safety
10 min
```

---

# 14. Night Journey Mode

The frontend will provide a Night Journey Mode toggle.

Backend request:

```json
{
  "nightMode": true
}
```

When enabled:

- Lighting becomes more important.
- Isolation becomes more important.
- Crowd density becomes more important.
- Route safety scores are recalculated.

The route ranking should therefore be capable of changing when Night Mode changes.

---

# 15. Backend API

The frontend should communicate with the backend through REST APIs.

## 15.1 Health Check

```http
GET /api/health
```

Response:

```json
{
  "success": true,
  "message": "Nexora backend is running"
}
```

---

# 16. Generate Route API

```http
POST /api/routes/generate
```

Request:

```json
{
  "start": {
    "lat": 22.123,
    "lng": 72.123
  },
  "destination": {
    "lat": 22.456,
    "lng": 72.456
  },
  "preference": 0.8,
  "nightMode": true
}
```

---

## 16.1 Response

Recommended response:

```json
{
  "success": true,
  "data": {
    "routes": [
      {
        "id": "route-1",
        "category": "safest",
        "geometry": [],
        "distance": 4.8,
        "duration": 14,
        "safetyScore": 91,
        "riskLevel": "safe",
        "factors": {
          "lighting": 90,
          "crowdDensity": 82,
          "cctvCoverage": 70,
          "crimeRisk": 20,
          "isolation": 15
        },
        "explanation": [
          "Better street lighting",
          "Higher pedestrian activity",
          "Lower isolation",
          "Avoids higher-risk areas"
        ]
      }
    ]
  }
}
```

The actual API contract should remain documented in the backend implementation document.

---

# 17. API Error Format

All backend errors should follow a consistent structure.

Example:

```json
{
  "success": false,
  "error": {
    "code": "ROUTE_NOT_FOUND",
    "message": "No route could be found between the selected locations."
  }
}
```

Possible error codes:

```text
INVALID_INPUT
LOCATION_NOT_FOUND
ROUTE_NOT_FOUND
ROUTING_SERVICE_ERROR
SAFETY_DATA_ERROR
DATABASE_ERROR
INTERNAL_SERVER_ERROR
```

The frontend should display user-friendly messages rather than raw errors.

---

# 18. Frontend Architecture

Recommended structure:

```text
frontend/
├── src/
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── LocationSearch.jsx
│   │   ├── PreferenceSlider.jsx
│   │   ├── NightModeToggle.jsx
│   │   ├── MapView.jsx
│   │   ├── RouteCard.jsx
│   │   ├── RouteList.jsx
│   │   ├── SafetyScore.jsx
│   │   ├── SafetyFactors.jsx
│   │   ├── RouteExplanation.jsx
│   │   └── LoadingState.jsx
│   │
│   ├── pages/
│   │   └── Home.jsx
│   │
│   ├── services/
│   │   ├── api.js
│   │   └── mockData.js
│   │
│   ├── hooks/
│   ├── utils/
│   ├── App.jsx
│   └── main.jsx
│
├── package.json
└── .env.example
```

---

# 19. Backend Architecture

Recommended structure:

```text
backend/
├── src/
│   ├── config/
│   │   ├── env.js
│   │   └── supabase.js
│   │
│   ├── controllers/
│   │   └── routeController.js
│   │
│   ├── routes/
│   │   ├── healthRoutes.js
│   │   └── routeRoutes.js
│   │
│   ├── services/
│   │   ├── routingService.js
│   │   ├── safetyService.js
│   │   └── rankingService.js
│   │
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   └── validateRequest.js
│   │
│   ├── utils/
│   │
│   ├── app.js
│   └── server.js
│
├── .env.example
└── package.json
```

---

# 20. Separation of Responsibilities

## Frontend

Responsible for:

```text
UI
Map
User Input
Visualization
Interaction
API Calls
```

## Backend

Responsible for:

```text
Validation
Routing API
Safety Engine
Ranking
Business Logic
Database Access
```

## Supabase

Responsible for:

```text
PostgreSQL
Authentication
Persistent Safety Data
User Data
```

This separation must be maintained.

---

# 21. Supabase Integration

The backend should use a reusable Supabase client.

Environment variables:

```text
SUPABASE_URL
SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
```

The service-role key must only exist on the server when required.

It must never be exposed through frontend environment variables.

---

# 22. Environment Configuration

Frontend:

```text
VITE_API_URL=
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Backend:

```text
PORT=5000
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ROUTING_API_URL=
ROUTING_API_KEY=
```

Only variables actually required by the selected services should be included.

---

# 23. Authentication

If authentication is included in the MVP:

```text
Supabase Auth
```

should handle:

- Sign up
- Login
- Logout

The core route-generation feature should not be tightly coupled to authentication unless required by the final product design.

---

# 24. Database Requirements

The database must support the MVP without unnecessary complexity.

Potential core entities:

```text
users
safety_zones
route_history
```

Safety data should be spatially associated with geographic areas or route segments.

The final schema, indexes, relationships, and RLS policies will be defined in:

```text
docs/BACKEND-DATABASE.md
```

---

# 25. Data Flow

## Route Generation

```text
User
 ↓
React
 ↓
POST /api/routes/generate
 ↓
Express
 ↓
Validate Input
 ↓
Routing Service
 ↓
Route Alternatives
 ↓
Safety Data
 ↓
Safety Engine
 ↓
Ranking Engine
 ↓
Response
 ↓
React
 ↓
Map + Route Cards
```

---

# 26. Safety Data Flow

```text
Safety Dataset
      ↓
Supabase PostgreSQL
      ↓
Safety Service
      ↓
Route Segments
      ↓
Factor Extraction
      ↓
Risk Calculation
      ↓
Safety Score
```

---

# 27. Validation

Backend validation is mandatory.

Validate:

- Latitude
- Longitude
- Start location
- Destination
- Preference range
- Night mode type

Example:

```text
latitude: -90 to 90
longitude: -180 to 180
preference: 0.0 to 1.0
nightMode: boolean
```

Invalid requests must return a `400` response.

---

# 28. Performance Requirements

The MVP should target:

```text
Frontend initial load:
Fast and lightweight

Route generation:
Target < 5 seconds
under normal network conditions

API:
Minimal unnecessary requests
```

The system should avoid:

- Duplicate API calls
- Excessive database queries
- Large unnecessary frontend bundles

---

# 29. Reliability Requirements

The system must handle:

- Routing service failure
- Database failure
- Invalid locations
- Empty route results
- Network failure
- Unexpected backend errors

The frontend must always have a recoverable state.

Example:

```text
Error
 ↓
Explain problem
 ↓
Retry
```

---

# 30. Logging

Backend logging should support debugging during the buildathon.

Log:

- Server startup
- API request errors
- Routing failures
- Database errors
- Unexpected exceptions

Do not log:

- Passwords
- API keys
- Service-role keys
- Sensitive authentication tokens

---

# 31. Testing Requirements

Because the project is being built in only 8 hours, testing should focus on critical paths.

### Frontend

Test:

- Location input
- Route generation
- Route selection
- Slider
- Night Mode
- Loading state
- Error state

### Backend

Test:

- Health endpoint
- Route endpoint
- Validation
- Safety calculation
- Ranking logic
- Error handling

### Integration

Verify:

```text
Frontend
   ↓
Backend
   ↓
Routing
   ↓
Safety Engine
   ↓
Supabase
   ↓
Backend
   ↓
Frontend
```

---

# 32. Deployment

The MVP should be deployable using:

### Frontend

Any suitable static/frontend hosting platform.

### Backend

Any Node.js-compatible hosting platform.

### Database

Supabase.

Environment variables must be configured through the hosting platform rather than committed to Git.

---

# 33. Development Strategy

The project must be developed incrementally.

## Phase 1 — Foundation

- Project setup
- React
- Express
- Supabase
- Environment configuration

## Phase 2 — Core Routing

- Map
- Location input
- Routing API
- Route rendering

## Phase 3 — Safety Engine

- Safety data
- Factor calculation
- Safety score
- Risk classification

## Phase 4 — Recommendation

- Safety/speed preference
- Route ranking
- Safest/Balanced/Fastest

## Phase 5 — UX

- Safety explanation
- Night Mode
- Loading states
- Error states

## Phase 6 — Integration

- Frontend/backend integration
- Supabase integration
- Testing

## Phase 7 — Demo Polish

- Responsive UI
- Performance
- Visual polish
- Final demo scenario

---

# 34. Two-Member Technical Responsibilities

## Member 1 — Frontend

Primary responsibility:

```text
React
UI/UX
Leaflet
Map
Route visualization
User interactions
Frontend API integration
Responsive design
```

## Member 2 — Backend

Primary responsibility:

```text
Node.js
Express
Routing service
Safety engine
Route ranking
Supabase
Database
API validation
```

## Shared

Both members:

```text
Integration
Testing
Debugging
Deployment
Final demo
```

---

# 35. Git Workflow

Development should use separate feature branches.

Recommended:

```text
main
│
├── feature/frontend
└── feature/backend
```

Documentation branch:

```text
docs
```

should be merged into `main` before major implementation begins.

Commit messages should be descriptive:

```text
feat: add route generation API
feat: add safety scoring engine
feat: add route comparison UI
fix: handle routing API failure
docs: update technical requirements
```

---

# 36. AI / Vibe Coding Requirements

AI coding agents may be used throughout development.

However, AI-generated code must follow:

1. PRD
2. TRD
3. UI/UX specification
4. Backend/Database specification
5. Security specification

AI agents must not:

- Introduce unnecessary frameworks
- Replace the approved stack
- Add undocumented features
- Expose secrets
- Rewrite working architecture unnecessarily
- Create duplicate services

Before making major architectural changes, the team should review the change.

---

# 37. 8-Hour Constraint

The architecture must explicitly prioritize:

```text
Working Core Product
        >
Visual Polish
        >
Advanced Features
```

The team should not spend significant build time on:

- Complex authentication
- Advanced ML
- Large admin systems
- Real-time emergency systems
- Complex analytics
- Nationwide datasets

The original concept contains future capabilities such as GPS tracking, route-deviation detection, unusual-stop detection, and emergency intelligence. These are **future scope for the MVP architecture**, not mandatory 8-hour implementation requirements.

---

# 38. Technical Definition of Done

The technical implementation is considered MVP-ready when:

- [ ] Frontend builds successfully.
- [ ] Backend starts successfully.
- [ ] `/api/health` works.
- [ ] Supabase connection works.
- [ ] Map renders.
- [ ] Start/destination input works.
- [ ] Routing API integration works.
- [ ] Multiple routes can be displayed.
- [ ] Safety factors are processed.
- [ ] Safety score is generated.
- [ ] Risk level is generated.
- [ ] Route ranking works.
- [ ] Safety/Speed preference affects ranking.
- [ ] Night Mode affects safety weighting.
- [ ] API errors are handled.
- [ ] No secrets are committed.
- [ ] Frontend and backend integrate successfully.
- [ ] Primary demo flow works end-to-end.

---

# 39. Technical Principle

Nexora should be implemented as:

```text
Simple Architecture
        +
Clear Data Flow
        +
Explainable Safety Scoring
        +
Reliable Route Ranking
        +
Polished User Experience
```

The system does not need to be technically complex to demonstrate a strong product.

The priority is a **working, explainable, safety-aware navigation system that can be demonstrated reliably within the 8-hour buildathon.**