# Nexora — Backend & Database Implementation Document

**Project:** Nexora  
**Product:** Intelligent Safety-Aware Navigation  
**Document:** Backend & Database Implementation  
**Version:** 1.0  
**Build Constraint:** 8-hour hackathon  
**Team Size:** 2 members  
**Development Approach:** AI-assisted / vibe coding

---

# 1. Purpose

This document defines the backend architecture, API implementation, safety-processing pipeline, Supabase/PostgreSQL data model, validation, security boundaries, and database integration for the Nexora MVP.

The implementation must support the core product loop:

```text
User Input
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
Route Ranking
    ↓
Safety Explanation
    ↓
Normalized API Response
    ↓
Frontend
```

The implementation must remain simple enough to complete reliably within the 8-hour buildathon.

---

# 2. Source of Truth

This document is based on the Nexora:

- Product Requirements Document (PRD)
- Technical Requirements Document (TRD)
- README
- UI/UX specification

The PRD defines the required product behavior. The TRD defines the technical architecture and API expectations. The UI/UX document defines how backend data is consumed by the interface.

The backend must not introduce undocumented product functionality.

---

# 3. Backend Responsibilities

The Node.js + Express backend is responsible for:

- REST API endpoints
- Input validation
- Coordinate/location resolution
- Routing service integration
- Route normalization
- Safety data lookup
- Safety risk calculation
- Safety score generation
- Risk classification
- Route ranking
- Safety explanation generation
- Night Journey Mode processing
- Supabase access
- Server-side configuration
- Error handling
- Logging
- Security boundaries

The backend must not contain frontend UI logic.

---

# 4. Technology Stack

## Backend

- Node.js
- Express.js
- JavaScript

## Database

- Supabase
- PostgreSQL

## Authentication

- Supabase Auth, if authentication is included in the final MVP

## Maps

- OpenStreetMap

## Map Rendering

- Leaflet / React Leaflet on the frontend

## Routing

- Routing API providing route geometry, distance, duration, and route alternatives where available

---

# 5. Backend Architecture

Recommended architecture:

```text
                         NEXORA
                            │
                            ▼
                    React Frontend
                            │
                       REST / HTTPS
                            │
                            ▼
                    Node.js + Express
                            │
          ┌─────────────────┼──────────────────┐
          │                 │                  │
          ▼                 ▼                  ▼
     Route Service     Safety Engine       Supabase
          │                 │                  │
          ▼                 ▼                  ▼
    Routing API        Safety Data          PostgreSQL
                                             │
                                             ▼
                                        Supabase Auth
```

The backend acts as the abstraction layer between the frontend and external routing providers.

The frontend must not depend directly on provider-specific routing response structures.

---

# 6. Backend Directory Structure

Recommended structure from the TRD:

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

# 7. Separation of Responsibilities

## 7.1 Controller

Controllers coordinate the request lifecycle.

Example:

```text
Request
 ↓
Validate
 ↓
Call routing service
 ↓
Call safety service
 ↓
Call ranking service
 ↓
Build response
```

Controllers should not contain the complete safety formula or routing-provider implementation.

---

## 7.2 Routing Service

`routingService.js`

Responsible for:

- Calling the selected routing API
- Sending start/destination coordinates
- Requesting route alternatives
- Extracting geometry
- Extracting distance
- Extracting duration
- Normalizing provider-specific responses

The rest of the application should receive a consistent internal route format.

---

## 7.3 Safety Service

`safetyService.js`

Responsible for:

- Looking up safety data
- Extracting safety factors
- Applying time context
- Calculating route risk
- Converting risk to safety score
- Classifying risk
- Generating explanation inputs

---

## 7.4 Ranking Service

`rankingService.js`

Responsible for:

- Normalizing route metrics
- Applying user preference
- Combining safety, distance, and duration
- Ranking routes
- Assigning recommendation categories

---

## 7.5 Supabase Service

The reusable Supabase client should be initialized centrally.

It is responsible for:

- PostgreSQL access
- Safety dataset access
- User data where required
- Route history where implemented
- Authentication integration where required

---

# 8. Environment Configuration

## Frontend Environment

```text
VITE_API_URL=
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

## Backend Environment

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

# 9. Secret Management

The following must never be committed to Git:

```text
.env
Supabase service-role keys
Routing API secrets
Private credentials
```

The Supabase service-role key must only exist on the server when required.

It must never be exposed through frontend environment variables.

Environment variables must be configured through the deployment platform.

---

# 10. Express Application Setup

The backend application should have:

```text
Express
 ↓
JSON parsing
 ↓
Request validation
 ↓
API routes
 ↓
Controller
 ↓
Services
 ↓
Error handler
```

The application should expose:

```http
GET /api/health
POST /api/routes/generate
```

Additional endpoints should not be created unless required by the final MVP.

---

# 11. Health Check API

## Endpoint

```http
GET /api/health
```

## Purpose

Used to verify that the backend is running.

## Successful Response

```json
{
  "success": true,
  "message": "Nexora backend is running"
}
```

The endpoint should not require route-generation data.

---

# 12. Route Generation API

## Endpoint

```http
POST /api/routes/generate
```

## Purpose

This is the primary backend API for the Nexora MVP.

It performs:

```text
Input Validation
      ↓
Coordinate Resolution
      ↓
Route Generation
      ↓
Safety Data Lookup
      ↓
Safety Analysis
      ↓
Route Ranking
      ↓
Response Formatting
```

---

# 13. Request Contract

Recommended request:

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

## Fields

### `start`

Object containing:

- `lat`
- `lng`

### `destination`

Object containing:

- `lat`
- `lng`

### `preference`

Range:

```text
0.0 → Speed priority
0.5 → Balanced
1.0 → Safety priority
```

### `nightMode`

Boolean:

```text
true
false
```

---

# 14. Input Validation

Backend validation is mandatory even if the frontend validates the same fields.

Validate:

- Start exists
- Destination exists
- Latitude
- Longitude
- Preference range
- Night mode type

## Coordinate Ranges

```text
Latitude:  -90 to 90
Longitude: -180 to 180
```

## Preference

```text
0.0 to 1.0
```

## Night Mode

Must be a boolean.

Invalid requests should return HTTP `400`.

---

# 15. Validation Example

Conceptual validation:

```text
if start is missing
    INVALID_INPUT

if destination is missing
    INVALID_INPUT

if latitude is outside -90..90
    INVALID_INPUT

if longitude is outside -180..180
    INVALID_INPUT

if preference is outside 0..1
    INVALID_INPUT

if nightMode is not boolean
    INVALID_INPUT
```

Validation should happen before calling external routing services.

---

# 16. Route Generation Pipeline

The backend route endpoint follows:

```text
POST /api/routes/generate
            ↓
       Validate Input
            ↓
  Geocoding / Coordinates
            ↓
       Routing Service
            ↓
     Route Alternatives
            ↓
      Safety Data Lookup
            ↓
       Safety Engine
            ↓
       Safety Score
            ↓
      Ranking Engine
            ↓
   Recommendation Labels
            ↓
    Safety Explanations
            ↓
      Normalized JSON
```

---

# 17. Routing Service

The routing service must return, where available:

- Route geometry
- Distance
- Estimated duration
- Multiple route alternatives

The backend should normalize provider-specific data into an internal format.

Recommended internal representation:

```json
{
  "id": "route-1",
  "geometry": [],
  "distance": 4.8,
  "duration": 14
}
```

Distance and duration units must remain consistent across the API response.

---

# 18. Route Alternatives

The PRD requires multiple route options where the routing service supports them.

The primary demo scenario should have at least two alternatives.

The system should ideally expose:

```text
Safest
Balanced
Fastest
```

If the routing provider returns fewer alternatives, the backend must not invent routes.

The recommendation labels should only be assigned to actual available route alternatives.

---

# 19. Safety Dataset

For the MVP, the system may use a curated or limited safety dataset for the selected demonstration area.

The dataset may contain:

- Geographic coordinates
- Lighting score
- Crime risk
- Crowd density
- CCTV coverage
- Isolation score
- Risk level

The MVP does not require nationwide real-time safety data.

Production deployment would require validated and continuously updated sources.

---

# 20. Safety Data Representation

The TRD defines these internal safety factors:

```text
crimeRisk
isolation
lighting
crowdDensity
cctvCoverage
timeOfDay
```

All factors should be normalized to a common scale.

Recommended internal risk representation:

```text
0.0 = lowest risk / best condition
1.0 = highest risk / worst condition
```

For positive factors such as lighting and CCTV, the value should be inverted when calculating risk.

---

# 21. Safety Data Database Model

Recommended core table:

```text
safety_zones
```

Suggested fields:

```text
id
latitude
longitude
lighting_score
crime_risk
crowd_density
cctv_coverage
isolation_score
risk_level
created_at
updated_at
```

The exact schema can be adjusted during implementation according to the selected safety dataset.

The important requirement is that safety data is geographically associated with areas or route segments.

---

# 22. Safety Zones

A safety zone represents a geographic area or location for which safety-related information is available.

Conceptually:

```text
Safety Zone
 ├── Geographic position
 ├── Lighting
 ├── Crime Risk
 ├── Crowd Density
 ├── CCTV Coverage
 ├── Isolation
 └── Risk Level
```

The backend uses these records to evaluate route segments.

---

# 23. Route-to-Safety Matching

Conceptual process:

```text
Route Geometry
      ↓
Identify relevant route segments / areas
      ↓
Find nearby safety data
      ↓
Extract factors
      ↓
Aggregate factors for route
      ↓
Calculate route risk
```

The exact spatial-query implementation is dependent on the final PostgreSQL schema and available data.

The MVP should favor a simple, reliable implementation over complex geospatial infrastructure.

---

# 24. Safety Risk Engine

The safety engine is the core intelligence component.

Factors:

```text
Crime Risk
Isolation
Poor Lighting
Low Crowd Density
Limited CCTV
Time of Day
```

The engine converts these factors into a normalized route risk.

---

# 25. Safety Risk Formula

Conceptual model:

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

The resulting score must be constrained to:

```text
0–100
```

---

# 26. Factor Direction

The backend must correctly distinguish positive and negative factors.

## Positive Conditions

Better:

- Lighting
- Crowd density
- CCTV coverage

These should reduce risk.

## Negative Conditions

Worse:

- Crime risk
- Isolation
- Poor lighting
- Low crowd density
- Limited CCTV

These should increase risk.

The implementation should avoid accidentally treating a high lighting score as high risk.

---

# 27. Safety Score

The user-facing safety score is:

```text
0–100
```

Classification:

```text
80–100 → Safe
50–79  → Moderate
0–49   → High Risk
```

Thresholds must be centralized in configuration.

Example:

```javascript
const RISK_THRESHOLDS = {
  safe: 80,
  moderate: 50
};
```

---

# 28. Night Journey Mode

The route-generation request contains:

```json
{
  "nightMode": true
}
```

When enabled, the safety engine increases the importance of:

- Lighting
- Isolation
- Crowd density

The route safety scores are recalculated.

The route ranking can therefore change.

Conceptually:

```text
Day
 ↓
Normal safety weighting
 ↓
Route A recommended

Night Mode
 ↓
Higher nighttime safety weighting
 ↓
Route B recommended
```

---

# 29. Time Context

The PRD defines time of day as a safety factor.

The backend should pass relevant journey-time context to the safety engine.

For the MVP, Night Journey Mode provides an explicit user-controlled nighttime context.

The system must not imply that it has real-time environmental awareness beyond the available safety data.

---

# 30. Route Ranking Engine

Nexora must optimize more than shortest distance or fastest travel time.

The ranking engine combines:

```text
Safety
+
Travel Time
+
Distance
```

The final ranking is controlled by the user's preference.

---

# 31. Preference Model

Recommended representation:

```text
0.0 → Speed priority
0.5 → Balanced
1.0 → Safety priority
```

Recommended conceptual weight calculation:

```text
SafetyWeight = preference

TimeWeight = (1 - preference) × 0.6

DistanceWeight = (1 - preference) × 0.4
```

Exact weights may be tuned during implementation.

Weights should be centralized rather than scattered throughout the code.

---

# 32. Route Ranking Inputs

For each route, normalize:

- Safety
- Travel time
- Distance

Then calculate a final ranking score.

Conceptually:

```text
Final Score
    =
Safety Component
+
Time Component
+
Distance Component
```

The ranking service should return routes ordered according to the user's preference.

---

# 33. Route Recommendation Categories

Routes should be categorized as:

```text
Safest
Balanced
Fastest
```

These are recommendation labels, not direct equivalents of risk levels.

Example:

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

The actual values must come from the calculated route data.

---

# 34. Category Assignment

The implementation should use actual route characteristics.

A reasonable MVP approach is:

- `Fastest` → route with lowest duration
- `Safest` → route with highest safety score
- `Balanced` → route offering the strongest safety/time trade-off

If the available routes do not support three distinct recommendations, do not manufacture a third route.

The UI should display only available route alternatives.

---

# 35. Safety Explanation Generation

The backend should return explanation items based on the route's actual safety factors.

Example response:

```json
{
  "explanation": [
    "Better street lighting",
    "Higher pedestrian activity",
    "Lower isolation",
    "Avoids higher-risk areas"
  ]
}
```

The explanation should be deterministic and tied to available data.

The MVP does not require an LLM to generate safety explanations.

A rule-based explanation system is simpler and more reliable for the 8-hour buildathon.

---

# 36. Recommended Explanation Rules

Examples:

```text
High lighting
→ "Better street lighting"

High crowd density
→ "Higher pedestrian activity"

Low isolation
→ "Lower isolation"

High CCTV coverage
→ "Better CCTV coverage"

Low crime risk
→ "Lower crime risk"

High-risk areas avoided
→ "Avoids higher-risk areas"
```

Only include statements supported by the calculated data.

---

# 37. Normalized Route Response

Recommended response structure:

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

The frontend should receive a stable structure regardless of the routing provider.

---

# 38. Error Response Format

All backend errors should follow:

```json
{
  "success": false,
  "error": {
    "code": "ROUTE_NOT_FOUND",
    "message": "No route could be found between the selected locations."
  }
}
```

---

# 39. Error Codes

Supported examples:

```text
INVALID_INPUT
LOCATION_NOT_FOUND
ROUTE_NOT_FOUND
ROUTING_SERVICE_ERROR
SAFETY_DATA_ERROR
DATABASE_ERROR
INTERNAL_SERVER_ERROR
```

The frontend should display the `message` in a user-friendly way.

Raw exceptions must not be exposed to users.

---

# 40. Error Handling Flow

```text
External Service / Database / Internal Error
                 ↓
             Error Handler
                 ↓
       Identify known error
                 ↓
      Normalize error response
                 ↓
            HTTP status
                 ↓
              Frontend
```

The backend should log the technical error while returning a safe user-facing message.

---

# 41. Database Overview

Supabase provides:

- PostgreSQL database
- Authentication
- Row Level Security
- Persistent application data

Potential core entities:

```text
users
safety_zones
route_history
```

The MVP should avoid unnecessary database complexity.

---

# 42. `users` Entity

If authentication is included, Supabase Auth should remain the source for authentication identity.

Application-specific user information should not duplicate authentication data unnecessarily.

Conceptual structure:

```text
users
├── id
├── created_at
└── optional profile fields
```

The exact profile schema is not mandated by the PRD/TRD.

If authentication is not required for the final MVP, do not spend buildathon time creating complex user-profile functionality.

---

# 43. `safety_zones` Entity

Purpose:

Store the curated/limited safety dataset.

Suggested structure:

```text
safety_zones
├── id
├── latitude
├── longitude
├── lighting_score
├── crime_risk
├── crowd_density
├── cctv_coverage
├── isolation_score
├── risk_level
├── created_at
└── updated_at
```

The actual geographic representation can be adapted to the selected dataset.

---

# 44. `route_history` Entity

Purpose:

Optional persistence of generated routes.

Potential structure:

```text
route_history
├── id
├── user_id
├── start_lat
├── start_lng
├── destination_lat
├── destination_lng
├── preference
├── night_mode
├── selected_route_id
├── created_at
```

Route history is a **Should Have** feature, not a core requirement.

If implementation time is insufficient, omit it.

---

# 45. Database Relationships

Conceptually:

```text
users
  │
  │ 1:N
  ▼
route_history


safety_zones
  │
  │ spatial relationship
  ▼
route segments / safety analysis
```

The routing provider's route geometry does not need to be permanently stored for the basic MVP unless route history is implemented.

---

# 46. Safety Data Access

The backend should access safety data through the safety service.

Recommended flow:

```text
routeController
      ↓
safetyService
      ↓
Supabase
      ↓
safety_zones
      ↓
Safety Factors
```

Controllers should not contain raw database queries when those queries belong to the safety service.

---

# 47. Supabase Client

Create a reusable Supabase client in:

```text
src/config/supabase.js
```

The server-side configuration should use protected environment variables.

If the service-role client is used, it must remain strictly backend-only.

---

# 48. Row Level Security

Supabase Row Level Security should be used where applicable.

Recommended principle:

- Public/required safety data should expose only the minimum necessary access.
- User-specific route history should be restricted to the authenticated user.
- User data must not be readable by arbitrary users.

The exact RLS policies depend on whether authentication and route history are implemented.

---

# 49. Database Security

Never expose:

```text
SUPABASE_SERVICE_ROLE_KEY
```

to the frontend.

The frontend may use:

```text
VITE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY
```

if frontend Supabase access is actually required.

The backend handles protected operations.

---

# 50. Safety Data Query Strategy

For the MVP, prefer a simple query strategy.

Conceptually:

```text
Route
 ↓
Determine relevant geographic area
 ↓
Query nearby safety records
 ↓
Aggregate factor values
 ↓
Calculate route-level safety
```

Avoid building complex real-time geospatial processing unless it is genuinely required for the selected demo.

The objective is a convincing working prototype, not production-scale geographic infrastructure.

---

# 51. Route Safety Aggregation

A route may pass through multiple safety zones.

Conceptually:

```text
Route
 ├── Segment 1 → Zone A
 ├── Segment 2 → Zone B
 ├── Segment 3 → Zone C
 └── Segment 4 → Zone D
```

The safety service aggregates relevant factors into a route-level representation.

The exact aggregation method may be tuned based on the available safety dataset.

Possible MVP approach:

```text
Route Factor
=
Weighted average of relevant safety-zone factors
```

For risk-critical factors, the implementation may also consider the presence of particularly high-risk segments rather than relying only on an average.

---

# 52. Safety Data Normalization

All safety factors must be converted to a common scale before applying weights.

Recommended internal scale:

```text
0.0 → Best / lowest risk
1.0 → Worst / highest risk
```

Examples:

```text
Crime Risk:
0.1 = low risk
0.9 = high risk

Isolation:
0.2 = low isolation
0.8 = high isolation
```

For positive measurements:

```text
Lighting Score:
high lighting → low risk contribution

CCTV Coverage:
high coverage → low risk contribution
```

---

# 53. Configuration

Centralize:

- Safety factor weights
- Risk thresholds
- Ranking weights
- Night Mode adjustments
- Routing API configuration
- Timeouts where required

Do not duplicate numerical constants throughout multiple service files.

Example conceptual configuration:

```text
config/
├── env.js
└── safetyConfig.js
```

If the final implementation remains extremely small, safety configuration may be kept in the safety service, but it should still have one authoritative source.

---

# 54. API Request Lifecycle

Detailed lifecycle:

```text
1. Frontend sends POST request
        ↓
2. Express receives request
        ↓
3. Validation middleware checks payload
        ↓
4. Controller starts route generation
        ↓
5. Routing service obtains alternatives
        ↓
6. Safety service retrieves safety data
        ↓
7. Safety engine calculates scores
        ↓
8. Ranking engine calculates recommendations
        ↓
9. Explanation rules generate reasons
        ↓
10. Controller builds normalized response
        ↓
11. Frontend receives JSON
```

---

# 55. API Timeout / Failure Behavior

The backend should handle:

- Routing service failure
- Database failure
- Invalid locations
- Empty route results
- Network failure
- Unexpected backend errors

The frontend must always receive a recoverable state.

The backend should not leave requests hanging indefinitely when an external service fails.

The exact timeout values depend on the selected routing service.

---

# 56. Logging

Backend logs should support buildathon debugging.

Log:

- Server startup
- API request errors
- Routing failures
- Database errors
- Unexpected exceptions

Do not log:

- Passwords
- API keys
- Supabase service-role keys
- Sensitive authentication tokens

Avoid logging complete user-sensitive data unnecessarily.

---

# 57. Backend Testing

Testing should focus on critical paths because the project has an 8-hour constraint.

## Health Endpoint

Test:

```text
GET /api/health
```

Expected:

```text
200
success = true
```

---

# 58. Route API Testing

Test:

- Valid request
- Missing start
- Missing destination
- Invalid latitude
- Invalid longitude
- Preference below 0
- Preference above 1
- Invalid nightMode
- Valid route response
- Multiple routes
- No route
- Routing service failure

---

# 59. Safety Engine Testing

Test:

- High lighting improves safety.
- High CCTV coverage improves safety.
- High crime risk reduces safety.
- High isolation reduces safety.
- Low crowd density reduces safety.
- Night Mode changes weighting.
- Safety score remains within 0–100.
- Risk classification matches thresholds.

---

# 60. Ranking Engine Testing

Test:

```text
Safety priority
→ safer route should receive stronger ranking influence

Speed priority
→ faster/shorter route should receive stronger ranking influence

Balanced
→ trade-off should be reflected
```

The exact winner should depend on actual normalized route values and configured weights.

---

# 61. Integration Testing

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

The primary demo scenario must work end-to-end.

---

# 62. Performance

Target:

```text
Route generation < 5 seconds
```

under normal network conditions.

Backend should avoid:

- Duplicate external routing requests
- Duplicate database queries
- Unnecessary API calls
- Excessive data retrieval

The MVP should favor predictable response time over complex processing.

---

# 63. Deployment

## Frontend

Deploy to any suitable static/frontend hosting platform.

## Backend

Deploy to any Node.js-compatible hosting platform.

## Database

Use Supabase.

Environment variables must be configured through the hosting platform.

Never commit production credentials.

---

# 64. Production Boundary

The MVP safety dataset is not equivalent to a production safety intelligence system.

Production would require:

- Validated safety data
- Continuously updated data sources
- Extensive safety testing
- More robust geographic processing
- Stronger monitoring
- Better failure handling

The MVP should not claim production-grade safety intelligence.

---

# 65. Authentication Implementation

Authentication is optional in the MVP.

If included:

```text
Supabase Auth
```

should handle:

- Sign up
- Login
- Logout

The route-generation API should not become unnecessarily dependent on authentication.

The core product must remain usable even if authentication is excluded.

---

# 66. Route History Implementation

If implemented:

```text
POST /api/routes/generate
       ↓
Generate result
       ↓
Optional save
       ↓
route_history
```

Route history should only be stored when needed.

Do not store unnecessary route data.

---

# 67. API Versioning

For the 8-hour MVP, versioning is not required unless the team expects multiple incompatible API revisions.

The core endpoint remains:

```http
POST /api/routes/generate
```

If versioning is introduced later, it can use:

```text
/api/v1/routes/generate
```

Do not add complexity without a real requirement.

---

# 68. Data Ownership

## Frontend

Owns:

- User interaction state
- Map state
- Selected route
- Display state

## Backend

Owns:

- Validation
- Routing
- Safety scoring
- Ranking
- Business logic
- Protected database access

## Supabase

Owns:

- PostgreSQL
- Authentication
- Persistent safety data
- User data where applicable

This separation must remain clear.

---

# 69. Backend Definition of Done

The backend is MVP-ready when:

- [ ] Node.js server starts.
- [ ] Express application starts.
- [ ] `/api/health` works.
- [ ] Route endpoint exists.
- [ ] Request validation works.
- [ ] Routing service integration works.
- [ ] Multiple route alternatives can be processed.
- [ ] Safety data can be retrieved.
- [ ] Safety factors are normalized.
- [ ] Safety score is generated.
- [ ] Risk level is generated.
- [ ] Route ranking works.
- [ ] Safety/Speed preference affects ranking.
- [ ] Night Mode affects safety weighting.
- [ ] Safety explanation is generated.
- [ ] API response follows the normalized contract.
- [ ] Errors use the standard error structure.
- [ ] Supabase connection works where required.
- [ ] Protected keys remain server-side.
- [ ] No secrets are committed.
- [ ] Frontend/backend integration works.
- [ ] Primary demo works end-to-end.

---

# 70. Database Definition of Done

The database layer is MVP-ready when:

- [ ] Supabase project is configured.
- [ ] PostgreSQL connection works.
- [ ] Required safety data is available.
- [ ] Safety data can be queried by the backend.
- [ ] Safety records contain the required factors.
- [ ] Geographic association is available.
- [ ] RLS is configured where applicable.
- [ ] User data is protected if authentication is used.
- [ ] Route history is implemented only if time permits.
- [ ] Service-role credentials remain server-side.

---

# 71. Recommended Build Order

For an 8-hour buildathon:

## Phase 1 — Backend Foundation

```text
Node.js
Express
Environment variables
Supabase connection
Health endpoint
```

## Phase 2 — Routing

```text
Route API
Input validation
Routing service
Route normalization
```

## Phase 3 — Safety

```text
Safety dataset
Safety service
Safety factors
Safety score
Risk classification
```

## Phase 4 — Ranking

```text
Preference
Safety/time/distance weighting
Safest
Balanced
Fastest
```

## Phase 5 — Explanation

```text
Safety factor analysis
Rule-based explanation
```

## Phase 6 — Night Mode

```text
Night mode input
Night weighting
Recalculation
```

## Phase 7 — Integration

```text
Frontend
↓
Backend
↓
Routing
↓
Safety
↓
Supabase
↓
Frontend
```

## Phase 8 — Demo Reliability

```text
Error handling
Testing
Performance
Deployment
Final demo
```

---

# 72. What Not to Build

Because this is an 8-hour MVP, do not spend core implementation time on:

- Advanced ML training
- LLM-based route decisions
- Live CCTV integration
- Nationwide live crime data
- Real emergency-service integration
- Automatic emergency calling
- Wearable integration
- Complex admin dashboards
- Large-scale real-time monitoring
- Complex analytics
- Advanced geospatial infrastructure
- Unnecessary authentication complexity

These are outside the core MVP.

---

# 73. AI / Vibe Coding Rules

AI coding agents may be used, but generated code must follow:

1. PRD
2. TRD
3. UI/UX specification
4. Backend/Database specification
5. Security specification

AI agents must not:

- Introduce unnecessary frameworks.
- Replace the approved stack.
- Add undocumented features.
- Expose secrets.
- Rewrite working architecture unnecessarily.
- Create duplicate services.

Major architectural changes should be reviewed by the team before implementation.

---

# 74. Critical Technical Principle

The backend should remain:

```text
Simple
+
Explainable
+
Deterministic
+
Secure
+
Fast
```

The strongest MVP architecture is not the most complicated one.

Nexora's technical differentiation comes from the safety-aware decision pipeline:

```text
Routes
  ↓
Safety Data
  ↓
Safety Score
  ↓
Preference-Aware Ranking
  ↓
Explainable Recommendation
```

---

# 75. Final Backend Architecture

```text
                        FRONTEND
                            │
                            │ POST /api/routes/generate
                            ▼
                     EXPRESS SERVER
                            │
                    Validation Middleware
                            │
                            ▼
                    Route Controller
                            │
              ┌─────────────┼─────────────┐
              ▼             ▼             ▼
       Routing Service  Safety Service  Config
              │             │
              ▼             ▼
        Routing API     Supabase
                            │
                            ▼
                      Safety Dataset
                            │
                            ▼
                      Safety Engine
                            │
                            ▼
                     Ranking Service
                            │
                            ▼
                    Recommendation
                            │
                            ▼
                 Safety Explanation
                            │
                            ▼
                  Normalized Response
                            │
                            ▼
                        FRONTEND
```

---

# 76. Final Database Architecture

```text
                    SUPABASE
                       │
          ┌────────────┼────────────┐
          │            │            │
          ▼            ▼            ▼
       users      safety_zones   route_history
          │            │            │
          │            │            │
          │            ▼            │
          │      Safety Service     │
          │            │            │
          └────────────┼────────────┘
                       ▼
                 Backend Services
```

`route_history` and application-specific user data remain optional according to the final MVP scope.

---

# 77. Final Implementation Principle

Nexora should implement the smallest complete backend that convincingly demonstrates:

```text
User Input
     ↓
Route Generation
     ↓
Safety Analysis
     ↓
Safety Score
     ↓
Route Ranking
     ↓
Recommendation
     ↓
Explanation
```

The backend must make safety a real routing factor rather than a visual label.

The database must provide the safety information required to support that decision.

The final implementation priority is:

> **Working Core Product > Visual Polish > Advanced Features**
