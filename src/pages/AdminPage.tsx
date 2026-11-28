import { useEffect, useMemo, useState } from 'react';
import { collection, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc, type Timestamp } from 'firebase/firestore';
import { Search } from 'lucide-react';
import { firebase } from '../firebase';
import { useProfile, type Role, type Status, type UserProfile } from '../auth/AuthProvider';
import { Avatar } from '../components/Avatar';
import { useToast } from '../components/Toast';

type Filter = 'all' | Status;

const STATUS_LABEL: Record<Status, string> = { pending: '승인 대기', active: '승인됨', blocked: '차단됨' };
const ROLE_LABEL: Record<Role, string> = { admin: '관리자', user: '사용자' };

function formatDate(ts?: Timestamp) {
  if (!ts) return '—';
  return ts.toDate().toLocaleString('ko-KR', { dateStyle: 'medium', timeStyle: 'short' });
}

export function AdminPage() {
  const me = useProfile();
  const toast = useToast();
  const [users, setUsers] = useState<UserProfile[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const { db } = firebase();
    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    return onSnapshot(
      q,
      (snap) => setUsers(snap.docs.map((d) => ({ uid: d.id, ...(d.data() as Omit<UserProfile, 'uid'>) }))),
      (e) => setError(e.code),
    );
  }, []);

  const counts = useMemo(() => {
    const c = { all: 0, pending: 0, active: 0, blocked: 0 };
    users?.forEach((u) => {
      c.all++;
      c[u.status]++;
    });
    return c;
  }, [users]);

  const visible = useMemo(() => {
    const s = search.trim().toLowerCase();
    return (users ?? []).filter(
      (u) =>
        (filter === 'all' || u.status === filter) &&
        (!s || u.email.toLowerCase().includes(s) || u.displayName.toLowerCase().includes(s)),
    );
  }, [users, filter, search]);

  const update = async (u: UserProfile, patch: { status?: Status; role?: Role }, confirmMsg?: string) => {
    if (u.uid === me.uid) return;
    if (confirmMsg && !window.confirm(confirmMsg)) return;
    setBusyId(u.uid);
    try {
      await updateDoc(doc(firebase().db, 'users', u.uid), {
        ...patch,
        updatedAt: serverTimestamp(),
        updatedBy: me.uid,
      });
      toast('변경했어요');
    } catch (e) {
      window.alert(`변경하지 못했어요 (${(e as { code?: string }).code ?? 'unknown'})`);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1 className="page-title">관리자</h1>
          <p className="page-sub">대시보드에 접근할 수 있는 계정을 관리해요.</p>
        </div>
      </header>

      <div className="toolbar">
        <div className="segmented" role="tablist">
          {(['all', 'pending', 'active', 'blocked'] as Filter[]).map((f) => (
            <button
              key={f}
              role="tab"
              aria-selected={filter === f}
              className={`segment ${filter === f ? 'segment-active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f === 'all' ? '전체' : STATUS_LABEL[f]}
              <span className="segment-count">{counts[f]}</span>
            </button>
          ))}
        </div>
        <label className="search">
          <Search size={16} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="이름 또는 이메일 검색"
            maxLength={100}
          />
        </label>
      </div>

      <div className="card">
        {error && <div className="notice notice-warn">사용자 목록을 불러오지 못했어요 ({error})</div>}
        {!users && !error && (
          <div className="card-empty">
            <span className="spinner" />
          </div>
        )}
        {users && visible.length === 0 && <div className="card-empty">해당하는 계정이 없어요.</div>}

        <ul className="user-list">
          {visible.map((u) => {
            const isMe = u.uid === me.uid;
            const busy = busyId === u.uid;
            return (
              <li key={u.uid} className="user-row">
                <Avatar name={u.displayName || u.email} src={u.photoURL} size={40} />
                <div className="user-main">
                  <div className="user-name">
                    {u.displayName || '이름 없음'}
                    {isMe && <span className="badge badge-me">나</span>}
                  </div>
                  <div className="user-email">{u.email}</div>
                  <div className="user-meta">
                    가입 {formatDate(u.createdAt)} · 최근 로그인 {formatDate(u.lastLoginAt)}
                  </div>
                </div>
                <div className="user-badges">
                  <span className={`badge badge-${u.status}`}>{STATUS_LABEL[u.status]}</span>
                  <span className={`badge ${u.role === 'admin' ? 'badge-admin' : 'badge-plain'}`}>
                    {ROLE_LABEL[u.role]}
                  </span>
                </div>
                <div className="user-actions">
                  {isMe ? (
                    <span className="muted-sm">본인 계정은 변경할 수 없어요</span>
                  ) : (
                    <>
                      {u.status !== 'active' && (
                        <button className="btn btn-primary btn-sm" disabled={busy} onClick={() => update(u, { status: 'active' })}>
                          승인
                        </button>
                      )}
                      {u.status !== 'blocked' && (
                        <button
                          className="btn btn-ghost-danger btn-sm"
                          disabled={busy}
                          onClick={() => update(u, { status: 'blocked' }, `${u.email} 계정을 차단할까요?`)}
                        >
                          차단
                        </button>
                      )}
                      <button
                        className="btn btn-secondary btn-sm"
                        disabled={busy}
                        onClick={() =>
                          u.role === 'admin'
                            ? update(u, { role: 'user' }, `${u.email} 의 관리자 권한을 해제할까요?`)
                            : update(u, { role: 'admin' }, `${u.email} 에게 관리자 권한을 줄까요?\n모든 계정을 승인·차단할 수 있게 됩니다.`)
                        }
                      >
                        {u.role === 'admin' ? '관리자 해제' : '관리자 지정'}
                      </button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
