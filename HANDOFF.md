# 인수인계 (2026-11-27 세션 종료 시점)

새 세션은 이 파일과 CLAUDE.md를 먼저 읽고 시작할 것.

## 사용자
- 감정평가사. 보상 분야(협의 평가 단계) 실무 지식이 있음. 개발 경험은 적다고 가정하고 쉬운 한글로 설명할 것.
- 원래 블로그("미지급용지와 사용료(부당이득금반환)")를 쓰려다가, 수익·확장성 때문에 토지특성 지도 → 비준율 → 실거래가 검증 → AVM 순서의 사이트 개발로 방향을 정함. 블로그 리서치는 별도 보관: 상위 폴더의 `output/research.md` (집 컴퓨터 로컬 파일, 이 저장소에는 없음).

## 결정된 것
- 개발 환경: Next.js(App Router) + TypeScript + Tailwind. 2단계부터 계산이 무거워지면 Python을 따로 붙이기.
- 단계는 순차 진행: 한 단계를 끝낸 뒤 다음 단계.
  1. 지도에 토지특성(지목, 이용상황, 지세, 형상, 도로접면)과 개별공시지가 표시
  2. 토지특성 기반 비준율 설계
  3. 실거래가 API로 적정 실거래가 검증
  4. AVM 개발
- 집 컴퓨터와 회사 컴퓨터를 오가며 작업함. GitHub 비공개 저장소로 동기화.

## 완료된 것
- 집 컴퓨터에 Node.js(v26.13.1), Git(2.56.1) 설치.
- Next.js 프로젝트 생성, `npm run build` 성공 확인.
- GitHub 비공개 저장소 연결·업로드 완료: https://github.com/haha2808-sketch/land-map
- Git 이름/이메일은 이 프로젝트 안에서만 `haha2808-sketch` / `haha2808-sketch@users.noreply.github.com`로 설정(개인 이메일 사용 안 함).

## 다음에 할 일 (새 세션 시작점)
1. **브이월드(vworld.kr) 오픈API 인증키 발급을 사용자와 함께 단계별로 진행.**
   - 사이트 URL 항목에는 개발 중 `http://localhost:3000` 입력.
   - 발급된 키는 `.env.local`의 `VWORLD_API_KEY=`에 넣기(`.env.example`을 복사). **키를 채팅창에 붙여 넣게 하지 말 것.**
2. 브이월드 이용약관에서 상업적 이용·데이터 재가공 허용 범위를 공식 페이지로 확인해 사용자에게 정리.
3. 개별공시지가와 토지특성을 받을 수 있는 API 종류를 공식 문서로 확인(아직 확인 못함. 이전 대화의 설명은 일반 지식이었음).
4. 확인 후 1단계 개발 시작(지도 화면 → 지번 선택 → 토지특성·개별공시지가 표시).

## 아직 확인하지 못한 것 (단정하지 말 것)
- 브이월드 데이터 API의 정확한 종류·레이어와 이용약관.
- 토지 실거래가 API의 지번 공개 범위(3단계 전 확인).
- 비준율 근거 방식(감정평가 기준표 vs 거래사례 회귀분석). 2단계 전에 사용자와 결정.
- 법인 소속 여부에 따른 겸업·광고 규정. 사이트를 외부 공개하기 전에 사용자가 확인해야 함.
- 사이트를 공개할 때 AVM 결과를 '감정평가'처럼 표방하면 문제될 수 있음. 관련 조항은 확인하지 못했으므로 공개 전 확인 필요.

## 회사 컴퓨터 최초 설정 순서 (아직 하지 않음)

### 제일 처음 할 일 (프로젝트를 내려받기 전)
- 회사 컴퓨터에는 이 저장소가 아직 없으므로, 이 문서를 보려면 브라우저에서 https://github.com/haha2808-sketch/land-map 에 로그인(haha2808-sketch)해 HANDOFF.md를 열어 볼 것. 저장소가 비공개라 로그인 없이는 보이지 않음.
- A. **회사 규정 확인**: 프로그램 설치 허용 여부, GitHub 접속 허용 여부, 회사 컴퓨터에서 개인 프로젝트를 작업해도 되는지. 하나라도 막혀 있으면 아래를 진행하지 말고 사용자에게 알릴 것.
- B. **VS Code와 Claude Code 확장이 설치되어 있고 로그인되어 있는지 확인.** 없으면 설치와 로그인부터.
- C. **작업 폴더 위치 정하기**: 프로젝트를 내려받을 폴더를 정함. 한글이 없는 경로(예: `C:\work`)를 권장하고, OneDrive 같은 자동 동기화 폴더 안은 피할 것(`node_modules`가 커서 동기화가 느려지거나 충돌할 수 있음. 일반적인 권장 사항이며 이 회사 환경에서 확인한 것은 아님).
- 위 A~C가 끝난 뒤 아래 1번부터 진행.

### 설치와 내려받기
1. Node.js(LTS)와 Git 설치. 설치 후 VS Code를 완전히 닫았다가 다시 열기.
   - 설치 명령 예: `winget install --id OpenJS.NodeJS.LTS -e` / `winget install --id Git.Git -e` (winget이 막혀 있으면 nodejs.org, git-scm.com에서 직접 설치)
2. 저장소 내려받기: `git clone https://github.com/haha2808-sketch/land-map.git` (처음에는 GitHub 로그인 창이 뜨면 haha2808-sketch로 승인)
3. 폴더 안에서 `npm install`
4. `.env.example`을 복사해 `.env.local`을 만들고 `VWORLD_API_KEY=` 뒤에 키 입력. 키는 Git에 올라가지 않으므로 회사 컴퓨터에서 다시 입력해야 하며, 채팅창에 붙여 넣지 말 것.
5. Git 이름/이메일은 컴퓨터마다 따로 설정해야 함. 집 컴퓨터와 같은 값을 쓰려면 이 폴더 안에서
   `git config user.name "haha2808-sketch"` / `git config user.email "haha2808-sketch@users.noreply.github.com"`
6. 개발 서버 확인: `npm run dev` 후 브라우저에서 http://localhost:3000

## 두 컴퓨터 오가는 방법
- 작업을 마칠 때: 변경 내용을 저장(commit)하고 올리기(`git push`)
- 작업을 시작할 때: 가장 먼저 `git pull`로 최신 상태 받기
- 올리지 않고 컴퓨터를 옮기면 변경 내용이 서로 어긋날 수 있으니, 컴퓨터를 옮기기 전에는 꼭 push할 것.

## 환경 주의
- 집 컴퓨터에서 VS Code 터미널이 Git/Node를 못 찾으면 VS Code를 완전히 닫았다가 다시 열기. 임시로는
  `$env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')`
- Claude의 기억(memory)은 컴퓨터별로 따로 저장됨. 회사 컴퓨터에서는 이 저장소의 CLAUDE.md가 지침을 대신함.
- 새 세션은 VS Code에서 `land-map` 폴더를 연 상태로 시작할 것.
