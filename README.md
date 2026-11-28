# mimi

유튜버용 작업 대시보드. React + Vite, GitHub Pages로 배포하고 Firebase(Auth + Firestore)로 로그인과 권한을 관리합니다.

- **로그인**: Google 계정만 사용할 수 있음 (비밀번호를 따로 저장하지 않고, Google 2단계 인증을 그대로 씀)
- **승인제**: 처음 로그인한 계정은 `승인 대기` 상태. 관리자가 승인해야 대시보드를 쓸 수 있음
- **관리자 페이지**: 계정 승인/차단, 관리자 지정/해제
- **도구**: 환율 계산기 (템플릿 일괄 변환, 전체 복사, 이미지 복사, PNG 저장, 템플릿 편집)

## 보안 구조

GitHub Pages는 정적 파일만 서빙하므로 **JS 코드 자체는 누구나 받아볼 수 있습니다.**
그래서 화면을 가리는 것만으로는 보안이 되지 않고, 진짜 보안 경계는 서버 쪽에 있습니다.

| 계층 | 하는 일 |
| --- | --- |
| `firestore.rules` | 서버에서 모든 데이터 접근을 검사. 기본 전부 거부. 본인 `role`/`status` 변경 불가, 관리자만 다른 사람 승인/차단 가능 |
| Firebase Auth 승인 도메인 | 등록된 도메인에서만 로그인 팝업 동작 |
| API 키 HTTP 리퍼러 제한 | 다른 사이트에서 이 프로젝트 키 사용 차단 |
| CSP (`vite.config.ts`) | 허용한 출처 외 스크립트/연결 차단 (XSS 피해 최소화) |
| 프레임 차단 (`main.tsx`) | iframe에 넣어 클릭을 유도하는 공격 차단 |

> 비밀로 지켜야 하는 데이터는 반드시 Firestore에 두고 규칙으로 보호하세요. 코드 안에 넣은 값은 공개됩니다.

## 처음 설정 (한 번만)

### 1. Firebase 프로젝트 만들기

1. <https://console.firebase.google.com> 에서 프로젝트 생성 (Google 애널리틱스는 꺼도 됨)
2. **빌드 > Authentication > 시작하기 > 로그인 방법 > Google** 사용 설정
3. **Authentication > 설정 > 승인된 도메인**에 `enaabi.github.io` 추가 (`localhost`는 기본 포함)
4. **빌드 > Firestore Database > 데이터베이스 만들기** (프로덕션 모드, 위치 `asia-northeast3 (서울)`)
5. **Firestore > 규칙** 탭에 [`firestore.rules`](firestore.rules) 내용을 그대로 붙여넣고 **게시**
6. **프로젝트 설정 > 내 앱 > 웹 앱 추가(</>)** 후 나오는 `firebaseConfig` 값을 [`src/firebase/config.ts`](src/firebase/config.ts)에 붙여넣기

### 2. API 키 제한 (권장)

[Google Cloud 콘솔 > API 및 서비스 > 사용자 인증 정보](https://console.cloud.google.com/apis/credentials)에서
`Browser key (auto created by Firebase)` 선택 → **애플리케이션 제한사항: 웹사이트** →
`https://enaabi.github.io/*`, `http://localhost:5173/*` 추가.

### 3. 첫 관리자 지정

1. 배포된 사이트에서 관리자로 쓸 Google 계정으로 로그인 → `승인 대기` 화면이 뜸
2. Firebase 콘솔 **Firestore > users** 에서 방금 생긴 문서를 열고
   `role` → `admin`, `status` → `active` 로 수정
3. 사이트가 자동으로 대시보드로 바뀜. 이후 다른 계정은 **관리자** 메뉴에서 승인

### 4. GitHub Pages 켜기

저장소 **Settings > Pages > Build and deployment > Source: GitHub Actions** 선택.
이후 `main` 브랜치에 push 할 때마다 자동 배포됩니다.

> 비공개(private) 저장소에서 Pages를 쓰려면 GitHub Pro 이상이 필요합니다. 무료 계정이면 저장소를 public으로 바꿔야 합니다.
> (코드가 공개돼도 위 보안 구조상 데이터는 규칙으로 보호됩니다.)

## 개발

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # dist/ 생성
```

### 새 도구 추가하기

1. `src/tools/<도구이름>/` 에 컴포넌트 작성 (`export default`)
2. [`src/tools/registry.ts`](src/tools/registry.ts) 의 `tools` 배열에 한 줄 추가 → 사이드바와 홈에 자동 표시
3. 도구가 사용자별 데이터를 저장해야 하면 `firestore.rules` 의 `settings` 허용 목록에 id 추가

## 환율 데이터

- 1순위 [ExchangeRate-API](https://www.exchangerate-api.com) (open access, 매일 갱신, 160+ 통화)
- 실패 시 [fawazahmed0/exchange-api](https://github.com/fawazahmed0/exchange-api) 로 자동 전환
- 중간시장(mid-market) 환율이며 XE와 같은 기준. 브라우저에 1시간 캐시

국기 이미지: [flag-icons](https://github.com/lipis/flag-icons) (MIT)
