// frontend/src/App.tsx

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import PrivateRoute from './components/PrivateRoute';
import { AppProvider } from './context/AppProvider';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';

const App: React.FC = () => {
  return (
    <AppProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route
            path="/admin"
            element={
              <PrivateRoute role="Admin">
                <AdminDashboard />
              </PrivateRoute>
            }
          >
            <Route index element={<Navigate to="/admin/profil" replace />} />
            <Route path="profil" element={<AdminDashboard />} />
            <Route path="costumele-mele" element={<AdminDashboard />} />
            <Route path="imprumuta" element={<AdminDashboard />} />
            <Route path="preda" element={<AdminDashboard />} />
            <Route path="imprumuturi" element={<AdminDashboard />} />
            <Route path="magazie" element={<AdminDashboard />} />
            <Route path="users" element={<AdminDashboard />} />
          </Route>
          <Route
            path="/utilizator"
            element={
              <PrivateRoute role="User">
                <UserDashboard />
              </PrivateRoute>
            }
          >
            <Route index element={<Navigate to="/utilizator/profil" replace />} />
            <Route path="profil" element={<UserDashboard />} />
            <Route path="costumele-mele" element={<UserDashboard />} />
            <Route path="magazie-costume" element={<UserDashboard />} />
          </Route>
        </Routes>
      </Router>
    </AppProvider>
  );
};

export default App;
