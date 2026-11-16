import { randomUUID } from 'node:crypto';
import { getDatabase } from '../config/db.js';

export class HabitModel {
  static create({ name, description = '', frequency = 'daily', target = 1, category = 'General', color = '#3b82f6' }) {
    const db = getDatabase();
    const id = randomUUID();
    const now = new Date().toISOString();

    const stmt = db.prepare(`
      INSERT INTO habits (id, name, description, frequency, target, category, color, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(id, name.trim(), description.trim(), frequency, Number(target) || 1, category, color, now, now);

    return this.findById(id);
  }

  static findAll() {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT 
        id, 
        id AS _id, 
        name, 
        description, 
        frequency, 
        target, 
        category, 
        color, 
        createdAt, 
        updatedAt
      FROM habits
      ORDER BY createdAt DESC
    `);
    return stmt.all();
  }

  static findById(id) {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT 
        id, 
        id AS _id, 
        name, 
        description, 
        frequency, 
        target, 
        category, 
        color, 
        createdAt, 
        updatedAt
      FROM habits
      WHERE id = ?
    `);
    const habit = stmt.get(id);
    return habit || null;
  }

  static update(id, { name, description, frequency, target, category, color }) {
    const db = getDatabase();
    const existing = this.findById(id);
    if (!existing) return null;

    const updatedName = name !== undefined ? name.trim() : existing.name;
    const updatedDesc = description !== undefined ? description.trim() : existing.description;
    const updatedFreq = frequency !== undefined ? frequency : existing.frequency;
    const updatedTarget = target !== undefined ? (Number(target) || 1) : existing.target;
    const updatedCategory = category !== undefined ? category : existing.category;
    const updatedColor = color !== undefined ? color : existing.color;
    const now = new Date().toISOString();

    const stmt = db.prepare(`
      UPDATE habits
      SET name = ?, description = ?, frequency = ?, target = ?, category = ?, color = ?, updatedAt = ?
      WHERE id = ?
    `);

    stmt.run(updatedName, updatedDesc, updatedFreq, updatedTarget, updatedCategory, updatedColor, now, id);

    return this.findById(id);
  }

  static delete(id) {
    const db = getDatabase();
    const existing = this.findById(id);
    if (!existing) return false;

    // Completions cascade-deleted via foreign key
    const stmt = db.prepare('DELETE FROM habits WHERE id = ?');
    stmt.run(id);
    return true;
  }
}

export default HabitModel;
