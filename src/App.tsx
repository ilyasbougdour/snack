import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DatabaseProvider } from './contexts/DatabaseContext';

import Login from './pages/Login';
import SnackDashboard from './pages/SnackDashboard';
import LivreurDashboard from './pages/LivreurDashboard';
import AdminDashboard from './pages/AdminDashboard';

// Helper component for protected routes
const ProtectedRoute = ({ children, allowedRole }: { children: React.ReactNode, allowedRole: string }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== allowedRole) return <Navigate to={`/${user.role}`} replace />;
  return <>{children}</>;
};

function AppRoutes() {
  const { user } = useAuth();
  
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={user ? <Navigate to={`/${user.role}`} replace /> : <Login />} />
      
      {/* Main Routes */}
      <Route path="/snack/*" element={
        <ProtectedRoute allowedRole="snack">
          <SnackDashboard />
        </ProtectedRoute>
      } />
      
      <Route path="/livreur/*" element={
        <ProtectedRoute allowedRole="livreur">
          <LivreurDashboard />
        </ProtectedRoute>
      } />

      <Route path="/admin/*" element={
        <ProtectedRoute allowedRole="admin">
          <AdminDashboard />
        </ProtectedRoute>
      } />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <DatabaseProvider>
          <AppRoutes />
        </DatabaseProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
