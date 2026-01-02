import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Box, CssBaseline, Toolbar, CircularProgress } from '@mui/material'; // Added CircularProgress
import SideNav from './components/SideNav';
import CalendarPage from './pages/CalendarPage';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage'; // Import LoginPage
import RegisterPage from './pages/RegisterPage'; // Import RegisterPage
import ProtectedRoute from './components/ProtectedRoute'; // Import ProtectedRoute
import { useAuth } from './context/AuthContext'; // Import useAuth

const App: React.FC = () => {
  const { isAuthenticated, loading } = useAuth(); // Use auth context

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
      <Box sx={{ display: 'flex' }}>
        <CssBaseline />
        {isAuthenticated && <SideNav />} {/* Only show SideNav if authenticated */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            bgcolor: 'background.default',
            p: 3,
            ...(isAuthenticated && { ml: '240px' }) // Adjust margin if SideNav is present
          }}
        >
          {isAuthenticated && <Toolbar />} {/* Only show Toolbar if authenticated */}
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            {/* Protected routes */}
            <Route path="/" element={<ProtectedRoute><CalendarPage /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          </Routes>
        </Box>
      </Box>
  );
};

export default App;
