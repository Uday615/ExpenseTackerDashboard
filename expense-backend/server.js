import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '.env') });

const app = express();

// Import db after dotenv
const { connectDB } = await import('./config/db.js');
const expenseRouter = (await import('./routes/expenseRoute.js')).default;
const expenseAnalyticsRouter = (await import('./routes/expenseAnalyticsRoute.js')).default;
const authRouter = (await import('./routes/authRoute.js')).default; // IMPORTED AUTH

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('ExpenseTracker backend running');
});

// Test endpoint for AI categorization (use ?desc=your+text)
app.get('/api/test-category', async (req, res) => {
  const desc = req.query.desc;
  if (!desc) return res.status(400).json({ success: false, message: 'Provide ?desc=...' });
  try {
    const { getCategoryFromAI } = await import('./services/aiService.js');
    const category = await getCategoryFromAI(desc);
    return res.json({ success: true, description: desc, category });
  } catch (err) {
    console.error('❌ /api/test-category error:', err);
    return res.status(500).json({ success: false, message: err && err.message ? err.message : String(err) });
  }
});

// Register Routes
app.use('/api/auth', authRouter); // ADDED AUTH ROUTE
app.use('/api/expenses', expenseRouter);
app.use('/api/expenses/analytics', expenseAnalyticsRouter);

const PORT = process.env.PORT || 4000;

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err.message);
    process.exit(1);
  }
};

startServer();