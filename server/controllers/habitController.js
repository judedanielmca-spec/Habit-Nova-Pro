import HabitModel from '../models/Habit.js';
import CompletionModel from '../models/Completion.js';
import HabitService, { getTodayDateString, calculateHabitStreaks } from '../services/habitService.js';

export class HabitController {
  /**
   * GET /api/habits
   * Retrieve all habits (optionally enriched with completion status for a given date)
   */
  static async getHabits(req, res, next) {
    try {
      const date = req.query.date || getTodayDateString();
      const habits = HabitService.getEnrichedHabits(date);

      res.status(200).json({
        success: true,
        message: 'Habits retrieved successfully',
        data: habits
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/habits/summary
   * Retrieve dashboard metrics (total habits, completed today, pending, completion rate, weekly summary)
   */
  static async getSummary(req, res, next) {
    try {
      const date = req.query.date || getTodayDateString();
      const summary = HabitService.getDashboardSummary(date);

      res.status(200).json({
        success: true,
        message: 'Dashboard summary retrieved successfully',
        data: summary
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/habits/:id
   * Retrieve a specific habit by ID with detailed streaks and history
   */
  static async getHabitById(req, res, next) {
    try {
      const { id } = req.params;
      const habit = HabitModel.findById(id);

      if (!habit) {
        return res.status(404).json({
          success: false,
          message: 'Habit not found',
          error: `No habit found with ID ${id}`
        });
      }

      const completions = CompletionModel.findAll({ habitId: id });
      const streaks = calculateHabitStreaks(completions);

      res.status(200).json({
        success: true,
        message: 'Habit retrieved successfully',
        data: {
          ...habit,
          ...streaks,
          completions
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/habits
   * Create a new habit
   */
  static async createHabit(req, res, next) {
    try {
      const { name, description, frequency, target, category, color } = req.body;
      const newHabit = HabitModel.create({
        name,
        description,
        frequency,
        target,
        category,
        color
      });

      res.status(201).json({
        success: true,
        message: 'Habit created successfully',
        data: newHabit
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/habits/:id
   * Update an existing habit
   */
  static async updateHabit(req, res, next) {
    try {
      const { id } = req.params;
      const existing = HabitModel.findById(id);

      if (!existing) {
        return res.status(404).json({
          success: false,
          message: 'Habit not found',
          error: `No habit found with ID ${id}`
        });
      }

      const updatedHabit = HabitModel.update(id, req.body);

      res.status(200).json({
        success: true,
        message: 'Habit updated successfully',
        data: updatedHabit
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/habits/:id
   * Delete a habit and its completions
   */
  static async deleteHabit(req, res, next) {
    try {
      const { id } = req.params;
      const existing = HabitModel.findById(id);

      if (!existing) {
        return res.status(404).json({
          success: false,
          message: 'Habit not found',
          error: `No habit found with ID ${id}`
        });
      }

      HabitModel.delete(id);

      res.status(200).json({
        success: true,
        message: 'Habit deleted successfully',
        data: { id }
      });
    } catch (error) {
      next(error);
    }
  }
}

export default HabitController;
