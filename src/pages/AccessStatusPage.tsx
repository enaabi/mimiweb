import { Clock, ShieldAlert, TriangleAlert } from 'lucide-react';
import { useAuth } from '../auth/AuthProvider';
import { OceanBackdrop } from '../components/OceanBackdrop';

const CONTENT = {
  pending: {
    icon: Clock,
    title: '승인을 기다리고 있어요',
    body: '관리자가 계정을 승인하면 바로 이용할 수 있어요. 승인되면 이 화면이 자동으로 바뀝니다.',
  },
  blocked: {
    icon: ShieldAlert,
    title: '접근이 제한된 계정이에요',
    body: '이 계정은 대시보드를 이용할 수 없어요. 필요하다면 관리자에게 문의해 주세요.',
  },
  error: {
    icon: TriangleAlert,
    title: '계정 정보를 불러오지 못했어요',
    body: '잠시 후 다시 시도해 주세요. 문제가 계속되면 관리자에게 아래 코드를 알려주세요.',
  },
};

export function AccessStatusPage({ kind, detail }: { kind: keyof typeof CONTENT; detail?: string }) {
  const { state, signOut } = useAuth();
  const { icon: Icon, title, body } = CONTENT[kind];
  const email = state.phase === 'signedIn' ? state.user.email : null;

  return (
    <div className="auth-screen">
      <OceanBackdrop />
      <main className="auth-card">
        <div className={`status-icon status-icon-${kind}`}>
          <Icon size={26} />
        </div>
        <h1 className="auth-title auth-title-sm">{title}</h1>
        <p className="auth-subtitle">{body}</p>
        {detail && <code className="status-code">{detail}</code>}
        {email && <p className="status-email">{email}</p>}
        <button className="btn btn-secondary btn-block" onClick={() => void signOut()}>
          다른 계정으로 로그인
        </button>
      </main>
    </div>
  );
}
