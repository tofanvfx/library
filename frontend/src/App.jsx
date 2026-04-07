import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import AppShell from './components/layout/AppShell';
import Discover from './pages/Discover';
import Category from './pages/Category';
import Login from './pages/Login';
import MyRequests from './pages/MyRequests';
import MyLibrary from './pages/MyLibrary';
import Favourites from './pages/Favourites';
import Settings from './pages/Settings';
import AdminDashboard from './pages/AdminDashboard';
import ManageBooks from './pages/ManageBooks';
import ManageUsers from './pages/ManageUsers';
import AdminRequests from './pages/AdminRequests';
import useAuthStore from './stores/authStore';

function ProtectedRoute({ children }) {
  const { token } = useAuthStore();
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

function AdminRoute({ children }) {
  const { token, user } = useAuthStore();
  if (!token) return <Navigate to="/login" replace />;
  if (user?.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#1a1a2e',
            color: '#fff',
            fontSize: '13px',
            borderRadius: '10px',
          },
        }}
      />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<AppShell />}>
          <Route index element={<Discover />} />
          <Route path="category" element={<Category />} />
          <Route path="my-library" element={<ProtectedRoute><MyLibrary /></ProtectedRoute>} />
          <Route path="my-requests" element={<ProtectedRoute><MyRequests /></ProtectedRoute>} />
          <Route path="favourites" element={<ProtectedRoute><Favourites /></ProtectedRoute>} />
          <Route path="settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
          <Route path="admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="admin/books" element={<AdminRoute><ManageBooks /></AdminRoute>} />
          <Route path="admin/users" element={<AdminRoute><ManageUsers /></AdminRoute>} />
          <Route path="admin/requests" element={<AdminRoute><AdminRequests /></AdminRoute>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

// Login page uses the AppShell layout too
function LoginPage() {
  return (
    <div className="min-h-screen bg-surface">
      <Login />
    </div>
  );
}
