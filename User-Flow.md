# Nexora — User Flow Document

## 1. Purpose

This document defines the complete user journey for the **Nexora MVP**, from entering route details to receiving and selecting a safety-aware route recommendation.

Nexora's core experience is designed around:

> **Safety + Distance + Travel Time → Better Route Decision**

The flow follows the MVP pipeline of user input, route generation, safety analysis, safety scoring, route ranking, recommendation, and explanation.

---

## 2. Primary User Flow

```text
OPEN NEXORA
      ↓
HOME / MAP SCREEN
      ↓
ENTER START LOCATION
      ↓
ENTER DESTINATION
      ↓
VALIDATE INPUTS
      ↓
CHOOSE SAFETY ↔ SPEED PREFERENCE
      ↓
ENABLE / DISABLE NIGHT MODE
      ↓
CLICK "FIND SAFE ROUTE"
      ↓
LOADING
      ↓
GENERATE ROUTE ALTERNATIVES
      ↓
ANALYZE ROUTE SAFETY
      ↓
CALCULATE SAFETY SCORES
      ↓
RANK ROUTES
      ↓
DISPLAY ROUTES ON MAP
      ↓
COMPARE ROUTES
      ↓
SELECT A ROUTE
      ↓
VIEW SAFETY DETAILS
      ↓
UNDERSTAND WHY THE ROUTE IS RECOMMENDED
      ↓
USER MAKES FINAL ROUTE DECISION
```

---

# 3. Detailed User Journey

## Step 1 — Open Nexora

**User Action:**  
User opens the Nexora application.

**System Response:**  
- Display Nexora logo/header
- Load map interface
- Show route search panel

**Next:** User enters journey details.

---

## Step 2 — Enter Start Location

**User Action:**  
User searches for and selects the starting location.

**System Response:**  
- Display location suggestions
- Allow user to select a valid location
- Place start marker on the map

**Decision:**

```text
Valid Start Location?
       │
   ┌───┴───┐
  YES     NO
   │       │
   ↓       ↓
Continue  Show Error
```

---

## Step 3 — Enter Destination

**User Action:**  
User searches for and selects the destination.

**System Response:**  
- Display location suggestions
- Allow user to select destination
- Place destination marker on the map

Both start and destination must be validated before route generation.

---

## Step 4 — Choose Safety / Speed Preference

**User Action:**  
User adjusts the preference control:

```text
🛡 SAFETY  ←────────●────────→  SPEED ⚡
```

**System Logic:**

```text
More Safety
    ↓
Higher Safety Influence

Balanced
    ↓
Safety + Time + Distance

More Speed
    ↓
Higher Time + Distance Influence
```

The preference affects route ranking and recommendation.

---

## Step 5 — Select Night Journey Mode

**User Action:**  
User enables or disables **Night Mode**.

```text
Night Mode?

OFF → Normal safety analysis
ON  → Higher importance for:
      • Lighting
      • Isolation
      • Crowd Density
```

When Night Mode is enabled, route safety scores and rankings are recalculated because safety is context-dependent.

---

## Step 6 — Find Safe Route

**User Action:**  
User clicks:

> **Find Safe Route**

**System Response:**

```text
Validate Input
      ↓
Generate Route Alternatives
      ↓
Safety Data Lookup
      ↓
Safety Analysis
      ↓
Safety Score Calculation
      ↓
Route Ranking
      ↓
Generate Safety Explanation
```

The user sees a clear loading state while route generation is in progress.

---

# 4. Route Generation & Safety Processing

```text
USER REQUEST
     ↓
Start + Destination
     ↓
Backend Validation
     ↓
Routing Service
     ↓
Multiple Available Routes
     ↓
Safety Data Analysis
     ↓
┌─────────────────────────┐
│ Lighting                │
│ Crime Risk              │
│ Crowd Density           │
│ CCTV Coverage           │
│ Isolation               │
│ Time of Day             │
└─────────────────────────┘
     ↓
Safety Score (0–100)
     ↓
Risk Classification
     ↓
Route Ranking
```

Each route is evaluated using safety factors and receives a normalized score from 0–100.

---

## Step 7 — Display Route Results

**System displays:**

### 🛡 Safest
- Highest safety-focused recommendation
- Safety score
- Distance
- ETA
- Risk level

### ⚖ Balanced
- Best safety/time trade-off
- Safety score
- Distance
- ETA
- Risk level

### ⚡ Fastest
- Lowest travel time
- Safety score
- Distance
- ETA
- Risk level

Routes are shown on the map and should be visually distinguishable. Selecting a route highlights it.

---

# 5. Route Comparison Flow

```text
ROUTE RESULTS
      ↓
USER COMPARES OPTIONS
      ↓
┌──────────┬──────────┬──────────┬─────────┐
│ Route    │ Safety   │ Distance │ ETA     │
├──────────┼──────────┼──────────┼─────────┤
│ Safest   │ Highest  │ Longer   │ Slower  │
│ Balanced │ Medium   │ Medium   │ Medium  │
│ Fastest  │ Lower    │ Shorter  │ Fastest │
└──────────┴──────────┴──────────┴─────────┘
      ↓
USER SELECTS ROUTE
```

The goal is to make the safety-versus-speed trade-off immediately understandable.

---

# 6. Select Route

**User Action:**  
User clicks a route card or route line on the map.

**System Response:**  
- Highlight selected route
- Focus map on the route
- Open or update the safety detail panel

```text
Select Route
     ↓
Highlight Route
     ↓
Show Route Details
     ↓
Show Safety Explanation
```

---

# 7. View Safety Details

The selected route displays:

```text
SAFETY SCORE
     ↓
RISK LEVEL
     ↓
KEY SAFETY FACTORS
     ↓
WHY THIS ROUTE?
```

Example:

> **Why is this route safer?**

- Better street lighting
- Higher pedestrian activity
- Lower isolation
- Better CCTV coverage
- Avoids higher-risk areas

Nexora should explain major factors rather than showing only a numerical score.

---

# 8. Risk Visualization

Routes and available risk information are visually classified as:

```text
🟢 SAFE
   80–100

🟡 MODERATE
   50–79

🔴 HIGH RISK
   0–49
```

The map should help users distinguish safer and riskier routes or segments without requiring them to interpret only numerical data. 
---

# 9. Change Preference Flow

The user can change the Safety/Speed preference and observe how recommendations respond.

```text
CURRENT ROUTES
      ↓
USER MOVES PREFERENCE
      ↓
RECALCULATE RANKING
      ↓
UPDATE RECOMMENDATION
      ↓
DISPLAY NEW ROUTE ORDER
```

Example:

```text
SAFETY PRIORITY
→ Safest route recommended

        ↓

MOVE TOWARD SPEED

        ↓

SPEED PRIORITY
→ Faster route may be recommended
```

---

# 10. Night Mode Recalculation Flow

```text
CURRENT ROUTE RESULTS
        ↓
USER ENABLES NIGHT MODE
        ↓
Increase Importance Of:
• Lighting
• Isolation
• Crowd Density
        ↓
Recalculate Safety Scores
        ↓
Re-rank Routes
        ↓
Update Recommendation
```

The recommended route can change between normal and Night Mode.

---

# 11. Error Flow

```text
USER CLICKS FIND SAFE ROUTE
            ↓
        VALIDATE
       ↙       ↘
   VALID       INVALID
     ↓            ↓
GENERATE      SHOW ERROR
 ROUTES           ↓
     ↓        CORRECT INPUT
SUCCESS / FAILURE
     ↓
SHOW RESULTS
OR ERROR MESSAGE
```

Possible error cases:

- Start location missing
- Destination missing
- Invalid location
- Location cannot be found
- No route available
- Routing service unavailable
- Backend unavailable

The system should provide clear error messages and allow the user to correct the issue.

---

# 12. Optional Authentication Flow

Authentication is **optional** for the MVP and must not block the core route-generation experience.

```text
OPEN NEXORA
     ↓
┌───────────────────────┐
│ Continue Without Login │
│ OR                    │
│ Sign Up / Login        │
└───────────────────────┘
     ↓
ACCESS CORE ROUTE FLOW
```

If included, Supabase Auth can handle:

- Sign Up
- Login
- Logout

The core product should remain usable even if authentication is excluded.

---

# 13. Complete MVP User Flow

```text
START
  ↓
OPEN NEXORA
  ↓
ENTER START
  ↓
ENTER DESTINATION
  ↓
VALID INPUT?
 ├── NO → SHOW ERROR → CORRECT INPUT
 │
 └── YES
       ↓
CHOOSE SAFETY ↔ SPEED
       ↓
NIGHT MODE ON/OFF
       ↓
CLICK FIND SAFE ROUTE
       ↓
LOADING
       ↓
GENERATE ROUTE ALTERNATIVES
       ↓
ANALYZE SAFETY FACTORS
       ↓
CALCULATE SAFETY SCORES
       ↓
CLASSIFY RISK
       ↓
RANK ROUTES
       ↓
DISPLAY SAFEST / BALANCED / FASTEST
       ↓
COMPARE SAFETY + DISTANCE + ETA
       ↓
SELECT ROUTE
       ↓
VIEW SAFETY DETAILS
       ↓
UNDERSTAND WHY IT IS RECOMMENDED
       ↓
CHANGE PREFERENCE OR NIGHT MODE?
 ├── YES → RECALCULATE / RE-RANK
 │
 └── NO
       ↓
USER MAKES FINAL ROUTE DECISION
       ↓
END
```

## Core Principle

**Nexora does not simply show which route is fastest. It helps the user compare safety, distance, and travel time, explains the recommendation, and lets the user make the final decision.** The MVP provides risk-informed recommendations and does not guarantee personal safety.