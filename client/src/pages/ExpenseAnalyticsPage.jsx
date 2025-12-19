import React, { useEffect, useState } from 'react'
import { fetchAnalytics } from '../api/expenseApi'
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
} from 'chart.js'
import { Pie, Bar, Line } from 'react-chartjs-2'

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title
)

export default function ExpenseAnalyticsPage(){
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [data, setData] = useState({ totals: { totalTransactions:0, totalIncome:0, totalExpense:0 }, categories: [] })

  const load = async () => {
    setLoading(true)
    setError(null)
    try{
      const res = await fetchAnalytics()
      if(res && res.success){
        setData(res.data)
      }else{
        setError(res?.message || 'Failed to load analytics')
      }
    }catch(e){
      setError(e.message)
    }
    setLoading(false)
  }

  useEffect(()=>{ load() }, [])



  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <h2>Analytics</h2>
      <div style={{ display:'flex', gap:16, marginBottom:16 }}>
        <div style={{ flex:1, background:'#fff', padding:16, borderRadius:8, boxShadow:'0 2px 6px rgba(0,0,0,0.08)' }}>
          <div style={{ color:'#888', fontSize:12 }}>Transactions</div>
          <div style={{ fontSize:28, fontWeight:700 }}>{data.totals?.totalTransactions || 0}</div>
        </div>
        <div style={{ flex:1, background:'#fff', padding:16, borderRadius:8, boxShadow:'0 2px 6px rgba(0,0,0,0.08)' }}>
          <div style={{ color:'#888', fontSize:12 }}>Total Income</div>
          <div style={{ fontSize:22, fontWeight:700, color:'#52c41a' }}>₹{Number(data.totals?.totalIncome||0).toFixed(2)}</div>
        </div>
        <div style={{ flex:1, background:'#fff', padding:16, borderRadius:8, boxShadow:'0 2px 6px rgba(0,0,0,0.08)' }}>
          <div style={{ color:'#888', fontSize:12 }}>Total Expense</div>
          <div style={{ fontSize:22, fontWeight:700, color:'#ff4d4f' }}>₹{Number(data.totals?.totalExpense||0).toFixed(2)}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
        <div style={{
          background: '#fff',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.12), 0 4px 16px rgba(0,0,0,0.08)',
          transform: 'translateY(-2px)',
          transition: 'all 0.3s ease'
        }}>
          <Pie data={pieData} options={pieOptions} />
        </div>
        <div style={{
          background: '#fff',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.12), 0 4px 16px rgba(0,0,0,0.08)',
          transform: 'translateY(-2px)',
          transition: 'all 0.3s ease'
        }}>
          <Bar data={barData} options={barOptions} />
        </div>
      </div>

      <div style={{
        background: '#fff',
        padding: '20px',
        borderRadius: '12px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.12), 0 4px 16px rgba(0,0,0,0.08)',
        transform: 'translateY(-2px)',
        transition: 'all 0.3s ease',
        marginBottom: '20px'
      }}>
        <Line data={lineData} options={lineOptions} />
      </div>

    </div>
  )
}
