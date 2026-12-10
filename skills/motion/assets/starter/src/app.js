/* 장면 런타임 — 장면 하나 = 화면 전체 캔버스. 그림은 진행률 p(스크롤)의 함수로 그리고,
   시간(Engine.t)은 떨림 · 입자 같은 배경 생명에만 쓴다(동작 줄이기에서는 멈춘다).
   글은 박자마다 시선 자리(g.mark) 옆에 boot.js가 붙인다. 장면은 src/scenes/NN-이름.js 파일 하나에 하나.
   세계(네트워크): 주인공은 주문 한 줄(주황 알약). 노트북 → 공유기 → 라우터 → 서버로 건너간다.
   색: 노트북 · 사람 쪽 ink, 서버 민트(cpu), DNS 노랑(disk), 라우터 · 길 보라(net), 패킷 주황(row), 자물쇠 · 인증서 amber, 실패 빨강(bad). */

const C_ = {
  c: "#ff9466", // Claude
  g: "#38e0b4", // GPT
  ink: "#f3efe4",
  ink2: "#c8c2b0",
  ink3: "#8f8a7c",
  line: "rgba(243,239,228,0.10)",
  line2: "rgba(243,239,228,0.22)",
  hot: "#ff4a4a",
  amber: "#ffc24a",
  bull: "#ffd166",
  bear: "#ff5a6e",
  row: "#ff9a4d", // 주인공: 주문 한 줄
  cpu: "#5fe3b0",
  ram: "#7aa8ff",
  disk: "#ffd166",
  net: "#c49bff",
  bad: "#ff5a6e",
  dim: "rgba(243,239,228,0.06)",
  client: "#f3efe4",
  server: "#5fe3b0",
  dns: "#ffd166",
  router: "#c49bff",
  lock: "#ffc24a",
};
/* HUD 장 칩 이름(장면의 ch = 1부터) */
const CH_NAMES = ["주소", "연결", "계층", "HTTP", "보안", "실무"];
const SANS = '"Pretendard Variable", Pretendard, -apple-system, "Apple SD Gothic Neo", sans-serif';
const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
const RUNC = { claude: C_.c, gpt: C_.g };
const fmt2 = (v) => v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmt0 = (v) => v.toLocaleString("en-US");
const runTag = (run) => `<span class="rt rt-${run}"><i></i>${RUNS[run].name}</span>`;
const qHtml = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");

/** 주장 찾기: (실행, 에이전트, 원문 앞부분) → { run, agent, q }. 못 찾으면 바로 멈춘다(원문만 인용하기 위해). */
function Q(run, agent, head) {
  const it = CLAIMS[run][agent].items.find((x) => x.q.startsWith(head));
  if (!it) throw new Error(`claim not found: ${run}/${agent}/${head}`);
  return { run, agent, q: it.q };
}

/* ── 그리기 도구 ── */
const D = {
  font(g, px, w = 700, fam = SANS) {
    g.ctx.font = `${w} ${Math.max(13, px)}px ${fam}`;
  },
  text(g, s, x, y, o = {}) {
    const c = g.ctx;
    c.save();
    D.font(g, o.px ?? 15, o.w ?? 650, o.fam === "mono" ? MONO : SANS);
    c.fillStyle = o.color ?? C_.ink;
    c.textAlign = o.align ?? "left";
    c.textBaseline = o.base ?? "alphabetic";
    c.globalAlpha *= o.alpha ?? 1;
    if (o.glow) {
      c.shadowColor = o.glowColor ?? o.color ?? C_.ink;
      c.shadowBlur = o.glow;
    }
    if (o.stroke) {
      c.lineWidth = o.stroke;
      c.strokeStyle = "rgba(4,4,5,0.92)";
      c.lineJoin = "round";
      c.strokeText(s, x, y);
    }
    c.fillText(s, x, y);
    c.restore();
  },
  line(g, x1, y1, x2, y2, o = {}) {
    const c = g.ctx;
    c.save();
    c.strokeStyle = o.color ?? C_.line2;
    c.lineWidth = o.w ?? 1;
    c.globalAlpha *= o.alpha ?? 1;
    if (o.dash) c.setLineDash(o.dash);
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
    if (o.dash) c.setLineDash(o.dash);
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
      c.stroke();
    }
    c.restore();
  },
  rect(g, x, y, w, h, o = {}) {
    const c = g.ctx;
    c.save();
    c.globalAlpha *= o.alpha ?? 1;
    if (o.glow) {
      c.shadowColor = o.color ?? C_.ink;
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
      c.lineWidth = o.sw ?? 1;
      c.strokeStyle = o.stroke;
      if (o.dash) c.setLineDash(o.dash);
      c.stroke();
    }
    c.restore();
  },
  arrow(g, x1, y1, x2, y2, o = {}) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const hs = o.head ?? 14;
    D.line(g, x1, y1, x2 - Math.cos(a) * hs * 0.6, y2 - Math.sin(a) * hs * 0.6, o);
    const c = g.ctx;
    c.save();
    c.fillStyle = o.color ?? C_.ink;
    c.globalAlpha *= o.alpha ?? 1;
    if (o.glow) {
      c.shadowColor = o.color;
      c.shadowBlur = o.glow;
    }
    c.beginPath();
    c.moveTo(x2, y2);
    c.lineTo(x2 - Math.cos(a - 0.45) * hs, y2 - Math.sin(a - 0.45) * hs);
    c.lineTo(x2 - Math.cos(a + 0.45) * hs, y2 - Math.sin(a + 0.45) * hs);
    c.closePath();
    c.fill();
    c.restore();
  },
  /** 장면 공통 바닥: 가는 격자. */
  grid(g, alpha = 1) {
    const { G } = g;
    const step = g.m ? 40 : 64;
    for (let x = G.x; x <= G.x + G.w + 1; x += step) D.line(g, x, G.y, x, G.y + G.h, { color: C_.line, alpha: 0.5 * alpha });
    for (let y = G.y; y <= G.y + G.h + 1; y += step) D.line(g, G.x, y, G.x + G.w, y, { color: C_.line, alpha: 0.5 * alpha });
  },
  /** 시간 기반 떨림(동작 줄이기에서는 0). */
  shake(g, amp, f = 1) {
    if (Engine.reduce || amp <= 0) return 0;
    const t = g.t * f;
    return amp * (Math.sin(t * 37.1) * 0.5 + Math.sin(t * 23.7 + 1.3) * 0.35 + Math.sin(t * 61.3 + 0.7) * 0.15);
  },
};

/** 날짜·값 → 화면 좌표. */
function chart(rect, d0, d1, v0, v1) {
  const t0 = Date.parse(d0);
  const t1 = Date.parse(d1);
  return {
    X: (d) => rect.x + ((Date.parse(d) - t0) / (t1 - t0)) * rect.w,
    Y: (v) => rect.y + (1 - (v - v0) / (v1 - v0)) * rect.h,
  };
}
const lineLabel = (g, txt, x, y, color, o = {}) =>
  D.text(g, txt, x, y - 8, { px: o.px ?? (g.m ? 13 : 15), w: 700, fam: "mono", color, align: o.align ?? "right", stroke: 5, ...o });

/* ── 이 이야기의 세계 도구 ── */
const ROW = { date: "2026-12-08", menu: "아메리카노", won: "4,500" };
const W = {
  /** 주인공 주문 한 줄. (x, y) = 가운데. o.s 크기 배율, o.alpha, o.text 바꿔 쓰기. 돌려주는 값: { x, y, w, h } 상자. */
  row(g, x, y, o = {}) {
    const s = (o.s ?? 1) * (g.m ? 0.82 : 1);
    const txt = o.text ?? `${ROW.date}  ${ROW.menu}  ${ROW.won}`;
    const c = g.ctx;
    c.save();
    D.font(g, 15 * s, 700, MONO);
    const tw = c.measureText(txt).width;
    c.restore();
    const w = tw + 34 * s;
    const h = 34 * s;
    D.rect(g, x - w / 2, y - h / 2, w, h, { color: "rgba(255,154,77,0.14)", stroke: o.color ?? C_.row, sw: 1.5, r: h / 2, alpha: o.alpha ?? 1, glow: o.glow ?? 18 });
    D.text(g, txt, x, y + 5 * s, { px: 15 * s, w: 700, fam: "mono", color: o.color ?? C_.row, align: "center", alpha: o.alpha ?? 1 });
    return { x: x - w / 2, y: y - h / 2, w, h };
  },
  /** 부품 상자(CPU · 메모리 · 디스크 · 네트워크). 이름은 상자 안 왼쪽 위. */
  box(g, x, y, w, h, name, color, o = {}) {
    const a = o.alpha ?? 1;
    D.rect(g, x, y, w, h, { color: o.fill ?? "rgba(243,239,228,0.025)", stroke: color, sw: o.sw ?? 1.5, r: o.r ?? 14, alpha: a, glow: o.glow ?? 0 });
    if (name) D.text(g, name, x + 14, y + 24, { px: o.px ?? 15, w: 800, color, alpha: a });
  },
  /** 비트 칸 한 줄. bits = "0101…" 문자열. (x, y) = 왼쪽 위. 칸 크기 o.cell. 켜진 칸(1)은 밝게. */
  bits(g, bits, x, y, o = {}) {
    const cs = o.cell ?? (g.m ? 20 : 30);
    const gap = o.gap ?? 4;
    [...bits].forEach((b, i) => {
      const on = b === "1";
      const cx = x + i * (cs + gap);
      const k = o.k == null ? 1 : clamp(o.k * bits.length - i);
      D.rect(g, cx, y, cs, cs, { color: on ? (o.color ?? C_.row) : "rgba(243,239,228,0.05)", stroke: on ? (o.color ?? C_.row) : C_.line2, r: 4, alpha: (o.alpha ?? 1) * k, glow: on ? 10 : 0 });
      D.text(g, b, cx + cs / 2, y + cs / 2 + 5, { px: cs * 0.5, w: 800, fam: "mono", color: on ? "#1a1207" : C_.ink3, align: "center", alpha: (o.alpha ?? 1) * k });
    });
    return bits.length * (cs + gap) - gap;
  },
  /** 컴퓨터 한 대(노트북 · 서버 · 라우터 …). (x, y) = 가운데. 이름은 아래, 주소(o.addr)는 그 아래 mono. 돌려주는 값: 상자. */
  host(g, x, y, name, color, o = {}) {
    const w = o.w ?? (g.m ? 92 : 120);
    const h = o.h ?? (g.m ? 62 : 78);
    const a = o.alpha ?? 1;
    D.rect(g, x - w / 2, y - h / 2, w, h, { color: "rgba(243,239,228,0.035)", stroke: color, sw: 1.6, r: 12, alpha: a, glow: o.glow ?? 0 });
    for (let i = 0; i < 3; i++) D.line(g, x - w / 2 + 14, y - h / 2 + 16 + i * 10, x - w / 2 + 14 + (w - 28) * (i === 2 ? 0.5 : 1), y - h / 2 + 16 + i * 10, { color, alpha: 0.35 * a });
    D.dot(g, x + w / 2 - 14, y + h / 2 - 14, 4, { color, alpha: a, glow: 8 });
    if (name) D.text(g, name, x, y + h / 2 + 22, { px: g.m ? 14 : 16, w: 800, color, align: "center", alpha: a });
    if (o.addr) D.text(g, o.addr, x, y + h / 2 + (g.m ? 40 : 42), { px: g.m ? 13 : 14, w: 700, fam: "mono", color: C_.ink2, align: "center", alpha: a });
    return { x: x - w / 2, y: y - h / 2, w, h };
  },
  /** 패킷 한 조각. (x, y) = 가운데. o.label 짧은 글, o.head 머리표 색 띠를 왼쪽에. */
  packet(g, x, y, o = {}) {
    const s = o.s ?? 1;
    const w = (o.w ?? 54) * s;
    const h = 22 * s;
    const a = o.alpha ?? 1;
    const col = o.color ?? C_.row;
    D.rect(g, x - w / 2, y - h / 2, w, h, { color: "rgba(255,154,77,0.16)", stroke: col, sw: 1.2, r: 5, alpha: a, glow: o.glow ?? 8 });
    if (o.head) D.rect(g, x - w / 2, y - h / 2, 9 * s, h, { color: o.head, r: 4, alpha: a });
    if (o.label) D.text(g, o.label, x + (o.head ? 4 * s : 0), y + 5 * s, { px: 12 * s, w: 700, fam: "mono", color: col, align: "center", alpha: a });
  },
  /** 장면 큰 제목 한 줄(장면 이름과 같은 말). 왼쪽 위 HUD 아래. */
  title(g, s, o = {}) {
    D.text(g, s, g.G.x, g.G.y + (g.m ? 8 : 14), { px: g.m ? 15 : 17, w: 800, color: C_.ink3, alpha: o.alpha ?? 1, base: "top" });
  },
};

/* ── 장면 정의 ── */
const SCENES = [];
const scene = (def) => SCENES.push(def);

