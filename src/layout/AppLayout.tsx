import { Suspense, useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { House, LogOut, Menu, Shield, X } from 'lucide-react';
import { useAuth, useProfile } from '../auth/AuthProvider';
import { tools } from '../tools/registry';
import { BrandMark } from '../components/BrandMark';
import { Avatar } from '../components/Avatar';

export function AppLayout() {
  const { signOut } = useAuth();
  const profile = useProfile();
  const location = useLocation();
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => setNavOpen(false), [location.pathname]);

  const navClass = ({ isActive }: { isActive: boolean }) => `nav-item ${isActive ? 'nav-item-active' : ''}`;

  return (
    <div className="app-shell">
      <header className="mobile-bar">
        <button className="icon-btn" onClick={() => setNavOpen(true)} aria-label="메뉴 열기">
          <Menu size={20} />
        </button>
        <div className="brand">
          <BrandMark size={26} />
          <span>mimi</span>
        </div>
        <span style={{ width: 36 }} />
      </header>

      <div className={`nav-scrim ${navOpen ? 'nav-scrim-visible' : ''}`} onClick={() => setNavOpen(false)} />

      <aside className={`sidebar ${navOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-head">
          <div className="brand">
            <BrandMark size={30} />
            <span>mimi</span>
          </div>
          <button className="icon-btn sidebar-close" onClick={() => setNavOpen(false)} aria-label="메뉴 닫기">
            <X size={18} />
          </button>
        </div>

        <nav className="nav">
          <NavLink to="/" end className={navClass}>
            <House size={18} />
            <span>홈</span>
          </NavLink>

          <p className="nav-section">도구</p>
          {tools.map((t) => (
            <NavLink key={t.id} to={t.path} className={navClass}>
              <t.icon size={18} />
              <span>{t.name}</span>
            </NavLink>
          ))}

          {profile.role === 'admin' && (
            <>
              <p className="nav-section">관리</p>
              <NavLink to="/admin" className={navClass}>
                <Shield size={18} />
                <span>관리자</span>
              </NavLink>
            </>
          )}
        </nav>

        <div className="sidebar-foot">
          <div className="me">
            <Avatar name={profile.displayName || profile.email} src={profile.photoURL} size={34} />
            <div className="me-text">
              <span className="me-name">{profile.displayName || '사용자'}</span>
              <span className="me-email">{profile.email}</span>
            </div>
          </div>
          <button className="icon-btn" onClick={() => void signOut()} aria-label="로그아웃" title="로그아웃">
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <main className="content">
        <Suspense
          fallback={
            <div className="content-loader">
              <span className="spinner" />
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}
