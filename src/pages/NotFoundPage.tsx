import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="page page-center">
      <p className="hero-eyebrow">404</p>
      <h1 className="page-title">페이지를 찾을 수 없어요</h1>
      <Link to="/" className="btn btn-secondary">
        홈으로
      </Link>
    </div>
  );
}
