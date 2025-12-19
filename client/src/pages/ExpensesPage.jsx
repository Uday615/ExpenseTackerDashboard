import React, { useEffect, useState } from 'react'
import { fetchExpenses, createExpense, deleteExpense } from '../api/expenseApi'

export default function ExpensesPage(){
  const [expenses, setExpenses] = useState([])
  const [loading, setLoading] = useState(false)
  
  const [formData, setFormData] = useState({
    amount: '',
    type: 'expense',
    category: '',
    description: '',
    date: new Date().toISOString().slice(0, 10)
  })

  const load = async () => {
    setLoading(true)
    try {
      const res = await fetchExpenses()
      if(res && res.success){
        setExpenses(res.data || [])
      }
    } catch(e) {
      console.error('Failed to fetch expenses:', e.message)
    }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'amount' ? parseFloat(value) || '' : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Only Amount and Description are required
    if (!formData.amount || !formData.description) {
      alert('Please fill in Amount and Description')
      return
    }

    try {
      const payload = { ...formData }
      await createExpense(payload)
      
      // Reset form
      setFormData({
        amount: '',
        type: 'expense',
        description: '',
        date: new Date().toISOString().slice(0, 10)
      })
      await load()
    } catch(e) {
      alert('Failed to add expense: ' + e.message)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      try {
        await deleteExpense(id)
        await load()
      } catch(e) {
        alert('Failed to delete expense: ' + e.message)
      }
    }
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <h2>Expenses</h2>
      
      <div style={{ background: '#fff', color: '#222', padding: '20px', borderRadius: '8px', marginBottom: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <h3>Add New Expense</h3>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '15px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Amount (₹) *</label>
            <input
              type="number"
              name="amount"
              placeholder="0.00"
              value={formData.amount}
              onChange={handleChange}
              step="0.01"
              required
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Type</label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Date</label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
            />
          </div>



          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Description *</label>
            <input
              type="text"
              name="description"
              placeholder="e.g., Lunch at restaurant"
              value={formData.description}
              onChange={handleChange}
              required
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
            />
          </div>

          <button
            type="submit"
            style={{ gridColumn: '1 / -1', padding: '10px 20px', background: '#1890ff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold' }}
          >
            Add Expense
          </button>
        </form>
      </div>

      <h3>Expense List</h3>
      {loading ? <p>Loading...</p> : (
        <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff', color: '#222', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <thead>
            <tr style={{ background: '#f5f5f5', borderBottom: '2px solid #ddd' }}>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', color: '#333' }}>#</th>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', color: '#333' }}>Date</th>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', color: '#333' }}>Amount</th>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', color: '#333' }}>Type</th>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', color: '#333' }}>Category</th>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', color: '#333' }}>Description</th>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', color: '#333' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {expenses.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: '20px', textAlign: 'center', color: '#999' }}>No expenses yet</td>
              </tr>
            ) : (
              expenses.map((e, idx) => (
                <tr key={e.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '12px' }}>{idx + 1}</td>
                  <td style={{ padding: '12px' }}>{e.date}</td>
                  <td style={{ padding: '12px' }}>₹{parseFloat(e.amount).toFixed(2)}</td>
                  <td style={{ padding: '12px' }}>{e.type}</td>
                  <td style={{ padding: '12px' }}>{e.category}</td>
                  <td style={{ padding: '12px' }}>{e.description || '-'}</td>
                  <td style={{ padding: '12px' }}>
                    <button
                      onClick={() => handleDelete(e.id)}
                      style={{
                        padding: '6px 12px',
                        background: '#ff4d4f',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: 'bold'
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  )
}