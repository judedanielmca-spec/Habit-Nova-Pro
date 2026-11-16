import { getDatabase, closeDatabase } from '../server/config/db.js';
import HabitModel from '../server/models/Habit.js';
import CompletionModel from '../server/models/Completion.js';
import { getPastDates, formatDateString } from '../server/services/habitService.js';

console.log('🌱 Seeding database with initial habits and historical data...');

const db = getDatabase();

// Clear existing tables
db.exec('DELETE FROM completions;');
db.exec('DELETE FROM habits;');

const initialHabits = [
  {
    name: 'Morning Workout & Stretch',
    description: '30 minutes of cardio or bodyweight exercises to start the day energized',
    frequency: 'daily',
    target: 1,
    category: 'Fitness',
    color: '#10b981' // Emerald
  },
  {
    name: 'Read 20 Pages',
    description: 'Read non-fiction, technical, or personal development literature',
    frequency: 'daily',
    target: 1,
    category: 'Learning',
    color: '#3b82f6' // Blue
  },
  {
    name: 'Drink 2.5L Water',
    description: 'Track daily hydration for energy and cognitive focus',
    frequency: 'daily',
    target: 1,
    category: 'Health',
    color: '#06b6d4' // Cyan
  },
  {
    name: 'Deep Work Coding Session',
    description: '1 to 2 hours of focused, distraction-free software development',
    frequency: 'daily',
    target: 1,
    category: 'Productivity',
    color: '#8b5cf6' // Purple
  },
  {
    name: 'Mindfulness Meditation',
    description: '10 minutes of guided breathwork or calm reflection before sleep',
    frequency: 'daily',
    target: 1,
    category: 'Mindfulness',
    color: '#f59e0b' // Amber
  },
  {
    name: 'Weekly Planning & Review',
    description: 'Review achievements, reorganize task priorities, and prepare for next week',
    frequency: 'weekly',
    target: 1,
    category: 'Productivity',
    color: '#ec4899' // Pink
  }
];

const createdHabits = [];
for (const h of initialHabits) {
  const habit = HabitModel.create(h);
  createdHabits.push(habit);
  console.log(`  + Created habit: "${habit.name}" (${habit.frequency})`);
}

// Generate realistic completion history for the last 14 days
const pastDates = getPastDates(14, new Date());
const todayStr = pastDates[pastDates.length - 1];

console.log(`\n📅 Generating completion history across 14 days (${pastDates[0]} to ${todayStr})...`);

let completionCount = 0;
for (const habit of createdHabits) {
  if (habit.frequency === 'weekly') {
    // Complete weekly habit on Sundays or Mondays
    for (const dStr of pastDates) {
      const d = new Date(dStr);
      if (d.getDay() === 0 || d.getDay() === 1) {
        CompletionModel.createOrUpdate({
          habitId: habit.id,
          completionDate: dStr,
          isCompleted: true,
          notes: 'Completed weekly review on schedule'
        });
        completionCount++;
      }
    }
    continue;
  }

  // Daily habits: simulate realistic completion patterns with high streaks
  for (let i = 0; i < pastDates.length; i++) {
    const dStr = pastDates[i];
    // Create consistent streaks for fitness, reading, hydration
    let completed = false;
    if (habit.name.includes('Workout')) {
      completed = i % 7 !== 3; // Completed most days, rest on 4th day
    } else if (habit.name.includes('Read')) {
      completed = i >= 4; // 10 day streak up to today
    } else if (habit.name.includes('Water')) {
      completed = true; // 14 day unbroken streak!
    } else if (habit.name.includes('Deep Work')) {
      completed = i % 5 !== 0; // High consistency
    } else if (habit.name.includes('Meditation')) {
      completed = i % 2 === 0 || i >= 10;
    }

    if (completed) {
      CompletionModel.createOrUpdate({
        habitId: habit.id,
        completionDate: dStr,
        isCompleted: true,
        notes: `Checked off ${habit.name}`
      });
      completionCount++;
    }
  }
}

console.log(`\n✨ Successfully seeded ${createdHabits.length} habits with ${completionCount} completions!`);
console.log('Database ready.');
