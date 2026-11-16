# RESTful API Specification
## Full-Stack Habit & Daily Goal Tracker (HabitNova)

**Base URL**: `http://localhost:5000/api`  
**Data Format**: `application/json`  
**Architecture Style**: RESTful API  

---

## 1. Standard Response Formats

All backend responses adhere strictly to the JSON schema defined below.

### 1.1 Success Response Schema
```json
{
  "success": true,
  "message": "Human-readable success message",
  "data": { ... }
}
```

### 1.2 Error Response Schema
```json
{
  "success": false,
  "message": "Human-readable summary of failure",
  "error": "Detailed validation or system error explanation"
}
```

---

## 2. Health Check

### `GET /api/health`
Verifies backend server availability and responsiveness.

#### Response
```json
{
  "success": true,
  "message": "Habit Tracker API is running smoothly",
  "timestamp": "2026-11-16T09:30:00.000Z"
}
```

---

## 3. Habit Management APIs (FR-01, FR-02)

### 3.1 Retrieve All Habits
#### `GET /api/habits`
Retrieves all habit records, optionally enriched with completion status and streak metrics for a specific target date.

- **Query Parameters**:
  - `date` *(optional, string, format: `YYYY-MM-DD`)*: Target date for daily completion check (defaults to current server date).

#### Success Response (`200 OK`)
```json
{
  "success": true,
  "message": "Habits retrieved successfully",
  "data": [
    {
      "id": "e9b1d830-1b2c-4903-8d62-58e1c667a421",
      "_id": "e9b1d830-1b2c-4903-8d62-58e1c667a421",
      "name": "Morning Workout & Stretch",
      "description": "30 minutes of cardio or bodyweight exercises",
      "frequency": "daily",
      "target": 1,
      "category": "Fitness",
      "color": "#10b981",
      "createdAt": "2026-11-16T08:00:00.000Z",
      "updatedAt": "2026-11-16T08:00:00.000Z",
      "completedToday": true,
      "todayCompletionId": "73c68370-13a9-4678-8ae1-77864e4adfc2",
      "currentStreak": 12,
      "longestStreak": 14,
      "totalCompletions": 25,
      "recentHistory": [
        { "date": "2026-11-10", "isCompleted": true },
        { "date": "2026-11-11", "isCompleted": true },
        { "date": "2026-11-12", "isCompleted": true },
        { "date": "2026-11-13", "isCompleted": true },
        { "date": "2026-11-14", "isCompleted": true },
        { "date": "2026-11-15", "isCompleted": true },
        { "date": "2026-11-16", "isCompleted": true }
      ]
    }
  ]
}
```

---

### 3.2 Retrieve Dashboard Summary Metrics (FR-04)
#### `GET /api/habits/summary`
Calculates aggregated daily performance indicators and 7-day consistency data.

- **Query Parameters**:
  - `date` *(optional, string)*: Target date (`YYYY-MM-DD`).

#### Success Response (`200 OK`)
```json
{
  "success": true,
  "message": "Dashboard summary retrieved successfully",
  "data": {
    "targetDate": "2026-11-16",
    "totalHabits": 6,
    "completedHabits": 5,
    "pendingHabits": 1,
    "completionPercentage": 83,
    "weeklyProgress": [
      { "date": "2026-11-10", "day": "Tue", "completed": 5, "total": 6, "percentage": 83 },
      { "date": "2026-11-11", "day": "Wed", "completed": 6, "total": 6, "percentage": 100 },
      { "date": "2026-11-12", "day": "Thu", "completed": 4, "total": 6, "percentage": 67 },
      { "date": "2026-11-13", "day": "Fri", "completed": 6, "total": 6, "percentage": 100 },
      { "date": "2026-11-14", "day": "Sat", "completed": 5, "total": 6, "percentage": 83 },
      { "date": "2026-11-15", "day": "Sun", "completed": 6, "total": 6, "percentage": 100 },
      { "date": "2026-11-16", "day": "Mon", "completed": 5, "total": 6, "percentage": 83 }
    ]
  }
}
```

---

### 3.3 Retrieve Habit by ID
#### `GET /api/habits/:id`
Retrieves a single habit entity with complete completion history and streak statistics.

- **URL Parameters**:
  - `id` *(required, UUID string)*: Habit identifier.

#### Success Response (`200 OK`)
```json
{
  "success": true,
  "message": "Habit retrieved successfully",
  "data": {
    "id": "e9b1d830-1b2c-4903-8d62-58e1c667a421",
    "_id": "e9b1d830-1b2c-4903-8d62-58e1c667a421",
    "name": "Morning Workout & Stretch",
    "description": "30 minutes of cardio",
    "frequency": "daily",
    "target": 1,
    "category": "Fitness",
    "color": "#10b981",
    "currentStreak": 12,
    "longestStreak": 14,
    "totalCompletions": 25,
    "completions": [ ... ]
  }
}
```

#### Error Response (`404 Not Found`)
```json
{
  "success": false,
  "message": "Habit not found",
  "error": "No habit found with ID e9b1d830-1b2c-4903-8d62-58e1c667a421"
}
```

---

### 3.4 Create Habit (FR-01)
#### `POST /api/habits`
Creates a new habit in persistent storage.

- **Request Headers**: `Content-Type: application/json`
- **Request Body**:
```json
{
  "name": "Read 20 Pages",
  "description": "Daily non-fiction or programming literature",
  "frequency": "daily",
  "target": 1,
  "category": "Learning",
  "color": "#3b82f6"
}
```

#### Success Response (`201 Created`)
```json
{
  "success": true,
  "message": "Habit created successfully",
  "data": {
    "id": "c7a8b9e0-8271-46ab-bb12-9c9876543210",
    "_id": "c7a8b9e0-8271-46ab-bb12-9c9876543210",
    "name": "Read 20 Pages",
    "description": "Daily non-fiction or programming literature",
    "frequency": "daily",
    "target": 1,
    "category": "Learning",
    "color": "#3b82f6",
    "createdAt": "2026-11-16T09:30:00.000Z",
    "updatedAt": "2026-11-16T09:30:00.000Z"
  }
}
```

#### Validation Error (`400 Bad Request`)
```json
{
  "success": false,
  "message": "Unable to create habit",
  "error": "Habit name is required and cannot be empty"
}
```

---

### 3.5 Update Habit (FR-02)
#### `PUT /api/habits/:id`
Updates fields of an existing habit.

- **Request Body**:
```json
{
  "name": "Read 30 Pages",
  "target": 1
}
```

#### Success Response (`200 OK`)
```json
{
  "success": true,
  "message": "Habit updated successfully",
  "data": {
    "id": "c7a8b9e0-8271-46ab-bb12-9c9876543210",
    "name": "Read 30 Pages",
    "frequency": "daily",
    "target": 1,
    "updatedAt": "2026-11-16T09:35:00.000Z"
  }
}
```

---

### 3.6 Delete Habit (FR-02)
#### `DELETE /api/habits/:id`
Deletes a habit and cascade-deletes all associated daily completion logs.

#### Success Response (`200 OK`)
```json
{
  "success": true,
  "message": "Habit deleted successfully",
  "data": {
    "id": "c7a8b9e0-8271-46ab-bb12-9c9876543210"
  }
}
```

---

## 4. Habit Completion APIs (FR-03, FR-06)

### 4.1 Retrieve Completion History
#### `GET /api/completions`
Retrieves completion records filtered by criteria.

- **Query Parameters**:
  - `habitId` *(optional, string)*: Filter by habit ID.
  - `date` *(optional, string)*: Specific completion date (`YYYY-MM-DD`).
  - `startDate` *(optional, string)*: Start of date range.
  - `endDate` *(optional, string)*: End of date range.
  - `isCompleted` *(optional, boolean)*: Filter by boolean status.

#### Success Response (`200 OK`)
```json
{
  "success": true,
  "message": "Completions retrieved successfully",
  "data": [
    {
      "id": "73c68370-13a9-4678-8ae1-77864e4adfc2",
      "_id": "73c68370-13a9-4678-8ae1-77864e4adfc2",
      "habitId": "e9b1d830-1b2c-4903-8d62-58e1c667a421",
      "completionDate": "2026-11-16",
      "isCompleted": true,
      "notes": "30 min run",
      "createdAt": "2026-11-16T08:30:00.000Z",
      "habitName": "Morning Workout & Stretch",
      "habitFrequency": "daily"
    }
  ]
}
```

---

### 4.2 Record Habit Completion (Upsert)
#### `POST /api/completions`
Records completion status for a habit on a date. If a record already exists for the date, it updates the record, maintaining the `UNIQUE(habitId, completionDate)` constraint.

- **Request Body**:
```json
{
  "habitId": "e9b1d830-1b2c-4903-8d62-58e1c667a421",
  "completionDate": "2026-11-16",
  "isCompleted": true,
  "notes": "Logged from mobile"
}
```

#### Success Response (`201 Created`)
```json
{
  "success": true,
  "message": "Habit completion recorded successfully",
  "data": {
    "id": "73c68370-13a9-4678-8ae1-77864e4adfc2",
    "habitId": "e9b1d830-1b2c-4903-8d62-58e1c667a421",
    "completionDate": "2026-11-16",
    "isCompleted": true,
    "notes": "Logged from mobile"
  }
}
```

---

### 4.3 Toggle Completion (Quick Action)
#### `POST /api/completions/toggle`
Flips the completion status (`true` <-> `false`) for a habit on a target date.

- **Request Body**:
```json
{
  "habitId": "e9b1d830-1b2c-4903-8d62-58e1c667a421",
  "completionDate": "2026-11-16"
}
```

#### Success Response (`200 OK`)
```json
{
  "success": true,
  "message": "Habit marked as completed",
  "data": {
    "id": "73c68370-13a9-4678-8ae1-77864e4adfc2",
    "habitId": "e9b1d830-1b2c-4903-8d62-58e1c667a421",
    "completionDate": "2026-11-16",
    "isCompleted": true
  }
}
```

---

### 4.4 Monthly Calendar Overview (FR-06)
#### `GET /api/completions/calendar`
Generates a monthly calendar overview with day-by-day completion counts, completion percentage, and categorized lists of completed vs missed habits for each day.

- **Query Parameters**:
  - `year` *(optional, number, e.g. `2026`)*
  - `month` *(optional, number 1-12, e.g. `11`)*

#### Success Response (`200 OK`)
```json
{
  "success": true,
  "message": "Calendar data retrieved successfully",
  "data": {
    "year": 2026,
    "month": 11,
    "startDate": "2026-11-01",
    "endDate": "2026-11-30",
    "totalHabits": 6,
    "days": [
      {
        "date": "2026-11-16",
        "dayOfMonth": 16,
        "totalHabits": 6,
        "completedCount": 5,
        "missedCount": 1,
        "completionRate": 83,
        "isFullyCompleted": false,
        "isPartiallyCompleted": true,
        "completedHabits": [
          { "id": "uuid-1", "name": "Morning Workout", "category": "Fitness", "color": "#10b981" },
          { "id": "uuid-2", "name": "Read 20 Pages", "category": "Learning", "color": "#3b82f6" }
        ],
        "missedHabits": [
          { "id": "uuid-3", "name": "Mindfulness Meditation", "category": "Mindfulness", "color": "#f59e0b" }
        ]
      }
    ]
  }
}
```

---

### 4.5 Remove Completion Record
#### `DELETE /api/completions/:id`
Permanently removes a completion record by identifier.

#### Success Response (`200 OK`)
```json
{
  "success": true,
  "message": "Completion record removed successfully",
  "data": { "id": "73c68370-13a9-4678-8ae1-77864e4adfc2" }
}
```
