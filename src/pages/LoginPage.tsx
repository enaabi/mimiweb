import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../auth/AuthProvider';
import { isFirebaseConfigured } from '../firebase';
import { BrandMark } from '../components/BrandMark';
import { OceanBackdrop } from '../components/OceanBackdrop';
import { FullscreenLoader } from '../components/FullscreenLoader';

const AUTH_ERRORS: Record<string, string> = {
  'auth/popup-blocked': '팝업이 차단되었어요. 브라우저에서 팝업을 허용한 뒤 다시 시도해 주세요.',
  'auth/unauthorized-domain': '이 도메인은 로그인이 허용되지 않았어요. 관리자에게 문의해 주세요.',
  'auth/network-request-failed': '네트워크 연결을 확인해 주세요.',
  'auth/too-many-requests': '시도가 너무 많아요. 잠시 후 다시 시도해 주세요.',
};

export function LoginPage() {
  const { state, signIn } = useAuth();
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (state.phase === 'loading') return <FullscreenLoader />;
  if (state.phase === 'signedIn') {
    const from = (location.state as { from?: string } | null)?.from;
    return <Navigate to={from && from.startsWith('/') ? from : '/'} replace />;
  }

  const handleSignIn = async () => {
    setBusy(true);
    setError(null);
    try {
      await signIn();
    } catch (e) {
      const code = (e as { code?: string }).code ?? '';
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        setError(AUTH_ERRORS[code] ?? '로그인에 실패했어요. 잠시 후 다시 시도해 주세요.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-screen">
      <OceanBackdrop />
      <main className="auth-card">
        <BrandMark size={56} />
        <h1 className="auth-title">mimi</h1>
        <p className="auth-subtitle">크리에이터를 위한 작업 대시보드</p>

        {isFirebaseConfigured ? (
          <button className="btn-google" onClick={handleSignIn} disabled={busy}>
            {busy ? <span className="spinner spinner-sm" /> : <GoogleLogo />}
            <span>Google 계정으로 계속하기</span>
          </button>
        ) : (
          <div className="notice notice-warn">
            로그인 서버(Firebase)가 아직 연결되지 않았어요.
            <br />
            <code>src/firebase/config.ts</code> 를 설정해 주세요.
          </div>
        )}

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        <p className="auth-foot">
          <ShieldCheck size={14} />
          승인된 계정만 이용할 수 있어요
        </p>
      </main>
    </div>
  );
}

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
