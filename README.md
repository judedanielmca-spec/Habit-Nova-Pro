# HabitNova — Full-Stack Habit & Daily Goal Tracker

> A modern, responsive, full-stack web application designed to help users build consistent daily routines, manage productive goals, and monitor personal progress with real-time synchronization and historical calendar analytics.

![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![React](https://img.shields.io/badge/Frontend-React_18_(Vite)-61dafb.svg)
![Express](https://img.shields.io/badge/Backend-Express.js_REST_API-000000.svg)
![Database](https://img.shields.io/badge/Database-SQLite_(node:sqlite)-003b57.svg)
![Tests](https://img.shields.io/badge/Tests-16%2F16_Passing-brightgreen.svg)

---

## 📸 Application Screenshots

### 1. Interactive Dashboard Screen (FR-04, UI 11.1)
*Daily progress overview, circular completion ring, 7-day consistency chart, search/filter bar, and habit cards with streak counters and micro-animated checkboxes.*

![Dashboard Overview](screenshots/dashboard-overview.svg)

---

### 2. Historical Progress & Calendar Screen (FR-06, UI 11.4)
*Month-by-month activity matrix, day status coloring (100% complete, partial, missed), and drill-down inspection of completed vs pending habits on any selected date.*

![Calendar History](screenshots/calendar-history.svg)

---

### 3. Add & Edit Habit Modal (FR-01, FR-02, UI 11.2)
*Modal dialog with real-time form validation, frequency tabs (Daily/Weekly), target counts, category chips, and modern accent color swatches.*

![Add Habit Modal](screenshots/add-habit-modal.svg)

---

## 🌟 Key Features

| Requirement | Implementation | Description |
|---|---|---|
| **FR-01: Habit Creation** | ✅ Complete | Create daily or weekly habits with custom names, descriptions, target frequencies, categories, and accent colors. |
| **FR-02: Habit Management** | ✅ Complete | View, filter, sort (by date, name, streak, or checkoffs), update details, and delete habits with safety confirmation modals. |
| **FR-03: Daily Completion** | ✅ Complete | One-click checkbox toggling for any date with instant visual feedback and streak calculations. |
| **FR-04: Dashboard Analytics** | ✅ Complete | Active habits counter, completed today, pending count, circular completion ring, and 7-day rolling bar visualizer. |
| **FR-05: Real-Time UI Sync** | ✅ Complete | Optimistic UI updates with instant feedback and automatic rollback on network failure. |
| **FR-06: Progress History** | ✅ Complete | Interactive monthly calendar matrix showing daily activity ratios and detailed day breakdown. |
| **FR-07: Error Handling & Toasts** | ✅ Complete | Non-intrusive toast notifications for successes, client validation errors, and network connection warnings. |

---

## 🛠️ Technology Stack

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| **Frontend** | React.js | 18.3.1 | Component-based interactive Single Page Application (SPA) |
| **Build Tool** | Vite | 6.0.7 | Blazing-fast development server and production bundler |
| **Icons** | Lucide React | 1.16.0 | Sleek modern iconography |
| **Styling** | Custom CSS3 System | Modern | Glassmorphism, CSS variables, dark/light theme, full mobile responsiveness |
| **Backend Runtime** | Node.js | v25.9.0 | Server-side JavaScript runtime |
| **API Framework** | Express.js | 4.21.2 | RESTful API routing, middleware, and request validation |
| **Persistence** | SQLite (`node:sqlite`) | Built-in | ACID-compliant, zero-dependency persistent file database |
| **Testing** | Node Test Runner & Supertest | Built-in / 7.0 | Automated end-to-end API test suite |

---

## 🏗️ System Architecture

The project follows a decoupled **3-tier Client-Server Architecture**:

```
User (Browser) 
   │
   ▼
Presentation Layer (React 18 SPA + Custom Hooks + Toast System)
   │ (HTTP REST JSON over localhost:5000/api)
   ▼
Application Layer (Express.js REST API + Validation Middleware + Analytics Service)
   │ (Parameterized SQL Statements)
   ▼
Data Layer (Persistent SQLite Database `habits.sqlite` via node:sqlite)
```

- Complete architectural specifications, sequence diagrams, and security principles are documented in [ARCHITECTURE.md](ARCHITECTURE.md).
- Complete API endpoint parameters, schemas, and error responses are documented in [API_DOCUMENTATION.md](API_DOCUMENTATION.md).

---

## 📁 Project Directory Structure

```
codenova/
├── client/                     # Frontend React Application
│   ├── public/                 # Static assets & favicon
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   │   ├── Navbar.jsx
│   │   │   ├── StatCard.jsx
│   │   │   ├── ProgressRing.jsx
│   │   │   ├── WeeklyProgressChart.jsx
│   │   │   ├── HabitCard.jsx
│   │   │   ├── AddEditHabitModal.jsx
│   │   │   ├── DeleteConfirmModal.jsx
│   │   │   ├── CalendarGrid.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   └── ToastNotification.jsx
│   │   ├── pages/              # Application views
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── HabitsManagementPage.jsx
│   │   │   └── ProgressHistoryPage.jsx
│   │   ├── services/           # REST API client
│   │   │   └── api.js
│   │   ├── hooks/              # Custom context & hooks
│   │   │   ├── useHabits.jsx
│   │   │   └── useToast.jsx
│   │   ├── styles/             # Design system & dark mode
│   │   │   └── index.css
│   │   ├── App.jsx             # Main application orchestrator
│   │   └── main.jsx            # React root mount
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── server/                     # Backend Express REST API
│   ├── config/                 # Database connection & schema setup
│   │   └── db.js
│   ├── controllers/            # Route controllers
│   │   ├── habitController.js
│   │   └── completionController.js
│   ├── models/                 # Database models
│   │   ├── Habit.js
│   │   └── Completion.js
│   ├── routes/                 # Express API routes
│   │   ├── habitRoutes.js
│   │   └── completionRoutes.js
│   ├── middleware/             # Validation & error handlers
│   │   ├── validate.js
│   │   └── errorHandler.js
│   ├── services/               # Analytics & streak calculations
│   │   ├── habitService.js
│   │   └── completionService.js
│   ├── tests/                  # Automated API test suite
│   │   └── api.test.js
│   ├── server.js               # Express application entrypoint
│   ├── .env.example
│   ├── .env
│   └── package.json
├── database/                   # Database scripts
│   ├── schema.sql              # Raw SQL schema definition
│   └── seed.js                 # Realistic starter habits & completion logs
├── screenshots/                # Visual deliverables
│   ├── dashboard-overview.svg
│   ├── calendar-history.svg
│   └── add-habit-modal.svg
├── ARCHITECTURE.md             # System architecture documentation
├── API_DOCUMENTATION.md        # Comprehensive REST API reference
├── README.md                   # Project overview & execution guide
├── .gitignore
└── package.json                # Root monorepo scripts
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v20 or higher (Node v25 recommended)
- **npm**: v10 or higher
- **Git**

### Installation

1. **Clone or navigate into the repository**:
   ```bash
   cd codenova
   ```

2. **Install all dependencies** (installs server and client dependencies):
   ```bash
   npm run install:all
   ```

3. **Seed Initial Starter Data** (populates 6 habits and 14 days of history):
   ```bash
   npm run seed
   ```

---

## 💻 Running the Application

### Option A: Production Build (Single Server)
Build the frontend and run the complete application on a single port:

```bash
# 1. Build the frontend client
npm run build

# 2. Start the unified production server
npm start
```
Open **[http://localhost:5000](http://localhost:5000)** in your browser!

---

### Option B: Concurrent Development Mode
Run both backend with hot-reload and frontend with Vite HMR:

```bash
# Start backend server (Port 5000)
npm run dev:server

# In a separate terminal, start frontend client (Port 5173)
npm run dev:client
```
Open **[http://localhost:5173](http://localhost:5173)** in your browser!

---

## 🧪 Running Automated Tests

Run the backend test suite:
```bash
npm test
```

### Test Suite Results:
```
▶ Habit Tracker API Test Suite
  ✔ 1. Health Check - GET /api/health
  ▶ Habit Management (FR-01, FR-02)
    ✔ POST /api/habits - should create a new habit with valid data
    ✔ POST /api/habits - should reject creation with empty name (400)
    ✔ POST /api/habits - should reject invalid frequency (400)
    ✔ GET /api/habits - should retrieve all habits (200)
    ✔ GET /api/habits/:id - should retrieve a specific habit (200)
    ✔ GET /api/habits/:id - should return 404 for nonexistent habit
    ✔ PUT /api/habits/:id - should update habit details (200)
  ✔ Habit Management (FR-01, FR-02)
  ▶ Habit Completion Tracking (FR-03)
    ✔ POST /api/completions - should record habit completion
    ✔ POST /api/completions - duplicate daily completion should update existing, not create duplicate
    ✔ POST /api/completions/toggle - should toggle completion status
    ✔ GET /api/completions - should filter completions by habitId and date
    ✔ PUT /api/completions/:id - should update completion record
  ✔ Habit Completion Tracking (FR-03)
  ▶ Dashboard Metrics & Calendar History (FR-04, FR-06)
    ✔ GET /api/habits/summary - should calculate dashboard metrics
    ✔ GET /api/completions/calendar - should return monthly calendar view
  ✔ Dashboard Metrics & Calendar History (FR-04, FR-06)
  ▶ Habit Deletion & Cascade (FR-02)
    ✔ DELETE /api/habits/:id - should delete habit and cascade completions
  ✔ Habit Deletion & Cascade (FR-02)
✔ Habit Tracker API Test Suite (16/16 Passed)
```

---

## 🔌 API Endpoints Summary

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Backend health check |
| `GET` | `/api/habits` | Retrieve all habits (enriched with streaks & status) |
| `GET` | `/api/habits/summary` | Retrieve dashboard metrics (total, done, pending, %, 7-day bars) |
| `GET` | `/api/habits/:id` | Retrieve single habit details & full completion history |
| `POST` | `/api/habits` | Create a new habit |
| `PUT` | `/api/habits/:id` | Update habit details |
| `DELETE` | `/api/habits/:id` | Delete habit & cascade completion records |
| `GET` | `/api/completions` | Retrieve completion logs with filters |
| `POST` | `/api/completions` | Record completion (upsert, prevents duplicates) |
| `POST` | `/api/completions/toggle` | Fast toggle completion for date |
| `PUT` | `/api/completions/:id` | Update completion record notes/status |
| `DELETE` | `/api/completions/:id` | Remove completion record |
| `GET` | `/api/completions/calendar` | Retrieve monthly calendar matrix & day drilldown |

*See [API_DOCUMENTATION.md](API_DOCUMENTATION.md) for full request/response schemas.*

---

## 📋 Acceptance Criteria Verification

- [x] **1. Users can create, view, update, and delete habits** (FR-01, FR-02)
- [x] **2. The dashboard displays habit cards and daily completion checkboxes** (FR-03, FR-04)
- [x] **3. Daily completion records are saved persistently in the database** (Database design, SQLite)
- [x] **4. Frontend and backend data remain synchronized** (Real-time REST communication)
- [x] **5. Habit updates are reflected without full-page reloads** (FR-05, React state & optimistic updates)
- [x] **6. Historical completion records are available** (FR-06, monthly calendar view & day inspection)
- [x] **7. Network failures and server errors display appropriate notifications** (FR-07, toast alerts & rollback)
- [x] **8. The application works across desktop and mobile screen sizes** (Fully responsive CSS grid & flex layout)
- [x] **9. Frontend and backend code are organized separately** (Modular `client/` and `server/`)
- [x] **10. The repository contains setup instructions, database configuration, architecture documentation, and screenshots** (Deliverables 1-8 satisfied)

---

## 📄 License
This project is licensed under the MIT License.
