// controllers/expenseAnalyticsController.js
import Expense from '../models/Expense.js';
import { Op, fn, col } from 'sequelize';
import { sequelize } from '../config/db.js';

const parseDateFilters = (query) => {
  const { frequency = '365', startDate, endDate } = query;
  const now = new Date();
  let fromDate = null;
  let toDate = null;

  if (frequency === 'custom' && startDate && endDate) {
    fromDate = new Date(startDate);
    toDate = new Date(endDate);
  } else {
    const days = parseInt(frequency, 10); // 7, 30, 365
    fromDate = new Date();
    fromDate.setDate(now.getDate() - days);
    toDate = now;
  }

  return { fromDate, toDate };
};

// GET /api/expenses/analytics
export const getExpenseAnalytics = async (req, res) => {
  try {
    const { frequency = '365', type = 'all', startDate, endDate } = req.query;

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

    // total income & expense
    const [incomeRow] = await Expense.findAll({
      attributes: [[fn('SUM', col('amount')), 'totalIncome']],
      where: { ...where, type: 'income' },
      raw: true,
    });

    const [expenseRow] = await Expense.findAll({
      attributes: [[fn('SUM', col('amount')), 'totalExpense']],
      where: { ...where, type: 'expense' },
      raw: true,
    });

    const totalIncome = Number(incomeRow.totalIncome || 0);
    const totalExpense = Number(expenseRow.totalExpense || 0);

    // total count
    const totalCount = await Expense.count({ where });

    // category-wise stats
    const categoryStats = await Expense.findAll({
      attributes: [
        'category',
        'type',
        [fn('SUM', col('amount')), 'totalAmount'],
        [fn('COUNT', col('id')), 'count'],
      ],
      where,
      group: ['category', 'type'],
      raw: true,
    });

    res.json({
      success: true,
      data: {
        totals: {
          totalTransactions: totalCount,
          totalIncome,
          totalExpense,
        },
        categories: categoryStats,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};
