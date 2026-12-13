# scroll-story

어려운 내용을 **스크롤로 내려 읽는 이야기 한 장**(단일 HTML)으로 만드는 Claude Code 스킬 묶음이에요.
영어권에서는 이런 형식을 scrollytelling(스크롤하면 그림이 바뀌며 이야기가 이어지는 형식)이라고 불러요.

<table>
<tr>
<td width="33%" align="center" valign="top"><img src="https://github.com/dearyour/scroll-story/raw/media/motion-desktop.gif" alt="/story-motion: 큰 파일이 패킷으로 부서져 라우터 그물을 타고 서버로 흘러가는 장면" width="100%"><br><code>/story-motion</code><br>개념 · 보고서 → 모션그래픽</td>
<td width="33%" align="center" valign="top"><img src="https://github.com/dearyour/scroll-story/raw/media/game-desktop.gif" alt="/story-game: 주 데이터베이스가 무너지고 복제본과 백업이 막아 최종 보스 클리어가 뜨는 장면" width="100%"><br><code>/story-game</code><br>기술 주제 → 게임 화면 구조도</td>
<td width="33%" align="center" valign="top"><img src="https://github.com/dearyour/scroll-story/raw/media/code-desktop.gif" alt="/story-code: 요청이 폴더 층을 따라 내려가고 의존성 알약이 이어지는 장면" width="100%"><br><code>/story-code</code><br>레포 폴더 → 한 층씩 내려가기</td>
</tr>
</table>

## 스킬 셋

| 부르기 | 만드는 것 |
|---|---|
| `/story-motion` | 주식 분석 보고서 · 어려운 기술 개념 → 주장 하나에 모션그래픽 장면 하나 |
| `/story-game` | 기술 주제 → 게임 화면으로 그린 구조도(본진 · 대열 · 1단계 → 정예 → 중간 보스 → 최종 보스) |
| `/story-code` | 레포 폴더 구조 → 주인공 하나가 폴더를 한 층씩 내려가는 이야기 |

어느 것을 고를지 모르겠으면:

- 내용을 **쉽게 풀어 보여 주고** 싶다 → `/story-motion`
- 내용에 **위계 · 강약 · 순서**가 있다(무엇이 더 위험한지, 무엇이 무엇을 막는지) → `/story-game`
- **레포**를 처음 보는 사람에게 보여 주고 싶다 → `/story-code`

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

## 준비물

빌드 · 검사 도구는 Node 18+와 설치된 Google Chrome이 필요해요(`playwright-core`, `~/.cache/story-stock-pw`).

## 쓰기

```text
/story-motion 이 종목 분석 보고서 두 편을 쉬운 말 스토리로. 어디서 같고 왜 갈렸는지까지
/story-motion 운영체제가 프로그램마다 메모리를 나눠 주는 법

/story-game 프론트 배포를 게임처럼. 본진은 사용자가 보는 화면, 최종 보스는 잘못 나간 배포
/story-game 쿠버네티스가 서비스를 살려 두는 법. 파드 하나 죽는 것부터 etcd 장애까지

/story-code 이 레포 폴더 구조를 처음 보는 프론트엔드 개발자가 읽게 만들어 줘
/story-code FastAPI 백엔드, 요청 한 통이 라우터 → 스키마 → 서비스 → 모델 → Celery까지
```

이름을 치지 않고 말로 해도 돼요. "이 개념 게임처럼 보여 줘", "이 레포 폴더 구조 설명해 줘"처럼 말하면 맞는 스킬이 불려요.
제목은 요청한 주제를 그대로 써요. 프론트 배포를 `/story-game`으로 만들면 제목은 「프론트 배포」예요.

| 부르는 법 | 예 |
|---|---|
| 짧은 별칭(설치 스크립트로 설치했을 때) | `/story-motion` |
| 정식 이름(어떻게 설치했든) | `/scroll-story:motion` |
| 말로 | "이 보고서 쉬운 말 스토리로 만들어 줘" |

결과물은 작업 폴더의 `dist/<작업 폴더 이름>.html` 한 파일이에요. 만드는 동안 생긴 조각 페이지는 마지막에 지워요.

### 장면 수는 effort를 따라가요

effort가 낮을수록 장면이 적게 나와요. 장면을 넉넉히 받고 싶으면 **Opus 5.5 + effort `xhigh`** 로 불러요.

```text
/effort xhigh                  # Claude Code 안에서
claude --effort xhigh          # 처음 열 때
```

### 휴대폰 화면

기본은 휴대폰 화면(390px)도 같이 만들어요. 시작할 때 「휴대폰 화면도 같이 만들어요」라고 한 줄 알리고, 답을 기다리지 않고 바로 만들어요.
휴대폰 화면이 필요 없으면 요청에 **「모바일 빼고」** 를 붙이거나, 장면을 쓰기 전에 말해요. 휴대폰 배치와 390px 검사가 빠지는 만큼 덜 걸려요.
그때 좁은 화면에서는 「큰 화면에 맞춰 만들었어요」 안내만 떠요. 늘 빼고 싶으면 `CLAUDE.md`에 한 줄 적어 둬요.

```text
scroll-story는 모바일 빼고 만든다.
```

### 문장을 눌러 더 풀어 달라기 (내 컴퓨터에서만)

다 만든 `dist/<이름>.html`을 **파일로 열면**(더블클릭) 글을 누를 수 있어요. 누르면 그 문장에 점선이 생기고 「이 문장 더 풀어 주세요」 칩이 떠요.
칩을 누르면 Claude Code가 그 문장을 구절별로 천천히 다시 풀어 주는 장면을 바로 다음 장에 끼워요. 5장에서 누르면 6장이 되고, 뒤 장면은 한 장씩 밀려요.

- 기다리는 동안 페이지 아래 카드에 흐른 시간과 지금 단계(요청 받음 · 글 쓰기 · 장면 그리기 · 검사 · 빌드)가 보여요. 다 붙이면 그 장면으로 다시 열려요.
- 카드의 「그만두기」로 멈출 수 있어요. 잘못 눌렀으면 보낸 뒤 5초 안에 누르면 Claude에게 가지도 않고, 작업 중이면 Claude가 다음 단계에서 멈추고 되돌려요.
- 만든 Claude Code 창이 기다리고 있으면 요청이 바로 가요. 스킬이 빌드 끝에 작업 폴더의 `node explain.mjs`를 띄워 둬요.
- 창을 닫았거나 기다리기가 끝났으면 요청 글이 클립보드에 복사돼요. Claude Code 창에 붙여 넣으면 같은 일을 해요.
- 배포한 페이지(http · https)에서는 켜지지 않아요. `node build.mjs --publish=…`로 내보낸 사본에는 이 기능의 코드가 아예 빠져요.
- 0.5.0 전에 만든 이야기는 작업 폴더에서 「이 이야기에 설명 더하기 넣어 줘」라고 하면 넣고 다시 빌드해요.

## 예시로 보기

아래 셋은 이 스킬들로 실제로 만들어 공개한 이야기예요.
설치하면 같은 이야기가 출발점(`assets/starter/`)으로 들어 있어요. 그대로 빌드해 보고, 주제만 바꿔 쓰면 돼요.

### `/story-motion` · 「네트워크」

주문 한 줄이 서버까지 가는 길을 21장면으로 보여 줘요. 아래는 6~7장면이에요.
큰 파일이 「수천 개」 조각으로 부서지고, 조각마다 보내는 주소와 받는 주소가 적힌 머리표가 붙어요. 조각들은 라우터 그물을 갈아타며 서버로 흘러가요.

<img src="https://github.com/dearyour/scroll-story/raw/media/motion-desktop.gif" alt="큰 화면: 큰 파일이 수천 개 패킷으로 부서지고 라우터 그물을 타고 서버로 흘러가는 장면" width="100%">

<table>
<tr>
<td width="36%"><img src="https://github.com/dearyour/scroll-story/raw/media/motion-mobile.gif" alt="휴대폰: 같은 장면을 세로로 다시 쌓아 보여 주는 화면" width="100%"></td>
<td>
<b>큰 화면</b>
<ul>
<li>글이 그 박자에 볼 그림 바로 옆에 앉아요.</li>
<li>그림은 왼쪽(파일 · 패킷) → 가운데(라우터 그물) → 오른쪽(서버)으로 흘러가요.</li>
<li>위에 장 단추, 오른쪽에 진행 막대가 있어요.</li>
</ul>
<b>휴대폰</b>
<ul>
<li>글은 맨 위에 화면 너비로 앉아요.</li>
<li>그림을 세로로 다시 쌓아서, 조각이 위에서 아래로 흘러가요.</li>
<li>장 단추와 진행 막대는 빠지고 「06 / 21」만 남아요.</li>
</ul>
</td>
</tr>
</table>

### `/story-game` · 「9시 특가를 버티기」

쇼핑몰 서버를 지키는 이야기예요(17장면). 서버 다운 · 느린 쿼리 · 주문 폭주가 차례로 몰려오고, 막을 때마다 로드 밸런서 · 캐시 · 메시지 큐 같은 병력이 대열에 서요.
아래는 마지막 최종 보스 「주 데이터베이스 다운」이에요. 주 데이터베이스에 금이 가 쓰기가 멈추고, 복제본이 새 주인이 돼요. 실수로 지운 것까지 따라 지우는 복제본의 약점은 백업이 막고, 「최종 보스 클리어」로 끝나요.

<img src="https://github.com/dearyour/scroll-story/raw/media/game-desktop.gif" alt="큰 화면: 보스 체력 막대 아래 주 데이터베이스가 무너지고 복제본과 백업이 막아 최종 보스 클리어가 뜨는 장면" width="100%">

<table>
<tr>
<td width="36%"><img src="https://github.com/dearyour/scroll-story/raw/media/game-mobile.gif" alt="휴대폰: 글 띠는 그대로이고 카메라가 병력을 따라가는 화면" width="100%"></td>
<td>
<b>큰 화면</b>
<ul>
<li>카메라는 그대로 두고, 글이 박자마다 보스 둘레로 옮겨 앉아요.</li>
<li>위에 보스 체력 막대, 왼쪽에 대열 판, 오른쪽에 스테이지 목록과 추가 카드가 있어요.</li>
</ul>
<b>휴대폰</b>
<ul>
<li>글은 체력 막대 밑 띠에 늘 같은 자리에 앉아요.</li>
<li>대신 카메라가 움직여, 지금 볼 병력을 글 바로 아래로 데려와요.</li>
<li>대열 판은 맨 아래 한 줄로, 추가 카드는 작은 칩으로 줄어요.</li>
</ul>
</td>
</tr>
</table>

### `/story-code` · 「스프링 백엔드, 폴더 순서대로」

처음 보는 스프링 레포를, 요청 한 통이 위에서 아래로 한 층씩 내려가며 보여 줘요(29장면). 아래는 1~2장면이에요.
주문 요청이 폴더 층을 따라 DB까지 내려가요. 이어서 `build.gradle` 카드에 재료가 한 줄씩 찍히고, `spring-boot-starter-web` 줄에서 알약이 튀어나와 webmvc → tomcat으로 이어져요.

<img src="https://github.com/dearyour/scroll-story/raw/media/code-desktop.gif" alt="큰 화면: 요청이 폴더 층을 따라 내려가고 build.gradle의 스타터 줄에서 의존성 알약이 이어지는 장면" width="100%">

<table>
<tr>
<td width="36%"><img src="https://github.com/dearyour/scroll-story/raw/media/code-mobile.gif" alt="휴대폰: 코드 카드가 화면 너비를 다 쓰고 알약이 아래로 쌓이는 화면" width="100%"></td>
<td>
<b>큰 화면</b>
<ul>
<li>왼쪽 폴더 트리 → 가운데 층 카드 → 오른쪽 DB 순서로 놓여요.</li>
<li>알약은 코드 카드 오른쪽으로 가로로 이어져요.</li>
</ul>
<b>휴대폰</b>
<ul>
<li>폴더 트리는 경로 한 줄로 줄어 글 위에 올라가요.</li>
<li>코드 카드가 화면 너비를 다 쓰고, 알약은 카드 밑으로 세로로 쌓여요.</li>
</ul>
</td>
</tr>
</table>

## 셋은 이렇게 달라요

| | `/story-motion` | `/story-game` | `/story-code` |
|---|---|---|---|
| 이럴 때 | 개념을 쉽게 풀거나, 주식 보고서를 읽기 쉽게 | 위계 · 강약 · 순서가 있는 주제 | 처음 보는 레포 |
| 화면 | 화면 전체 모션그래픽 | 아이소메트릭 전장과 게임 HUD | 폴더 트리 · 코드 카드 · 표시 알약 |
| 이야기 틀 | 주장 하나에 장면 하나 | 사고가 하위 → 정예 → 중간 보스 → 최종 보스로 오고, 막을 때마다 병력이 하나씩 늘어요 | 주인공 하나(요청 한 통)가 폴더를 한 층씩 내려가요 |
| 휴대폰에서 | 그림을 세로로 다시 쌓아요 | 글 띠는 그대로, 카메라가 따라가요 | 코드 카드가 화면 너비를 다 써요 |
| 설치하면 받는 출발점 | 「네트워크」 21장면, 주식 보고서용 SNDK 6장면 | 「9시 특가를 버티기」 17장면 | 「스프링 백엔드」 29장면 |

## 폴더 구조

```text
scroll-story/
├── .claude-plugin/
│   ├── plugin.json         플러그인 이름(scroll-story) · 버전
│   └── marketplace.json    이 레포가 곧 마켓플레이스(source "./")
├── skills/
│   ├── motion/             /story-motion · 개념 · 보고서 → 모션그래픽
│   ├── game/               /story-game · 기술 주제 → 게임 화면 구조도
│   └── code/               /story-code · 레포 폴더 → 한 층씩 내려가는 이야기
│       ├── SKILL.md        스킬 본문(Claude가 읽는 지침)
│       ├── references/     자세한 문법 · 말투 · 세계 규칙
│       ├── assets/starter/ 예시 이야기가 다 들어 있는 출발점(빌드 · 검사 도구 포함)
│       └── agents/         다른 에이전트용 안내(openai.yaml)
├── install.sh              설치 + 자동 업데이트 + 짧은 별칭 셋
├── LICENSE
└── README.md
```

- 스킬마다 엔진과 도구를 자기 폴더에 다 들고 있어요. 하나만 고쳐도 나머지는 그대로예요.

## 문장을 눌러 더 풀어 달라기, 화면으로 보기

「9시 특가를 버티기」를 파일로 열고 9장의 「인덱스를 만들어요. 손님 번호 순으로 미리 정렬해 둔 찾아보기예요.」를 눌렀을 때예요.

<img src="https://github.com/dearyour/scroll-story/raw/media/explain-flow.jpg" alt="설명 더하기 흐름 여섯 장: 문장을 누르면 점선과 칩이 뜨고, 보내면 오른쪽 아래 진행 카드가 뜨고, 진행 중에는 다른 문장을 눌러도 알림만 뜨고, 작업 단계가 바뀌고, 그만두기를 누르면 멈추고, 그만뒀다는 알림이 뜨는 화면" width="100%">

1. 문장을 누르면 점선이 생기고 「이 문장 더 풀어 주세요」 칩이 떠요.
2. 칩을 누르면 오른쪽 아래에 진행 카드가 떠요. 5초 안에 「그만두기」를 누르면 Claude에게 가지도 않아요.
3. 한 번에 한 문장씩이에요. 진행 중에 다른 문장을 누르면 칩 대신 알림이 떠요.
4. Claude가 일하는 동안 지금 단계(요청 받음 · 글 쓰기 · 장면 그리기 · 검사 · 빌드)와 한 줄이 보여요.
5. 작업 중에 「그만두기」를 누르면 Claude가 다음 단계에서 멈추고, 더하던 장면을 지워요.
6. 다 멈추면 「그만뒀어요. 페이지는 그대로예요」가 떠요.

## 라이선스

MIT
