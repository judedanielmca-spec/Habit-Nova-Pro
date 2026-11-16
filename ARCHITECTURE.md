# System Architecture Documentation
## Full-Stack Habit & Daily Goal Tracker (HabitNova)

---

## 1. Executive Summary

**HabitNova** is a full-stack, responsive habit and daily goal tracking web application designed according to the client-server architectural pattern. The system enables users to formulate positive routines, track daily completions with optimistic real-time UI updates, examine historical progress through an interactive calendar matrix, and monitor personal productivity metrics.

The architecture emphasizes:
- **Clean Separation of Concerns**: Decoupled presentation, application, and persistence tiers.
- **Data Integrity**: Enforced through schema-level foreign key cascades and unique compound constraints preventing duplicate daily records.
- **Zero-Dependency Native Persistence**: Utilizing Node.js built-in `node:sqlite` (`DatabaseSync`) for ACID-compliant, persistent file storage without external daemon overhead or compilation dependencies.
- **Responsive UX**: Instant feedback via optimistic client-side state transitions with automatic rollback on network failure.

---

## 2. 3-Tier Client-Server Architecture

```mermaid
flowchart TD
    subgraph Presentation_Layer ["Presentation Layer (React Frontend)"]
        UI["React 18 SPA (Vite)"]
        Components["Dashboard / Habits / Calendar Components"]
        State["React Context & Custom Hooks (useHabits, useToast)"]
        ClientAPI["REST API Service (Fetch Client)"]
        UI --> Components --> State --> ClientAPI
    end

    subgraph Application_Layer ["Application Layer (Express.js Backend)"]
        Router["Express Router (/api/habits, /api/completions)"]
        Middleware["Validation & Error Handling Middleware"]
        Controllers["Habit & Completion Controllers"]
        Services["Business Services (Streaks & Stats Engine)"]
        Router --> Middleware --> Controllers --> Services
    end

    subgraph Data_Layer ["Data Layer (SQLite Storage)"]
        DB["SQLite Database Engine (node:sqlite)"]
        HabitsTable[("habits Table")]
        CompletionsTable[("completions Table")]
        DB --> HabitsTable
        DB --> CompletionsTable
    end

    ClientAPI <===>|"HTTP / JSON REST"| Router
    Services <===>|"Prepared SQL Statements"| DB
```

---

## 3. Tier Responsibilities

### 3.1 Presentation Layer (Frontend)
- **Framework**: React 18 / Vite
- **Styling**: Modern responsive CSS Design System supporting both Light and Dark modes.
- **Key Responsibilities**:
  1. **Dashboard Rendering**: Real-time rendering of metrics, circular progress indicators, and 7-day consistency bars.
  2. **Interactive Checklists**: Large interactive habit toggle checkboxes with optimistic state transitions and micro-animations.
  3. **Habit Management**: Modal dialogs for creating, editing, and deleting habits with immediate UI synchronization.
  4. **Calendar Matrix**: Monthly activity calendar with completion fractions, status color-coding, and day-level drill-down panels.
  5. **Notification System**: Toast banner feedback for all operations and error states.

### 3.2 Application Layer (Backend)
- **Runtime**: Node.js (v25+)
- **Web Framework**: Express.js
- **Key Responsibilities**:
  1. **Routing & Dispatching**: Exposes `/api/habits` and `/api/completions` REST endpoints.
  2. **Input Validation**: Middleware validates request bodies, date formats (`YYYY-MM-DD`), frequencies, and target bounds.
  3. **Business Logic & Analytics**:
     - Calculates current streak and all-time longest streak based on consecutive completion dates.
     - Computes daily completion percentages and 7-day rolling performance aggregations.
     - Enriches habit entities with completion records for target dates.
  4. **Centralized Error Handling**: Transforms server errors into standard JSON responses:
     ```json
     { "success": false, "message": "...", "error": "..." }
     ```

### 3.3 Data Layer (Database)
- **Storage**: SQLite file database (`./data/habits.sqlite`) via `node:sqlite`.
- **Key Responsibilities**:
  1. **Persistent Storage**: Retains habit records and completion history across server restarts.
  2. **Referential Integrity**: `PRAGMA foreign_keys = ON;` with `ON DELETE CASCADE` ensures deleting a habit cleanly removes all related completion logs.
  3. **Duplicate Prevention**: Compound constraint `UNIQUE(habitId, completionDate)` ensures a habit cannot have conflicting duplicate logs for the same day.
  4. **Indexing**: B-Tree indexes on `habitId`, `completionDate`, and compound `(habitId, completionDate)` provide $O(\log n)$ lookup speed.

---

## 4. End-to-End Sequence Diagrams

### 4.1 Daily Habit Completion Toggle (Optimistic Update)

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend as React Client
    participant Router as Express REST API
    participant Service as Completion Service
    participant Database as SQLite Database

    User->>Frontend: Clicks habit completion checkbox
    Frontend->>Frontend: Optimistically flips UI checkmark & updates completion %
    Frontend->>Router: POST /api/completions/toggle { habitId, completionDate }
    Router->>Service: toggleCompletion(habitId, date)
    Service->>Database: Query existing completion record for date
    alt Record exists
        Database-->>Service: Existing row returned
        Service->>Database: UPDATE completions SET isCompleted = NOT isCompleted
    else Record does not exist
        Database-->>Service: NULL
        Service->>Database: INSERT INTO completions (id, habitId, completionDate, isCompleted=1)
    end
    Database-->>Service: Success
    Service-->>Router: Updated completion record
    Router-->>Frontend: 200 OK { success: true, data: { isCompleted: true } }
    Frontend->>User: Displays success toast & confirms checkmark
```

### 4.2 Habit Creation Workflow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend as React Modal Form
    participant Router as Express API
    participant Validator as Validation Middleware
    participant Model as Habit Model
    participant Database as SQLite Database

    User->>Frontend: Submits Habit Form (Name, Frequency, Target, Category, Color)
    Frontend->>Router: POST /api/habits
    Router->>Validator: validateHabit(req, res, next)
    alt Empty Name or Invalid Frequency
        Validator-->>Frontend: 400 Bad Request { success: false, error: "Validation failed" }
        Frontend->>User: Displays inline validation banner
    else Valid Payload
        Validator->>Model: HabitModel.create(payload)
        Model->>Database: INSERT INTO habits VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        Database-->>Model: Row inserted
        Model-->>Router: Newly created Habit object
        Router-->>Frontend: 201 Created { success: true, data: newHabit }
        Frontend->>Frontend: Refreshes habit list & dashboard summary
        Frontend->>User: Closes modal & shows "Habit created successfully" toast
    end
```

---

## 5. Security & Reliability Highlights

1. **SQL Injection Immunity**: All database queries are executed strictly via parameterized prepared statements (`stmt.run(...)`, `stmt.get(...)`, `stmt.all(...)`), eliminating SQL injection vulnerabilities.
2. **CORS & Input Sanitization**: Controlled CORS middleware and trimmed input parameters prevent whitespace spoofing and cross-site scripting vulnerabilities.
3. **Optimistic Rollback**: If a network disconnect or backend error occurs during completion toggling, the frontend automatically catches the exception, rolls back state, and alerts the user.
4. **Environment Isolation**: Database paths, ports, and execution modes are parameterized via environment variables (`.env`).
