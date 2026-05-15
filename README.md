# Weather — 서울 5일 예보

Apple Weather UI 스타일의 5일 예보 웹앱.
서울 25개 자치구를 드롭다운으로 선택하고, [WeatherAPI.com](https://www.weatherapi.com) 데이터를 받아 표시합니다.
HTML / CSS / Vanilla JavaScript로만 작성되었습니다 (외부 라이브러리 0).

## 주요 기능

- 서울시 25개 자치구 드롭다운 (키보드 ↑↓/Enter/Esc 지원)
- 현재 기온 hero + 5일 예보 카드
- 일자별 **최저/최고 기온, 강수량, 강수 확률**
- Apple Weather 스타일 **온도 범위 바** (5일 전체 범위 안에서 해당 일의 범위를 그라데이션으로 표시)
- 로딩 스켈레톤, 에러 메시지
- API 호출 실패 시 데모 데이터로 자동 폴백 (UI는 항상 정상 표시)
- 마지막 선택 자치구를 `localStorage`에 저장

## 파일 구조

```
.
├─ index.html       # 마크업
├─ style.css        # Apple Weather 스타일 (글래스모피즘 + 다크 그라데이션)
├─ script.js        # API 호출 / 정규화 / 렌더링 / 인터랙션
├─ config.js        # API 키 + 서울 25개 구 좌표
├─ .gitignore       # config.js 제외
└─ README.md
```

## 1. API 키 발급

1. <https://www.weatherapi.com/signup.aspx> 에서 가입 (무료)
2. 가입 후 [API Keys 페이지](https://www.weatherapi.com/my/) 에서 키 확인
3. 무료 플랜 한도
   - **1,000,000 calls / month**
   - 예보 **최대 3일** (5일 이상은 유료 플랜)

> 무료 플랜에서는 `days=5`로 요청해도 응답은 3일치만 옵니다. 화면도 자연스럽게 3장만 렌더링됩니다.

## 2. config.js 설정

```js
// config.js
const WEATHER_API_KEY = "여기에_발급받은_키";
const DEFAULT_DISTRICT = "광진구"; // 첫 진입 시 선택될 구
```

`config.js`는 `.gitignore`에 등록되어 있어 Git에 올라가지 않습니다.

> ⚠️ **주의:** 정적 사이트로 배포 시 키는 브라우저에서 결국 노출됩니다 (모든 클라이언트 사이드 키의 공통 한계). 운영 환경에서는 자체 서버에서 프록시하는 방식을 권장합니다.

## 3. 로컬 개발 서버

브라우저 보안 정책상 `file://` 경로에서는 `fetch`가 제한되므로 로컬 서버로 실행하세요.

### Live Server (VS Code, 권장)
1. [Live Server 확장](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) 설치
2. `index.html` 우클릭 → **Open with Live Server**

### Node.js
```bash
npx serve .
# 또는
npx http-server -p 5500 .
```

### Python
```bash
python -m http.server 5500
```

브라우저에서 `http://localhost:5500` 접속.

## API 응답 처리 흐름

```
WeatherAPI.com /v1/forecast.json
  ?key=...&q=lat,lon&days=5&lang=ko
        │
        ▼
 normalize() 에서 추출:
  - current : temp_c, condition (Hero 표시용)
  - days[]  : date, tempMax, tempMin, totalprecip_mm,
              daily_chance_of_rain, condition.code/text
        │
        ▼
 renderHero() / renderForecast() 가 DOM 그리기
```

WeatherAPI condition code → 아이콘 매핑은 [script.js](script.js)의 `iconForCode()` 함수에 정의되어 있습니다.

## 디자인

- **배경**: 하늘 → 심해 블루 라디얼+리니어 그라데이션, `background-attachment: fixed`
- **글래스 카드**: `backdrop-filter: blur(24px)`, `border-radius: 22px`, 반투명 화이트
- **타이포**: SF Pro / Pretendard / system-ui, 현재 기온은 96px weight 200
- **온도 범위 바**: `clip-path: inset()` 으로 그라데이션 슬라이스 (차가운 파랑 → 빨강)
- **아이콘**: 다중 색상 SVG (해 옐로우, 비 스카이블루, 구름 라이트그레이)

## 키보드 접근성

| 키 | 동작 |
| --- | --- |
| `Tab` | 위치 셀렉터로 포커스 |
| `Enter` / `Space` | 드롭다운 열기 |
| `↑` / `↓` | 항목 이동 |
| `Home` / `End` | 처음/마지막 항목 |
| `Enter` | 선택 |
| `Esc` | 드롭다운 닫기 |

## 브라우저 지원

- Chrome / Edge / Safari / Firefox 최신 버전
- `backdrop-filter` 미지원 브라우저에서는 글래스 효과 없이 일반 반투명으로 표시됩니다.
