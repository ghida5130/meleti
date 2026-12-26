# 로컬 환경 변수

`.env.example`을 `.env.local`로 복사하고 실제 값을 입력합니다. `.env.local`은 Git에서 제외되며, 값을 수정한 뒤에는 개발 서버를 다시 시작해야 합니다.

| 변수 | 넣을 값 |
|---|---|
| `FIREBASE_PROJECT_ID` | Firebase 콘솔에서 발급한 서비스 계정 JSON의 `project_id` |
| `FIREBASE_CLIENT_EMAIL` | 같은 JSON의 `client_email` |
| `FIREBASE_PRIVATE_KEY` | 같은 JSON의 `private_key` (줄바꿈은 `\n`으로 입력 가능) |
| `FIREBASE_STORAGE_BUCKET` | Firebase 프로젝트의 스토리지 버킷 |
| `YES24_API_KEY` | YES24 Open API 키 |

위의 세 Firebase 인증 변수 대신 서비스 계정 JSON 전체를 `FIREBASE_SERVICE_ACCOUNT`에 넣을 수도 있습니다. 이 경우 JSON에 `project_id`, `client_email`, `private_key`가 모두 있어야 합니다.

## Firebase 콘솔 설정

- 로그인 세션은 Firestore `sessions` 컬렉션에 저장됩니다. 만료된 문서가 자동으로 지워지도록 `sessions` 컬렉션 그룹의 `expiresAt` 필드에 TTL 정책을 설정합니다. 서버는 TTL 삭제 여부와 관계없이 만료 시각을 직접 확인합니다.
- Firestore와 Storage 보안 규칙은 브라우저의 직접 접근을 모두 막습니다(`allow read, write: if false;`). 데이터는 서버의 Admin SDK로만 읽고 씁니다.
