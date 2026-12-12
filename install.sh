#!/usr/bin/env bash
# scroll-story 설치: 플러그인 설치 + 자동 업데이트 켜기 + 짧은 별칭 셋(/story-motion · /story-game · /story-code).
#   curl -fsSL https://raw.githubusercontent.com/dearyour/scroll-story/main/install.sh | bash
# 다시 실행해도 안전하다(이미 있으면 갱신만 한다). CLAUDE_CONFIG_DIR를 따른다.
# 시험할 때는 SCROLL_STORY_SOURCE에 로컬 폴더를 주면 GitHub 대신 그 폴더로 설치한다.
set -euo pipefail

MARKET="scroll-story"
REPO="dearyour/scroll-story"
SOURCE="${SCROLL_STORY_SOURCE:-$REPO}"
PLUGIN="scroll-story@${MARKET}"
CONFIG_DIR="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"
# 설치기가 만든 별칭에만 들어 있는 문장. 이 문장이 없는 파일은 사용자가 직접 만든 것이라 덮어쓰지 않는다.
ALIAS_MARK="Skill 도구로 불러서 그 지침을 그대로 따른다"

command -v claude >/dev/null 2>&1 || { echo "Claude Code CLI(claude)가 필요합니다: https://claude.com/claude-code" >&2; exit 1; }
command -v node >/dev/null 2>&1 || { echo "Node.js가 필요합니다(설정 파일 수정과 스킬의 빌드·검사 스크립트에 씀)." >&2; exit 1; }

echo "1/4 마켓플레이스 추가: ${SOURCE}"
claude plugin marketplace add "${SOURCE}" >/dev/null 2>&1 || claude plugin marketplace update "${MARKET}" >/dev/null

echo "2/4 플러그인 설치: ${PLUGIN}"
claude plugin install "${PLUGIN}" >/dev/null 2>&1 || claude plugin update "${PLUGIN}" >/dev/null 2>&1 || true
if ! claude plugin list 2>/dev/null | grep -q "${PLUGIN}"; then
  echo "플러그인이 설치되지 않았습니다. Claude Code에서 직접 해 보세요: /plugin install ${PLUGIN}" >&2
  exit 1
fi

echo "3/4 자동 업데이트 켜기"
SETTINGS="${CONFIG_DIR}/settings.json" MARKET="${MARKET}" REPO="${REPO}" node -e '
const fs = require("fs");
const p = process.env.SETTINGS;
const d = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8") || "{}") : {};
d.extraKnownMarketplaces ??= {};
const m = (d.extraKnownMarketplaces[process.env.MARKET] ??= { source: { source: "github", repo: process.env.REPO } });
m.autoUpdate = true;
fs.writeFileSync(p, JSON.stringify(d, null, 2) + "\n");
'

echo "4/4 별칭: /story-motion · /story-game · /story-code"
mkdir -p "${CONFIG_DIR}/commands"

# alias_cmd <별칭> <스킬> <설명> <인자 안내>
alias_cmd() {
  local file="${CONFIG_DIR}/commands/$1.md"
  if [ -e "${file}" ] && ! grep -q "${ALIAS_MARK}" "${file}"; then
    echo "   건너뜀: ${file} 은 직접 만든 파일이라 그대로 둡니다(/$1 은 그 파일을 따릅니다)."
    return
  fi
  cat > "${file}" <<MD
---
description: $3 — /$1 별칭(scroll-story 플러그인 스킬 $2)
argument-hint: "$4"
---

부를 플러그인 스킬: \`$2\`

이 스킬을 ${ALIAS_MARK}.

요청: \$ARGUMENTS
MD
  echo "   /$1 → $2"
}

alias_cmd story-motion "scroll-story:motion" \
  "주식 분석 보고서나 어려운 기술 개념을 한국어 쉬운 말 모션그래픽 스크롤 스토리 HTML로 만든다(글이 그림 옆에 붙고 읽는 동안 그림이 멈춤)" \
  "[주제 · 자료 · 읽는 사람]"
alias_cmd story-game "scroll-story:game" \
  "어려운 기술 주제의 구조도를 게임 화면으로 그린 스크롤 스토리 HTML로 만든다(본진 · 대열 · 1단계 → 정예 → 중간 보스 → 최종 보스 · 해금)" \
  "[주제 · 본진 · 읽는 사람]"
alias_cmd story-code "scroll-story:code" \
  "레포 폴더 구조를 처음 보는 개발자에게 주인공 하나가 한 층씩 내려가며 설명하는 스크롤 스토리 HTML로 만든다" \
  "[레포 · 스택 · 읽는 사람]"

# 옛 플러그인이 같이 깔려 있으면 같은 일을 하는 스킬이 둘씩 보인다. 지우지는 않고 알려만 준다.
OLD=""
for p in story-stock-v2@story-stock-v2 story-game@story-game story-stock-data@story-stock-data; do
  if claude plugin list 2>/dev/null | grep -q "${p}"; then OLD="${OLD} ${p}"; fi
done
if [ -n "${OLD}" ]; then
  echo
  echo "참고: 옛 플러그인이 같이 깔려 있어요:${OLD}"
  echo "      같은 일을 하는 스킬이 둘씩 보이니, 정리하려면: claude plugin uninstall <위 이름>"
fi

echo
echo "완료. Claude Code를 다시 시작하면 /story-motion · /story-game · /story-code로 쓸 수 있고, 시작할 때마다 새 버전을 받는다."
