import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import ExpensesPage from './pages/ExpensesPage';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import { logout } from './api/authApi';

// Helper component for protected routes
const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
};

function App() {
  const token = localStorage.getItem('token');

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  return (
    <Router>
      {/* Main Container - Dark Theme Background */}
      <div style={{ display: 'flex', minHeight: '100vh', background: '#1f1f2e', color: '#fff' }}>
        
        {/* Sidebar Navigation (Only shows if logged in) */}
        {token && (
          <nav
            style={{
              width: '250px',
              background: '#27273e',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              borderRight: '1px solid #333'
            }}
          >
            <h3 style={{ marginBottom: '30px', color: '#6c63ff', textAlign: 'center' }}>EXPENSE MANAGER</h3>
            
            <NavLink
              to="/dashboard"
              style={({ isActive }) => ({
                color: isActive ? '#fff' : '#aaa',
                textDecoration: 'none',
                padding: '12px',
                borderRadius: '8px',
                background: isActive ? '#6c63ff' : 'transparent',
                fontWeight: isActive ? 'bold' : 'normal',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              })}
            >
              📊 Dashboard
            </NavLink>

            <NavLink
              to="/expenses"
              style={({ isActive }) => ({
                color: isActive ? '#fff' : '#aaa',
                textDecoration: 'none',
                padding: '12px',
                borderRadius: '8px',
                background: isActive ? '#6c63ff' : 'transparent',
                fontWeight: isActive ? 'bold' : 'normal',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              })}
            >
              💳 Transactions
            </NavLink>

            <button
              onClick={handleLogout}
              style={{
                marginTop: 'auto',
                background: 'transparent',
                border: '1px solid #ff4d4f',
                color: '#ff4d4f',
                padding: '10px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold',
                textAlign: 'center'
              }}
            >
              Logout
            </button>
          </nav>
        )}

        {/* Main Content Area */}
        <main style={{ flex: 1, padding: '20px', overflowY: 'auto' }}>
          <Routes>
            {/* Public Routes - Redirect to Dashboard if already logged in */}
            <Route path="/login" element={!token ? <LoginPage /> : <Navigate to="/dashboard" />} />
            <Route path="/signup" element={!token ? <SignupPage /> : <Navigate to="/dashboard" />} />

            {/* Protected Routes */}
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <DashboardPage />
                </PrivateRoute>
              }
            />

            <Route
              path="/expenses"
              element={
                <PrivateRoute>
                  <ExpensesPage />
                </PrivateRoute>
              }
            />

            {/* Default Catch-all */}
            <Route path="*" element={<Navigate to={token ? "/dashboard" : "/login"} />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;