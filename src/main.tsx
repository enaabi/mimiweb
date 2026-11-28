import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import './styles/global.css';
import { App } from './App';

// 클릭재킹 방지: GitHub Pages는 X-Frame-Options 헤더를 줄 수 없으므로 iframe 안에서 열리면 렌더링하지 않는다.
if (window.top !== window.self) {
  document.body.textContent = '';
} else {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
