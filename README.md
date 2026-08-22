# Nexora 🛡️

### Intelligent Safety-Aware Navigation

> **Nexora helps users choose safer routes by considering safety alongside distance and travel time.**

---

## 🚨 Problem

Traditional navigation systems primarily optimize for **shortest distance and fastest travel time**.

But the fastest route is not always the safest route.

For users travelling at night or through unfamiliar areas, factors such as:

- Poor street lighting
- Low pedestrian activity
- High-risk areas
- Isolation
- Limited CCTV coverage
- Time of day

can significantly affect the safety of a journey.

Nexora introduces a **safety intelligence layer** into route planning.

---

## 💡 Solution

Nexora evaluates available routes using safety-related factors and combines them with **distance and travel time** to recommend the most suitable route.

Instead of simply asking:

> **"What is the fastest route?"**

Nexora asks:

> **"What is the safest reasonable route?"**

Users can compare:

- 🛡️ **Safest Route**
- ⚖️ **Balanced Route**
- ⚡ **Fastest Route**

and understand **why** one route is considered safer.

---

## 🎯 Core MVP

The 8-hour buildathon MVP focuses on:

### 1. Route Planning
Enter a starting point and destination and generate route alternatives.

### 2. Safety Scoring
Each route receives a safety score from **0–100**.

### 3. Safety-Aware Route Ranking
Routes are ranked using:

```text
Safety + Travel Time + Distance
```

### 4. Risk Visualization
Routes and areas are categorized as:

```text
🟢 Safe
🟡 Moderate Risk
🔴 High Risk
```

### 5. Safety Explanation
Nexora explains the factors contributing to a route's safety score.

### 6. Safety ↔ Speed Preference
Users can choose whether they want to prioritize:

```text
Safety ←────────────→ Speed
```

Changing the preference can change the recommended route.

### 7. Night Journey Mode
Night mode increases the importance of factors such as:

- Poor lighting
- Isolation
- Low crowd density

and recalculates route recommendations accordingly.

---

## 🧠 Safety Model

The MVP uses a weighted safety model based on factors such as:

```text
Lighting
Crime Risk
Crowd Density
CCTV Coverage
Isolation
Time of Day
```

A simplified conceptual model:

```text
Safety Score
      ↓
┌───────────────────────┐
│ Lighting              │
│ Crowd Density         │
│ CCTV Coverage         │
│ Crime Risk             │
│ Isolation              │
│ Time of Day            │
└───────────────────────┘
      ↓
Route Safety Score
      ↓
Route Ranking
```

The system then combines safety with travel time and distance to determine the recommended route.

---

## 🏗️ Architecture

```text
                    NEXORA
                       │
          ┌────────────┴────────────┐
          │                         │
      FRONTEND                  BACKEND
          │                         │
       React                   Node.js
          │                    Express.js
       Leaflet                     │
          │              ┌──────────┴──────────┐
          │              │                     │
          │         Routing Service       Safety Engine
          │              │                     │
          │              └──────────┬──────────┘
          │                         │
          └──────────────┬──────────┘
                         │
                    Supabase
                    PostgreSQL
```

---

## 🛠️ Technology Stack

### Frontend

- React.js
- Vite
- Leaflet.js
- OpenStreetMap
- Tailwind CSS

### Backend

- Node.js
- Express.js

### Database

- Supabase
- PostgreSQL

### Authentication

- Supabase Auth

### Routing

- Routing API
- OpenStreetMap-based map data

---

## 📁 Project Structure

```text
nexora/
│
├── README.md
│
├── docs/
│   ├── PRD.md
│   ├── TRD.md
│   ├── UI-UX.md
│   ├── BACKEND-DATABASE.md
│   ├── SECURITY.md
│   └── USER-FLOW.md
│
├── frontend/
│
├── backend/
│
├── .gitignore
└── LICENSE
```

---

## 📚 Documentation

Before implementing features, read the project documentation:

| Document | Purpose |
|---|---|
| [PRD](docs/PRD.md) | Product requirements and MVP scope |
| [TRD](docs/TRD.md) | Technical architecture and requirements |
| [UI/UX](docs/UI-UX.md) | Interface and user experience |
| [Backend & Database](docs/BACKEND-DATABASE.md) | Backend architecture and Supabase schema |
| [Security](docs/SECURITY.md) | Security requirements |
| [User Flow](docs/USER-FLOW.md) | Complete user journey |

### ⚠️ Development Rule

**The documentation is the source of truth for the MVP.**

Do not introduce major features outside the documented scope without agreement from the team.

The 8-hour buildathon prioritizes:

> **Working core functionality > additional features**

---

## 👥 Team Development

Nexora is being developed by a **2-member team** using AI-assisted/vibe coding.

### Member 1 — Frontend & Product

Responsible for:

- React application
- UI/UX
- Leaflet map
- Route visualization
- Route cards
- Safety dashboard
- User interactions
- Frontend-backend integration

### Member 2 — Backend & Intelligence

Responsible for:

- Node.js/Express API
- Routing service
- Safety scoring engine
- Safety data
- Route ranking
- Supabase integration
- Backend validation and testing

Both members are responsible for integration and final testing.

---

## ⏱️ Buildathon Scope

Nexora is being developed as an **8-hour MVP**.

### In Scope

- Route planning
- Multiple route options
- Safety scoring
- Risk classification
- Safety-aware route ranking
- Safety/speed preference
- Night journey mode
- Safety explanations
- Supabase integration

### Out of Scope for MVP

- Live CCTV integration
- Nationwide live crime database
- Advanced ML model training
- Real emergency-service integration
- Automatic emergency calling
- Wearable integration
- Large-scale real-time monitoring

These may be considered for future versions.

---

## 🔐 Security Principles

Nexora follows basic security practices including:

- HTTPS
- Supabase Row Level Security
- Secure environment variables
- Input validation
- API authentication where required
- No secret keys committed to Git
- Restricted database access

Never commit:

```text
.env
Supabase service-role keys
API secrets
private credentials
```

---

## 🚀 Development Philosophy

Nexora follows a simple principle:

> **Build the smallest working system that demonstrates the core idea convincingly.**

The MVP should demonstrate a complete loop:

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
User Decision
```

---

## 🔮 Future Roadmap

Future versions could include:

- Real-time incident data
- Community safety reports
- Real-time journey monitoring
- Route deviation detection
- Trusted contacts
- Emergency assistance
- Live infrastructure data
- Advanced risk prediction
- Wearable integration
- City-wide safety intelligence

---

## ⚠️ MVP Data Disclaimer

The buildathon MVP may use a curated or limited safety dataset for demonstration purposes.

It should **not** be interpreted as a real-time guarantee of personal safety.

A production system would require validated, continuously updated data sources and extensive safety testing.

---

## 📌 Project Status

**Status:** 🚧 Buildathon MVP — In Development

**Goal:** Build a functional safety-aware navigation prototype within 8 hours.

---

## 🛡️ Nexora

### *Don't just find a route. Find a safer way forward.*
