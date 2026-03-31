import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import useTheme from './hooks/useTheme';
import ProtectedRoute from './routes/ProtectedRoute';
import AuthPage from './pages/auth/AuthPage';
import HomePage from './pages/dashboard/HomePage';
import ItemDetailPage from './pages/item/ItemDetailPage';
import AddItemPage from './pages/item/AddItemPage';

const App = () => {
  useTheme();

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'var(--bg-surface)',
            color: 'var(--text-primary)',
            border: '0.5px solid var(--border)',
            fontSize: '13px',
          },
        }}
      />

      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/" element={<HomePage />} />
        <Route path="/items/:id" element={<ItemDetailPage />} />
        <Route
          path="/items/new"
          element={
            <ProtectedRoute>
              <AddItemPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;