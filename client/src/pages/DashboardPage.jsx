import React, { useEffect, useState } from 'react';
import { fetchAnalytics, fetchExpenses } from '../api/expenseApi';
import { Pie, Bar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [recentTxns, setRecentTxns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chartType, setChartType] = useState('bar'); // 'bar', 'pie', 'line'

  // Load data from your backend
  useEffect(() => {
    const loadDashboard = async () => {
      try {
        // 1. Get Analytics (for Totals & Charts)
        const analyticsRes = await fetchAnalytics({ frequency: '30' }); // Last 30 days
        if (analyticsRes.success) setStats(analyticsRes.data);

        // 2. Get Recent Transactions (for Bottom Table)
        const expensesRes = await fetchExpenses({ pageSize: 5 });
        if (expensesRes.success) setRecentTxns(expensesRes.data);
      } catch (err) {
        console.error("Dashboard Error:", err);
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading) return <div style={{ padding: 20 }}>Loading Dashboard...</div>;
  if (!stats) return <div style={{ padding: 20 }}>No Data Available</div>;

  const { totals, categories } = stats;
  
  // Prepare data for the graph (Extract Top 5 Categories)
  const expenseCategories = categories.filter(c => c.type === 'expense').slice(0, 6);
  const maxCategorySpend = Math.max(...expenseCategories.map(c => Number(c.totalAmount)), 100);

  return (
    <div style={styles.container}>
      {/* Header */}
      <h2 style={styles.header}>Hi, User.</h2>
      <p style={styles.subHeader}>Here's what happening with your money.</p>

      {/* Top Cards Section */}
      <div style={styles.cardGrid}>
        {/* Card 1: Total Budget (Income) */}
        <div style={styles.card}>
          <p style={styles.cardTitle}>Total Budget (Income)</p>
          <div style={styles.cardRow}>
            <h1 style={styles.amount}>₹{totals.totalIncome}</h1>
            <div style={{ ...styles.iconBox, background: '#4a47a3' }}>💰</div>
          </div>
        </div>

        {/* Card 2: Total Spent */}
        <div style={styles.card}>
          <p style={styles.cardTitle}>Total Spent</p>
          <div style={styles.cardRow}>
            <h1 style={styles.amount}>₹{totals.totalSpent || totals.totalExpense}</h1>
            <div style={{ ...styles.iconBox, background: '#6c63ff' }}>🧾</div>
          </div>
        </div>

        {/* Card 3: Balance / Count */}
        <div style={styles.card}>
          <p style={styles.cardTitle}>Transactions Count</p>
          <div style={styles.cardRow}>
            <h1 style={styles.amount}>{totals.totalTransactions}</h1>
            <div style={{ ...styles.iconBox, background: '#28a745' }}>💳</div>
          </div>
        </div>
      </div>

      {/* Middle Section: Activity Graph & "Budgets" */}
      <div style={styles.middleSection}>
        
        {/* Left: Chart Section with Toggle Buttons */}
        <div style={{ ...styles.card, flex: 2 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={styles.sectionTitle}>Your Activity</h3>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setChartType('bar')}
                style={{
                  ...styles.chartButton,
                  background: chartType === 'bar' ? '#6c63ff' : '#444',
                  color: '#fff'
                }}
              >
                📊 Bar
              </button>
              <button
                onClick={() => setChartType('pie')}
                style={{
                  ...styles.chartButton,
                  background: chartType === 'pie' ? '#6c63ff' : '#444',
                  color: '#fff'
                }}
              >
                🥧 Pie
              </button>
              <button
                onClick={() => setChartType('line')}
                style={{
                  ...styles.chartButton,
                  background: chartType === 'line' ? '#6c63ff' : '#444',
                  color: '#fff'
                }}
              >
                📈 Line
              </button>
            </div>
          </div>

          {/* Chart Container */}
          <div style={{ height: '300px', position: 'relative' }}>
            {expenseCategories.length === 0 ? (
              <p style={{ textAlign: 'center', marginTop: '50px' }}>No expense activity yet.</p>
            ) : (
              <>
                {chartType === 'bar' && (
                  <Bar
                    data={{
                      labels: expenseCategories.map(c => c.category),
                      datasets: [{
                        label: 'Expense Amount (₹)',
                        data: expenseCategories.map(c => parseFloat(c.totalAmount) || 0),
                        backgroundColor: '#6c63ff',
                        borderColor: '#5a5adb',
                        borderWidth: 1,
                        borderRadius: 4,
                      }]
                    }}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: { display: true, labels: { color: '#aaa' } },
                        title: { display: false }
                      },
                      scales: {
                        y: {
                          ticks: { color: '#aaa' },
                          grid: { color: '#333' },
                          beginAtZero: true,
                        },
                        x: {
                          ticks: { color: '#aaa' },
                          grid: { color: '#333' },
                        }
                      }
                    }}
                  />
                )}

                {chartType === 'pie' && (
                  <Pie
                    data={{
                      labels: expenseCategories.map(c => c.category),
                      datasets: [{
                        label: 'Expense Distribution',
                        data: expenseCategories.map(c => parseFloat(c.totalAmount) || 0),
                        backgroundColor: [
                          '#6c63ff',
                          '#40a9ff',
                          '#28a745',
                          '#ffc107',
                          '#ff4d4f',
                          '#1890ff',
                        ],
                        borderColor: '#27273e',
                        borderWidth: 2,
                      }]
                    }}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: { display: true, labels: { color: '#aaa' }, position: 'bottom' },
                        tooltip: { callbacks: { label: (context) => `${context.label}: ₹${context.parsed}` } }
                      }
                    }}
                  />
                )}

                {chartType === 'line' && (
                  <Line
                    data={{
                      labels: expenseCategories.map(c => c.category),
                      datasets: [{
                        label: 'Expense Trend (₹)',
                        data: expenseCategories.map(c => parseFloat(c.totalAmount) || 0),
                        borderColor: '#6c63ff',
                        backgroundColor: 'rgba(108, 99, 255, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4,
                        pointBackgroundColor: '#6c63ff',
                        pointBorderColor: '#fff',
                        pointBorderWidth: 2,
                        pointRadius: 5,
                        pointHoverRadius: 7,
                      }]
                    }}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: { display: true, labels: { color: '#aaa' } },
                        title: { display: false }
                      },
                      scales: {
                        y: {
                          ticks: { color: '#aaa' },
                          grid: { color: '#333' },
                          beginAtZero: true,
                        },
                        x: {
                          ticks: { color: '#aaa' },
                          grid: { color: '#333' },
                        }
                      }
                    }}
                  />
                )}
              </>
            )}
          </div>
        </div>

        {/* Right: Category Breakdown */}
        <div style={{ ...styles.card, flex: 1 }}>
          <h3 style={styles.sectionTitle}>Category Breakdown</h3>
          <div style={styles.budgetList}>
            {expenseCategories.map(cat => (
              <div key={cat.category} style={styles.budgetItem}>
                <div style={styles.budgetHeader}>
                  <span>{cat.category}</span>
                  <span>₹{cat.totalAmount}</span>
                </div>
                <div style={styles.progressBarBg}>
                  <div 
                    style={{ 
                      ...styles.progressBarFill, 
                      width: `${Math.min((cat.totalAmount / totals.totalIncome) * 100, 100)}%` 
                    }} 
                  />
                </div>
                <p style={styles.tinyText}>{Math.round((cat.totalAmount / totals.totalIncome) * 100)}% of Income</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Section: Latest Expenses Table */}
      <div style={{ ...styles.card, marginTop: 20 }}>
        <h3 style={styles.sectionTitle}>Latest Expenses</h3>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left' }}>Description</th>
              <th style={{ textAlign: 'left' }}>Date</th>
              <th style={{ textAlign: 'right' }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {recentTxns.map(txn => (
              <tr key={txn.id} style={{ borderBottom: '1px solid #333' }}>
                <td style={{ padding: '12px 0' }}>{txn.description}</td>
                <td style={{ padding: '12px 0', color: '#aaa' }}>{txn.date}</td>
                <td style={{ padding: '12px 0', textAlign: 'right', color: txn.type === 'income' ? '#28a745' : '#ff4d4f' }}>
                  {txn.type === 'income' ? '+' : '-'} ₹{txn.amount}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// --- Styles (CSS-in-JS for simplicity) ---
const styles = {
  container: { padding: '20px', maxWidth: '1200px', margin: '0 auto' },
  header: { fontSize: '24px', marginBottom: '5px' },
  subHeader: { color: '#a0a0b0', marginBottom: '30px' },
  
  cardGrid: { display: 'flex', gap: '20px', marginBottom: '20px', flexWrap: 'wrap' },
  card: { background: '#27273e', borderRadius: '15px', padding: '20px', flex: 1, minWidth: '250px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)' },
  
  cardTitle: { margin: '0 0 10px 0', color: '#a0a0b0', fontSize: '14px' },
  cardRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  amount: { margin: 0, fontSize: '28px' },
  iconBox: { width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' },

  middleSection: { display: 'flex', gap: '20px', flexWrap: 'wrap' },
  sectionTitle: { marginTop: 0, marginBottom: '20px', fontSize: '18px' },

  // Chart Toggle Buttons
  chartButton: { padding: '8px 16px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px', transition: 'background 0.3s' },

  // Budget List Styles
  budgetList: { display: 'flex', flexDirection: 'column', gap: '15px' },
  budgetItem: { background: '#1f1f2e', padding: '10px', borderRadius: '10px' },
  budgetHeader: { display: 'flex', justifyContent: 'space-between', marginBottom: '5px', fontSize: '14px' },
  progressBarBg: { height: '6px', background: '#333', borderRadius: '3px', overflow: 'hidden' },
  progressBarFill: { height: '100%', background: '#40a9ff' },
  tinyText: { fontSize: '11px', color: '#666', marginTop: '4px' },

  table: { width: '100%', borderCollapse: 'collapse' }
};

export default DashboardPage;