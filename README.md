# B-CUT PRESS — 망한 사진 심폐소생소

설치 없이 브라우저에서 바로 실행되는 모바일 웹앱입니다.

## 1. 로컬에서 AI 비전 테스트하기
1. 브라우저에서 앱을 엽니다.
2. 사진을 올린 뒤 우측 **`AI 맞춤`** 버튼을 누릅니다.
3. 로컬 환경에서는 API 키 입력창이 뜨며, Google AI Studio에서 발급받은 Gemini API 키(`AIza...`)를 입력하면 브라우저에 임시 저장되어 바로 테스트할 수 있습니다.

## 2. 무료 배포하기 (API 키 보안 포함)
이 폴더(`b-cut-app`)에는 **Vercel**과 **Cloudflare Pages** 둘 다 지원하는 서버리스 프록시가 포함되어 있어, 배포 시 API 키가 외부에 노출되지 않습니다.

### Vercel 배포
1. `b-cut-app` 폴더를 Vercel에 업로드/연결합니다.
2. Project Settings → Environment Variables에 `GEMINI_API_KEY`를 추가합니다.
3. 배포 완료! (`/api/drip` 자동 동작)

### Cloudflare Pages 배포
1. `b-cut-app` 폴더를 Cloudflare Pages에 업로드/연결합니다.
2. Settings → Environment variables에 `GEMINI_API_KEY`를 추가합니다.
3. 배포 완료! (`/functions/api/drip.js`가 `/api/drip`으로 자동 동작)
