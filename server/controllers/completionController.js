import CompletionModel from '../models/Completion.js';
import CompletionService from '../services/completionService.js';
import HabitModel from '../models/Habit.js';
import { getTodayDateString } from '../services/habitService.js';

export class CompletionController {
  /**
   * GET /api/completions
   * Retrieve completion history with optional filters (habitId, date, startDate, endDate, isCompleted)
   */
  static async getCompletions(req, res, next) {
    try {
      const { habitId, date, startDate, endDate, isCompleted } = req.query;

      const filters = {
        habitId,
        completionDate: date,
        startDate,
        endDate
      };

      if (isCompleted !== undefined) {
        filters.isCompleted = isCompleted === 'true' || isCompleted === '1';
      }

      const completions = CompletionModel.findAll(filters);

      res.status(200).json({
        success: true,
        message: 'Completions retrieved successfully',
        data: completions
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/completions
   * Record habit completion (creates or updates daily record, preventing duplicates)
   */
  static async recordCompletion(req, res, next) {
    try {
      const { habitId, completionDate, isCompleted = true, notes = '' } = req.body;

      const habit = HabitModel.findById(habitId);
      if (!habit) {
        return res.status(404).json({
          success: false,
          message: 'Unable to record completion',
          error: `No habit found with ID ${habitId}`
        });
      }

      const dateStr = completionDate || getTodayDateString();
      const completion = CompletionModel.createOrUpdate({
        habitId,
        completionDate: dateStr,
        isCompleted: isCompleted !== undefined ? Boolean(isCompleted) : true,
        notes
      });

      res.status(201).json({
        success: true,
        message: 'Habit completion recorded successfully',
        data: completion
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/completions/toggle
   * Toggle completion status for a habit on a given date (convenience endpoint for UI)
   */
  static async toggleCompletion(req, res, next) {
    try {
      const { habitId, completionDate, notes } = req.body;

      if (!habitId) {
        return res.status(400).json({
          success: false,
          message: 'Unable to toggle completion',
          error: 'habitId is required'
        });
      }

      const dateStr = completionDate || getTodayDateString();
      const completion = CompletionService.toggleCompletion(habitId, dateStr, notes);

      res.status(200).json({
        success: true,
        message: completion.isCompleted ? 'Habit marked as completed' : 'Habit marked as pending',
        data: completion
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/completions/:id
   * Update an existing completion record
   */
  static async updateCompletion(req, res, next) {
    try {
      const { id } = req.params;
      const { isCompleted, notes } = req.body;

      const existing = CompletionModel.findById(id);
      if (!existing) {
        return res.status(404).json({
          success: false,
          message: 'Completion record not found',
          error: `No completion record found with ID ${id}`
        });
      }

      const updated = CompletionModel.update(id, { isCompleted, notes });

      res.status(200).json({
        success: true,
        message: 'Completion status updated successfully',
        data: updated
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/completions/:id
   * Remove a completion record
   */
  static async deleteCompletion(req, res, next) {
    try {
      const { id } = req.params;

      const existing = CompletionModel.findById(id);
      if (!existing) {
        return res.status(404).json({
          success: false,
          message: 'Completion record not found',
          error: `No completion record found with ID ${id}`
        });
      }

      CompletionModel.delete(id);

      res.status(200).json({
        success: true,
        message: 'Completion record removed successfully',
        data: { id }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/completions/calendar
   * Retrieve calendar overview grouped by month
   */
  static async getCalendar(req, res, next) {
    try {
      const now = new Date();
      const year = req.query.year ? parseInt(req.query.year, 10) : now.getFullYear();
      const month = req.query.month ? parseInt(req.query.month, 10) : now.getMonth() + 1;

      const calendarData = CompletionService.getCalendarOverview(year, month);

      res.status(200).json({
        success: true,
        message: 'Calendar data retrieved successfully',
        data: calendarData
      });
    } catch (error) {
      next(error);
    }
  }
}

export default CompletionController;
