# KICK-X

유럽 5대 리그 2025–26시즌의 가상 선수 시세를 살펴보는 **조회 전용 미리보기**입니다. 선수 2,658명의 모의 가격, 변동 추이, 시즌 집계와 관심 목록을 제공합니다. 관심 목록은 브라우저에 저장됩니다. 회원 로그인, 거래, 원장, 스쿼드 저장과 실시간 갱신은 포함하지 않습니다.

## 개발과 테스트

Node.js 24와 npm을 사용합니다. 별도 API 키나 DB 설정은 필요 없습니다.

```sh
npm ci
npm run dev
```

Cloudflare Pages와 같은 방식으로 검사하고 빌드합니다.

```sh
npm test && npm run build:pages
npm run preview:pages
```

Python Playwright와 Chromium이 설치된 환경에서 별도 터미널로 `python tests/pages.py`를 실행하면 모바일과 데스크톱에서 검색, 상세 경로, 새로고침, 관심 목록과 외부 요청 차단 여부를 검사합니다.

## Cloudflare Pages Git 연동

[Cloudflare Pages의 Git 연동 안내](https://developers.cloudflare.com/pages/get-started/git-integration/)에 따라 Pages에서 Git 저장소를 가져옵니다. GitHub의 Cloudflare 앱은 **Only select repositories**에서 이 저장소만 선택합니다. 기존 Direct Upload 프로젝트의 방식은 전환할 수 없으므로 그런 프로젝트가 있다면 유지하고 새 Git 연동 프로젝트를 사용합니다.

| 설정 | 값 |
|---|---|
| 저장소 | Patrick-KR1/KICK-X |
| 프로덕션 브랜치 | main |
| 자동 프로덕션 배포 | 활성화 |
| 프레임워크 | None |
| 루트 디렉터리 | 저장소 루트(기본값) |
| 빌드 명령 | `npm test && npm run build:pages` |
| 빌드 출력 디렉터리 | `dist` |
| Node.js | 24 (.node-version) |
| 미리보기 브랜치 | 필요 없으면 비활성화 |

빌드에는 토큰과 사용자 환경 변수를 넣지 않습니다. GitHub 연동은 Cloudflare GitHub 앱에서 승인합니다. GitHub Actions나 별도 업로드 작업을 중복으로 설정하지 않습니다. 프로덕션 브랜치는 배포 대상을 뜻하며 현재 제공 범위는 시세 미리보기입니다.

첫 자동 배포 후 Pages 배포 기록의 커밋과 사이트의 `/version.json`에 표시된 commit이 GitHub main의 전체 SHA와 같은지 확인합니다. 로컬 빌드에서는 commit이 null입니다. 실제 사이트에서 `/market`과 `/players/2458`을 직접 열고 새로고침합니다. 다음 main 변경 때 수동 업로드 없이 새 SHA가 반영되는지 확인합니다.

## 자료 범위

[BZZoiro Sports Data](https://sports.bzzoiro.com/docs/api-license/)에 기반한 비공식 시뮬레이션입니다. 평점이 있는 출전만 합산하고 이적 선수의 소속은 마지막 집계 경기 기준으로 표시합니다. 게임 시세는 100,000 P부터 시작하며 출전 시간대별 평점으로 산정합니다. 직전 출전 대비 등락률을 소수점 두 자리로 표시합니다.

`src/season.json`에는 화면에 쓰는 선수 식별 정보, 시즌 집계와 모의 시세만 담습니다. 선수별 원본 경기 응답, 계정 자료, 외부 서비스 설정, 비밀값, 배포 ZIP은 커밋하지 않습니다. 배포 파일의 오픈소스 고지는 `/licenses.txt`에서 확인할 수 있습니다.
