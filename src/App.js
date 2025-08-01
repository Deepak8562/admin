import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

// Admin Pages
import {
  Dashboard,
  Users,
  UserDetail,
  Markets,
  MarketDetail,
  MarketEdit,
  Games,
  GameDetail,
  GameEdit,
  Transactions,
  Settings,
  HowToPlay,
  Charts
} from './pages/admin';

// Components
import AdminLayout from './components/layouts/AdminLayout';
import Login from './pages/admin/Login';
import NotFound from './components/NotFound';

// Context
import { AuthProvider } from './context/AuthContext';

// Theme
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#f5f5f5',
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            
            <Route path="/" element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="users" element={<Users />} />
              <Route path="users/:id" element={<UserDetail />} />
              <Route path="markets" element={<Markets />} />
              <Route path="markets/create" element={<MarketEdit />} />
              <Route path="markets/:id" element={<MarketDetail />} />
              <Route path="markets/:id/edit" element={<MarketEdit />} />
              <Route path="games" element={<Games />} />
              <Route path="games/create" element={<GameEdit />} />
              <Route path="games/:id" element={<GameDetail />} />
              <Route path="games/:id/edit" element={<GameEdit />} />
              <Route path="transactions" element={<Transactions />} />
              <Route path="settings" element={<Settings />} />
              <Route path="how-to-play" element={<HowToPlay />} />
              <Route path="charts" element={<Charts />} />
            </Route>
            
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;