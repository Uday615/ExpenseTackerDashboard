// controllers/expenseController.js
import Expense from '../models/Expense.js';
import { Op } from 'sequelize';
// Import the AI Service
import { getCategoryFromAI } from '../services/aiService.js'; 

const parseDateFilters = (query) => {
  const { frequency = '7', startDate, endDate } = query;
  const now = new Date();
  let fromDate = null;
  let toDate = null;

  if (frequency === 'custom' && startDate && endDate) {
    fromDate = new Date(startDate);
    toDate = new Date(endDate);
  } else {
    const days = parseInt(frequency, 10);
    fromDate = new Date();
    fromDate.setDate(now.getDate() - days);
    toDate = now;
  }

  return { fromDate, toDate };
};

// POST /api/expenses
export const createExpense = async (req, res) => {
  try {
    // 1. Get data
    let { amount, type, category, reference, description, date } = req.body;

    // Log incoming payload for debugging AI categorization issues
    console.log('\n📥 Received createExpense payload:', {
      userId: req.user && req.user.id,
      amount,
      type,
      category: category || '(empty)',
      description,
      date,
    });

    // 2. Validate Required Fields (Only amount and description are required)
    if (!amount || !description) {
      return res.status(400).json({ 
        success: false, 
        message: 'Amount and Description are required' 
      });
    }

    // Validate amount is a positive number
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Amount must be a positive number' 
      });
    }

    // Set defaults for optional fields
    if (!type) type = 'expense';
    if (!date) date = new Date().toISOString().split('T')[0];

    // 3. AUTO-CATEGORIZATION: If category is missing/empty, use Naive Bayes to infer from description
    if (!category || category.trim() === '') {
      console.log(`🤖 Naive Bayes auto-categorizing based on description: "${description.substring(0, 50)}..."`);
      try {
        category = await getCategoryFromAI(description);
        console.log(`✅ Naive Bayes classified as: "${category}"\n`);
      } catch (aiError) {
        console.error('❌ Error during Naive Bayes classification:', aiError.message);
        category = 'Other'; // Fallback category
      }
    } else {
      console.log(`✓ Category provided by user: "${category}"\n`);
    }

    // 4. Handle file upload
    let photoUrl = null;
    if (req.file) {
      // Construct the full URL to be stored in the database
      photoUrl = `${req.protocol}://${req.get('host')}/public/uploads/${req.file.filename}`;
    }

    const expense = await Expense.create({
      user_id: req.user.id,
      amount: parsedAmount,
      type,
      category,
      reference,
      photoUrl,
      description,
      date,
    });

    // Log the created expense record for verification
    console.log('💾 Successfully saved expense:', {
      id: expense.id,
      category: expense.category,
      amount: expense.amount,
      description: expense.description,
    });

    res.status(201).json({ success: true, data: expense });
  } catch (err) {
    console.error('❌ Error creating expense:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/expenses
export const getExpenses = async (req, res) => {
  try {
    const {
      frequency = '7',
      type = 'all',
      startDate,
      endDate,
      page = 1, // Default to page 1
      pageSize = 'all', // Default to 'all' to return all expenses
    } = req.query;

    const where = { user_id: req.user.id };

    const { fromDate, toDate } = parseDateFilters({
      frequency,
      startDate,
      endDate,
    });
    if (fromDate && toDate) {
      where.date = { [Op.between]: [fromDate, toDate] };
    }

    if (type !== 'all') {
      where.type = type;
    }

    let limit;
    let offset;

    if (pageSize === 'all') {
      limit = undefined; // No limit, fetch all
      offset = undefined; // No offset needed
    } else {
      limit = Number(pageSize);
      if (isNaN(limit) || limit < 1) {
        limit = 10; // Fallback to a default if an invalid number is provided
      }
      offset = (Number(page) - 1) * limit;
    }

    const { rows, count } = await Expense.findAndCountAll({
      where,
      order: [['date', 'DESC']],
      limit,
      offset,
    });

    res.json({
      success: true,
      data: rows,
      pagination: {
        total: count,
        page: limit ? Number(page) : 1, // If no limit, it's effectively page 1
        pageSize: limit || count, // If no limit, pageSize is the total count
        totalPages: limit ? Math.ceil(count / limit) : 1, // If no limit, there's only 1 "page"
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/expenses/:id
export const updateExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    console.log('\n📝 Received updateExpense request for ID:', id);

    // Auto-categorize if description is updated but category is missing/empty
    if (updateData.description && (!updateData.category || updateData.category.trim() === '')) {
      console.log(`🤖 Naive Bayes auto-categorizing update based on description: "${updateData.description.substring(0, 50)}..."`);
      try {
        updateData.category = await getCategoryFromAI(updateData.description);
        console.log(`✅ Naive Bayes classified as: "${updateData.category}"`);
      } catch (aiError) {
        console.error('❌ Error during Naive Bayes classification:', aiError.message);
        updateData.category = 'Other'; // Fallback category
      }
    }

    // Handle file upload on update
    if (req.file) {
      // TODO: Optionally, add logic here to delete the old photo from the filesystem
      // to prevent orphaned files before saving the new one.
      updateData.photoUrl = `${req.protocol}://${req.get('host')}/public/uploads/${req.file.filename}`;
    }

    const [updatedCount] = await Expense.update(
      updateData,
      { where: { id, user_id: req.user.id } }
    );

    if (!updatedCount) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    const updated = await Expense.findByPk(id);
    console.log('💾 Successfully updated expense:', {
      id: updated.id,
      category: updated.category,
      description: updated.description,
    });
    console.log('\n');

    res.json({ success: true, data: updated });
  } catch (err) {
    console.error('❌ Error updating expense:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/expenses/:id
export const deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedCount = await Expense.destroy({
      where: { id, user_id: req.user.id },
    });

    if (!deletedCount) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    res.json({ success: true, message: 'Expense deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};