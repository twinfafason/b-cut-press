# WITCUT — AI가 읽어주는 내 사진 한 줄

- **Live App**: https://witcut-press.vercel.app

설치 없이 브라우저에서 바로 실행되는 모바일 웹앱입니다.  
음식·카페·일상 사진 속 디테일을 AI가 포착해 **감성 에세이 · 미식·공간 비평 · 예능 드립** 3가지 모드와 **15종 유러피언 헤리티지·에디토리얼 템플릿(르네상스 골드·브리저튼 레이스·스테인드글라스·수도원 필사본·아틀리에 꾸뛰르 등) × 7종 컬러 테마(105가지 조합)**, 그리고 인스타·스레드용 본문 캡션까지 한 번에 완성합니다.

## 1. 로컬에서 AI 비전 테스트하기
1. 브라우저에서 앱을 엽니다.
2. 사진을 올린 뒤 우측 **`AI 맞춤`** 버튼을 누릅니다.
3. 로컬 환경에서는 API 키 입력창이 뜨며, Google AI Studio에서 발급받은 Gemini API 키(`AIza...`)를 입력하면 브라우저에 임시 저장되어 바로 테스트할 수 있습니다.

## 2. 무료 배포하기 (API 키 보안 포함)
이 저장소에는 **Vercel**과 **Cloudflare Pages** 둘 다 지원하는 서버리스 프록시가 포함되어 있어, 배포 시 API 키가 외부에 노출되지 않습니다.

### Vercel 배포
1. 저장소를 Vercel에 연결합니다.
2. Project Settings → Environment Variables에 `GEMINI_API_KEY`를 추가합니다.
3. 배포 완료! (`/api/drip` 자동 동작)

### Cloudflare Pages 배포
1. 저장소를 Cloudflare Pages에 연결합니다.
2. Settings → Environment variables에 `GEMINI_API_KEY`를 추가합니다.
3. 배포 완료! (`/functions/api/drip.js`가 `/api/drip`으로 자동 동작)
