# 뭉냥 앱

Expo SDK 54와 TypeScript로 만든 이메일 로그인·회원가입 앱.

```sh
npm ci
npm run start
```

웹으로 실행하려면 `npm run web`을 사용한다. API 주소를 설정하기 전에는 화면 이동과 둘러보기를 확인할 수 있다.

백엔드를 연결하려면 `.env.example`을 `.env.local`로 복사하고 `EXPO_PUBLIC_API_URL`에 실행 중인 Spring Boot 서버 주소를 입력한 뒤 Expo를 다시 시작한다. 실제 기기에서는 해당 기기에서 접근 가능한 주소를 사용한다. 웹에서는 백엔드가 앱 출처에 대한 CORS를 허용해야 한다. 배포 환경에서 자격 증명을 전송할 때는 HTTPS 주소를 사용한다.

앱은 기존 `POST /api/users/signup`과 `POST /api/users/login`을 호출한다. 로그인 세션과 액세스 토큰은 실행 중 메모리에만 두며 앱 재시작이나 로그아웃 시 제거된다.

```sh
npm run typecheck
npx expo export --platform web
```
