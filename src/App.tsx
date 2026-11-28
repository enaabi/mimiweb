import { HashRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth/AuthProvider';
import { ActiveRoute, AdminRoute } from './auth/guards';
import { ToastProvider } from './components/Toast';
import { AppLayout } from './layout/AppLayout';
import { LoginPage } from './pages/LoginPage';
import { HomePage } from './pages/HomePage';
import { AdminPage } from './pages/AdminPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { tools } from './tools/registry';

// GitHub Pages는 SPA 경로 fallback이 없어서 HashRouter를 쓴다 (새로고침 시 404 방지).
export function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <HashRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<ActiveRoute />}>
              <Route element={<AppLayout />}>
                <Route index element={<HomePage />} />
                {tools.map((t) => (
                  <Route key={t.id} path={t.path} element={<t.component />} />
                ))}
                <Route element={<AdminRoute />}>
                  <Route path="/admin" element={<AdminPage />} />
                </Route>
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Route>
          </Routes>
        </HashRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
