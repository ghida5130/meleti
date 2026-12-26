# 로컬 환경 변수

`.env.example`을 `.env.local`로 복사하고 실제 값을 입력합니다. `.env.local`은 Git에서 제외되며, 값을 수정한 뒤에는 개발 서버를 다시 시작해야 합니다.

| 변수 | 넣을 값 |
|---|---|
| `FIREBASE_PROJECT_ID` | Firebase 콘솔에서 발급한 서비스 계정 JSON의 `project_id` |
| `FIREBASE_CLIENT_EMAIL` | 같은 JSON의 `client_email` |
| `FIREBASE_PRIVATE_KEY` | 같은 JSON의 `private_key` (줄바꿈은 `\n`으로 입력 가능) |
| `FIREBASE_STORAGE_BUCKET` | Firebase 프로젝트의 스토리지 버킷 |
| `YES24_API_KEY` | YES24 Open API 키 |
| `KAKAO_REST_API_KEY` | 카카오 디벨로퍼스 앱의 REST API 키 |
| `KAKAO_CLIENT_SECRET` | 위 REST API 키의 클라이언트 시크릿 |
| `KAKAO_ADMIN_KEY` | 같은 앱의 어드민 키 (탈퇴할 때 카카오 연결 끊기에만 사용) |

위의 세 Firebase 인증 변수 대신 서비스 계정 JSON 전체를 `FIREBASE_SERVICE_ACCOUNT`에 넣을 수도 있습니다. 이 경우 JSON에 `project_id`, `client_email`, `private_key`가 모두 있어야 합니다.

## 카카오 디벨로퍼스 설정

세 키는 모두 서버에서만 사용하므로 이름에 `NEXT_PUBLIC_`을 붙이지 않습니다. 배포 환경에는 Vercel 프로젝트의 환경 변수에 같은 이름으로 넣고 다시 배포합니다.

1. [카카오 디벨로퍼스](https://developers.kakao.com/console/app)에서 앱을 만듭니다.
2. **카카오 로그인 > 사용 설정**에서 상태를 ON으로 바꿉니다.
3. **앱 > 플랫폼 키 > REST API 키**의 수정 화면에서 카카오 로그인 리다이렉트 URI 두 개를 등록합니다.
   - `http://localhost:3000/api/auth/kakao/callback`
   - `https://meleti-sigma.vercel.app/api/auth/kakao/callback`
4. 같은 화면의 **보안 > 클라이언트 시크릿**이 켜져 있는지 확인하고 값을 복사합니다.
5. **앱 > 어드민 키**에서 어드민 키를 복사합니다.

회원번호만 사용하므로 닉네임, 이메일 등의 동의항목은 설정하지 않습니다. 메뉴 이름은 2026년 12월 문서 기준이며 바뀔 수 있습니다.

## Firebase 콘솔 설정

- 로그인 세션은 Firestore `sessions` 컬렉션에 저장됩니다. 만료된 문서가 자동으로 지워지도록 `sessions` 컬렉션 그룹의 `expiresAt` 필드에 TTL 정책을 설정합니다. 서버는 TTL 삭제 여부와 관계없이 만료 시각을 직접 확인합니다.
- Firestore와 Storage 보안 규칙은 브라우저의 직접 접근을 모두 막습니다(`allow read, write: if false;`). 데이터는 서버의 Admin SDK로만 읽고 씁니다.
