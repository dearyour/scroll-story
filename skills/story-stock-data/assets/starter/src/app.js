/* 장면 런타임 — 장면 하나 = 화면 전체 캔버스. 그림은 진행률 p(스크롤)의 함수로 그리고,
   시간(Engine.t)은 떨림 · 입자 같은 배경 생명에만 쓴다(동작 줄이기에서는 멈춘다).
   글은 박자마다 시선 자리(g.mark) 옆에 boot.js가 붙인다. 장면은 src/scenes/NN-이름.js 파일 하나에 하나.
   세계(스프링 백엔드): 주인공은 프론트가 보낸 주문 요청 한 통(주황 알약). 가상 레포 cafe-api의 폴더를 위에서 아래로 한 층씩 내려간다.
   색: 폴더(층)마다 색이 정해져 있다(C_.layer). 요청 주황(row), DB 진한 파랑(db), 카프카 장미(kafka), 실패 빨강(bad). */

const C_ = {
  ink: "#f3efe4",
  ink2: "#c8c2b0",
  ink3: "#8f8a7c",
  line: "rgba(243,239,228,0.10)",
  line2: "rgba(243,239,228,0.22)",
  hot: "#ff4a4a",
  amber: "#ffc24a",
  bad: "#ff4a4a",
  dim: "rgba(243,239,228,0.06)",
  row: "#ff9a4d", // 주인공: 요청 한 통
  root: "#f3efe4", // build.gradle · application.yml · CafeApplication
  config: "#c49bff", // config/ 필터 · 설정
  ctrl: "#7fd3ff", // controller/
  dto: "#ffd166", // dto/
  svc: "#5fe3b0", // service/
  domain: "#ffb3c7", // domain/ 엔티티
  repo: "#9bb8ff", // repository/
  db: "#5c8dff", // DB · 커넥션 풀 · SQL
  kafka: "#ff6b8b", // event/ 카프카 · 리스너
  redis: "#84ffe0", // 캐시
  test: "#d9d4c3", // test · compose
  ok: "#5fe3b0",
};
/* 폴더(층) 색: 트리 · 알약 · 코드 카드가 같은 폴더면 같은 색을 쓴다. */
C_.layer = { root: C_.root, config: C_.config, controller: C_.ctrl, dto: C_.dto, service: C_.svc, domain: C_.domain, repository: C_.repo, event: C_.kafka, global: C_.ctrl, test: C_.test, resources: C_.root };
/* HUD 장 칩 이름(장면의 ch = 1부터) */
const CH_NAMES = ["뿌리", "입구", "일", "저장", "바깥", "정리"];
const SANS = '"Pretendard Variable", Pretendard, -apple-system, "Apple SD Gothic Neo", sans-serif';
const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
const tint = (hex, a) => {
  const n = Number.parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};
const typedS = (s, k) => s.slice(0, Math.ceil(clamp(k) * s.length));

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
const REQ = { line: "POST /orders", menu: "아메리카노 1잔", json: '{ "menu": "아메리카노", "qty": 1 }' };
/* 폴더 트리(notes/source.md와 같다). d = 깊이, dir = 폴더, layer = 색 열쇠. */
const TREE = [
  { d: 0, name: "cafe-api/", dir: true, layer: "root" },
  { d: 1, name: "build.gradle", layer: "root" },
  { d: 1, name: "compose.yaml", layer: "test" },
  { d: 1, name: "src/main/resources/", dir: true, layer: "resources" },
  { d: 2, name: "application.yml", layer: "root" },
  { d: 2, name: "db/migration/V1__orders.sql", layer: "db" },
  { d: 1, name: "src/main/java/com/example/cafe/", dir: true, layer: "root" },
  { d: 2, name: "CafeApplication.java", layer: "root" },
  { d: 2, name: "config/", dir: true, layer: "config" },
  { d: 3, name: "SecurityConfig.java", layer: "config" },
  { d: 3, name: "KafkaConfig.java", layer: "config" },
  { d: 2, name: "controller/", dir: true, layer: "controller" },
  { d: 3, name: "OrderController.java", layer: "controller" },
  { d: 2, name: "dto/", dir: true, layer: "dto" },
  { d: 3, name: "OrderCreateRequest.java", layer: "dto" },
  { d: 3, name: "OrderResponse.java", layer: "dto" },
  { d: 2, name: "service/", dir: true, layer: "service" },
  { d: 3, name: "OrderService.java", layer: "service" },
  { d: 2, name: "domain/", dir: true, layer: "domain" },
  { d: 3, name: "Order.java", layer: "domain" },
  { d: 3, name: "OrderStatus.java", layer: "domain" },
  { d: 2, name: "repository/", dir: true, layer: "repository" },
  { d: 3, name: "OrderRepository.java", layer: "repository" },
  { d: 2, name: "event/", dir: true, layer: "event" },
  { d: 3, name: "OrderCreatedEvent.java", layer: "event" },
  { d: 3, name: "OrderCreatedListener.java", layer: "event" },
  { d: 2, name: "global/", dir: true, layer: "global" },
  { d: 3, name: "GlobalExceptionHandler.java", layer: "global" },
  { d: 1, name: "src/test/java/com/example/cafe/", dir: true, layer: "test" },
  { d: 2, name: "OrderControllerTest.java", layer: "test" },
];
/* 요청이 내려가는 층 순서(s01 · s26). */
const LAYERS = [
  { key: "config", name: "config/", sub: "필터", c: C_.config },
  { key: "controller", name: "controller/", sub: "입구", c: C_.ctrl },
  { key: "dto", name: "dto/", sub: "모양", c: C_.dto },
  { key: "service", name: "service/", sub: "일", c: C_.svc },
  { key: "domain", name: "domain/", sub: "테이블 한 줄", c: C_.domain },
  { key: "repository", name: "repository/", sub: "저장", c: C_.repo },
  { key: "event", name: "event/", sub: "바깥", c: C_.kafka },
];

const W = {
  /** 주인공 요청 한 통(알약). (x, y) = 가운데. o.s 배율, o.alpha, o.text(짧게는 REQ.menu), o.color. 돌려주는 값: 상자. */
  req(g, x, y, o = {}) {
    const s = (o.s ?? 1) * (g.m ? 0.82 : 1);
    const txt = o.text ?? `${REQ.line}  ${REQ.menu}`;
    const c = g.ctx;
    c.save();
    D.font(g, 15 * s, 700, MONO);
    const tw = c.measureText(txt).width;
    c.restore();
    const w = tw + 34 * s;
    const h = 34 * s;
    const col = o.color ?? C_.row;
    D.rect(g, x - w / 2, y - h / 2, w, h, { color: tint(col, 0.14), stroke: col, sw: 1.5, r: h / 2, alpha: o.alpha ?? 1, glow: o.glow ?? 18 });
    D.text(g, txt, x, y + 5 * s, { px: 15 * s, w: 700, fam: "mono", color: col, align: "center", alpha: o.alpha ?? 1 });
    return { x: x - w / 2, y: y - h / 2, w, h };
  },
  /** 알약 반너비(자리 계산용). */
  reqHalf(g, s0 = 1, text) {
    const s = s0 * (g.m ? 0.82 : 1);
    const c = g.ctx;
    c.save();
    D.font(g, 15 * s, 700, MONO);
    const tw = c.measureText(text ?? `${REQ.line}  ${REQ.menu}`).width;
    c.restore();
    return (tw + 34 * s) / 2;
  },
  /** 폴더 한 장(탭 달린 서류철). (x, y) = 왼쪽 위. 이름은 안쪽. 돌려주는 값: 상자. */
  folder(g, x, y, w, h, name, color, o = {}) {
    const a = o.alpha ?? 1;
    const tw = Math.min(w * 0.42, 86);
    const th = Math.min(14, h * 0.22);
    const c = g.ctx;
    c.save();
    c.globalAlpha *= a;
    if (o.glow) {
      c.shadowColor = color;
      c.shadowBlur = o.glow;
    }
    c.beginPath();
    const r = 7;
    c.moveTo(x + r, y);
    c.lineTo(x + tw - 6, y);
    c.lineTo(x + tw + 4, y + th);
    c.lineTo(x + w - r, y + th);
    c.quadraticCurveTo(x + w, y + th, x + w, y + th + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
    c.fillStyle = o.fill ?? tint(color, 0.08);
    c.fill();
    c.lineWidth = o.sw ?? 1.6;
    c.strokeStyle = color;
    c.stroke();
    c.restore();
    if (name) D.text(g, name, x + 14, y + th + (o.px ?? (g.m ? 14 : 16)) + 10, { px: o.px ?? (g.m ? 14 : 16), w: 800, fam: "mono", color, alpha: a });
    if (o.sub) D.text(g, o.sub, x + w - 12, y + th + (o.px ?? (g.m ? 14 : 16)) + 10, { px: (o.px ?? 16) - 2, w: 700, color: C_.ink2, align: "right", alpha: a });
    return { x, y, w, h, tab: th };
  },
  /** 폴더 트리 한 판. (x, y) = 왼쪽 위. items = TREE 조각(기본 전체). o.hi = 밝힐 이름 배열, o.k = 위에서부터 몇 줄까지 보일지(0..1),
      o.rowH 줄 높이, o.px 글씨, o.dim 안 밝힌 줄 알파. 돌려주는 값: { rows: { 이름: {x, y, w, h} }, h }. 이름으로 pin을 둘 수 있다. */
  tree(g, x, y, o = {}) {
    const items = o.items ?? TREE;
    const rowH = o.rowH ?? (g.m ? 24 : 27);
    const px = o.px ?? (g.m ? 13 : 15);
    const ind = o.indent ?? (g.m ? 14 : 20);
    const rows = {};
    const k = o.k ?? 1;
    const n = Math.ceil(k * items.length);
    const hi = o.hi ? new Set(o.hi) : null;
    const a0 = o.alpha ?? 1;
    const c = g.ctx;
    items.forEach((it, i) => {
      if (i >= n) return;
      const yy = y + i * rowH;
      const xx = x + it.d * ind;
      const col = C_.layer[it.layer] ?? C_.ink2;
      const on = !hi || hi.has(it.name) || hi.has(it.layer);
      const a = a0 * (on ? 1 : (o.dim ?? 0.3)) * (i === n - 1 ? clamp(k * items.length - i) : 1);
      // 줄기
      if (it.d > 0) D.line(g, xx - ind + 6, yy + rowH / 2, xx - 4, yy + rowH / 2, { color: C_.line2, alpha: a });
      // 아이콘: 폴더는 작은 서류철, 파일은 모서리 접힌 종이
      if (it.dir) {
        D.rect(g, xx, yy + rowH / 2 - 6, 13, 10, { color: tint(col, 0.35), stroke: col, sw: 1, r: 2, alpha: a });
        D.rect(g, xx, yy + rowH / 2 - 8, 6, 3, { color: col, r: 1, alpha: a });
      } else {
        D.rect(g, xx + 1, yy + rowH / 2 - 7, 10, 13, { stroke: col, sw: 1, r: 1.5, alpha: a * 0.9 });
        D.line(g, xx + 4, yy + rowH / 2, xx + 8, yy + rowH / 2, { color: col, alpha: a * 0.7 });
      }
      c.save();
      D.font(g, px, on ? 700 : 600, MONO);
      const tw = c.measureText(it.name).width;
      c.restore();
      D.text(g, it.name, xx + 20, yy + rowH / 2 + px * 0.36, { px, w: on ? 700 : 600, fam: "mono", color: on ? (it.dir ? col : C_.ink) : C_.ink3, alpha: a });
      rows[it.name] = { x: xx, y: yy, w: tw + 20, h: rowH, c: col };
    });
    return { rows, h: items.length * rowH };
  },
  /** 코드 카드. (x, y) = 왼쪽 위. lines = 문자열 배열(한 줄 40자 안쪽). o.w 너비(기본 글자에 맞춤), o.color 테두리 색(폴더 색),
      o.title 위 작은 파일 이름, o.hi = 밝힐 줄 번호 배열(0부터), o.k = 타자 진행(0..1, 전체 글자 기준), o.px 글씨, o.alpha, o.dim 안 밝힌 줄 알파.
      어노테이션(@…)은 테두리 색, 문자열("…")은 amber, 예약어는 ink3. 돌려주는 값: { x, y, w, h, lines: [{x, y, w, h}] } (줄마다 pin을 둘 수 있다). */
  code(g, x, y, lines, o = {}) {
    const px = o.px ?? (g.m ? 13 : 15);
    const lh = o.lh ?? px * 1.62;
    const pad = o.pad ?? 16;
    const col = o.color ?? C_.ink2;
    const a0 = o.alpha ?? 1;
    const c = g.ctx;
    c.save();
    D.font(g, px, 600, MONO);
    const widest = Math.max(...lines.map((l) => c.measureText(l).width), 60);
    c.restore();
    const w = o.w ?? widest + pad * 2;
    const titleH = o.title ? px + 14 : 0;
    const h = titleH + lines.length * lh + pad * 1.4;
    D.rect(g, x, y, w, h, { color: o.fill ?? "rgba(10,10,13,0.86)", stroke: col, sw: o.sw ?? 1.5, r: 10, alpha: a0, glow: o.glow ?? 0 });
    D.rect(g, x, y + 10, 3, h - 20, { color: col, r: 1.5, alpha: a0 });
    if (o.title) {
      D.text(g, o.title, x + pad, y + px + 6, { px: px - 2, w: 700, fam: "mono", color: col, alpha: a0 * 0.9 });
      D.line(g, x + pad, y + titleH + 2, x + w - pad, y + titleH + 2, { color: C_.line2, alpha: a0 });
    }
    const total = lines.reduce((n, l) => n + l.length, 0) || 1;
    let left = o.k == null ? Number.POSITIVE_INFINITY : Math.ceil(clamp(o.k) * total);
    const hi = o.hi ? new Set(o.hi) : null;
    const out = [];
    lines.forEach((line, i) => {
      const yy = y + titleH + pad * 0.7 + (i + 1) * lh - lh * 0.3;
      const show = line.slice(0, Math.max(0, left));
      left -= line.length;
      const on = !hi || hi.has(i);
      const a = a0 * (on ? 1 : (o.dim ?? 0.38));
      let cx = x + pad;
      // 토큰 색: @어노테이션 · "문자열" · 예약어 · 나머지
      const toks = show.match(/@[\w.]+(?:\([^)]*\))?|"[^"]*"|'[^']*'|\b(?:public|private|final|class|record|interface|return|new|static|void|extends|implements|this|int|long|boolean)\b|\s+|[^\s@"']+|./g) || [];
      c.save();
      D.font(g, px, 600, MONO);
      for (const t of toks) {
        let color = C_.ink;
        let wgt = 600;
        if (t.startsWith("@")) {
          color = col;
          wgt = 800;
        } else if (t.startsWith('"') || t.startsWith("'")) color = C_.amber;
        else if (/^(public|private|final|class|record|interface|return|new|static|void|extends|implements|this|int|long|boolean)$/.test(t)) color = C_.ink3;
        D.font(g, px, wgt, MONO);
        const tw = c.measureText(t).width;
        if (t.trim()) D.text(g, t, cx, yy, { px, w: wgt, fam: "mono", color, alpha: a });
        cx += tw;
      }
      c.restore();
      if (on && hi) D.rect(g, x + 6, yy - px * 0.95, w - 12, lh, { color: tint(col, 0.08), r: 4, alpha: a0 });
      out.push({ x: x + pad, y: yy - px * 0.9, w: cx - x - pad, h: lh, cy: yy - px * 0.35 });
    });
    return { x, y, w, h, lines: out };
  },
  /** 어노테이션 알약(@Service 같은 말 하나). (x, y) = 가운데. 돌려주는 값: 너비. */
  anno(g, s, x, y, color, o = {}) {
    const px = o.px ?? (g.m ? 14 : 16);
    const c = g.ctx;
    c.save();
    D.font(g, px, 800, MONO);
    const w = c.measureText(s).width + (o.padX ?? 14) * 2;
    c.restore();
    const h = px + (g.m ? 12 : 14);
    const a = o.alpha ?? 1;
    D.rect(g, x - w / 2, y - h / 2, w, h, { color: o.fill ?? tint(color, 0.16), stroke: color, sw: 1.6, r: h / 2, alpha: a, glow: o.glow ?? 12 });
    D.text(g, s, x, y + px * 0.36, { px, w: 800, fam: "mono", color: o.text ?? color, align: "center", alpha: a });
    return w;
  },
  /** 터미널 한 판. (x, y) = 왼쪽 위. lines = [{ t, c? }] 또는 문자열. o.k = 위에서부터 몇 줄(0..1). 돌려주는 값: { x, y, w, h, lines:[{x,y}] }. */
  term(g, x, y, w, lines, o = {}) {
    const px = o.px ?? (g.m ? 12.5 : 14);
    const lh = px * 1.7;
    const pad = 14;
    const h = lines.length * lh + pad * 2 + 10;
    const a0 = o.alpha ?? 1;
    D.rect(g, x, y, w, h, { color: "rgba(8,8,10,0.9)", stroke: C_.line2, sw: 1.2, r: 10, alpha: a0 });
    D.text(g, o.title ?? "terminal", x + pad, y + pad + 2, { px: px - 2, w: 700, fam: "mono", color: C_.ink3, alpha: a0 });
    const n = o.k == null ? lines.length : Math.ceil(clamp(o.k) * lines.length);
    const out = [];
    lines.forEach((l, i) => {
      const it = typeof l === "string" ? { t: l } : l;
      const yy = y + pad + 12 + (i + 1) * lh;
      const a = i < n ? a0 : 0;
      if (a > 0) D.text(g, it.t, x + pad, yy, { px, w: 600, fam: "mono", color: it.c ?? C_.ink2, alpha: a });
      out.push({ x: x + pad, y: yy - px * 0.4 });
    });
    return { x, y, w, h, lines: out };
  },
  /** 부품 상자(DB · 카프카 · 서버). 이름은 상자 안 왼쪽 위. */
  box(g, x, y, w, h, name, color, o = {}) {
    const a = o.alpha ?? 1;
    D.rect(g, x, y, w, h, { color: o.fill ?? "rgba(243,239,228,0.025)", stroke: color, sw: o.sw ?? 1.5, r: o.r ?? 14, alpha: a, glow: o.glow ?? 0 });
    if (name) D.text(g, name, x + 14, y + 24, { px: o.px ?? 15, w: 800, color, alpha: a });
  },
  /** DB 통(원통). (x, y) = 가운데. 돌려주는 값: 상자. */
  db(g, x, y, name, o = {}) {
    const w = o.w ?? (g.m ? 72 : 96);
    const h = o.h ?? (g.m ? 58 : 76);
    const col = o.color ?? C_.db;
    const a = o.alpha ?? 1;
    const c = g.ctx;
    const ry = w * 0.16;
    c.save();
    c.globalAlpha *= a;
    if (o.glow) {
      c.shadowColor = col;
      c.shadowBlur = o.glow;
    }
    c.strokeStyle = col;
    c.lineWidth = 1.6;
    c.fillStyle = tint(col, 0.08);
    c.beginPath();
    c.moveTo(x - w / 2, y - h / 2 + ry);
    c.lineTo(x - w / 2, y + h / 2 - ry);
    c.ellipse(x, y + h / 2 - ry, w / 2, ry, 0, Math.PI, 0, true);
    c.lineTo(x + w / 2, y - h / 2 + ry);
    c.ellipse(x, y - h / 2 + ry, w / 2, ry, 0, 0, Math.PI, true);
    c.closePath();
    c.fill();
    c.stroke();
    c.beginPath();
    c.ellipse(x, y - h / 2 + ry, w / 2, ry, 0, 0, Math.PI * 2);
    c.stroke();
    c.restore();
    if (name) D.text(g, name, x, y + h / 2 + (g.m ? 20 : 24), { px: g.m ? 14 : 16, w: 800, color: col, align: "center", alpha: a });
    return { x: x - w / 2, y: y - h / 2, w, h };
  },
  /** 장면 큰 제목 한 줄(장면 이름과 같은 말). 왼쪽 위 HUD 아래. */
  title(g, s, o = {}) {
    D.text(g, s, g.G.x, g.G.y + (g.m ? 8 : 14), { px: g.m ? 15 : 17, w: 800, color: C_.ink3, alpha: o.alpha ?? 1, base: "top" });
  },
};

/* ── 장면 정의 ── */
const SCENES = [];
const scene = (def) => SCENES.push(def);
