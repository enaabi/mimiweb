import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useProfile } from '../auth/AuthProvider';
import { tools } from '../tools/registry';

function greeting() {
  const h = new Date().getHours();
  if (h < 6) return '늦은 밤이에요';
  if (h < 12) return '좋은 아침이에요';
  if (h < 18) return '좋은 오후예요';
  return '좋은 저녁이에요';
}

export function HomePage() {
  const profile = useProfile();
  const name = profile.displayName?.split(' ')[0] || '';

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-shine" aria-hidden="true" />
        <p className="hero-eyebrow">{greeting()}</p>
        <h1 className="hero-title">{name ? `${name}님, 오늘도 반가워요` : '오늘도 반가워요'}</h1>
        <p className="hero-sub">필요한 도구를 골라 바로 시작하세요.</p>
      </section>

      <h2 className="section-title">도구</h2>
      <div className="tool-grid">
        {tools.map((t) => (
          <Link key={t.id} to={t.path} className="tool-card">
            <span className="tool-icon">
              <t.icon size={22} />
            </span>
            <span className="tool-body">
              <span className="tool-name">{t.name}</span>
              <span className="tool-desc">{t.description}</span>
            </span>
            <ChevronRight className="tool-chevron" size={18} />
          </Link>
        ))}
        <div className="tool-card tool-card-placeholder">
          <span className="tool-body">
            <span className="tool-name">새 도구가 곧 추가돼요</span>
            <span className="tool-desc">필요한 기능이 생기면 여기에 차곡차곡 쌓여요.</span>
          </span>
        </div>
      </div>
    </div>
  );
}
