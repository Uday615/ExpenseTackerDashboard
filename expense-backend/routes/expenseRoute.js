// routes/expenseRoute.js
import express from 'express';
import {
  createExpense,
  getExpenses,
  updateExpense,
  deleteExpense,
} from '../controllers/expenseController.js';
import auth from '../middleware/auth.js';


const router = express.Router();

// All CRUD in this route
router.post('/', auth, createExpense);                 // create
router.get('/', auth, getExpenses);                    // list + filter + pagination
router.put('/:id', auth, updateExpense);               // update
router.delete('/:id', auth, deleteExpense);            // delete

export default router;
