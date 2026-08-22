# Nexora — UI/UX Specification

**Project:** Nexora  
**Product:** Intelligent Safety-Aware Navigation  
**Document:** UI/UX Specification  
**Version:** 1.0  
**Build Constraint:** 8-hour hackathon  
**Team Size:** 2 members  
**Primary UI Goal:** Make safety-aware route selection understandable, fast, and visually convincing.

---

# 1. Purpose

This document defines the interface and user experience for the Nexora MVP.

Nexora is not a conventional navigation interface that only emphasizes the fastest route. The UI must make the central product idea obvious:

> **Safety is a routing factor, not just a map overlay.**

The interface must help a user answer three questions quickly:

1. Which route should I take?
2. How much time/distance does it cost?
3. Why is this route considered safer?

The UI must also make it obvious that Nexora provides **risk-informed recommendations and does not guarantee personal safety**.

---

# 2. Source Documents

This UI/UX specification is derived from:

- `PRD.md` — product scope, features, acceptance criteria, MVP UI requirements, product principles, and demo scenario.
- `TRD.md` — frontend architecture, API data shape, map technology, route data, safety factors, loading/error requirements, and implementation constraints.
- `README.md` — product positioning, core MVP, technology stack, development philosophy, and project scope.

The PRD defines the product and functional requirements. The TRD defines the technical constraints. This document translates those requirements into a usable interface.

---

# 3. UX Principles

## 3.1 Safety First, But User Controlled

The interface must allow the user to control how strongly safety influences route selection.

Primary control:

`Safety  ←────────────●────────────→  Speed`

Moving toward **Safety** increases the influence of safety.

Moving toward **Speed** increases the influence of travel time and distance.

The control must never imply that one preference is universally correct.

---

## 3.2 Explain Every Recommendation

A safety score without an explanation is not sufficient.

Whenever Nexora recommends a route, the UI should expose the main contributing factors, such as:

- Better street lighting
- Higher pedestrian activity
- Lower isolation
- Better CCTV coverage
- Avoids higher-risk areas

The explanation should be understandable without requiring technical knowledge.

---

## 3.3 Make Trade-Offs Obvious

The user must be able to compare:

- Safety
- Distance
- ETA
- Recommendation category

The interface should make the trade-off between safety and speed visible at a glance.

Example:

| Route | Safety | Distance | ETA |
|---|---:|---:|---:|
| Safest | High | Longer | Slightly slower |
| Balanced | Medium-High | Medium | Medium |
| Fastest | Lower | Shorter | Fastest |

---

## 3.4 Map Is the Primary Visual Surface

The map is the central workspace.

The route cards and safety details should support the map rather than compete with it.

The user should be able to:

1. Enter locations.
2. Generate routes.
3. See route alternatives on the map.
4. Select a route.
5. Understand its safety information.

---

## 3.5 Minimal Navigation

The core route-finding experience should remain on one primary screen.

Avoid unnecessary multi-page navigation during the core journey.

The PRD explicitly requires:

`Enter Start → Enter Destination → Choose Preference → Find Route → Compare → Select → Understand`

The UI should preserve this direct flow.

---

## 3.6 Honest Safety Communication

Nexora must not visually imply guaranteed safety.

Use language such as:

- `Safety Score`
- `Risk Level`
- `Safety-aware recommendation`
- `Why this route is considered safer`

Avoid:

- `100% Safe`
- `Guaranteed Safe`
- `Danger-proof`
- `Completely Safe`

The MVP uses a curated or limited safety dataset and is not a real-time guarantee of personal safety.

---

# 4. Primary User Flow

```text
Open Nexora
     ↓
Enter Start Location
     ↓
Enter Destination
     ↓
Choose Safety ↔ Speed Preference
     ↓
Optional: Enable Night Journey Mode
     ↓
Find Safe Route
     ↓
Loading State
     ↓
Route Alternatives Generated
     ↓
Compare Safest / Balanced / Fastest
     ↓
Select Route
     ↓
Map Highlights Selected Route
     ↓
Safety Detail Appears
     ↓
View Safety Score + Risk Level + Factors + Explanation
     ↓
Change Preference
     ↓
Route Ranking Updates
     ↓
Enable Night Mode
     ↓
Safety Analysis Recalculates
```

---

# 5. Information Architecture

The MVP should use a single primary route-planning experience.

```text
NEXORA
│
├── Header
│   ├── Logo / Name
│   └── Optional User Controls
│
└── Main Navigation Workspace
    │
    ├── Search / Trip Controls
    │   ├── Start
    │   ├── Destination
    │   ├── Safety ↔ Speed
    │   ├── Night Journey Mode
    │   └── Find Safe Route
    │
    ├── Map
    │   ├── Start Marker
    │   ├── Destination Marker
    │   ├── Route Alternatives
    │   └── Risk Visualization
    │
    ├── Route Panel
    │   ├── Safest
    │   ├── Balanced
    │   └── Fastest
    │
    └── Safety Detail Panel
        ├── Safety Score
        ├── Risk Level
        ├── Safety Factors
        └── Explanation
```

Authentication, route history, and saved journeys are secondary/optional MVP features and must not interrupt the core route-generation flow.

---

# 6. Main Screen Layout

## 6.1 Desktop Layout

Recommended structure:

```text
┌───────────────────────────────────────────────────────────────┐
│ NEXORA                                    Optional User Menu  │
├───────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌───────────────────────┐                                    │
│  │ Start                 │                                    │
│  │ Destination           │          INTERACTIVE MAP            │
│  │                       │                                    │
│  │ Safety ─────●── Speed │                                    │
│  │                       │                                    │
│  │ ○ Night Journey       │                                    │
│  │                       │                                    │
│  │ [ Find Safe Route ]   │                                    │
│  └───────────────────────┘                                    │
│                                                               │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │ Safest │ Balanced │ Fastest                             │  │
│  │ Safety │ Distance │ ETA                                 │  │
│  └─────────────────────────────────────────────────────────┘  │
│                                                               │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │ Selected Route Safety Details                            │  │
│  │ Score • Risk • Factors • Why this route?                │  │
│  └─────────────────────────────────────────────────────────┘  │
└───────────────────────────────────────────────────────────────┘
```

The exact placement can be adjusted during implementation, but the hierarchy must remain:

**Trip controls → Map → Route comparison → Safety explanation.**

---

# 7. Header

## Purpose

Provide persistent product identity without taking excessive space.

## Required

- Nexora logo/name
- Optional navigation/user controls if authentication is included

## Recommended Content

```text
Nexora
Intelligent Safety-Aware Navigation
```

The header should remain visually lightweight because the map and route controls are the main interaction areas.

---

# 8. Location Search

## 8.1 Start Location

Label:

`Start location`

Placeholder:

`Enter starting point`

Requirements:

- Accept location input.
- Support location search and selection.
- Validate before route generation.

---

## 8.2 Destination

Label:

`Destination`

Placeholder:

`Where are you going?`

Requirements:

- Accept destination input.
- Support location search and selection.
- Validate before route generation.

---

## 8.3 Location States

### Empty

Show clear placeholders.

### Typing

Show search feedback if supported by the selected geocoding/search implementation.

### Selected

Display the selected location in a compact readable format.

### Invalid

Display an inline message such as:

`Please select a valid location.`

### Not Found

Display:

`Location not found. Try another search.`

Do not expose raw backend or routing-provider errors.

---

# 9. Safety / Speed Preference

## Component

A horizontal preference slider:

```text
Safety  ─────────────●────────────  Speed
```

## Behavior

Preference range:

```text
0.0 → Speed priority
0.5 → Balanced
1.0 → Safety priority
```

The UI should not expose the raw decimal value to normal users.

Instead, show a human-readable state:

- `Safety Priority`
- `Balanced`
- `Speed Priority`

Optional intermediate states can be represented visually by the slider position.

## Interaction

Before route generation:

- User chooses preference.
- Preference is submitted with the route request.

After route generation:

- Changing the preference should visibly communicate that recommendations can change.
- The implementation should re-run the route analysis when appropriate.

The user should be able to understand:

> More safety priority may mean a longer or slower route.

---

# 10. Night Journey Mode

## Component

A clearly labeled toggle:

`Night Journey Mode`

Optional supporting text:

`Increase the importance of nighttime safety factors.`

## Behavior

When disabled:

- Normal safety weighting is used.

When enabled:

- Lighting becomes more important.
- Isolation becomes more important.
- Crowd density becomes more important.
- Safety scores and route ranking are recalculated.

## Visual State

Disabled:

`○ Night Journey`

Enabled:

`● Night Journey`

The enabled state must be obvious without relying only on color.

## Important UX Requirement

Night Mode should communicate that the analysis is changing, not that Nexora is detecting the actual physical time automatically.

---

# 11. Find Safe Route Button

Primary CTA:

`Find Safe Route`

Alternative:

`Find Route`

Recommended primary wording for the demo:

**Find Safe Route**

The button starts the route-generation process.

## Disabled State

Disable when:

- Start is missing.
- Destination is missing.
- Input is invalid.

## Loading State

Change button state to:

`Finding safer routes...`

The UI must clearly indicate that route generation is in progress.

The PRD/TRD target is route generation in less than 5 seconds under normal network conditions.

---

# 12. Map

## Technology

The TRD specifies:

- Leaflet / React Leaflet
- OpenStreetMap

The map is the primary visual workspace.

## Required Elements

### Start Marker

Clearly identifies the starting location.

### Destination Marker

Clearly identifies the destination.

### Route Alternatives

Display multiple available routes when supported by the routing service.

### Risk Visualization

Where safety data is available, visually communicate:

- Safe
- Moderate Risk
- High Risk

The map must not become visually overloaded with decorative elements.

---

# 13. Route Visualization

Routes must be visually distinguishable.

At minimum, users should be able to identify:

- Selected route
- Alternative routes
- Riskier route segments where applicable

## Selected Route

The selected route should have stronger visual emphasis.

## Unselected Routes

Alternative routes should remain visible but visually subordinate.

## Interaction

When a user selects a route card:

1. The route becomes highlighted on the map.
2. Other routes become secondary.
3. The selected route's safety details update.
4. The route card becomes visually active.

When the user selects another route, the same process occurs in reverse.

---

# 14. Risk Visualization

Risk categories defined by the product:

```text
80–100 → Safe
50–79  → Moderate
0–49   → High Risk
```

Visual categories:

```text
🟢 Safe
🟡 Moderate Risk
🔴 High Risk
```

These categories should be communicated using:

- Color
- Text label
- Icon or visual indicator

Do not rely on color alone.

Risk visualization should help the user identify potentially higher-risk areas without reading every number.

---

# 15. Route Panel

The route panel is the main comparison interface.

It should present three recommendation categories where route alternatives support them:

```text
🛡 Safest
⚖ Balanced
⚡ Fastest
```

These are **recommendation categories**, not direct equivalents of risk levels.

For example:

```text
Safest
91 Safety
4.8 km
14 min

Balanced
78 Safety
4.3 km
12 min

Fastest
62 Safety
3.9 km
10 min
```

---

# 16. Route Card

## Required Information

Each route card should show:

- Recommendation category
- Safety score
- Risk level
- Distance
- ETA

## Recommended Hierarchy

```text
[ SAFEST ]

Safety Score
91 / 100

SAFE

4.8 km     14 min

Why this route?
Better lighting • Lower isolation
```

The category should be immediately visible.

The score should be more visually prominent than secondary metadata.

---

# 17. Safety Score

## Range

`0–100`

## Display

Recommended:

`91 / 100`

or:

`Safety Score 91`

## Risk Level

Show alongside the score:

`SAFE`

or:

`MODERATE RISK`

or:

`HIGH RISK`

## Visual Treatment

Use a clear score indicator such as:

- Circular progress
- Horizontal progress bar
- Large numeric score

Do not use a complicated dashboard gauge. The MVP needs clarity, not decoration.

---

# 18. Safety Factors

The safety detail panel should explain the route using the six defined safety factors:

- Lighting
- Crime Risk
- Crowd Density
- CCTV Coverage
- Isolation
- Time of Day

The UI does not need to show every raw technical value.

For the selected route, present meaningful factor information.

Example:

```text
Safety Factors

Lighting           Good
Crowd Density      High
CCTV Coverage      Good
Crime Risk         Low
Isolation          Low
Time of Day        Night
```

Where numerical factor values are returned by the backend, they can be represented visually.

---

# 19. Safety Explanation

Heading:

`Why is this route safer?`

Example:

```text
✓ Better street lighting
✓ Higher pedestrian activity
✓ Lower isolation
✓ Better CCTV coverage
✓ Avoids higher-risk areas
```

The explanation must directly connect the recommendation to observable safety factors.

Avoid generic statements such as:

`This route is safer because our AI says so.`

The explanation should remain tied to the documented safety model.

---

# 20. Route Comparison

Users should not have to open multiple screens to compare routes.

A compact comparison structure is preferred:

```text
              SAFEST       BALANCED       FASTEST

Safety          91            78             62
Risk            Safe       Moderate       Moderate
Distance        4.8 km       4.3 km          3.9 km
ETA             14 min       12 min          10 min
```

On smaller screens, use stacked route cards instead of forcing a wide table.

---

# 21. Recommendation Hierarchy

The interface should communicate the following hierarchy:

### Level 1 — Recommendation

`Safest / Balanced / Fastest`

### Level 2 — Safety

`Safety Score + Risk Level`

### Level 3 — Travel Cost

`Distance + ETA`

### Level 4 — Explanation

`Why this route is safer`

This ordering keeps the product differentiated from ordinary navigation.

---

# 22. Selected Route State

When a route is selected:

- Route line is visually emphasized.
- Route card becomes active.
- Safety details are displayed.
- Explanation corresponds to the selected route.
- Other routes remain available for comparison.

The selected route should never hide the existence of alternatives.

---

# 23. Loading State

The route-generation process should have a clear loading state.

Recommended sequence:

```text
Analyzing routes...
      ↓
Checking safety factors...
      ↓
Ranking route options...
```

If implementation time is limited, one stable state is sufficient:

`Analyzing safer routes...`

The user must never see a blank map or frozen button without feedback.

---

# 24. Empty State

Before route generation, the main area should guide the user toward the first action.

Example:

```text
Plan a safer journey

Enter your starting point and destination
to compare routes using safety, distance,
and travel time.

[ Start location ]
[ Destination ]

[ Find Safe Route ]
```

Do not display empty route cards before a route has been generated.

---

# 25. Error States

The PRD/TRD require useful handling for:

- Location cannot be found
- Routing API failure
- Backend unavailable
- No route available
- Invalid input
- Database/safety data failure

## User-Friendly Messages

### Invalid Input

`Check your start and destination and try again.`

### Location Not Found

`We couldn't find that location. Try another search.`

### No Route

`No route could be found between these locations.`

### Routing Failure

`Route service is temporarily unavailable. Please try again.`

### Backend Failure

`Nexora couldn't complete the route analysis. Please retry.`

### Safety Data Failure

`Route found, but safety analysis is temporarily unavailable.`

The UI should provide a clear retry action where recovery is possible.

---

# 26. Error Recovery

Recommended pattern:

```text
Problem
  ↓
Explain
  ↓
Retry
```

Example:

```text
Couldn't generate routes.

Please check your locations or try again.

[ Try Again ]
```

Do not display raw API error objects, stack traces, or technical codes to users.

---

# 27. Responsive Design

## Desktop

Use the map as the dominant visual area with route controls and route information positioned around it.

## Tablet

Compress the control panel while keeping the map usable.

## Mobile

Use a vertical flow:

```text
Header
↓
Start
↓
Destination
↓
Safety ↔ Speed
↓
Night Mode
↓
Find Safe Route
↓
Map
↓
Route Cards
↓
Safety Details
```

The mobile interface should not require horizontal scrolling.

Route cards should stack vertically.

The safety explanation can appear below the selected route.

---

# 28. Accessibility

The MVP should follow basic accessibility principles.

## Labels

Every location input, slider, and toggle must have a visible or programmatically associated label.

## Keyboard

Interactive controls should be keyboard accessible where the platform supports it.

## Color

Do not use color as the only indication of:

- Safe
- Moderate Risk
- High Risk
- Selected route

Always pair color with text/icon/state.

## Contrast

Text and controls must remain readable against the selected UI background.

## Focus

Interactive elements should have a visible focus state.

## Motion

Avoid unnecessary animation that interferes with route selection or reading.

---

# 29. Visual Design Direction

The UI should feel:

- Trustworthy
- Clear
- Modern
- Safety-focused
- Technical without being intimidating
- Map-centric

The visual language should support the product rather than make it look like a generic dashboard.

Avoid excessive:

- Decorative gradients
- Floating cards everywhere
- Unnecessary charts
- 3D effects
- Animations
- Decorative map elements

The buildathon constraint makes clarity and reliability more important than visual complexity.

---

# 30. Color Semantics

The product already defines semantic risk categories.

Use consistent semantic treatment:

```text
Safe          → Green semantic
Moderate      → Yellow semantic
High Risk     → Red semantic
```

These colors should be reserved primarily for risk communication rather than decoration.

The exact visual palette may be selected during implementation, but semantic meaning must remain consistent.

---

# 31. Typography

Typography should prioritize:

1. Readability
2. Clear hierarchy
3. Fast scanning

Recommended hierarchy:

```text
Page / Product Title
↓
Section Heading
↓
Route Category
↓
Safety Score
↓
Distance / ETA
↓
Supporting Text
```

Avoid excessive font sizes or multiple typefaces.

---

# 32. Component System

The TRD identifies the following frontend components.

## Header

`Header.jsx`

Purpose:

- Product identity
- Optional user controls

---

## Location Search

`LocationSearch.jsx`

Purpose:

- Start input
- Destination input
- Search/selection
- Validation state

---

## Preference Slider

`PreferenceSlider.jsx`

Purpose:

- Safety ↔ Speed preference

---

## Night Mode Toggle

`NightModeToggle.jsx`

Purpose:

- Enable/disable Night Journey Mode

---

## Map

`MapView.jsx`

Purpose:

- Leaflet map
- Markers
- Routes
- Risk visualization
- Selected route

---

## Route Card

`RouteCard.jsx`

Purpose:

- Category
- Safety score
- Risk level
- Distance
- ETA
- Selection

---

## Route List

`RouteList.jsx`

Purpose:

- Display available route alternatives
- Support route comparison

---

## Safety Score

`SafetyScore.jsx`

Purpose:

- Display 0–100 score
- Display risk classification

---

## Safety Factors

`SafetyFactors.jsx`

Purpose:

- Show route safety factors

---

## Route Explanation

`RouteExplanation.jsx`

Purpose:

- Explain why the route is considered safer

---

## Loading State

`LoadingState.jsx`

Purpose:

- Communicate route-analysis progress

---

# 33. Component States

Every interactive component should have defined states.

## LocationSearch

```text
Empty
Typing
Selected
Invalid
Not Found
Disabled
```

## Find Safe Route

```text
Enabled
Disabled
Loading
Error
```

## Preference Slider

```text
Safety Priority
Balanced
Speed Priority
```

## Night Mode

```text
Off
On
```

## Route Card

```text
Default
Hover
Selected
Unavailable
```

## Map

```text
Initial
Loading
Routes Displayed
Route Selected
Error
```

---

# 34. Interaction Rules

## Rule 1

The user cannot generate a route until both locations are valid.

## Rule 2

Selecting a route updates the map and safety detail panel.

## Rule 3

Changing the Safety ↔ Speed preference can change route ranking.

## Rule 4

Enabling Night Journey Mode recalculates safety weighting.

## Rule 5

Route alternatives remain visible during comparison.

## Rule 6

Safety details always correspond to the currently selected route.

## Rule 7

Errors must be recoverable where possible.

---

# 35. API-to-UI Mapping

The TRD defines the route response around:

- `id`
- `category`
- `geometry`
- `distance`
- `duration`
- `safetyScore`
- `riskLevel`
- `factors`
- `explanation`

UI mapping:

| API Field | UI |
|---|---|
| `id` | Internal route identity |
| `category` | Safest / Balanced / Fastest label |
| `geometry` | Map route line |
| `distance` | Route distance |
| `duration` | ETA / travel time |
| `safetyScore` | Safety Score |
| `riskLevel` | Risk label |
| `factors` | Safety Factors |
| `explanation` | Why this route is safer |

The frontend should not expose backend implementation details that do not help the user.

---

# 36. Data Freshness Communication

The MVP may use a curated or limited safety dataset.

The UI should therefore avoid implying that all safety information is live.

If a data disclaimer is shown, use concise wording such as:

`Safety insights are based on available route and safety data and are not a guarantee of personal safety.`

This is especially important because the product deals with safety-related decisions.

---

# 37. Authentication UX

Authentication is optional for the MVP.

If included, it should remain lightweight:

```text
Sign Up
Login
Logout
```

Authentication must not block the core route-generation experience unless the final implementation explicitly requires it.

Do not spend significant UI development time on complex account flows during the 8-hour build.

---

# 38. Route History / Saved Journeys

These are classified as **Should Have** features in the PRD.

If implemented:

- Keep them secondary.
- Do not place them above the core route planner.
- Do not interrupt route generation.
- Reuse the same route card and safety-detail patterns.

If time is limited, omit them.

The core navigation experience takes priority.

---

# 39. Features Excluded From MVP UI

Do not add UI for the following MVP-excluded capabilities:

- Live CCTV integration
- Nationwide live crime database
- Advanced ML training
- Real emergency-service integration
- Automatic emergency calling
- Wearable integration
- Large-scale real-time monitoring
- Complex admin dashboard

Future concepts such as trusted contacts, GPS monitoring, route deviation detection, incident reporting, and emergency intelligence should not appear as functional MVP controls unless the team explicitly expands scope.

---

# 40. Demo-First UX

The primary demo must be executable without confusion.

## Demo Flow

```text
1. Open Nexora
        ↓
2. Enter Demo Location A
        ↓
3. Enter Demo Location B
        ↓
4. Choose Safety Priority
        ↓
5. Find Safe Route
        ↓
6. Display Safest / Balanced / Fastest
        ↓
7. Select Safest
        ↓
8. Show Safety Score
        ↓
9. Show Risk Level
        ↓
10. Show Safety Factors
        ↓
11. Show Explanation
        ↓
12. Move preference toward Speed
        ↓
13. Show recommendation change
        ↓
14. Enable Night Journey Mode
        ↓
15. Show updated safety analysis
```

The demo must clearly prove that Nexora is **making a routing decision based on safety**, rather than merely displaying safety information.

---

# 41. Demo Visual Priorities

During the buildathon demo, prioritize these visual moments:

### Moment 1 — Input

User enters start and destination.

### Moment 2 — Route Generation

Multiple route alternatives appear.

### Moment 3 — Differentiation

Safest, Balanced, and Fastest routes are clearly distinguishable.

### Moment 4 — Explanation

The selected route's safety score and reasons are visible.

### Moment 5 — Preference Change

Moving from Safety toward Speed changes the recommendation.

### Moment 6 — Night Mode

Night Mode changes the safety analysis.

These moments should work reliably before adding secondary visual polish.

---

# 42. Performance UX

The TRD targets route generation below 5 seconds under normal network conditions.

The UI must:

- Show immediate feedback after submission.
- Avoid duplicate route-generation requests.
- Avoid unnecessary database requests.
- Avoid excessive frontend bundle size.
- Keep map interaction responsive.

The user should never be left wondering whether the application received their action.

---

# 43. UX Error Prevention

Prevent common errors before they reach the backend.

### Location Validation

Validate start and destination on the frontend.

### Preference Validation

Keep the slider within its supported range.

### Night Mode

Send a boolean state only.

### Submit Protection

Prevent accidental duplicate route requests while loading.

The backend remains responsible for authoritative validation.

---

# 44. UX and Safety Language

Preferred wording:

- `Safety Score`
- `Risk Level`
- `Safest Route`
- `Balanced Route`
- `Fastest Route`
- `Safety Priority`
- `Night Journey Mode`
- `Why is this route safer?`
- `Based on available safety data`

Avoid:

- `Guaranteed Safe`
- `100% Safe`
- `Danger Free`
- `Perfectly Safe`
- `AI guarantees your safety`

---

# 45. Microcopy

## Search

`Enter starting point`

`Where are you going?`

## Preference

`Safety`

`Speed`

`Balanced`

## Night Mode

`Night Journey Mode`

`Prioritize nighttime safety factors`

## CTA

`Find Safe Route`

## Route Results

`Safest`

`Balanced`

`Fastest`

## Safety

`Safety Score`

`Risk Level`

`Why is this route safer?`

## Loading

`Analyzing safer routes...`

## Error

`Something went wrong. Please try again.`

---

# 46. Design Do / Don't

## Do

- Keep route generation obvious.
- Make safety score prominent.
- Make route trade-offs visible.
- Explain safety recommendations.
- Highlight the selected route.
- Keep the map central.
- Show loading and error states.
- Use consistent risk semantics.
- Keep the core experience on one primary screen.
- Prioritize reliability over decoration.

## Don't

- Hide the safety score.
- Show only the fastest route.
- Add safety as a decorative map layer without affecting recommendations.
- Use unexplained AI-generated claims.
- Add complex dashboards.
- Add emergency functionality to the MVP.
- Overload the map with unnecessary visual elements.
- Make authentication mandatory unless required.
- Build future features before the core routing flow works.

---

# 47. UI Acceptance Criteria

The UI is considered MVP-ready when:

- [ ] Header displays Nexora identity.
- [ ] Start location input works.
- [ ] Destination input works.
- [ ] Invalid locations are clearly communicated.
- [ ] Safety ↔ Speed preference is visible and usable.
- [ ] Night Journey Mode is visible and usable.
- [ ] Find Safe Route button works.
- [ ] Loading state is visible during route generation.
- [ ] Map renders successfully.
- [ ] Start and destination markers are visible.
- [ ] Multiple routes can be displayed.
- [ ] Routes are visually distinguishable.
- [ ] Selected route is highlighted.
- [ ] Safest / Balanced / Fastest categories are visible where applicable.
- [ ] Distance is visible.
- [ ] ETA is visible.
- [ ] Safety score is visible.
- [ ] Risk level is visible.
- [ ] Safety factors are visible.
- [ ] Route explanation is visible.
- [ ] Changing preference can change route recommendation.
- [ ] Night Mode can change safety analysis.
- [ ] Risk visualization communicates Safe / Moderate / High Risk.
- [ ] Errors provide understandable messages.
- [ ] Error states provide recovery where possible.
- [ ] Mobile layout remains usable.
- [ ] Color is not the only indication of risk.
- [ ] UI does not claim guaranteed personal safety.
- [ ] Core demo flow works end-to-end.

---

# 48. Final UX Definition

Nexora's UI should make the following loop obvious:

```text
USER INPUT
    ↓
ROUTE OPTIONS
    ↓
SAFETY ANALYSIS
    ↓
SAFETY SCORE
    ↓
ROUTE RANKING
    ↓
RECOMMENDATION
    ↓
EXPLANATION
    ↓
USER DECISION
```

The defining UX characteristic is not the map alone.

It is the combination of:

**Route + Safety Score + Trade-Off + Explanation + User Preference**

The final interface should therefore feel like a **safety-aware decision tool built on top of navigation**, rather than a conventional map application with a safety badge added to it.

---

# 49. Implementation Priority

For an 8-hour buildathon, implement in this order:

1. Main layout
2. Start/destination inputs
3. Map
4. Route rendering
5. Route cards
6. Safety score
7. Risk level
8. Safety explanation
9. Safety ↔ Speed preference
10. Night Journey Mode
11. Loading state
12. Error state
13. Responsive polish
14. Final demo polish

If time runs short, remove secondary features before compromising the core route-generation and safety-explanation experience.

> **Working Core Product > Visual Polish > Advanced Features**
