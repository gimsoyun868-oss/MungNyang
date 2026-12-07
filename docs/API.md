# 뭉냥 인증 API

## 회원가입

`POST /api/users/signup`에 `Content-Type: application/json`으로 `email`, `password`, `nickname`을 보낸다. 이메일 형식, 비밀번호 8~30자, 닉네임 2~20자를 검증한다. 이메일과 닉네임은 각각 중복을 검사하며 DB에도 고유 제약이 있다.

`UserService`는 비밀번호를 BCrypt로 해시한 뒤 `UserRepository`를 통해 `users` 테이블에 저장한다. 가입 성공 시 `201 Created`와 `id`, `email`, `nickname`을 반환한다.

## 로그인

`POST /api/users/login`에 `Content-Type: application/json`으로 `email`과 `password`를 보낸다. `UserService`는 이메일로 계정을 조회하고 BCrypt의 `matches`로 입력값과 저장된 해시를 비교한다. 계정이 없거나 비밀번호가 다르면 서비스에서 동일한 메시지로 예외를 던진다. 이 예외를 `401 Unauthorized`로 변환하는 처리는 현재 구현에 없다.

성공 시 `200 OK`와 `id`, `email`, `nickname`, `accessToken`을 반환한다. `JwtProvider`는 사용자 ID를 JWT의 `sub`에 담고 `email`, 발급 시각(`iat`), 24시간 뒤 만료 시각(`exp`)을 추가한다. 서버의 서명 키로 서명하며, 현재 키는 소스 코드에 하드코딩되어 있다. 회원가입과 로그인 응답에 비밀번호나 해시는 포함되지 않는다.

## 로그인 이후 요청

`JwtProvider`에는 JWT 서명과 만료를 확인하는 파싱 코드가 있다. 현재 `SecurityConfig`는 모든 요청을 허용하며, `Authorization: Bearer <token>`을 읽고 검증하는 필터는 연결되어 있지 않다. 예를 들어 반려동물 목록 API는 인증된 사용자 대신 요청의 `userId`를 사용한다.

현재 서버에는 리프레시 토큰, 재발급, 로그아웃에 따른 토큰 폐기 흐름이 없다. 앱에서 토큰을 저장하거나 전송하는 방식은 이 체크아웃에서 확인할 수 없다.

## 구현 위치

- [UserController](../backend/src/main/java/com/mungnyang/backend/user/controller/UserController.java)
- [UserService](../backend/src/main/java/com/mungnyang/backend/user/service/UserService.java)
- [User](../backend/src/main/java/com/mungnyang/backend/user/entity/User.java)
- [JwtProvider](../backend/src/main/java/com/mungnyang/backend/global/config/JwtProvider.java)
- [SecurityConfig](../backend/src/main/java/com/mungnyang/backend/global/config/SecurityConfig.java)
- [PetController](../backend/src/main/java/com/mungnyang/backend/pet/controller/PetController.java)
