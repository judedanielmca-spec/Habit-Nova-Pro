import { randomUUID } from 'node:crypto';
import { getDatabase } from '../config/db.js';

function formatCompletion(row) {
  if (!row) return null;
  return {
    ...row,
    _id: row.id,
    isCompleted: Boolean(row.isCompleted)
  };
}

export class CompletionModel {
  static createOrUpdate({ habitId, completionDate, isCompleted = true, notes = '' }) {
    const db = getDatabase();
    const existing = this.findByHabitAndDate(habitId, completionDate);
    const now = new Date().toISOString();
    const isCompletedInt = isCompleted ? 1 : 0;

    if (existing) {
      const stmt = db.prepare(`
        UPDATE completions
        SET isCompleted = ?, notes = ?, updatedAt = ?
        WHERE id = ?
      `);
      stmt.run(isCompletedInt, notes, now, existing.id);
      return this.findById(existing.id);
    } else {
      const id = randomUUID();
      const stmt = db.prepare(`
        INSERT INTO completions (id, habitId, completionDate, isCompleted, notes, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);
      stmt.run(id, habitId, completionDate, isCompletedInt, notes, now, now);
      return this.findById(id);
    }
  }

  static findById(id) {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT 
        c.id,
        c.id AS _id,
        c.habitId,
        c.completionDate,
        c.isCompleted,
        c.notes,
        c.createdAt,
        c.updatedAt,
        h.name AS habitName,
        h.frequency AS habitFrequency
      FROM completions c
      LEFT JOIN habits h ON c.habitId = h.id
      WHERE c.id = ?
    `);
    const row = stmt.get(id);
    return formatCompletion(row);
  }

  static findByHabitAndDate(habitId, completionDate) {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT 
        id,
        id AS _id,
        habitId,
        completionDate,
        isCompleted,
        notes,
        createdAt,
        updatedAt
      FROM completions
      WHERE habitId = ? AND completionDate = ?
    `);
    const row = stmt.get(habitId, completionDate);
    return formatCompletion(row);
  }

  static findAll({ habitId, completionDate, startDate, endDate, isCompleted } = {}) {
    const db = getDatabase();
    let query = `
      SELECT 
        c.id,
        c.id AS _id,
        c.habitId,
        c.completionDate,
        c.isCompleted,
        c.notes,
        c.createdAt,
        c.updatedAt,
        h.name AS habitName,
        h.frequency AS habitFrequency,
        h.color AS habitColor
      FROM completions c
      LEFT JOIN habits h ON c.habitId = h.id
      WHERE 1=1
    `;
    const params = [];

    if (habitId) {
      query += ` AND c.habitId = ?`;
      params.push(habitId);
    }
    if (completionDate) {
      query += ` AND c.completionDate = ?`;
      params.push(completionDate);
    }
    if (startDate) {
      query += ` AND c.completionDate >= ?`;
      params.push(startDate);
    }
    if (endDate) {
      query += ` AND c.completionDate <= ?`;
      params.push(endDate);
    }
    if (isCompleted !== undefined) {
      query += ` AND c.isCompleted = ?`;
      params.push(isCompleted ? 1 : 0);
    }

    query += ` ORDER BY c.completionDate DESC, c.createdAt DESC`;

    const stmt = db.prepare(query);
    const rows = stmt.all(...params);
    return rows.map(formatCompletion);
  }

  static update(id, { isCompleted, notes }) {
    const db = getDatabase();
    const existing = this.findById(id);
    if (!existing) return null;

    const newCompleted = isCompleted !== undefined ? (isCompleted ? 1 : 0) : (existing.isCompleted ? 1 : 0);
    const newNotes = notes !== undefined ? notes : existing.notes;
    const now = new Date().toISOString();

    const stmt = db.prepare(`
      UPDATE completions
      SET isCompleted = ?, notes = ?, updatedAt = ?
      WHERE id = ?
    `);
    stmt.run(newCompleted, newNotes, now, id);

    return this.findById(id);
  }

  static delete(id) {
    const db = getDatabase();
    const existing = this.findById(id);
    if (!existing) return false;

    const stmt = db.prepare('DELETE FROM completions WHERE id = ?');
    stmt.run(id);
    return true;
  }

  static deleteByHabitAndDate(habitId, completionDate) {
    const db = getDatabase();
    const stmt = db.prepare('DELETE FROM completions WHERE habitId = ? AND completionDate = ?');
    const result = stmt.run(habitId, completionDate);
    return result.changes > 0;
  }
}

export default CompletionModel;
