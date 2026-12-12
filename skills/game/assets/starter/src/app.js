/* 장면 런타임 — 장면 하나 = 화면 전체 캔버스. 그림은 진행률 p(스크롤)의 함수로 그리고,
   시간(Engine.t)은 깜빡임 · 회전 같은 배경 생명에만 쓴다(동작 줄이기에서는 멈춘다).
   글은 박자마다 시선 자리(g.mark) 옆에 boot.js가 붙인다. 장면은 src/scenes/NN-이름.js 파일 하나에 하나.
   세계: 「9시 특가를 버티기」 — 쇼핑몰 서버를 지키는 이야기. 본진은 데이터베이스.
   그리기 도구: iso.js(투영 · 입체 도형) · units.js(병력 · 요청 · 보스) · field.js(전장 · 흐름 · 게임 HUD). */

const C_ = {
  ink: "#eef3ff",
  ink2: "#b4bfd9",
  ink3: "#7a86a6",
  line: "rgba(170,195,255,0.10)",
  line2: "rgba(170,195,255,0.24)",
  void: "#04060c",
  navy: "#1a2748",
  // 요청
  read: "#6fdcff", // 읽기 = 동그라미
  write: "#ffb648", // 쓰기 = 마름모
  file: "#c9d2e6", // 파일 = 네모
  bot: "#ff4dd2", // 봇 = 가시
  ok: "#5dffa8",
  bad: "#ff3d6e",
  boss: "#ff2e63",
  warn: "#ffcf4d",
  // 병력
  gate: "#9fb6ff",
  cdn: "#9be7ff",
  limiter: "#3fe0c5",
  lb: "#4fc8ff",
  server: "#8f9bff",
  store: "#b9a4ff",
  cache: "#c6ff5e",
  queue: "#ff9d5c",
  worker: "#ffc38f",
  db: "#ffcf4d",
  replica: "#f0dfa0",
  ext: "#c77dff",
  breaker: "#ff8fa3",
  backup: "#9fc0e6",
  index: "#7dffcf",
};
/* 막(장). ch = 1부터. c = 막 색. */
const LV = [
  { id: "준비", name: "로비", c: "#9fb6ff" },
  { id: "1막", name: "서버", c: "#8f9bff" },
  { id: "2막", name: "읽기", c: "#c6ff5e" },
  { id: "3막", name: "쓰기", c: "#ff9d5c" },
  { id: "4막", name: "바깥", c: "#3fe0c5" },
  { id: "최종", name: "본진", c: "#ffcf4d" },
  { id: "결과", name: "대열", c: "#eef3ff" },
];
const CH_NAMES = LV.map((l) => l.name);
/* 사고의 위계: 하위(N단계) < 정예 < 중간 보스 < 최종 보스. kindOf("3단계") → "wave" */
const KIND = {
  ready: { label: "준비", c: "#9fb6ff", rank: 0 },
  wave: { label: "하위", c: "#6fdcff", rank: 1 },
  unlock: { label: "해금", c: "#5dffa8", rank: 0 },
  elite: { label: "정예", c: "#ffb648", rank: 2 },
  mid: { label: "중간 보스", c: "#ff5a7d", rank: 3 },
  boss: { label: "최종 보스", c: "#ff2e63", rank: 4 },
  result: { label: "결과", c: "#eef3ff", rank: 0 },
};
const kindOf = (s) => (/^\d+\s*단계/.test(s) || s.startsWith("웨이브") ? "wave" : s === "해금" ? "unlock" : s === "정예" ? "elite" : s === "중간 보스" ? "mid" : s === "최종 보스" ? "boss" : s === "결과" ? "result" : "ready");
/* 대열: 앞줄부터. */
const LINES = [
  { id: "전열", c: "#4fc8ff", units: ["cdn", "limiter", "lb"] },
  { id: "중열", c: "#8f9bff", units: ["server", "breaker"] },
  { id: "후열", c: "#c6ff5e", units: ["cache", "store", "queue", "worker"] },
  { id: "본진", c: "#ffcf4d", units: ["db", "replica", "backup"] },
];
const UNIT_NAME = {
  cdn: "CDN",
  limiter: "레이트 리미터",
  lb: "로드 밸런서",
  server: "서버",
  breaker: "서킷 브레이커",
  cache: "캐시",
  store: "저장소",
  queue: "메시지 큐",
  worker: "워커",
  db: "데이터베이스",
  replica: "복제본",
  backup: "백업",
};
const SANS = '"Pretendard Variable", Pretendard, -apple-system, "Apple SD Gothic Neo", sans-serif';
const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
const DISP = '"Chakra Petch", "JetBrains Mono", ui-monospace, monospace';
const RUNC = {};

/* ── 그리기 도구(평면) ── */
const D = {
  font(g, px, w = 700, fam = SANS) {
    g.ctx.font = `${w} ${Math.max(9, px)}px ${fam}`;
  },
  text(g, s, x, y, o = {}) {
    const c = g.ctx;
    c.save();
    D.font(g, o.px ?? 15, o.w ?? 650, o.fam === "mono" ? MONO : o.fam === "disp" ? DISP : SANS);
    c.fillStyle = o.color ?? C_.ink;
    c.textAlign = o.align ?? "left";
    c.textBaseline = o.base ?? "alphabetic";
    c.globalAlpha *= o.alpha ?? 1;
    if (o.ls != null && "letterSpacing" in c) c.letterSpacing = `${o.ls}px`;
    if (o.stroke) {
      c.lineWidth = o.stroke;
      c.strokeStyle = o.strokeCol ?? "rgba(4,6,12,0.92)";
      c.lineJoin = "round";
      c.strokeText(s, x, y);
    }
    if (o.glow) {
      c.shadowColor = o.glowColor ?? o.color ?? C_.ink;
      c.shadowBlur = o.glow;
    }
    c.fillText(s, x, y);
    c.restore();
  },
  width(g, s, o = {}) {
    const c = g.ctx;
    c.save();
    D.font(g, o.px ?? 15, o.w ?? 650, o.fam === "mono" ? MONO : o.fam === "disp" ? DISP : SANS);
    const w = c.measureText(s).width;
    c.restore();
    return w;
  },
  line(g, x1, y1, x2, y2, o = {}) {
    const c = g.ctx;
    c.save();
    c.strokeStyle = o.color ?? C_.line2;
    c.lineWidth = o.w ?? 1;
    c.globalAlpha *= o.alpha ?? 1;
    if (o.dash) {
      c.setLineDash(o.dash);
      if (o.dashOff != null) c.lineDashOffset = o.dashOff;
    }
    if (o.glow) {
      c.shadowColor = o.color;
      c.shadowBlur = o.glow;
    }
    c.lineCap = o.cap ?? "round";
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.stroke();
    c.restore();
  },
  /** 점들을 이은 선의 앞쪽 k(0..1)만 그린다. 머리 위치를 돌려준다. */
  poly(g, pts, k = 1, o = {}) {
    if (pts.length < 2) return pts[0];
    const c = g.ctx;
    const segs = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      segs.push(l);
      total += l;
    }
    let left = total * clamp(k);
    c.save();
    c.strokeStyle = o.color ?? C_.ink;
    c.lineWidth = o.w ?? 2;
    c.lineJoin = "round";
    c.lineCap = "round";
    c.globalAlpha *= o.alpha ?? 1;
    if (o.dash) {
      c.setLineDash(o.dash);
      if (o.dashOff != null) c.lineDashOffset = o.dashOff;
    }
    if (o.glow) {
      c.shadowColor = o.color;
      c.shadowBlur = o.glow;
    }
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    let head = pts[0];
    for (let i = 1; i < pts.length; i++) {
      if (left <= 0) break;
      const f = Math.min(1, left / (segs[i - 1] || 1));
      const x = lerp(pts[i - 1][0], pts[i][0], f);
      const y = lerp(pts[i - 1][1], pts[i][1], f);
      c.lineTo(x, y);
      head = [x, y];
      left -= segs[i - 1];
    }
    c.stroke();
    c.restore();
    return head;
  },
  dot(g, x, y, r, o = {}) {
    const c = g.ctx;
    c.save();
    c.globalAlpha *= o.alpha ?? 1;
    if (o.glow) {
      c.shadowColor = o.color ?? C_.ink;
      c.shadowBlur = o.glow;
    }
    c.beginPath();
    c.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2);
    if (o.fill !== false) {
      c.fillStyle = o.color ?? C_.ink;
      c.fill();
    }
    if (o.ring) {
      c.lineWidth = o.ringW ?? 2;
      c.strokeStyle = o.ring;
      if (o.dash) c.setLineDash(o.dash);
      c.stroke();
    }
    c.restore();
  },
  rect(g, x, y, w, h, o = {}) {
    const c = g.ctx;
    c.save();
    c.globalAlpha *= o.alpha ?? 1;
    if (o.glow) {
      c.shadowColor = o.glowColor ?? o.color ?? C_.ink;
      c.shadowBlur = o.glow;
    }
    const r = Math.min(o.r ?? 0, Math.abs(w) / 2, Math.abs(h) / 2);
    c.beginPath();
    if (c.roundRect) c.roundRect(Math.min(x, x + w), Math.min(y, y + h), Math.abs(w), Math.abs(h), r);
    else c.rect(Math.min(x, x + w), Math.min(y, y + h), Math.abs(w), Math.abs(h));
    if (o.color) {
      c.fillStyle = o.color;
      c.fill();
    }
    if (o.stroke) {
      c.shadowBlur = 0;
      c.lineWidth = o.sw ?? 1;
      c.strokeStyle = o.stroke;
      if (o.dash) c.setLineDash(o.dash);
      c.stroke();
    }
    c.restore();
  },
  /** 2D 다각형. */
  shape(g, pts, o = {}) {
    const c = g.ctx;
    c.save();
    c.globalAlpha *= o.alpha ?? 1;
    if (o.glow) {
      c.shadowColor = o.glowColor ?? o.color ?? o.stroke ?? C_.ink;
      c.shadowBlur = o.glow;
    }
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    if (o.open !== true) c.closePath();
    if (o.color) {
      c.fillStyle = o.color;
      c.fill();
    }
    if (o.stroke) {
      c.lineWidth = o.sw ?? 1;
      c.strokeStyle = o.stroke;
      c.lineJoin = "round";
      c.lineCap = "round";
      if (o.dash) c.setLineDash(o.dash);
      c.stroke();
    }
    c.restore();
  },
  arrow(g, x1, y1, x2, y2, o = {}) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const hs = o.head ?? 10;
    D.line(g, x1, y1, x2 - Math.cos(a) * hs * 0.6, y2 - Math.sin(a) * hs * 0.6, o);
    D.shape(g, [[x2, y2], [x2 - Math.cos(a - 0.45) * hs, y2 - Math.sin(a - 0.45) * hs], [x2 - Math.cos(a + 0.45) * hs, y2 - Math.sin(a + 0.45) * hs]], { color: o.color ?? C_.ink, alpha: o.alpha, glow: o.glow });
  },
  /** 시간 기반 떨림(동작 줄이기에서는 0). */
  shake(g, amp, f = 1) {
    if (Engine.reduce || amp <= 0) return 0;
    const t = g.t * f;
    return amp * (Math.sin(t * 37.1) * 0.5 + Math.sin(t * 23.7 + 1.3) * 0.35 + Math.sin(t * 61.3 + 0.7) * 0.15);
  },
};
/** 시간 파형(동작 줄이기에서는 가운데값). */
const wob = (g, f = 1, ph = 0) => (Engine.reduce ? 0 : Math.sin(g.t * f + ph));
/** p가 a를 지난 뒤 d 동안 0→1. */
const up = (p, a, d = 0.06) => clamp((p - a) / d);

/* ── 장면 정의 ── */
const SCENES = [];
const scene = (def) => SCENES.push(def);
