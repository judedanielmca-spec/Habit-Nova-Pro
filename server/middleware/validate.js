export function validateHabit(req, res, next) {
  const { name, frequency, target } = req.body;

  if (req.method === 'POST') {
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Unable to create habit',
        error: 'Habit name is required and cannot be empty'
      });
    }
  }

  if (name !== undefined && (typeof name !== 'string' || name.trim().length === 0)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid habit data',
      error: 'Habit name cannot be empty'
    });
  }

  if (frequency !== undefined && !['daily', 'weekly'].includes(frequency)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid habit data',
      error: 'Frequency must be either "daily" or "weekly"'
    });
  }

  if (target !== undefined) {
    const targetNum = Number(target);
    if (isNaN(targetNum) || targetNum < 1 || targetNum > 365) {
      return res.status(400).json({
        success: false,
        message: 'Invalid habit data',
        error: 'Target must be a positive number between 1 and 365'
      });
    }
  }

  next();
}

export function validateCompletion(req, res, next) {
  const { habitId, completionDate, isCompleted } = req.body;

  if (req.method === 'POST') {
    if (!habitId) {
      return res.status(400).json({
        success: false,
        message: 'Unable to record completion',
        error: 'habitId is required'
      });
    }

    if (!completionDate) {
      return res.status(400).json({
        success: false,
        message: 'Unable to record completion',
        error: 'completionDate is required (YYYY-MM-DD)'
      });
    }
  }

  if (completionDate) {
    // Validate YYYY-MM-DD format
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(completionDate) || isNaN(Date.parse(completionDate))) {
      return res.status(400).json({
        success: false,
        message: 'Invalid completion data',
        error: 'completionDate must be a valid date in YYYY-MM-DD format'
      });
    }
  }

  if (isCompleted !== undefined && typeof isCompleted !== 'boolean') {
    return res.status(400).json({
      success: false,
      message: 'Invalid completion data',
      error: 'isCompleted must be a boolean value'
    });
  }

  next();
}
