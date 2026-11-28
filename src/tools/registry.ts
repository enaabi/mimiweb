import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import { ArrowLeftRight, type LucideIcon } from 'lucide-react';

// 대시보드 도구 목록. 새 도구는 여기에 한 줄 추가하면 사이드바와 홈 화면에 자동으로 나타난다.
export interface Tool {
  id: string;
  path: string;
  name: string;
  description: string;
  icon: LucideIcon;
  component: LazyExoticComponent<ComponentType>;
}

export const tools: Tool[] = [
  {
    id: 'fx',
    path: '/tools/fx',
    name: '환율 계산기',
    description: '금액 하나로 여러 나라 통화를 한 번에 변환하고 템플릿 그대로 복사해요.',
    icon: ArrowLeftRight,
    component: lazy(() => import('./fx/FxCalculator')),
  },
];
