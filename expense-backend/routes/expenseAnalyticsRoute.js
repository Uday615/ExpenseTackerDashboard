// routes/expenseAnalyticsRoute.js
import express from 'express';
import { getExpenseAnalytics } from '../controllers/expenseAnalyticsController.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Separate route only for analytics
router.get('/', auth, getExpenseAnalytics);

export default router;
