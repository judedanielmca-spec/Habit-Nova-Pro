-- Habit & Daily Goal Tracker Database Schema
-- Compatible with SQLite (Persistent File Storage)

PRAGMA foreign_keys = ON;

-- 1. Habits Table
CREATE TABLE IF NOT EXISTS habits (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    frequency TEXT NOT NULL CHECK(frequency IN ('daily', 'weekly')) DEFAULT 'daily',
    target INTEGER NOT NULL DEFAULT 1,
    category TEXT DEFAULT 'General',
    color TEXT DEFAULT '#3b82f6',
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
);

-- 2. Habit Completions Table
CREATE TABLE IF NOT EXISTS completions (
    id TEXT PRIMARY KEY,
    habitId TEXT NOT NULL,
    completionDate TEXT NOT NULL, -- Stored as YYYY-MM-DD
    isCompleted INTEGER NOT NULL DEFAULT 1 CHECK(isCompleted IN (0, 1)),
    notes TEXT DEFAULT '',
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL,
    FOREIGN KEY (habitId) REFERENCES habits(id) ON DELETE CASCADE,
    UNIQUE(habitId, completionDate) -- Prevent duplicate completion records for the same habit and date
);

-- Indexes for fast query performance
CREATE INDEX IF NOT EXISTS idx_habits_created ON habits(createdAt);
CREATE INDEX IF NOT EXISTS idx_completions_habit ON completions(habitId);
CREATE INDEX IF NOT EXISTS idx_completions_date ON completions(completionDate);
CREATE INDEX IF NOT EXISTS idx_completions_habit_date ON completions(habitId, completionDate);
