# scroll-story

어려운 내용을 **스크롤로 내려 읽는 이야기 한 장**(단일 HTML)으로 만드는 Claude Code 스킬 묶음이에요.
영어권에서는 이런 형식을 scrollytelling(스크롤하면 그림이 바뀌며 이야기가 이어지는 형식)이라고 불러요.

세 스킬 모두 같은 시선 엔진 위에 있어요.

- 글이 **그 박자에 볼 그림 바로 옆**에 붙어요. 눈이 위아래로 오가지 않아요.
- 글을 읽는 동안 그림은 멈추고, 볼 자리 둘레만 밝아요. 스크롤하면 그림이 움직이고, 다음 글이 뜰 자리에서 멈춰요.
- 검사 도구가 글과 볼 자리 사이 거리, 글 밑을 지나는 그림의 양을 재서 경고해요.

## 스킬 셋

| 스킬 | 짧게 부르기 | 만드는 것 |
|---|---|---|
| `scroll-story:motion` | `/story-motion` | 주식 분석 보고서 · 어려운 기술 개념 → 주장 하나에 모션그래픽 장면 하나 |
| `scroll-story:game` | `/story-game` | 기술 주제의 위계 → 방어전 게임(본진 · 대열 · 하위 → 정예 → 중간 보스 → 최종 보스 · 해금) |
| `scroll-story:code` | `/story-code` | 레포 폴더 구조 → 주인공 하나가 폴더를 한 층씩 내려가는 이야기 |

어느 것을 고를지 모르겠으면:

- 내용을 **쉽게 풀어 보여 주고** 싶다 → `motion`
- 내용에 **위계 · 강약 · 순서**가 있다(무엇이 더 위험한지, 무엇이 무엇을 막는지) → `game`
- **레포**를 처음 보는 사람에게 보여 주고 싶다 → `code`

## 설치

```bash
curl -fsSL https://raw.githubusercontent.com/dearyour/scroll-story/main/install.sh | bash
```

플러그인 설치, 자동 업데이트 켜기, 짧은 별칭 셋(`/story-motion` · `/story-game` · `/story-code`)까지 한 번에 해요.
설치한 뒤 Claude Code를 다시 시작해요.

또는 Claude Code 안에서:

```text
/plugin marketplace add dearyour/scroll-story
/plugin install scroll-story@scroll-story
```

이렇게 설치하면 짧은 별칭이 없어서 `/scroll-story:motion`처럼 정식 이름으로 불러요.

## 쓰기

```text
/story-motion SNDK 분석 보고서 두 편을 쉬운 말 스토리로. 어디서 같고 왜 갈렸는지까지
/story-motion 운영체제가 프로그램마다 메모리를 나눠 주는 법

/story-game 웹 보안을 방어전으로. 본진은 사용자 계정, 최종 보스는 데이터베이스 유출
/story-game 쿠버네티스가 서비스를 살려 두는 법을 게임처럼. 파드 하나 죽는 것부터 etcd 장애까지

/story-code 이 레포 폴더 구조를 처음 보는 프론트엔드 개발자가 읽게 만들어 줘
/story-code FastAPI 백엔드, 요청 한 통이 라우터 → 스키마 → 서비스 → 모델 → Celery까지
```

이름을 치지 않고 말로 해도 돼요. "이 개념 게임처럼 보여 줘", "이 레포 폴더 구조 설명해 줘"처럼 말하면 맞는 스킬이 불려요.

| 부르는 법 | 예 |
|---|---|
| 짧은 별칭(설치 스크립트로 설치했을 때) | `/story-motion` |
| 정식 이름(어떻게 설치했든) | `/scroll-story:motion` |
| 말로 | "이 보고서 쉬운 말 스토리로 만들어 줘" |

## 폴더 구조

```text
scroll-story/
├── .claude-plugin/
│   ├── plugin.json         플러그인 이름(scroll-story) · 버전
│   └── marketplace.json    이 레포가 곧 마켓플레이스(source "./")
├── skills/
│   ├── motion/             ← story-stock-v2
│   ├── game/               ← story-game
│   └── code/               ← story-stock-data
│       ├── SKILL.md        스킬 본문(Claude가 읽는 지침)
│       ├── references/     자세한 문법 · 말투 · 세계 규칙
│       ├── assets/starter/ 예시 장면이 다 들어 있는 출발점(빌드 · 검사 도구 포함)
│       └── agents/         다른 에이전트용 안내(openai.yaml)
├── install.sh              설치 + 자동 업데이트 + 짧은 별칭 셋
├── LICENSE
└── README.md
```

스킬마다 엔진과 도구를 자기 폴더에 다 들고 있어요. 하나만 고쳐도 나머지는 그대로예요.

## 옛 레포에서 옮겨 오는 분께

이 묶음은 아래 세 레포를 그대로 옮겨 이름만 바꾼 것이에요. 옛 레포는 그대로 남아 있어요.

| 옛 레포 | 옮겨 온 판 | 새 이름 |
|---|---|---|
| [story-stock-v2](https://github.com/dearyour/story-stock-v2) | 0.2.0 (`499dbf7`) + PR 1번 | `scroll-story:motion` |
| [story-game](https://github.com/dearyour/story-game) | 0.1.0 (`4fbb755`) | `scroll-story:game` |
| [story-stock-data](https://github.com/dearyour/story-stock-data) | 0.1.0 (`f512e6b`) | `scroll-story:code` |

- motion에는 김민아님이 story-stock-v2에 올린 PR 1번(스킬 문서 중복 정리와 규칙 충돌 수정)이 커밋 그대로 들어 있어요. game · code에도 같은 정리를 맞춰 옮겼어요. 고맙습니다.
- 옛 플러그인과 함께 깔려 있으면 같은 일을 하는 스킬이 둘씩 보여요. 설치 스크립트가 알려 주고, 정리는 `claude plugin uninstall story-game@story-game`처럼 해요.
- 옛 설치 스크립트가 만든 `/story-game` 별칭은 새 스킬을 가리키도록 바꿔요. 직접 만든 같은 이름의 파일은 건드리지 않아요.

## 준비물

빌드 · 검사 도구는 Node 18+와 설치된 Google Chrome이 필요해요(`playwright-core`, `~/.cache/story-stock-pw`).

> `motion`의 예시 보고서(SNDK, 기준일 2026-10-26)는 공개 시장 데이터를 AI가 분석한 것이며 투자 권유가 아니에요.

## 라이선스

MIT
