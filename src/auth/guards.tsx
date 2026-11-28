import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './AuthProvider';
import { FullscreenLoader } from '../components/FullscreenLoader';
import { AccessStatusPage } from '../pages/AccessStatusPage';

// 화면 가드는 UX용이다. 실제 데이터 접근은 firestore.rules 가 서버에서 막는다.

export function ActiveRoute() {
  const { state } = useAuth();
  const location = useLocation();

  if (state.phase === 'loading') return <FullscreenLoader />;
  if (state.phase === 'signedOut') return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (state.error) return <AccessStatusPage kind="error" detail={state.error} />;
  if (!state.profile) return <FullscreenLoader />;
  if (state.profile.status === 'pending') return <AccessStatusPage kind="pending" />;
  if (state.profile.status !== 'active') return <AccessStatusPage kind="blocked" />;
  return <Outlet />;
}

export function AdminRoute() {
  const { state } = useAuth();
  if (state.phase !== 'signedIn' || state.profile?.role !== 'admin') return <Navigate to="/" replace />;
  return <Outlet />;
}
