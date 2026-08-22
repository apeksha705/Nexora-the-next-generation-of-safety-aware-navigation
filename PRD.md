# Nexora — Product Requirements Document (PRD)

**Product:** Nexora  
**Product Type:** Intelligent Safety-Aware Navigation Platform  
**Build Type:** 8-Hour Buildathon MVP  
**Team Size:** 2 Members  
**Version:** 1.0

---

## 1. Product Overview

Nexora is a safety-aware navigation platform designed to help users choose routes based on **safety, distance, and travel time**, rather than optimizing only for the fastest or shortest path.

The system evaluates route-level safety factors such as:

- Street lighting
- Crime risk
- Crowd density
- CCTV coverage
- Isolation
- Time of day

It then generates safety scores and ranks available routes as:

- **Safest**
- **Balanced**
- **Fastest**

Nexora also explains why a particular route is considered safer.

---

## 2. Problem Statement

Traditional navigation systems generally prioritize distance and travel time.

For pedestrians, especially women travelling at night or through unfamiliar areas, the shortest or fastest route may not be the route they consider safest.

A route may be shorter but pass through:

- Poorly lit areas
- Isolated roads
- Low-footfall locations
- Higher-risk zones
- Areas with limited safety infrastructure

Nexora addresses this gap by making **safety a first-class factor in route selection**.

---

## 3. Product Vision

> **Make safer route decisions accessible through intelligent, transparent, and safety-aware navigation.**

Nexora should not simply tell users where to go.

It should help users understand:

> **Which route is safer, how much time it costs, and why.**

---

## 4. Target Users

### Primary Users

- Women travelling alone
- Students
- Pedestrians
- Night-shift workers
- People travelling through unfamiliar areas

### Secondary Users

- Parents concerned about family members' journeys
- Institutions and campuses
- Organizations concerned with commuter safety

---

## 5. MVP Objective

The objective of the 8-hour MVP is to demonstrate a complete working safety-aware routing pipeline:

```text
User Input
    ↓
Route Generation
    ↓
Safety Analysis
    ↓
Safety Scoring
    ↓
Route Ranking
    ↓
Recommendation
    ↓
Safety Explanation
```

The MVP must demonstrate that changing the user's safety preference or journey time can influence route recommendations.

---

# 6. Core MVP Features

## F1 — Start and Destination

Users can enter:

- Starting location
- Destination

The system should support location search and selection.

### Acceptance Criteria

- User can provide a start location.
- User can provide a destination.
- Both locations are validated before route generation.

---

## F2 — Multiple Route Options

Nexora should provide multiple route alternatives where the routing service supports them.

Each route should display:

- Distance
- Estimated travel time
- Safety score
- Risk level
- Recommendation category

### Route Categories

```text
🛡 Safest
⚖ Balanced
⚡ Fastest
```

### Acceptance Criteria

- At least two route options should be available for the primary demo scenario.
- Routes must be visually distinguishable on the map.
- Selecting a route should highlight it.

---

# 7. Safety Scoring

Each route receives a score between:

```text
0 — 100
```

The score is derived from available safety factors.

### Safety Factors

```text
Lighting
Crime Risk
Crowd Density
CCTV Coverage
Isolation
Time of Day
```

### Conceptual Model

```text
Positive Factors
├── Better Lighting
├── Higher Crowd Density
└── Better CCTV Coverage

Negative Factors
├── Higher Crime Risk
├── Greater Isolation
└── Poor Nighttime Conditions
```

The final score should be normalized to a 0–100 range.

### Risk Categories

```text
80–100 → Safe
50–79  → Moderate
0–49   → High Risk
```

These thresholds are configurable and may be adjusted during implementation.

---

# 8. Safety-Weighted Route Ranking

Nexora must not simply display a safety score.

It should use safety as a factor in route recommendation.

The conceptual ranking model is:

```text
Final Route Score =
Safety Weight
+
Travel Time Weight
+
Distance Weight
```

The exact implementation weights are configurable.

### Example

#### Safety Priority

```text
Safety      60%
Travel Time 25%
Distance    15%
```

#### Balanced

```text
Safety      45%
Travel Time 30%
Distance    25%
```

#### Speed Priority

```text
Safety      25%
Travel Time 45%
Distance    30%
```

The exact values may be tuned during implementation.

---

# 9. Safety / Speed Preference

The user should be able to choose how strongly safety influences route selection.

UI concept:

```text
Safety ←────────●────────→ Speed
```

Moving toward **Safety** should increase the influence of safety in route ranking.

Moving toward **Speed** should increase the influence of travel time and distance.

### Acceptance Criteria

- Preference can be changed before route generation.
- Route ranking responds to the preference.
- The selected preference is reflected in the recommendation.

---

# 10. Night Journey Mode

Nexora should support a **Night Journey Mode**.

When enabled, the system increases the importance of nighttime safety factors such as:

- Poor lighting
- Isolation
- Low crowd density

The safety score and route ranking should then be recalculated.

### Example

```text
DAY
↓
Route A recommended

NIGHT MODE
↓
Route B recommended
```

The purpose is to demonstrate that route safety is **context-dependent rather than static**.

---

# 11. Safety Explanation

For every analyzed route, Nexora should provide an understandable explanation.

Example:

```text
Why is this route safer?

✓ Better street lighting
✓ Higher pedestrian activity
✓ Lower isolation
✓ Better CCTV coverage
✓ Avoids high-risk areas
```

The system should avoid presenting a score without explaining its major contributing factors.

---

# 12. Risk Visualization

The map should visually communicate route and area risk.

### Risk Levels

```text
🟢 Safe
🟡 Moderate Risk
🔴 High Risk
```

The user should be able to distinguish safer and riskier route segments without reading numerical data.

---

# 13. Route Comparison

Users should be able to compare routes using:

| Route | Safety | Distance | ETA |
|---|---:|---:|---:|
| Safest | High | Longer | Slightly slower |
| Balanced | Medium-High | Medium | Medium |
| Fastest | Lower | Shorter | Fastest |

The goal is to make the trade-off between **safety and speed** immediately understandable.

---

# 14. Safety Data

For the MVP, Nexora may use a **curated or limited safety dataset** for the selected demonstration area.

The dataset may contain:

- Geographic coordinates
- Lighting score
- Crime risk
- Crowd density
- CCTV coverage
- Isolation score
- Risk level

### Important

The MVP does not require nationwide real-time safety data.

Production-level deployment would require validated and continuously updated data sources.

---

# 15. Database Requirements

Supabase PostgreSQL will be used for persistent application data.

The MVP database should support:

- User information
- Safety zones
- Route analysis/history where required

The exact schema will be defined in:

```text
docs/BACKEND-DATABASE.md
```

---

# 16. Authentication

Supabase Auth will be used if authentication is included in the final MVP.

The MVP should keep authentication lightweight.

Potential functionality:

- Sign up
- Login
- Logout

Authentication must not delay implementation of the core routing experience.

---

# 17. User Experience Requirements

The primary route-finding experience should be simple:

```text
Enter Start
     ↓
Enter Destination
     ↓
Choose Safety Preference
     ↓
Find Route
     ↓
Compare Routes
     ↓
Select Route
     ↓
Understand Safety Factors
```

The user should not need to navigate through multiple screens to obtain a route recommendation.

---

# 18. MVP User Interface

The main interface should contain:

### Header

- Nexora logo/name
- Navigation
- User controls if authentication is enabled

### Search Area

- Start location
- Destination
- Safety/Speed preference
- Night Mode
- Find Route button

### Map

- Start marker
- Destination marker
- Route alternatives
- Risk zones where available

### Route Panel

- Safest route
- Balanced route
- Fastest route
- Safety score
- Distance
- ETA

### Safety Detail Panel

- Safety score
- Risk level
- Safety factors
- Explanation

---

# 19. Performance Requirements

For the buildathon MVP:

### Route Generation

Target:

```text
< 5 seconds
```

under normal network conditions.

### UI

- No unnecessary loading delays
- Clear loading state during route generation
- Responsive interaction

### Error Handling

The system must provide useful messages when:

- Location cannot be found
- Routing API fails
- Backend is unavailable
- No route is available

---

# 20. Security Requirements

The MVP must:

- Protect Supabase credentials
- Never expose the Supabase service-role key to the frontend
- Use environment variables for secrets
- Use Supabase Row Level Security where applicable
- Validate API input
- Restrict database access
- Use HTTPS in deployment

Detailed security requirements will be defined in:

```text
docs/SECURITY.md
```

---

# 21. Buildathon Scope

## Must Have

- Start/destination input
- Map
- Multiple routes
- Distance
- ETA
- Safety score
- Route ranking
- Safety explanation
- Safety/Speed preference
- Risk visualization
- Night Mode
- Supabase integration where required

## Should Have

- Authentication
- Route history
- Saved journeys
- Improved safety-zone visualization

## Could Have

- Route deviation detection
- User incident reporting
- Journey monitoring

## Won't Have in MVP

- Live CCTV integration
- Nationwide live crime database
- Advanced ML training
- Real emergency-service integration
- Automatic emergency calling
- Wearable integration
- Large-scale real-time monitoring
- Complex admin dashboard

---

# 22. Future Scope

The following capabilities can be added after the MVP:

### Real-Time Safety Intelligence

- Live incident feeds
- Government/public safety datasets
- Real-time infrastructure information
- Community-reported incidents

### Journey Monitoring

- GPS tracking
- Route deviation detection
- Unusual-stop detection
- Risk-zone alerts

### Emergency Intelligence

```text
Check-in
   ↓
User does not respond
   ↓
Trusted Contact
   ↓
Emergency Assistance
```

### Advanced Intelligence

- Predictive risk modeling
- Personalized safety preferences
- Historical risk patterns
- Dynamic route adaptation

---

# 23. Success Criteria

The MVP is considered successful if a judge can:

1. Enter a start location.
2. Enter a destination.
3. Generate multiple routes.
4. See safety scores for those routes.
5. Compare safety, distance, and travel time.
6. Select the safest route.
7. Understand why it is safer.
8. Change the Safety/Speed preference.
9. Observe route ranking changes.
10. Enable Night Mode and observe safety-aware recalculation.

---

# 24. Demo Scenario

The primary demonstration should follow this sequence:

```text
1. Open Nexora

2. Enter:
   Start → Demo Location A
   Destination → Demo Location B

3. Click:
   Find Safe Route

4. Display:
   Safest
   Balanced
   Fastest

5. Select Safest Route

6. Show:
   Safety Score
   Risk Level
   Safety Factors
   Explanation

7. Move preference toward Speed

8. Show route recommendation change

9. Enable Night Mode

10. Show updated safety analysis
```

The demo should clearly demonstrate that Nexora is **making a routing decision based on safety**, rather than merely displaying safety information.

---

# 25. Product Principles

### Principle 1 — Safety is a routing factor

Safety should influence the recommendation, not exist only as a visual overlay.

### Principle 2 — Explainability

Users should understand why a route receives its score.

### Principle 3 — User Control

Users decide how much they want to prioritize safety versus speed.

### Principle 4 — MVP First

The team should prioritize a complete working core experience over additional features.

### Principle 5 — Honest Safety Claims

Nexora provides risk-informed route recommendations.

It does **not guarantee personal safety**.

---

# 26. Definition of Done

The Nexora MVP is complete when:

- [ ] User can enter start and destination.
- [ ] Map loads successfully.
- [ ] Multiple route options can be displayed.
- [ ] Routes show distance and ETA.
- [ ] Each route receives a safety score.
- [ ] Routes are categorized by risk.
- [ ] Routes can be compared.
- [ ] Safest/Balanced/Fastest recommendations are displayed.
- [ ] Safety factors are visible.
- [ ] Route explanation is displayed.
- [ ] Safety/Speed preference works.
- [ ] Night Mode affects route scoring.
- [ ] Supabase connection works where required.
- [ ] No secrets are committed to the repository.
- [ ] Main demo flow works reliably.

---

## 27. Source of Truth

This PRD defines the **product scope and functional requirements** for the Nexora MVP.

Technical implementation decisions are defined in:

```text
docs/TRD.md
docs/UI-UX.md
docs/BACKEND-DATABASE.md
docs/SECURITY.md
docs/USER-FLOW.md
```

When implementing Nexora, developers and AI coding agents should read the relevant documentation before modifying the project.

> **Build the smallest complete system that convincingly demonstrates safety-aware navigation.**
