# Nexora — Security Design Document

**Project:** Nexora  
**Product:** Intelligent Safety-Aware Navigation  
**Document:** Security Design  
**Version:** 1.0  
**Security Scope:** MVP / 8-hour hackathon  
**Architecture:** React + Node.js/Express + Supabase/PostgreSQL + External Routing Service

---

# 1. Purpose

This document defines the security design for the Nexora MVP.

The security design protects:

- API credentials
- Supabase credentials
- User authentication data, if authentication is enabled
- User-specific data, if stored
- Safety dataset integrity
- Backend APIs
- External routing-service access
- Database access
- Application availability
- Frontend/backend communication

Nexora deals with safety-related route recommendations, so the system must also avoid presenting its safety analysis as a guarantee of personal safety.

The security approach is intentionally practical for the 8-hour MVP:

> **Protect secrets, validate inputs, restrict database access, secure authentication, minimize stored data, and fail safely.**

---

# 2. Security Scope

The security boundary is:

```text
                    INTERNET
                       │
                       ▼
                React Frontend
                       │
                    HTTPS
                       │
                       ▼
              Node.js + Express
                 │           │
                 │           │
                 ▼           ▼
             Supabase    Routing API
                 │
                 ▼
             PostgreSQL
```

The main security boundary is the backend.

The frontend is considered an untrusted client.

The backend must therefore independently validate and authorize operations rather than trusting values received from the frontend.

---

# 3. Security Objectives

The MVP security design has six primary objectives:

## 3.1 Confidentiality

Prevent unauthorized access to:

- API keys
- Service-role credentials
- Authentication tokens
- User-specific data
- Internal configuration

## 3.2 Integrity

Prevent unauthorized modification of:

- Safety data
- User data
- Route history
- Application configuration

## 3.3 Availability

Keep the core route-generation API available and prevent simple abuse from unnecessarily exhausting external services.

## 3.4 Authentication

If authentication is implemented, ensure users can securely sign in and access only their permitted data.

## 3.5 Authorization

Users must not be able to access another user's protected data.

## 3.6 Safe Communication

Safety-related results must be communicated accurately without implying that Nexora guarantees physical safety.

---

# 4. Security Principles

The implementation follows:

```text
Least Privilege
        +
Defense in Depth
        +
Server-Side Validation
        +
Secret Isolation
        +
Minimal Data Collection
        +
Secure Defaults
```

---

# 5. Threat Model

The MVP should consider the following realistic threats.

| Threat | Risk | Primary Mitigation |
|---|---|---|
| API key exposure | High | Environment variables / backend-only secrets |
| Supabase service-role exposure | Critical | Never expose to frontend |
| Malicious API input | High | Backend validation |
| Unauthorized route-history access | High | Authentication + RLS |
| Database modification | High | RLS + restricted credentials |
| API abuse | Medium | Rate limiting / request controls |
| XSS | Medium | React escaping + safe rendering |
| CORS abuse | Medium | Restricted origins |
| SQL injection | High | Supabase parameterized queries |
| Token theft | High | HTTPS + secure auth handling |
| Sensitive logging | Medium | Redacted logs |
| Routing provider failure | Medium | Timeouts + safe error handling |
| Safety-data tampering | High | Restricted write access |
| False safety claims | High | Explicit safety limitations |

---

# 6. Trust Boundaries

## Boundary 1 — Browser → Backend

The browser is untrusted.

Anything received from the frontend must be validated by the backend.

Never trust:

- Coordinates
- Preference values
- Night Mode state
- User IDs
- Route IDs
- Database identifiers

---

## Boundary 2 — Backend → Supabase

The backend is trusted to perform authorized operations.

Database credentials must be protected.

The service-role key, if used, must remain server-side.

---

## Boundary 3 — Backend → Routing Provider

The routing API credential must remain server-side.

The frontend must not call the protected routing provider directly when a secret API key is required.

---

# 7. Secret Management

Secrets must never be hard-coded in source code.

Use environment variables.

Example:

```text
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ROUTING_API_URL=
ROUTING_API_KEY=
```

The actual values must never be committed to Git.

---

# 8. Frontend vs Backend Environment Variables

## Safe for Frontend

Only values intended to be publicly available may be placed in frontend environment variables.

For example:

```text
VITE_API_URL=
```

If direct Supabase frontend access is required:

```text
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

The Supabase anonymous key is not equivalent to the service-role key, but database access must still be protected by appropriate RLS policies.

---

## Backend Only

These must remain server-side:

```text
SUPABASE_SERVICE_ROLE_KEY
ROUTING_API_KEY
Other private provider credentials
```

Never expose these through:

- React source
- Browser local storage
- Public API responses
- Client-side environment variables
- Git repository

---

# 9. `.gitignore`

The repository must exclude:

```text
.env
.env.local
.env.*.local
```

Also exclude generated credential/configuration files where appropriate.

A committed secret should be treated as compromised and rotated immediately.

---

# 10. HTTPS

Production frontend-to-backend communication must use HTTPS.

Expected:

```text
https://frontend
       ↓
https://backend
```

Avoid sending authentication tokens, user data, or other protected information over plain HTTP in production.

---

# 11. CORS

The Express backend must not allow arbitrary origins in production.

Avoid:

```javascript
cors({
  origin: "*"
})
```

Recommended approach:

```text
Allowed Origins
    ↓
Known Nexora frontend domain(s)
```

During local development, localhost origins can be explicitly allowed.

---

# 12. Request Validation

Every API request must be validated on the backend.

The primary route endpoint:

```http
POST /api/routes/generate
```

must validate:

- `start`
- `destination`
- `preference`
- `nightMode`

---

# 13. Coordinate Validation

Coordinates must satisfy:

```text
Latitude:  -90 ≤ lat ≤ 90
Longitude: -180 ≤ lng ≤ 180
```

Reject:

- Missing coordinates
- Strings where numbers are expected
- NaN
- Infinity
- Out-of-range coordinates

Example invalid input:

```json
{
  "start": {
    "lat": 999,
    "lng": -999
  }
}
```

Return:

```http
400 Bad Request
```

---

# 14. Preference Validation

The safety/speed preference is expected to be:

```text
0.0 → Speed
0.5 → Balanced
1.0 → Safety
```

The backend must reject values outside:

```text
0.0 to 1.0
```

Do not allow the frontend to manipulate weights directly.

The backend determines the actual ranking weights.

---

# 15. Night Mode Validation

`nightMode` must be a boolean.

Valid:

```json
{
  "nightMode": true
}
```

or:

```json
{
  "nightMode": false
}
```

Invalid string values should be rejected rather than automatically interpreted.

---

# 16. Input Size Limits

The backend should enforce reasonable request-body limits.

The route endpoint only needs a small JSON payload.

There is no reason for the MVP to accept very large request bodies.

This reduces unnecessary resource consumption and abuse potential.

---

# 17. Rate Limiting

The route-generation endpoint calls external services and may perform database queries.

Therefore, it should have basic rate limiting.

Conceptually:

```text
Client
 ↓
Rate Limit
 ↓
Validation
 ↓
Route Generation
```

Rate limits should be practical for a demo and should not prevent normal user interaction.

If time is limited, implement rate limiting after the core route-generation flow works.

---

# 18. Duplicate Request Protection

The frontend should disable the route-generation button while a request is running.

The backend should still tolerate duplicate requests safely.

Avoid creating duplicate persistent records if route history is implemented.

---

# 19. Authentication

Authentication is optional for the MVP.

If authentication is implemented, use:

```text
Supabase Auth
```

The authentication system should manage:

- Sign up
- Login
- Logout
- Session handling

Do not build a custom password-authentication system for the MVP.

---

# 20. Password Security

If Supabase Auth is used, Nexora should not store raw passwords in its own database tables.

Do not create:

```text
users.password
```

in application tables.

Authentication credentials should remain managed by the authentication provider.

---

# 21. Session Security

Authenticated sessions must be handled through the selected Supabase authentication mechanism.

The backend must verify authentication state before allowing access to protected user resources.

Do not trust a user ID supplied in a request body as proof of identity.

---

# 22. Authorization

Authentication answers:

> Who is the user?

Authorization answers:

> What is the user allowed to access?

For user-specific resources:

```text
Authenticated User
        ↓
Verify Identity
        ↓
Verify Ownership
        ↓
Allow Operation
```

A request such as:

```json
{
  "userId": "another-user-id"
}
```

must not allow one user to access another user's information.

---

# 23. Row Level Security

Supabase Row Level Security should protect user-specific tables.

For example, for route history:

```text
User A
  ↓
Can read User A's routes

User B
  ↓
Cannot read User A's routes
```

RLS should be considered mandatory if user-specific persistent data is exposed directly through Supabase.

---

# 24. Safety Dataset Protection

The safety dataset is security-sensitive because changing it can influence route recommendations.

The normal user must not be able to modify:

```text
lighting
crime risk
crowd density
CCTV coverage
isolation
risk levels
```

Public users should generally have read-only access, or the backend should be the only component allowed to read it.

Writes should be restricted to authorized administrative/backend operations.

---

# 25. Safety Data Integrity

Safety data should be validated before insertion or modification.

Validate:

- Geographic coordinates
- Numeric ranges
- Risk values
- Required fields
- Risk classifications

Example:

```text
lighting_score must be within allowed range
crime_risk must be within allowed range
risk_level must be a known classification
```

---

# 26. Database Access

Use parameterized queries / Supabase query APIs.

Do not build SQL using direct string concatenation from user input.

Unsafe concept:

```text
SELECT ... WHERE id = " + userInput
```

Safe approach:

```text
Use Supabase query filters / parameterized database operations
```

This reduces SQL injection risk.

---

# 27. SQL Injection

The application must never treat user-provided location, route IDs, or other input as executable SQL.

Backend validation plus parameterized database access should be used.

Even though the MVP has limited database interaction, this control remains mandatory.

---

# 28. XSS Protection

React automatically escapes normal rendered text.

However, the application must avoid rendering untrusted HTML.

Do not use:

```text
dangerouslySetInnerHTML
```

for user-controlled content unless there is a verified sanitization requirement.

Safety explanations should be rendered as normal text.

---

# 29. API Response Security

Do not return:

- API keys
- Database credentials
- Service-role credentials
- Internal stack traces
- Raw SQL errors
- Internal filesystem paths
- Provider secrets

The route response should contain only data required by the frontend.

---

# 30. Error Handling

Use a centralized Express error handler.

The user-facing response should be:

```json
{
  "success": false,
  "error": {
    "code": "ROUTING_SERVICE_ERROR",
    "message": "Route service is temporarily unavailable."
  }
}
```

The server log may contain technical details, but the client should not receive them.

---

# 31. Error Information Disclosure

Never return:

```text
Error: connection failed at /internal/file/path...
```

or:

```text
SUPABASE_SERVICE_ROLE_KEY=...
```

or full provider exceptions.

Instead:

```text
The route service is temporarily unavailable.
```

---

# 32. Logging Security

Logs should contain enough information for debugging without exposing secrets.

Safe examples:

```text
POST /api/routes/generate failed: ROUTING_SERVICE_ERROR
Safety data lookup failed
Invalid route-generation request
```

Avoid logging:

- Passwords
- Authentication tokens
- API keys
- Service-role keys
- Full sensitive user information

---

# 33. Authentication Logging

Do not log:

```text
Authorization: Bearer <token>
```

Do not log passwords.

If user IDs must be logged for debugging, minimize their exposure and avoid unnecessary long-term storage.

---

# 34. External Routing API Security

The routing provider credential must remain on the backend.

Flow:

```text
Frontend
   ↓
Nexora Backend
   ↓
Routing API
```

Not:

```text
Frontend
   ↓
Routing API with private key
```

This prevents users from extracting the private routing credential from browser traffic or source code.

---

# 35. Routing API Abuse Protection

Because routing APIs may have quotas or usage limits:

- Validate requests before calling the provider.
- Avoid duplicate calls.
- Apply reasonable rate limiting.
- Use request timeouts.
- Return normalized errors.
- Do not expose provider credentials.

---

# 36. Database Credentials

The database/service credentials must remain server-side.

If the backend uses a Supabase service-role credential, it has elevated privileges.

Therefore:

```text
Service Role Key
       ↓
Backend Only
       ↓
Never Browser
```

---

# 37. Least Privilege

Each component should receive only the permissions it needs.

Example:

```text
Frontend
→ Public client capabilities only

Backend
→ Required application database access

Admin/data pipeline
→ Safety dataset write access

Normal user
→ Own user data only
```

Do not use an elevated credential where a lower-privilege credential is sufficient.

---

# 38. Route History Security

If route history is implemented, records should contain only information necessary for the feature.

Potential fields:

```text
user_id
start_lat
start_lng
destination_lat
destination_lng
preference
night_mode
selected_route_id
created_at
```

Access must be restricted to the owning user.

---

# 39. Data Minimization

Nexora should avoid collecting unnecessary personal data.

The core route-generation MVP does not require:

- Full name
- Phone number
- Home address
- Contacts
- Device contents
- Continuous GPS history

unless a future feature explicitly requires them.

---

# 40. Location Privacy

Location information can be sensitive.

The MVP should process only the locations required to generate the requested route.

If route history is not required, do not persist the user's exact route inputs.

If route history is implemented:

- Restrict access to the owner.
- Store only required fields.
- Provide deletion capability where applicable.

---

# 41. No Unnecessary Tracking

The MVP should not implement continuous location tracking.

The core flow is:

```text
User provides start
+
User provides destination
→
Generate route
```

This is substantially safer than continuously collecting GPS data.

---

# 42. Safety Recommendation Integrity

The backend must remain the authoritative source for:

- Safety score
- Risk level
- Route ranking
- Safety factor calculations

The frontend must not be able to submit:

```text
safetyScore = 100
riskLevel = safe
```

and have the backend accept it.

These values must be calculated server-side.

---

# 43. Preference Integrity

The frontend may submit:

```text
preference
```

but must not submit the actual internal weighting configuration.

Do not accept:

```json
{
  "safetyWeight": 0.99,
  "crimeWeight": 0.9,
  "timeWeight": 0.01
}
```

as authoritative ranking parameters.

The backend owns the safety model.

---

# 44. Night Mode Integrity

The client may request:

```text
nightMode = true
```

but the backend determines what this means internally.

The client must not submit arbitrary factor multipliers.

---

# 45. Safety Score Tampering

The backend should never accept user-provided:

```text
safetyScore
riskLevel
factors
explanation
```

as route-analysis input.

These are outputs.

Correct:

```text
Frontend
→ locations + preference + nightMode

Backend
→ calculates safety result
```

Incorrect:

```text
Frontend
→ locations + safetyScore
```

---

# 46. API Endpoint Security

Required MVP endpoints:

```text
GET  /api/health
POST /api/routes/generate
```

The route endpoint should:

- Validate input
- Apply rate limits where configured
- Authenticate only if the final feature requires it
- Perform server-side calculations
- Return normalized data

The health endpoint should expose only basic operational information.

---

# 47. Health Endpoint Information

Do not expose:

```text
Database host
Database credentials
Environment variables
Dependency versions
Internal IP addresses
```

Keep the response minimal:

```json
{
  "success": true,
  "message": "Nexora backend is running"
}
```

---

# 48. Security Headers

The Express backend should use appropriate security headers.

A standard middleware such as Helmet can be considered if compatible with the final implementation.

The objective is to establish safer defaults for:

- Content security behavior
- MIME sniffing
- Clickjacking protection
- Referrer behavior
- Browser security controls

Do not add complicated security middleware that conflicts with the application.

---

# 49. CSRF Considerations

The primary MVP API is a JSON REST API.

If authentication uses cookie-based sessions and state-changing requests rely on cookies, appropriate CSRF protection should be implemented.

If authentication uses bearer tokens rather than automatically attached cookies, the CSRF threat model is different.

The final implementation must follow the actual authentication mechanism rather than adding unnecessary controls blindly.

---

# 50. Content Security

The frontend should avoid:

- Inline executable scripts where possible
- Untrusted HTML rendering
- Untrusted external script injection

External dependencies should be limited to those required by:

- React
- Map rendering
- Routing
- Supabase
- Other approved project components

---

# 51. Dependency Security

Dependencies should be:

- Necessary
- Maintained
- Version-controlled
- Reviewed for known vulnerabilities where practical

Avoid adding a package for a feature that can be implemented with the existing stack during the hackathon.

After the MVP, dependency auditing should be part of the project maintenance process.

---

# 52. Authentication Boundary

If authentication is enabled:

```text
Browser
   ↓
Supabase Auth
   ↓
Authenticated Session
   ↓
Backend
   ↓
Authorization
   ↓
Protected Resource
```

Authentication alone is not sufficient.

The backend must still verify resource ownership.

---

# 53. User Data Isolation

For route history:

```text
GET /api/history
```

should return only the authenticated user's history.

Never implement:

```text
GET /api/history?userId=<arbitrary-id>
```

as an authorization mechanism.

The server should derive the user identity from the verified authentication context.

---

# 54. Database RLS Model

Conceptual policy:

```text
auth.uid() = route_history.user_id
```

Meaning:

```text
Authenticated user
        ↓
Only records belonging to auth.uid()
```

For safety data:

```text
Normal user
→ Read access only where needed

Administrative writer
→ Controlled write access
```

---

# 55. Safety Dataset Administrative Access

If an administrative mechanism is created later, it should be separate from normal user functionality.

Do not expose:

```text
/admin/safety-data/edit
```

without strong authorization.

For the hackathon, safety data can be seeded directly into Supabase rather than building an admin interface.

---

# 56. Secure Database Seeding

Initial safety data should be loaded through:

- Supabase SQL/editor
- Controlled seed scripts
- Authorized backend tooling

Do not expose seed endpoints publicly.

---

# 57. Data Integrity Validation

Before using safety records:

```text
Validate
   ↓
Normalize
   ↓
Store
   ↓
Use
```

A malformed safety record should not silently become part of the route scoring model.

---

# 58. Safe Failure Behavior

If safety data is unavailable:

The backend should not invent a safety score.

Possible response:

```json
{
  "success": false,
  "error": {
    "code": "SAFETY_DATA_ERROR",
    "message": "Route found, but safety analysis is temporarily unavailable."
  }
}
```

If the product chooses to return a route without safety analysis, it must clearly distinguish the result from a safety-aware recommendation.

For the MVP, failing safely is preferable to fabricating safety information.

---

# 59. Routing Failure

If the routing service fails:

```text
Do not return fabricated route geometry.
Do not fabricate ETA.
Do not fabricate distance.
```

Return a clear error.

---

# 60. Partial Failure

If routing succeeds but safety data fails, the system has two possible behaviors:

### Preferred MVP Behavior

Return an explicit safety-analysis error rather than pretending the route is safety-ranked.

### Alternative

Return the raw route as a normal navigation result with a clear warning that safety analysis is unavailable.

The implementation must not label an unscored route as `Safest`.

---

# 61. Safety Disclaimer

Because Nexora deals with safety-related decisions, the application should include concise language such as:

> Safety insights are based on available route and safety data and are not a guarantee of personal safety.

This should be visible at an appropriate point in the route-analysis experience.

---

# 62. No Guaranteed Safety Claims

Never return or display:

```text
100% Safe
Guaranteed Safe
Danger Free
Completely Safe
```

Instead use:

```text
Safety Score
Risk Level
Safety-aware recommendation
Based on available safety data
```

---

# 63. Security of Explanations

Safety explanations must be generated from actual calculated factors.

Example:

```text
Better street lighting
```

must only be shown when the underlying data supports it.

Do not generate false reassurance.

The MVP should use deterministic, rule-based explanations rather than unrestricted generative text for safety claims.

---

# 64. API Response Integrity

The backend response should be generated from trusted internal calculations.

Recommended:

```text
Routing Data
+
Safety Data
+
Server-Side Calculation
→
API Response
```

Not:

```text
Client-Supplied Safety Data
→
API Response
```

---

# 65. Abuse Cases

The backend should handle attempts such as:

## Case 1 — Invalid Coordinates

Result:

```text
400 INVALID_INPUT
```

## Case 2 — Preference Manipulation

Result:

```text
400 INVALID_INPUT
```

## Case 3 — Excessive Requests

Result:

```text
429 Too Many Requests
```

if rate limiting is configured.

## Case 4 — Unauthorized History Access

Result:

```text
401 Unauthorized
```

or:

```text
403 Forbidden
```

depending on the authorization layer.

## Case 5 — Unknown Route ID

Result:

```text
404 Not Found
```

where applicable.

---

# 66. Security Status Codes

Recommended:

```text
200 → Successful request
400 → Invalid request
401 → Authentication required
403 → Forbidden
404 → Resource not found
429 → Rate limit exceeded
500 → Internal server error
502/503 → External service unavailable
```

Use status codes consistently.

---

# 67. Frontend Security Responsibilities

The frontend must:

- Use HTTPS in production
- Avoid exposing secrets
- Validate basic input for UX
- Never assume frontend validation is security
- Handle authentication securely
- Avoid unsafe HTML
- Avoid storing sensitive credentials
- Display backend errors safely
- Disable repeated submissions during loading

---

# 68. Backend Security Responsibilities

The backend must:

- Validate all inputs
- Authenticate protected requests
- Authorize protected resources
- Protect secrets
- Control database access
- Calculate safety scores
- Calculate route ranking
- Normalize external API data
- Sanitize error output
- Apply reasonable abuse controls
- Log security-relevant failures without secrets

---

# 69. Database Security Responsibilities

Supabase/PostgreSQL must:

- Protect user-specific data
- Apply RLS where required
- Restrict safety-data writes
- Avoid unnecessary public access
- Use secure credentials
- Preserve data integrity

---

# 70. External Service Security Responsibilities

Routing provider integration must:

- Keep API keys private
- Validate requests before forwarding
- Use timeouts
- Normalize provider errors
- Avoid unnecessary requests
- Handle provider outages safely

---

# 71. Security Testing Checklist

## Secrets

- [ ] No API keys committed
- [ ] No service-role key in frontend
- [ ] `.env` ignored
- [ ] Production secrets configured through hosting

## API

- [ ] Input validation works
- [ ] Invalid coordinates rejected
- [ ] Preference range enforced
- [ ] Night Mode type enforced
- [ ] Request body limits configured
- [ ] Rate limiting considered/implemented

## Database

- [ ] Supabase connection secured
- [ ] RLS enabled where required
- [ ] User data isolated
- [ ] Safety dataset writes restricted
- [ ] No raw SQL concatenation

## Authentication

- [ ] Supabase Auth used if authentication is included
- [ ] Passwords are not stored in application tables
- [ ] Protected routes verify identity
- [ ] User ownership is verified

## Frontend

- [ ] HTTPS in production
- [ ] No unsafe HTML rendering
- [ ] No private API keys
- [ ] Safe error rendering

## Safety

- [ ] Safety score calculated server-side
- [ ] Risk level calculated server-side
- [ ] Client cannot override safety values
- [ ] Explanations are based on actual factors
- [ ] No guaranteed-safety claims

---

# 72. Security Definition of Done

The security implementation is MVP-ready when:

- [ ] Secrets are stored outside source code.
- [ ] Private routing API keys are backend-only.
- [ ] Supabase service-role key is backend-only.
- [ ] Backend validates all route-generation input.
- [ ] Coordinates are range-checked.
- [ ] Preference is range-checked.
- [ ] Night Mode is type-checked.
- [ ] CORS is restricted appropriately.
- [ ] HTTPS is used in production.
- [ ] Database access is restricted.
- [ ] RLS protects user-specific data where applicable.
- [ ] Safety data cannot be modified by normal users.
- [ ] User-specific route history is isolated.
- [ ] API errors do not expose internal details.
- [ ] Logs do not contain secrets.
- [ ] Routing provider failures are handled safely.
- [ ] Safety data failures do not produce fabricated safety scores.
- [ ] Safety scores are calculated server-side.
- [ ] Safety explanations are tied to actual data.
- [ ] No guaranteed-safety claims are made.
- [ ] Core security tests pass.

---

# 73. 8-Hour Hackathon Security Priority

Security implementation should be prioritized in this order:

## Priority 1 — Mandatory

```text
Environment secrets
Backend validation
Supabase credential protection
Routing API key protection
Server-side safety calculation
Basic error handling
```

## Priority 2 — Strongly Recommended

```text
CORS restriction
RLS
HTTPS
Security headers
Basic rate limiting
```

## Priority 3 — If Time Permits

```text
Advanced audit logging
Advanced abuse detection
Detailed monitoring
Automated security scanning
Complex authorization roles
```

Do not spend the first hours building advanced security infrastructure while the core route-generation system is incomplete.

---

# 74. Recommended Secure Request Flow

```text
                 USER
                   │
                   ▼
             React Frontend
                   │
             Basic UX Validation
                   │
                 HTTPS
                   │
                   ▼
             Express Backend
                   │
             Rate Limit
                   │
             Input Validation
                   │
             Authentication
             (if required)
                   │
             Authorization
             (if required)
                   │
          ┌────────┴────────┐
          ▼                 ▼
    Routing Service     Supabase
          │                 │
          ▼                 ▼
    Route Geometry     Safety Data
          │                 │
          └────────┬────────┘
                   ▼
             Safety Engine
                   │
             Ranking Engine
                   │
             Explanation
                   │
             Error Handling
                   │
                   ▼
             JSON Response
                   │
                   ▼
             React Frontend
```

---

# 75. Security Architecture Summary

Nexora's security architecture can be summarized as:

```text
                    INTERNET
                       │
                     HTTPS
                       │
                       ▼
              ┌─────────────────┐
              │ React Frontend  │
              │                 │
              │ No private keys │
              └────────┬────────┘
                       │
                       ▼
              ┌─────────────────┐
              │ Express Backend │
              │                 │
              │ Validation      │
              │ Auth            │
              │ Authorization   │
              │ Safety Engine   │
              │ Ranking         │
              └──────┬─────┬────┘
                     │     │
                     ▼     ▼
              ┌─────────┐ ┌─────────────┐
              │Supabase │ │ Routing API │
              │Postgres │ │             │
              │RLS      │ │ Private Key │
              └─────────┘ └─────────────┘
```

---

# 76. Final Security Principles

The Nexora MVP must follow these rules:

1. **Never trust frontend input.**
2. **Never expose private API credentials.**
3. **Never expose the Supabase service-role key.**
4. **Calculate safety scores on the server.**
5. **Do not allow clients to override safety/risk outputs.**
6. **Protect user-specific data with authentication and authorization.**
7. **Use RLS where Supabase directly exposes protected data.**
8. **Do not store unnecessary personal/location data.**
9. **Do not expose internal errors.**
10. **Do not fabricate safety information when data is unavailable.**
11. **Do not claim that any route is guaranteed safe.**
12. **Keep the security architecture simple enough to remain reliable within the MVP scope.**

---

# 77. Final Security Definition

The security model for Nexora is:

```text
PROTECT
Secrets + User Data + Safety Data
        ↓
VALIDATE
Every External Input
        ↓
AUTHORIZE
Every Protected Operation
        ↓
CALCULATE
Safety Results Server-Side
        ↓
MINIMIZE
Stored Personal Data
        ↓
FAIL SAFELY
When Dependencies or Safety Data Fail
        ↓
COMMUNICATE HONESTLY
No Guaranteed Safety Claims
```

The objective is not to build an enterprise security platform during the hackathon.

The objective is to ensure that the Nexora MVP has no obvious security design failures while preserving the core product:

**Route + Safety Analysis + Preference-Aware Ranking + Explainable Recommendation.**
