import { Router } from 'express';
import HabitController from '../controllers/habitController.js';
import { validateHabit } from '../middleware/validate.js';

const router = Router();

// Dashboard summary metrics
router.get('/summary', HabitController.getSummary);

// Habit CRUD endpoints
router.get('/', HabitController.getHabits);
router.get('/:id', HabitController.getHabitById);
router.post('/', validateHabit, HabitController.createHabit);
router.put('/:id', validateHabit, HabitController.updateHabit);
router.delete('/:id', HabitController.deleteHabit);

export default router;
