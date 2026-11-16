import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let dbInstance = null;

export function getDatabase(dbPathOverride = null) {
  if (dbInstance) {
    return dbInstance;
  }

  const dbPath = dbPathOverride || process.env.DATABASE_PATH || './data/habits.sqlite';

  if (dbPath === ':memory:') {
    dbInstance = new DatabaseSync(':memory:');
  } else {
    const resolvedPath = path.isAbsolute(dbPath)
      ? dbPath
      : path.resolve(__dirname, '..', dbPath);

    const dir = path.dirname(resolvedPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    dbInstance = new DatabaseSync(resolvedPath);
  }

  // Performance and integrity pragmas
  dbInstance.exec('PRAGMA foreign_keys = ON;');
  try {
    dbInstance.exec('PRAGMA journal_mode = WAL;');
  } catch {
    // In-memory or fallback
  }

  // Initialize tables
  initSchema(dbInstance);

  return dbInstance;
}

function initSchema(db) {
  const schemaSql = `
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

    CREATE TABLE IF NOT EXISTS completions (
      id TEXT PRIMARY KEY,
      habitId TEXT NOT NULL,
      completionDate TEXT NOT NULL,
      isCompleted INTEGER NOT NULL DEFAULT 1 CHECK(isCompleted IN (0, 1)),
      notes TEXT DEFAULT '',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      FOREIGN KEY (habitId) REFERENCES habits(id) ON DELETE CASCADE,
      UNIQUE(habitId, completionDate)
    );

    CREATE INDEX IF NOT EXISTS idx_habits_created ON habits(createdAt);
    CREATE INDEX IF NOT EXISTS idx_completions_habit ON completions(habitId);
    CREATE INDEX IF NOT EXISTS idx_completions_date ON completions(completionDate);
    CREATE INDEX IF NOT EXISTS idx_completions_habit_date ON completions(habitId, completionDate);
  `;
  db.exec(schemaSql);
}

export function closeDatabase() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

export default getDatabase;
