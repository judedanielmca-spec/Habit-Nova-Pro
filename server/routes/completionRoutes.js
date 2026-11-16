import { Router } from 'express';
import CompletionController from '../controllers/completionController.js';
import { validateCompletion } from '../middleware/validate.js';

const router = Router();

// Calendar overview
router.get('/calendar', CompletionController.getCalendar);

// Quick toggle endpoint for UI
router.post('/toggle', CompletionController.toggleCompletion);

// Standard Completion CRUD endpoints
router.get('/', CompletionController.getCompletions);
router.post('/', validateCompletion, CompletionController.recordCompletion);
router.put('/:id', validateCompletion, CompletionController.updateCompletion);
router.delete('/:id', CompletionController.deleteCompletion);

export default router;
