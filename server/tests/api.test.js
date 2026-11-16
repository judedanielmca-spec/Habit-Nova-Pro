import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../server.js';
import { getDatabase, closeDatabase } from '../config/db.js';

before(() => {
  // Reset test database
  const db = getDatabase();
  db.exec('DELETE FROM completions;');
  db.exec('DELETE FROM habits;');
});

after(() => {
  closeDatabase();
});

describe('Habit Tracker API Test Suite', () => {
  let createdHabitId;
  let completionRecordId;

  it('1. Health Check - GET /api/health', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.message.includes('running smoothly'));
  });

  describe('Habit Management (FR-01, FR-02)', () => {
    it('POST /api/habits - should create a new habit with valid data', async () => {
      const payload = {
        name: 'Morning Jogging',
        description: 'Run 5 kilometers every morning',
        frequency: 'daily',
        target: 1,
        category: 'Fitness',
        color: '#10b981'
      };

      const res = await request(app)
        .post('/api/habits')
        .send(payload);

      assert.equal(res.status, 201);
      assert.equal(res.body.success, true);
      assert.equal(res.body.data.name, 'Morning Jogging');
      assert.equal(res.body.data.frequency, 'daily');
      assert.ok(res.body.data.id);
      createdHabitId = res.body.data.id;
    });

    it('POST /api/habits - should reject creation with empty name', async () => {
      const payload = {
        name: '   ',
        frequency: 'daily'
      };

      const res = await request(app)
        .post('/api/habits')
        .send(payload);

      assert.equal(res.status, 400);
      assert.equal(res.body.success, false);
      assert.ok(res.body.error.includes('Habit name is required'));
    });

    it('POST /api/habits - should reject invalid frequency', async () => {
      const payload = {
        name: 'Gym Workout',
        frequency: 'monthly'
      };

      const res = await request(app)
        .post('/api/habits')
        .send(payload);

      assert.equal(res.status, 400);
      assert.equal(res.body.success, false);
      assert.ok(res.body.error.includes('Frequency must be either "daily" or "weekly"'));
    });

    it('GET /api/habits - should retrieve all habits', async () => {
      const res = await request(app).get('/api/habits');
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.ok(Array.isArray(res.body.data));
      assert.ok(res.body.data.length >= 1);
      const found = res.body.data.find(h => h.id === createdHabitId);
      assert.ok(found);
      assert.equal(found.completedToday, false);
    });

    it('GET /api/habits/:id - should retrieve a specific habit', async () => {
      const res = await request(app).get(`/api/habits/${createdHabitId}`);
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.equal(res.body.data.id, createdHabitId);
      assert.equal(res.body.data.name, 'Morning Jogging');
    });

    it('GET /api/habits/:id - should return 404 for nonexistent habit', async () => {
      const res = await request(app).get('/api/habits/non-existent-uuid-12345');
      assert.equal(res.status, 404);
      assert.equal(res.body.success, false);
    });

    it('PUT /api/habits/:id - should update habit details', async () => {
      const updates = {
        name: 'Morning Jogging & Sprints',
        description: 'Run 6 kilometers every morning'
      };

      const res = await request(app)
        .put(`/api/habits/${createdHabitId}`)
        .send(updates);

      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.equal(res.body.data.name, 'Morning Jogging & Sprints');
      assert.equal(res.body.data.description, 'Run 6 kilometers every morning');
    });
  });

  describe('Habit Completion Tracking (FR-03)', () => {
    const testDate = '2026-11-16';

    it('POST /api/completions - should record habit completion', async () => {
      const payload = {
        habitId: createdHabitId,
        completionDate: testDate,
        isCompleted: true,
        notes: 'Ran 6km along the river path'
      };

      const res = await request(app)
        .post('/api/completions')
        .send(payload);

      assert.equal(res.status, 201);
      assert.equal(res.body.success, true);
      assert.equal(res.body.data.habitId, createdHabitId);
      assert.equal(res.body.data.completionDate, testDate);
      assert.equal(res.body.data.isCompleted, true);
      completionRecordId = res.body.data.id;
    });

    it('POST /api/completions - duplicate daily completion should update existing, not create duplicate', async () => {
      const payload = {
        habitId: createdHabitId,
        completionDate: testDate,
        isCompleted: false, // undo
        notes: 'Felt tired, paused workout'
      };

      const res = await request(app)
        .post('/api/completions')
        .send(payload);

      assert.equal(res.status, 201);
      assert.equal(res.body.success, true);
      assert.equal(res.body.data.id, completionRecordId);
      assert.equal(res.body.data.isCompleted, false);
    });

    it('POST /api/completions/toggle - should toggle completion status', async () => {
      const payload = {
        habitId: createdHabitId,
        completionDate: testDate
      };

      const res = await request(app)
        .post('/api/completions/toggle')
        .send(payload);

      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.equal(res.body.data.isCompleted, true);
    });

    it('GET /api/completions - should filter completions by habitId and date', async () => {
      const res = await request(app)
        .get(`/api/completions?habitId=${createdHabitId}&date=${testDate}`);

      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.equal(res.body.data.length, 1);
      assert.equal(res.body.data[0].habitId, createdHabitId);
    });

    it('PUT /api/completions/:id - should update completion record', async () => {
      const res = await request(app)
        .put(`/api/completions/${completionRecordId}`)
        .send({ notes: 'Updated notes from test' });

      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.equal(res.body.data.notes, 'Updated notes from test');
    });
  });

  describe('Dashboard Metrics & Calendar History (FR-04, FR-06)', () => {
    it('GET /api/habits/summary - should calculate dashboard metrics', async () => {
      const res = await request(app).get('/api/habits/summary?date=2026-11-16');
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.ok(res.body.data.totalHabits >= 1);
      assert.ok(res.body.data.completedHabits >= 1);
      assert.ok(Array.isArray(res.body.data.weeklyProgress));
      assert.equal(res.body.data.weeklyProgress.length, 7);
    });

    it('GET /api/completions/calendar - should return monthly calendar view', async () => {
      const res = await request(app).get('/api/completions/calendar?year=2026&month=11');
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.equal(res.body.data.year, 2026);
      assert.equal(res.body.data.month, 11);
      assert.ok(Array.isArray(res.body.data.days));
      assert.equal(res.body.data.days.length, 30);
    });
  });

  describe('Habit Deletion & Cascade (FR-02)', () => {
    it('DELETE /api/habits/:id - should delete habit and cascade completions', async () => {
      const res = await request(app).delete(`/api/habits/${createdHabitId}`);
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);

      // Verify habit is deleted
      const verifyHabit = await request(app).get(`/api/habits/${createdHabitId}`);
      assert.equal(verifyHabit.status, 404);

      // Verify completion records are cascade-deleted
      const verifyCompletions = await request(app).get(`/api/completions?habitId=${createdHabitId}`);
      assert.equal(verifyCompletions.body.data.length, 0);
    });
  });
});
