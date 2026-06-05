# repobrief

[English](README.md) | [한국어](README_KO.md)

어떤 저장소든 AI 코딩 에이전트가 바로 이해할 수 있는 짧은 브리핑으로 바꿉니다.

`repobrief`는 로컬 코드베이스를 스캔해서 코딩 에이전트가 처음에 가장 자주 필요로 하는 문맥을 정리합니다. 스택, 실행 명령어, 엔트리포인트, 디렉터리 맵, 언어 구성, 위험 신호, 압축된 파일 인덱스를 생성합니다. 오프라인에서 실행되고, 런타임 의존성이 없으며, 프로젝트 문서가 완벽하지 않아도 유용합니다.

```bash
npx repobrief --output CONTEXT.md
```

## 왜 필요한가

AI 코딩 에이전트는 초반에 올바른 문맥을 받을 때 가장 강합니다. 많은 저장소에서는 에이전트가 앱의 시작점, 중요한 명령어, 사용 중인 스택, 먼저 살펴볼 파일을 매번 도구 호출로 다시 찾아야 합니다.

`repobrief`는 그 첫 번째 인수인계를 명시적인 파일로 만듭니다.

## 출력 예시

```md
# RepoBrief: demo-app

## Snapshot

- Files indexed: 82 of 82
- Stack: Next.js, React, TypeScript, Tailwind CSS
- Package manager: pnpm

## Start Here

- `src/app/page.tsx`
- `src/server/index.ts`
- `package.json`

## Commands

- test: `pnpm run test`
- build: `pnpm run build`
```

## 설치

설치 없이 바로 실행:

```bash
npx repobrief --output CONTEXT.md
```

전역 설치:

```bash
npm install -g repobrief
repobrief --output CONTEXT.md
```

소스에서 실행:

```bash
git clone https://github.com/your-name/repobrief.git
cd repobrief
npm install
npm test
node ./bin/repobrief.js --output CONTEXT.md
```

## CLI

```bash
repobrief [path] [options]
```

옵션:

| 옵션 | 설명 |
| --- | --- |
| `-o, --output <file>` | stdout 대신 파일로 브리프를 씁니다 |
| `-f, --format <type>` | `markdown` 또는 `json` |
| `--root <path>` | 스캔할 저장소 루트 |
| `--max-files <number>` | 포함할 최대 파일 레코드 수 |
| `--include-hidden` | 숨김 파일과 폴더를 포함합니다 |
| `--init` | `.repobriefignore` 템플릿을 생성합니다 |
| `-v, --version` | 버전을 출력합니다 |
| `-h, --help` | 도움말을 출력합니다 |

## Ignore 규칙

로컬 ignore 파일 생성:

```bash
repobrief --init
```

`.repobriefignore`는 단순 경로, 폴더, `*` 와일드카드 패턴을 지원합니다.

```gitignore
node_modules
dist
coverage
*.snap
fixtures/
```

## JSON 모드

```bash
repobrief --format json --output repobrief.json
```

JSON 출력은 에디터 확장, MCP 서버, 봇, 구조화된 저장소 문맥이 필요한 CI 검사에 유용합니다.

## 좋은 사용처

- AI 코딩 에이전트에 이슈를 맡기기 전에 `CONTEXT.md`를 첨부합니다.
- 온보딩 문서에 `repobrief`를 추가해서 기여자가 저장소를 빠르게 파악하게 합니다.
- 큰 리팩터링 전에 최신 브리프를 생성합니다.
- 내부 자동화를 위해 CI에서 기계가 읽을 수 있는 `repobrief.json` 산출물을 유지합니다.

## 로드맵

- 엔트리포인트와 위험 영역을 위한 설정 가능한 점수화.
- PR 크기의 문맥 팩을 위한 `repobrief diff`.
- 실시간 저장소 브리프 검색을 위한 MCP 서버 모드.
- 특정 모델을 위한 토큰 예산 기반 출력.
- 언어별 import graph 요약.

## 기여

이 프로젝트는 의도적으로 작고 의존성이 없게 유지합니다. 기여는 첫 실행이 빠르고, 로컬에서 동작하며, 예측 가능하다는 원칙을 지켜야 합니다.

[CONTRIBUTING.md](CONTRIBUTING.md)를 참고하세요.

## 라이선스

MIT
