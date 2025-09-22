import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Login from './features/auth/Login';
import Register from './features/auth/Register';
import ForgotPassword from './features/auth/ForgotPassword';
import ResetPassword from './features/auth/ResetPassword';
import { Audit } from './features/admin/Audit';
import Flags from './features/admin/Flags';
import Translations from './features/admin/Translations';
import Users from './features/admin/Users';
import ChangePassword from './features/auth/ChangePassword';
import Profile from './features/profile/Profile';
import Files from './features/files/Files';
import AppLayout from './components/AppLayout';
import ProtectedRoute from './components/ProtectedRoute';
import Landing from './features/landing/Landing';
import { I18nProvider } from './features/i18n/i18n.provider';
import Insights from './features/insights/Insights';

function App() {
  return (
    <I18nProvider>
      <BrowserRouter>
        <Toaster position="bottom-right" />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Landing />} />
            <Route path="files" element={<Files />} />
            <Route path="profile" element={<Profile />} />
            <Route path="change-password" element={<ChangePassword />} />
            <Route path="insights" element={<Insights />} />

            {/* Admin Routes */}
            <Route path="admin/users" element={<ProtectedRoute role="admin"><Users /></ProtectedRoute>} />
            <Route path="admin/flags" element={<ProtectedRoute role="admin"><Flags /></ProtectedRoute>} />
            <Route path="admin/audit" element={<ProtectedRoute role="admin"><Audit /></ProtectedRoute>} />
            <Route path="admin/translations" element={<ProtectedRoute role="admin"><Translations /></ProtectedRoute>} />
          </Route>
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </I18nProvider>
  );
}

export default App;