import axios from 'axios'

const API = axios.create({ baseURL: 'http://localhost:4000/api' })

// Add token to request headers if it exists
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export async function fetchExpenses(){
  const res = await API.get('/expenses')
  return res.data
}

export async function createExpense(payload){
  const res = await API.post('/expenses', payload)
  return res.data
}

export async function updateExpense(id,payload){
  const res = await API.put(`/expenses/${id}`, payload)
  return res.data
}

export async function deleteExpense(id){
  const res = await API.delete(`/expenses/${id}`)
  return res.data
}

export async function fetchAnalytics(params){
  // optional params: { frequency, type, startDate, endDate }
  const res = await API.get('/expenses/analytics', { params })
  return res.data
}
