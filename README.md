# 우화의 숲 — 이솝우화 기반 진로 상담용 성향 탐색

## 1. 바로 시작하기

ZIP 압축을 해제한 뒤 **index.html**을 더블 클릭하세요. 별도 설치 없이 검사, 결과, 회차 비교, 도감, 참고문헌, 설정 화면을 사용할 수 있습니다. 로컬 파일 모드에서는 브라우저마다 `file:` URL의 저장 방식이 다를 수 있어 `index.html` 하나 안에서 메뉴 이동을 처리합니다. 저장소가 차단된 경우 임시 메모리만 사용하며 새로고침 시 기록이 사라집니다.

안정적인 기록 보관 테스트는 로컬 HTTP 서버 또는 GitHub Pages를 사용하세요. 예를 들어 Python이 설치되어 있다면 이 폴더에서 `python -m http.server 8000` 실행 후 `http://localhost:8000`을 열면 됩니다. 직접 파일로 연 기록, localhost 기록, GitHub Pages 기록은 자동 공유되지 않으므로 회차 비교 화면에서 JSON 백업을 내려받아 가져오세요.

## 2. 기능과 파일 구조

```text
index.html                 메인 페이지 / 직접 실행 진입점
sub/
  quiz.html                24문항 검사
  result.html              유형, 우화 캐릭터, 지표, 강점, 직업 탐색, 상담 질문
  history.html             상담 ID별 기록, 두 회차 비교, 삭제, JSON 백업·가져오기
  types.html               16개 캐릭터 도감
  references.html          참고문헌 및 독자적 설계 내역
  settings.html            저장소 상태, Supabase 인증 및 수동 동기화
css/style.css              색상, 나눔고딕, 레이아웃, 반응형, 인쇄
js/data.js                 문항/캐릭터/상담 질문/탐색 분야 수정
js/storage.js              채점·기록 저장·검증·백업 병합
js/app.js                  화면 표시 및 사용자 상호작용
js/supabase-config.js      데이터베이스 연결 설정 (기본 OFF)
js/cloud.js                Supabase 인증 및 데이터 접근
sql/schema.sql             DB 테이블·인덱스·RLS 접근 정책
img/forest-fables.png      메인 화면 AI 생성 삽화
```

모든 소스에 수정 위치와 주요 로직을 설명하는 한국어 주석을 넣었습니다. 레이아웃과 내용이 여러 화면에서 중복되지 않도록 공통 JS를 사용합니다. 각 하위 HTML 파일은 GitHub Pages에서 직접 접근할 수 있습니다.

## 3. 수정 방법

- 주색 변경: `css/style.css`의 `--dark`(다크그린), `--royal`(로열그린)을 수정합니다.
- 서체: 나눔고딕은 Google Fonts에서 불러오며 로컬에 설치된 나눔고딕을 우선 사용합니다. 인터넷 연결과 설치 서체가 모두 없는 경우 맑은 고딕 등 시스템 서체로 대체됩니다.
- 질문/답변: `js/data.js`의 `questions`를 수정합니다. 지표별 6문항으로 균형을 유지하세요. 문항이나 채점 방식을 변경하면 `version`, 저장 검증 및 SQL 제약도 함께 갱신하고 기존 기록과의 비교 정책을 정하세요.
- 결과/직업 탐색 예시: `js/data.js`의 `types`를 수정하세요. 각 코드의 배열 순서는 캐릭터, 이모지, 제목, 우화명, 우화 비유, 성향 설명, 강점, 탐색 분야, 상담 질문 2개입니다.
- 페이지 콘텐츠/메뉴: `js/app.js`의 `renderHome`, `renderQuiz`, `renderResult`, `renderHistory`, `renderTypes`, `renderReferences`, `renderSettings`, `renderNav` 함수에 있습니다.
- 메인 이미지: `img/forest-fables.png`를 교체하거나 `renderHome`의 이미지 파일명을 변경하세요.

## 4. GitHub Pages에 등록하기

1. GitHub에서 저장소를 만들고 압축을 푼 파일 및 폴더 전체를 저장소 루트에 업로드합니다. `index.html`이 루트에 있어야 합니다. ZIP 자체를 업로드하는 것이 아닙니다.
2. 저장소의 Settings > Pages > Build and deployment에서 Deploy from a branch를 선택합니다.
3. `main` 브랜치(또는 실제 업로드 브랜치), `/(root)`를 선택하여 저장합니다.
4. 배포 완료 후 Pages 화면에 표시된 주소로 접속합니다. 상대 경로를 사용하므로 프로젝트 저장소 경로에서도 동작합니다.

공식 문서: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## 5. Supabase 프로젝트를 연결할 때

현재 `enabled: false`로 로컬만 작동합니다. 실제 DB는 아직 생성하거나 연결하지 않았습니다.

1. Supabase 프로젝트를 만든 후 SQL Editor에서 `sql/schema.sql` 전체를 실행합니다. 새 프로젝트를 권장합니다.
2. Authentication의 사용자 관리에서 상담자 계정을 생성하세요. 공개 홈페이지의 임의 가입 기능은 제공하지 않습니다. 프로젝트에서 공개 가입 필요 여부를 확인하고, 상담자 전용 운영이라면 임의 가입을 허용하지 않는 구성이 권장됩니다.
3. 프로젝트 URL과 **publishable key**(기존 프로젝트는 anon key)를 확인합니다. `js/supabase-config.js`의 `projectUrl`, `publishableKey`, `enabled: true`를 수정하고 다시 배포합니다. **secret key 또는 service_role key는 절대 공개 소스에 넣지 마세요.**
4. 설정 화면에서 ‘계정 연결 확인’ > 상담자 이메일/비밀번호로 로그인합니다.
5. 명시적으로 ‘로컬 기록 업로드’를 누르면 현재 브라우저의 기록 전체를 해당 상담자 계정으로 전송합니다. ‘원격 기록 가져오기’는 현재 브라우저에 없는 기록을 합칩니다. 데이터 전송은 자동으로 하지 않습니다.
6. 실제 학생 데이터를 넣기 전 가상의 상담 ID 두세 개로 점검합니다. 별도 상담자 계정으로 다른 계정의 기록이 조회/삭제되지 않는지 검증합니다. 원격 삭제와 로컬 삭제는 별개입니다. 원격에서 삭제한 기록이 로컬에 남아 있으면 재업로드될 수 있으므로 두 저장소를 각각 정리하세요.

RLS가 있어도 로컬 브라우저의 기록은 같은 브라우저 프로필을 쓰는 사람이 볼 수 있습니다. 공용 PC에 실명, 연락처, 민감정보를 저장하지 말고 필요한 상담 ID만 사용하세요. 기록 백업에는 원본 응답이 들어 있으므로 접근을 제한하세요.

공식 문서: https://supabase.com/docs/guides/database/postgres/row-level-security
공식 문서: https://supabase.com/docs/guides/database/secure-data
공식 문서: https://supabase.com/docs/reference/javascript/installing

## 6. 상담용 해석 주의

이 도구는 정식 MBTI® 검사가 아닙니다. 네 가지 선호 쌍의 개념 및 이솝우화 원전을 토대로 독자적으로 만든 24문항과 16개 연결입니다. 타당도 및 신뢰도를 검증하지 않았습니다. 결과, 강점 및 직업 탐색 분야는 상담 대화의 시작점으로만 활용하세요. 채용, 반 배정 또는 교육 참여의 선발 근거로 사용하지 마세요. 동점은 추가 자기 선택을 통해 코드만 정하고 비율은 50:50으로 유지합니다.

출처 및 설계 내역은 상단의 ‘참고문헌’ 페이지에서 확인할 수 있습니다.
