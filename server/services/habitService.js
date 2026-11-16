import HabitModel from '../models/Habit.js';
import CompletionModel from '../models/Completion.js';

export function getTodayDateString() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDateString(dateObj) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getPastDates(numDays = 7, referenceDate = new Date()) {
  const dates = [];
  for (let i = numDays - 1; i >= 0; i--) {
    const d = new Date(referenceDate);
    d.setDate(d.getDate() - i);
    dates.push(formatDateString(d));
  }
  return dates;
}

/**
 * Calculates current streak and longest streak for a habit.
 * Streak is based on consecutive days completed.
 */
export function calculateHabitStreaks(completions, todayStr = getTodayDateString()) {
  if (!completions || completions.length === 0) {
    return { currentStreak: 0, longestStreak: 0, totalCompletions: 0 };
  }

  // Filter only completed records and extract unique dates sorted descending
  const completedDates = Array.from(
    new Set(
      completions
        .filter(c => c.isCompleted)
        .map(c => c.completionDate)
    )
  ).sort().reverse();

  const totalCompletions = completedDates.length;
  if (totalCompletions === 0) {
    return { currentStreak: 0, longestStreak: 0, totalCompletions: 0 };
  }

  // Compute Current Streak
  let currentStreak = 0;
  const today = new Date(todayStr);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = formatDateString(yesterday);

  let checkDate = new Date(today);

  // If completed today, count starts from today.
  // If not completed today but completed yesterday, count starts from yesterday.
  if (completedDates.includes(todayStr)) {
    checkDate = new Date(today);
  } else if (completedDates.includes(yesterdayStr)) {
    checkDate = new Date(yesterday);
  } else {
    checkDate = null;
  }

  if (checkDate) {
    while (true) {
      const dStr = formatDateString(checkDate);
      if (completedDates.includes(dStr)) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
  }

  // Compute Longest Streak (sort ascending to scan consecutive days)
  const ascDates = [...completedDates].reverse();
  let longestStreak = 0;
  let tempStreak = 0;
  let prevDate = null;

  for (const dateStr of ascDates) {
    const currentDate = new Date(dateStr);
    if (!prevDate) {
      tempStreak = 1;
    } else {
      const diffTime = currentDate.getTime() - prevDate.getTime();
      const diffDays = Math.round(diffTime / (1000 * 3600 * 24));
      if (diffDays === 1) {
        tempStreak++;
      } else {
        tempStreak = 1;
      }
    }
    if (tempStreak > longestStreak) {
      longestStreak = tempStreak;
    }
    prevDate = currentDate;
  }

  return { currentStreak, longestStreak, totalCompletions };
}

export class HabitService {
  /**
   * Retrieves all habits enriched with today's status, streak data, and last 7 days history.
   */
  static getEnrichedHabits(targetDate = getTodayDateString()) {
    const habits = HabitModel.findAll();
    const past7Dates = getPastDates(7, new Date(targetDate));

    return habits.map(habit => {
      const completions = CompletionModel.findAll({ habitId: habit.id });
      const completionMap = new Map();
      completions.forEach(c => completionMap.set(c.completionDate, c));

      const todayRecord = completionMap.get(targetDate);
      const completedToday = Boolean(todayRecord && todayRecord.isCompleted);

      const streaks = calculateHabitStreaks(completions, targetDate);

      // Last 7 days status
      const recentHistory = past7Dates.map(dateStr => {
        const record = completionMap.get(dateStr);
        return {
          date: dateStr,
          isCompleted: Boolean(record && record.isCompleted)
        };
      });

      return {
        ...habit,
        completedToday,
        todayCompletionId: todayRecord ? todayRecord.id : null,
        currentStreak: streaks.currentStreak,
        longestStreak: streaks.longestStreak,
        totalCompletions: streaks.totalCompletions,
        recentHistory
      };
    });
  }

  /**
   * Computes the dashboard summary metrics for FR-04.
   */
  static getDashboardSummary(targetDate = getTodayDateString()) {
    const habits = HabitModel.findAll();
    const totalHabits = habits.length;

    const completionsForDate = CompletionModel.findAll({
      completionDate: targetDate,
      isCompleted: true
    });

    const completedHabitIds = new Set(completionsForDate.map(c => c.habitId));
    const completedHabitsCount = habits.filter(h => completedHabitIds.has(h.id)).length;
    const pendingHabitsCount = Math.max(0, totalHabits - completedHabitsCount);
    const completionPercentage = totalHabits > 0 
      ? Math.round((completedHabitsCount / totalHabits) * 100) 
      : 0;

    // Weekly summary (last 7 days)
    const past7Dates = getPastDates(7, new Date(targetDate));
    const weeklyCompletions = CompletionModel.findAll({
      startDate: past7Dates[0],
      endDate: past7Dates[past7Dates.length - 1],
      isCompleted: true
    });

    // Group completions by date
    const dateCompletionsCount = {};
    past7Dates.forEach(d => { dateCompletionsCount[d] = 0; });
    weeklyCompletions.forEach(c => {
      if (dateCompletionsCount[c.completionDate] !== undefined) {
        dateCompletionsCount[c.completionDate]++;
      }
    });

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeklyProgress = past7Dates.map(dateStr => {
      const d = new Date(dateStr);
      const dayName = dayNames[d.getDay()];
      const completedCount = dateCompletionsCount[dateStr] || 0;
      const rate = totalHabits > 0 ? Math.round((completedCount / totalHabits) * 100) : 0;
      return {
        date: dateStr,
        day: dayName,
        completed: completedCount,
        total: totalHabits,
        percentage: rate
      };
    });

    return {
      targetDate,
      totalHabits,
      completedHabits: completedHabitsCount,
      pendingHabits: pendingHabitsCount,
      completionPercentage,
      weeklyProgress
    };
  }
}

export default HabitService;
