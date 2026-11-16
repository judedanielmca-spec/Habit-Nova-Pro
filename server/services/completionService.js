import CompletionModel from '../models/Completion.js';
import HabitModel from '../models/Habit.js';
import { getTodayDateString } from './habitService.js';

export class CompletionService {
  /**
   * Toggles habit completion for a specific date.
   * If record doesn't exist, creates it as completed.
   * If it exists, flips the isCompleted status.
   */
  static toggleCompletion(habitId, completionDate = getTodayDateString(), notes = '') {
    const habit = HabitModel.findById(habitId);
    if (!habit) {
      const err = new Error('Habit not found');
      err.status = 404;
      throw err;
    }

    const existing = CompletionModel.findByHabitAndDate(habitId, completionDate);
    const newStatus = existing ? !existing.isCompleted : true;

    return CompletionModel.createOrUpdate({
      habitId,
      completionDate,
      isCompleted: newStatus,
      notes: notes || (existing ? existing.notes : '')
    });
  }

  /**
   * Returns monthly calendar overview for historical tracking.
   * @param {number} year - e.g. 2026
   * @param {number} month - 1-12
   */
  static getCalendarOverview(year, month) {
    const habits = HabitModel.findAll();
    const totalHabits = habits.length;

    const y = parseInt(year, 10);
    const m = parseInt(month, 10);
    const daysInMonth = new Date(y, m, 0).getDate();

    const monthStr = String(m).padStart(2, '0');
    const startDate = `${y}-${monthStr}-01`;
    const endDate = `${y}-${monthStr}-${String(daysInMonth).padStart(2, '0')}`;

    const completions = CompletionModel.findAll({
      startDate,
      endDate
    });

    // Map: date -> Map(habitId -> completion)
    const dateMap = new Map();
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${y}-${monthStr}-${String(day).padStart(2, '0')}`;
      dateMap.set(dateStr, new Map());
    }

    completions.forEach(c => {
      if (dateMap.has(c.completionDate)) {
        dateMap.get(c.completionDate).set(c.habitId, c);
      }
    });

    const days = [];
    dateMap.forEach((habitRecords, dateStr) => {
      const completedHabits = [];
      const missedHabits = [];

      habits.forEach(habit => {
        const record = habitRecords.get(habit.id);
        if (record && record.isCompleted) {
          completedHabits.push({
            id: habit.id,
            name: habit.name,
            category: habit.category,
            color: habit.color,
            completionId: record.id
          });
        } else {
          missedHabits.push({
            id: habit.id,
            name: habit.name,
            category: habit.category,
            color: habit.color
          });
        }
      });

      const completedCount = completedHabits.length;
      const rate = totalHabits > 0 ? Math.round((completedCount / totalHabits) * 100) : 0;

      days.push({
        date: dateStr,
        dayOfMonth: parseInt(dateStr.split('-')[2], 10),
        totalHabits,
        completedCount,
        missedCount: missedHabits.length,
        completionRate: rate,
        isFullyCompleted: totalHabits > 0 && completedCount === totalHabits,
        isPartiallyCompleted: completedCount > 0 && completedCount < totalHabits,
        completedHabits,
        missedHabits
      });
    });

    return {
      year: y,
      month: m,
      startDate,
      endDate,
      totalHabits,
      days
    };
  }
}

export default CompletionService;
