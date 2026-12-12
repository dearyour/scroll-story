/* 전장 · 요청 흐름 · 게임 HUD.
   F = 전장(자리 · 카메라 · 판 · 배경 · 흐름), H = 화면 위 게임 표시(보스 체력 바 · 추가 카드 · 대열 패널 · 떠오르는 글자 · 도장).
   잉크 규칙: 판 · 격자 · 배경은 어둡게(세 채널 합 210 아래 또는 알파 0.35 아래) 그려 글 자리 측정에 잡히지 않게 한다.
   밝은 것은 병력 · 요청 · 이름표 · HUD뿐이다. */

/* 자리(전장 좌표). 데스크톱은 가로로 넓은 판, 모바일은 세로로 긴 판. */
const SLOT = {
  desk: { U: 12, V: 7, gate: [-0.8, 3.5], cdn: [1.4, 0.7], limiter: [1.3, 3.5], lb: [3.6, 3.5], s1: [5.2, 1.5], s2: [5.2, 3.5], s3: [5.2, 5.5], store: [7.2, 6.3], cache: [7.3, 1.6], queue: [7.7, 4.6], w1: [9.2, 5.3], w2: [9.2, 6.3], db: [10.4, 3.5], r1: [10.9, 1.2], r2: [11.3, 5.9], ext: [5.2, -1.7], backup: [13.7, 3.5] },
  mob: { U: 12, V: 4.6, gate: [-0.7, 2.3], cdn: [0.9, 0.75], limiter: [1.4, 2.3], lb: [3.5, 2.3], s1: [5.1, 0.7], s2: [5.1, 2.3], s3: [5.1, 3.9], store: [7.0, 4.1], cache: [7.2, 0.8], queue: [7.6, 2.9], w1: [9.1, 3.2], w2: [9.1, 4.1], db: [10.4, 2.3], r1: [10.9, 0.6], r2: [11.2, 4.0], ext: [5.1, -1.25], backup: [13.4, 2.3] },
};
const ZONES = [
  { id: "전열", u0: 0, u1: 4.2, c: "#4fc8ff" },
  { id: "중열", u0: 4.2, u1: 6.3, c: "#8f9bff" },
  { id: "후열", u0: 6.3, u1: 9.75, c: "#c6ff5e" },
  { id: "본진", u0: 9.75, u1: 12, c: "#ffcf4d" },
];

/* 자리 → 모델 · 기본 옵션 · 기본 이름 */
const SLOT_KIND = { gate: "portal", cdn: "cdn", limiter: "limiter", lb: "lb", s1: "server", s2: "server", s3: "server", store: "cache", cache: "cache", queue: "queue", w1: "worker", w2: "worker", db: "db", r1: "db", r2: "db", ext: "ext", backup: "backup", breaker: "breaker" };
const SLOT_OPT = { store: { col: "#b9a4ff", w: 0.6, n: 2 }, r1: { col: "#f0dfa0", r: 0.34, stack: 2 }, r2: { col: "#f0dfa0", r: 0.34, stack: 2 } };
const SLOT_NAME = { gate: "손님", cdn: "CDN", limiter: "레이트 리미터", lb: "로드 밸런서", s2: "서버", s3: "서버", store: "저장소", cache: "캐시", queue: "메시지 큐", w1: "워커", db: "데이터베이스", r1: "복제본", r2: "복제본", ext: "결제사", backup: "백업", breaker: "서킷 브레이커" };
const LABEL_R = { server: 0.56, lb: 0.56, cdn: 0.56, cache: 0.56, worker: 0.36, breaker: 0.4, ext: 0.7, backup: 0.72 };
const SLOT_ZONE = { cdn: 0, limiter: 0, lb: 0, s1: 1, s2: 1, s3: 1, store: 2, cache: 2, queue: 2, w1: 2, w2: 2, db: 3, r1: 3, r2: 3 };

const F = {
  S(g) {
    return g.m ? SLOT.mob : SLOT.desk;
  },
  /** 자리 이름 → [u, v]. */
  s(g, name) {
    return F.S(g)[name];
  },
  /** 자리 이름 · [u, v] · [u, v, h] 목록 → 높이 h의 3D 길. */
  path(g, list, h = 0.42) {
    return list.map((q) => {
      const s = typeof q === "string" ? F.s(g, q) : q;
      return [s[0], s[1], s[2] ?? h];
    });
  },
  /** 박자별 카메라 [cu, cv, z, fx?, fy?]. 다음 박자의 카메라로는 박자 끝 24%에서 옮겨 간다. */
  view(g, p, ats, cams) {
    const list = (g.m ? cams.mob : cams.desk) ?? cams.desk;
    const bi = stepOf(p, ats);
    const A = list[Math.min(bi, list.length - 1)];
    const B = list[Math.min(bi + 1, list.length - 1)];
    const a = ats[bi];
    const b = ats[bi + 1] ?? 1;
    const k = bi + 1 < ats.length && A !== B ? E.inOut(clamp((p - (a + (b - a) * 0.76)) / ((b - a) * 0.24))) : 0;
    const L = (i, d) => lerp(A[i] ?? d, B[i] ?? d, k);
    return makeView(g, L(0, 6), L(1, 3.5), L(2, 1), g.G.x + g.G.w * L(3, 0.5), g.G.y + g.G.h * L(4, 0.56));
  },
  /** 장면 공통 바탕: 카메라 → 배경 → 판. o: lit(밝힐 줄) · alarm · labels */
  stage(g, p, ats, cams, o = {}) {
    const V = F.view(g, p, ats, cams);
    F.bg(g, V, o);
    F.board(g, V, o);
    return V;
  },
  /** 배치 진행값: 박자 시작(at)에 이미 0.35만큼 내려와 있고, 그 뒤 d 동안 내려앉는다. */
  rise(p, at, d = 0.1) {
    return 0.35 * seg(p, at - 0.03, at) + 0.65 * seg(p, at, at + d);
  },
  /** 병력 여럿을 깊이 순서로 그린다. spec = { 자리 이름: 옵션 | null }. 모델은 자리에서 정해진다(at · kind로 바꿀 수 있다).
      이름표는 자리 기본 이름(name: null이면 없음). 돌려주는 값 = { 자리 이름: { top, mid, base } | null } */
  army(g, V, spec, focus) {
    const R = {};
    const items = [];
    const labels = [];
    for (const key in spec) {
      let o = spec[key];
      if (!o) continue;
      // 모바일: 지금 박자가 말하는 병력(focus)만 밝게, 나머지는 윤곽만 남긴다(글이 그 위에 앉아도 되게).
      if (g.m && focus && !focus.includes(key)) o = { ...o, alpha: (o.alpha ?? 1) * 0.15, name: null, lit: false, crown: 0, shield: 0, hot: 0 };
      const at = o.at ?? F.s(g, key);
      const kind = o.kind ?? SLOT_KIND[key];
      // 서버가 여럿이면 이름표는 맨 앞 서버(s3)에만 단다(가운데 서버 이름표는 앞 서버에 가린다).
      const name = o.name !== undefined ? o.name : key === "s2" && spec.s3 && (spec.s3.k ?? 1) > 0.5 ? null : SLOT_NAME[key];
      // 받침이 둥근 병력의 이름표는 모든 병력을 그린 뒤에 얹는다(앞 병력에 가려 글자가 잘리지 않게).
      const m = { ...SLOT_OPT[key], ...o };
      const late = kind in LABEL_R || kind === "db";
      items.push([at[0], at[1], () => (R[key] = U[kind](V, at[0], at[1], { ...m, name: late ? null : name }))]);
      if (late && name) labels.push([key, kind, at, name, m]);
    }
    F.z(V, items);
    for (const [key, kind, at, name, m] of labels) {
      const h = R[key];
      if (!h) continue;
      const r = kind === "db" ? (m.r ?? 0.44) + 0.2 : (m.r ?? LABEL_R[kind]);
      U.name(scaleView(V, at[0], at[1], m.s ?? US), at[0], at[1], r, name, { alpha: h.a, color: m.dead || m.off ? C_.ink3 : C_.ink, px: kind === "worker" || kind === "breaker" ? 11.5 : undefined });
    }
    return R;
  },
  /** 자리 위 높이 h(모델 기준)의 화면 좌표. */
  pt(g, V, key, h = 0) {
    const s = typeof key === "string" ? F.s(g, key) : key;
    return V.P(s[0], s[1], h * US);
  },
  /** 깊이 순서로 그리기. items = [[u, v, fn], …] */
  z(V, items) {
    items
      .filter(Boolean)
      .sort((A, B) => V.depth(A[0], A[1]) - V.depth(B[0], B[1]))
      .forEach((it) => it[2]());
  },

  /** 배경: 바닥 빛 · 먼 격자 · 뒤쪽 데이터 기둥. alarm 0..1이면 가장자리가 붉어진다. */
  bg(g, V, o = {}) {
    const c = g.ctx;
    const S = F.S(g);
    const [cx, cy] = V.P(S.U / 2, S.V / 2);
    const R = (g.m ? 380 : 640) * V.zs;
    const gr = c.createRadialGradient(cx, cy + 30, 0, cx, cy + 30, R);
    gr.addColorStop(0, "rgba(30,60,150,0.26)");
    gr.addColorStop(0.5, "rgba(20,40,110,0.1)");
    gr.addColorStop(1, "rgba(10,20,60,0)");
    c.fillStyle = gr;
    c.fillRect(0, -(g.oy ?? 0), g.W, g.H);
    // 먼 격자(판 바깥으로 이어지는 선)
    const lc = "rgba(110,150,255,0.075)";
    for (let u = -8; u <= S.U + 8; u += 2) I.seg(V, [u, -9], [u, S.V + 9], { color: lc, w: 1 });
    for (let v = -9; v <= S.V + 9; v += 2) I.seg(V, [-8, v], [S.U + 8, v], { color: lc, w: 1 });
    // 뒤쪽 데이터 기둥(화면에 붙어 있다)
    c.save();
    c.translate(0, -(g.oy ?? 0));
    const n = g.m ? 9 : 18;
    for (let i = 0; i < n; i++) {
      const h1 = hash(i * 7 + 3) % 1000;
      const h2 = hash(i * 13 + 11) % 1000;
      const x = (i + 0.5) * (g.W / n) + (h1 / 1000 - 0.5) * 26;
      const hh = 40 + (h2 / 1000) * (g.m ? 90 : 150);
      const y0 = g.G.y + 8;
      const w = 10 + (h1 % 14);
      c.fillStyle = "rgba(60,90,180,0.07)";
      c.fillRect(x - w / 2, y0, w, hh);
      const tw = Engine.reduce ? 0.5 : 0.5 + 0.5 * Math.sin(g.t * 0.8 + i * 1.9);
      c.fillStyle = `rgba(120,170,255,${0.1 + tw * 0.14})`;
      c.fillRect(x - w / 2, y0 + ((h2 % 7) / 7) * hh, w, 1.5);
    }
    c.restore();
    if (o.alarm > 0.01) H.alarm(g, o.alarm);
  },

  /** 판: 두께 · 줄(전열 · 중열 · 후열 · 본진) 띠 · 격자. lit = 밝힐 줄 이름(배열). */
  board(g, V, o = {}) {
    const S = F.S(g);
    const a = o.alpha ?? 1;
    const UU = S.U;
    const VV = S.V;
    const th = 0.3;
    I.face(V, [[UU, 0, -th], [UU, VV, -th], [UU, VV, 0], [UU, 0, 0]], "rgba(9,15,32,1)", { alpha: a, stroke: "rgba(90,130,230,0.12)", sw: 1 });
    I.face(V, [[0, VV, -th], [UU, VV, -th], [UU, VV, 0], [0, VV, 0]], "rgba(6,10,24,1)", { alpha: a, stroke: "rgba(90,130,230,0.12)", sw: 1 });
    I.face(V, [[0, 0, 0], [UU, 0, 0], [UU, VV, 0], [0, VV, 0]], "rgba(12,20,42,1)", { alpha: a });
    const lit = o.lit ?? [];
    for (const zn of ZONES) {
      const on = lit.includes(zn.id);
      I.face(V, [[zn.u0, 0, 0], [zn.u1, 0, 0], [zn.u1, VV, 0], [zn.u0, VV, 0]], shade(zn.c, on ? 0.2 : 0.085), { alpha: a });
    }
    const lc = "rgba(120,155,235,0.12)";
    for (let u = 0; u <= UU; u++) I.seg(V, [u, 0], [u, VV], { color: lc, w: 1, alpha: a });
    for (let v = 0; v <= Math.floor(VV); v++) I.seg(V, [0, v], [UU, v], { color: lc, w: 1, alpha: a });
    // 회로 무늬(옅게)
    for (let i = 0; i < (g.m ? 22 : 40); i++) {
      const h1 = hash(i * 31 + 5);
      const h2 = hash(i * 17 + 9);
      const u = h1 % UU;
      const v = h2 % Math.floor(VV);
      const len = 1 + (h1 % 3);
      const along = (h2 >> 3) % 2;
      const A = [u + 0.5, v + 0.5];
      const B = along ? [Math.min(UU - 0.5, u + 0.5 + len), v + 0.5] : [u + 0.5, Math.min(VV - 0.5, v + 0.5 + len)];
      I.seg(V, A, B, { color: "rgba(110,160,255,0.13)", w: 1.4 * V.zs, alpha: a });
      const [nx, ny] = V.P(B[0], B[1]);
      D.rect(g, nx - 2 * V.zs, ny - 1.2 * V.zs, 4 * V.zs, 2.4 * V.zs, { color: "rgba(130,180,255,0.17)", alpha: a });
    }
    // 아직 비어 있는 자리
    if (o.slots !== false) for (const key in SLOT_ZONE) {
      const sl = S[key];
      U.ghost(V, sl[0], sl[1], 0.62 * US, ZONES[SLOT_ZONE[key]].c);
    }
    for (const zn of ZONES) {
      const on = lit.includes(zn.id);
      if (zn.u0 > 0) I.seg(V, [zn.u0, 0], [zn.u0, VV], { color: hexA(zn.c, 0.2), w: 1.2, alpha: a, dash: [6, 6] });
      if (o.labels !== false) {
        const [x, y] = V.P((zn.u0 + zn.u1) / 2, VV + (g.m ? 0.42 : 0.5), 0);
        D.text(g, zn.id, x, y + 4, { px: (g.m ? 10.5 : 12) * clamp(V.zs, 0.9, 1.2), w: 800, color: hexA(zn.c, on ? 1 : 0.26), align: "center", alpha: a, glow: on ? 8 : 0 });
      }
    }
    I.face(V, [[0, 0, 0], [UU, 0, 0], [UU, VV, 0], [0, VV, 0]], null, { alpha: a, stroke: "rgba(110,150,240,0.15)", sw: 1.2 });
  },

  /** 바닥 길(병력 사이 연결선). 옅어서 잉크로 세지 않는다. lit이면 색을 입힌다(그래도 알파 0.33 아래). */
  lane(V, pts3, o = {}) {
    const col = o.col ?? "#8fb0ff";
    I.poly(V, pts3.map((q) => [q[0], q[1], 0.02]), o.k ?? 1, { color: hexA(col, o.lit ? 0.22 : 0.15), w: (o.w ?? 2) * V.zs, dash: o.dash ?? [2 * V.zs, 7 * V.zs], alpha: o.alpha });
  },

  /** 길 위를 흐르는 요청 떼. ph = 흐른 거리(전장 단위, p에 비례) · gap = 간격 · from/to = 보이는 구간(거리).
      keep(i, d)가 false면 그 요청은 건너뛴다. 화면 좌표 목록을 돌려준다. */
  stream(V, pts3, o = {}) {
    const L = I.len(pts3);
    const gap = o.gap ?? 0.9;
    const n = Math.ceil(L / gap) + 1;
    const cyc = n * gap;
    const d0 = o.from ?? 0;
    const d1 = o.to ?? L;
    const fade = o.fade ?? 0.3;
    const out = [];
    if (V.g.ink && !V.g.m && (o.alpha ?? 1) > 0.3) F.inkPath(V, pts3, d0, d1);
    for (let i = 0; i < n; i++) {
      const d = ((((o.ph ?? 0) + i * gap) % cyc) + cyc) % cyc;
      if (d < d0 || d > d1) continue;
      if (o.keep && !o.keep(i, d)) continue;
      const q = I.at(pts3, d);
      const al = clamp((d - d0) / fade) * clamp((d1 - d) / fade) * (o.alpha ?? 1);
      const shape = typeof o.shape === "function" ? o.shape(i) : o.shape;
      F.tail(V, pts3, d, Math.max(d0, d - (o.tailLen ?? 0.45)), { col: o.col, shape, alpha: al, r: o.r });
      out.push(U.orb(V, q, { ...o, shape, alpha: al }));
    }
    return out;
  },
  /** 글 자리 측정 때만: 요청이 지나가는 길 전체를 밝게 칠한다. */
  inkPath(V, pts3, d0, d1) {
    const A = V.P(...I.at(pts3, d0));
    const pts = [A];
    let acc = 0;
    for (let i = 1; i < pts3.length; i++) {
      acc += Math.hypot(pts3[i][0] - pts3[i - 1][0], pts3[i][1] - pts3[i - 1][1], (pts3[i][2] ?? 0) - (pts3[i - 1][2] ?? 0));
      if (acc > d0 && acc < d1) pts.push(V.P(...pts3[i]));
    }
    pts.push(V.P(...I.at(pts3, d1)));
    D.poly(V.g, pts, 1, { color: "#ffffff", w: 12 });
  },
  /** 요청 꼬리. */
  tail(V, pts3, d, dPrev, o = {}) {
    const shape = o.shape ?? "dot";
    const col = o.col ?? (shape === "dia" ? C_.write : shape === "sq" ? C_.file : shape === "spike" ? C_.bot : C_.read);
    const A = V.P(...I.at(pts3, dPrev));
    const B = V.P(...I.at(pts3, d));
    D.line(V.g, A[0], A[1], B[0], B[1], { color: hexA(col, 0.4), w: (o.r ?? 4.6) * 0.9 * V.zs, alpha: o.alpha });
  },
  /** 길 위 거리 d에 요청 하나(꼬리 포함). */
  one(V, pts3, d, o = {}) {
    const L = I.len(pts3);
    if (V.g.ink && !V.g.m) F.inkPath(V, pts3, 0, L);
    if (d < 0 || d > L + 0.001) return null;
    const dd = Math.min(d, L);
    if (o.tail !== false && dd > 0.05) F.tail(V, pts3, dd, Math.max(0, dd - 0.45), o);
    return U.orb(V, I.at(pts3, dd), o);
  },
  /** 한 병력 앞에 서는 줄. ph = 맨 앞 요청이 간 거리 · stop = 맨 앞이 멈추는 거리 · gap = 들어오는 간격 · pack = 줄 선 간격.
      [{ i, d, q, stuck }] 를 돌려준다(그리지는 않는다). */
  pile(pts3, o) {
    const res = [];
    for (let i = 0; i < o.n; i++) {
      const free = o.ph - i * (o.gap ?? 0.8);
      const lim = o.stop - i * (o.pack ?? 0.34);
      const d = Math.min(free, lim);
      if (d < (o.from ?? 0)) continue;
      res.push({ i, d, q: I.at(pts3, d), stuck: free >= lim });
    }
    return res;
  },
  /** 빛줄기: a에서 b로 k(0..1)만큼 뻗고, 1을 넘으면 사라진다(hold면 남는다). 머리의 화면 좌표. */
  beam(V, a3, b3, k, o = {}) {
    if (k <= 0) return null;
    const g = V.g;
    const A = V.P(a3[0], a3[1], a3[2] ?? 0.5);
    const B = V.P(b3[0], b3[1], b3[2] ?? 0.5);
    const kk = clamp(k);
    const hx = lerp(A[0], B[0], kk);
    const hy = lerp(A[1], B[1], kk);
    const fade = o.hold ? 1 : 1 - clamp((k - 1) / 0.6);
    if (fade <= 0.01) return [hx, hy];
    D.line(g, A[0], A[1], hx, hy, { color: o.col ?? C_.read, w: (o.w ?? 1.6) * V.zs, alpha: (o.alpha ?? 1) * fade * 0.9, glow: 8, dash: o.dash });
    if (kk < 1 || o.head) D.dot(g, hx, hy, (o.r ?? 3.2) * V.zs, { color: "#ffffff", alpha: (o.alpha ?? 1) * fade, glow: 8 });
    return [hx, hy];
  },
  /** 포물선으로 건너뛰는 한 덩이. k 0..1. */
  hop(V, a3, b3, k, o = {}) {
    if (k <= 0 || k >= 1) return null;
    const q = [lerp(a3[0], b3[0], k), lerp(a3[1], b3[1], k), lerp(a3[2] ?? 0.5, b3[2] ?? 0.5, k) + Math.sin(k * Math.PI) * (o.arc ?? 0.8)];
    return U.orb(V, q, o);
  },
};

/** 화면에 붙은 것(HUD · 패널)을 그릴 때: 모바일의 세로 옮김(g.oy)을 되돌린 좌표계에서 fn을 부른다. */
function fixed(g, fn) {
  const oy = g.oy ?? 0;
  if (!oy || g._fx) return fn();
  g._fx = 1;
  g.ctx.save();
  g.ctx.translate(0, -oy);
  const r = fn();
  g.ctx.restore();
  g._fx = 0;
  return r;
}
/** 여러 줄에 걸친 붙박이 그림의 시작 · 끝. */
function fixOn(g) {
  if (g._fx) return;
  g._fx = 1;
  g.ctx.save();
  g.ctx.translate(0, -(g.oy ?? 0));
}
function fixOff(g) {
  if (!g._fx) return;
  g._fx = 0;
  g.ctx.restore();
}
const H = {
  /** 모서리를 깎은 패널. */
  panel(g, x, y, w, h, col, o = {}) {
    const k = o.cut ?? 9;
    // 글 자리 측정 때는 패널 전체를 밝게 칠해, 글이 패널 위에 앉지 않게 한다.
    D.shape(g, [[x + k, y], [x + w, y], [x + w, y + h - k], [x + w - k, y + h], [x, y + h], [x, y + k]], { color: g.ink && (o.alpha ?? 1) > 0.3 ? "#ffffff" : o.fill ?? "rgba(6,10,22,0.9)", stroke: hexA(col, o.edgeA ?? 0.55), sw: 1, alpha: o.alpha });
    D.line(g, x, y + k, x + k, y, { color: col, w: 2, alpha: o.alpha });
    D.line(g, x + w - k, y + h, x + w, y + h - k, { color: col, w: 2, alpha: o.alpha });
  },
  /** 작은 알약 이름표. align: left · center · right. 돌려주는 값 { x, w, h } */
  chip(g, x, y, s, col, o = {}) {
    const px = o.px ?? 12;
    const w = D.width(g, s, { px, w: 800, fam: o.fam }) + 14;
    const h = px + 9;
    const x0 = o.align === "center" ? x - w / 2 : o.align === "right" ? x - w : x;
    D.rect(g, x0, y - h / 2, w, h, { color: o.fill ?? "rgba(6,10,22,0.92)", stroke: hexA(col, 0.85), sw: 1, r: 3, alpha: o.alpha, glow: o.glow, glowColor: col });
    D.text(g, s, x0 + 7, y + px * 0.36, { px, w: 800, color: o.ink ?? col, alpha: o.alpha, fam: o.fam });
    return { x: x0, w, h };
  },
  /** 보스 체력 바(화면 위 가운데). kind: elite · mid · boss. hp 0..1. weak = 약점 이름, weakK 0..1 = 밝혀진 정도. */
  bossBar(g, o) {
    return fixed(g, () => {
    const k = clamp(o.k ?? 1);
    if (k <= 0.01) return null;
    const G = g.G;
    const K = KIND[o.kind ?? "mid"];
    const col = K.c;
    const w = g.m ? G.w : Math.min(480, G.w * 0.52);
    const h = 54;
    const x = g.m ? G.x : G.x + (G.w - w) / 2;
    const y = G.y - (g.m ? 4 : 0) - (1 - E.out(k)) * 18;
    H.panel(g, x, y, w, h, col, { alpha: k });
    U.boss(g, x + 27, y + h / 2, 13.5, { col, glyph: o.glyph, alpha: k });
    D.text(g, K.label, x + 52, y + 19, { px: 10.5, w: 850, color: col, alpha: k });
    D.text(g, o.name, x + 52, y + 39, { px: g.m ? 14.5 : 16, w: 850, color: C_.ink, alpha: k });
    const nameW = D.width(g, o.name, { px: g.m ? 14.5 : 16, w: 850 });
    const bx = Math.max(x + (g.m ? 172 : 204), x + 52 + nameW + 12);
    const bw = x + w - 14 - bx;
    const n = g.m ? 10 : 14;
    const hp = clamp(o.hp ?? 1);
    for (let i = 0; i < n; i++) {
      const on = i / n < hp - 0.001;
      D.shape(g, [[bx + (i * bw) / n + 3, y + 12], [bx + ((i + 1) * bw) / n - 1, y + 12], [bx + ((i + 1) * bw) / n - 4, y + 22], [bx + (i * bw) / n, y + 22]], { color: on ? col : "rgba(255,255,255,0.09)", alpha: k, glow: on ? 6 : 0 });
    }
    const wk = clamp(o.weakK ?? 0);
    D.text(g, "약점", bx, y + 41, { px: 10.5, w: 750, color: C_.ink3, alpha: k });
    if (wk > 0.5) D.text(g, o.weak, bx + 30, y + 41.5, { px: 12.5, w: 850, color: C_.ok, alpha: k * clamp((wk - 0.5) * 2), glow: 6 });
    else D.text(g, "? ? ?", bx + 30, y + 41, { px: 12, w: 800, fam: "mono", color: C_.ink3, alpha: k * (1 - wk * 2) });
    return { x, y, w, h };
      });
  },
  /** 추가 카드. (x, y) = 왼쪽 위. o: badge(기본 「추가」) · line(줄 이름) · name · rows [[항목, 값, 나쁨?], …] · col · k */
  card(g, x, y, o) {
    return fixed(g, () => {
    const k = clamp(o.k ?? 1);
    if (k <= 0.01) return null;
    if (g.m && o.dock !== false) {
      // 모바일: 아래쪽 한 줄(딱지 + 줄 + 이름)
      const G = g.G;
      const col = o.col ?? C_.ok;
      const badge = o.badge ?? "추가";
      const label = (o.line ? o.line + " · " : "") + o.name;
      const w = D.width(g, label, { px: 13, w: 850 }) + D.width(g, badge, { px: 10.5, w: 850 }) + 44;
      const x = G.x + G.w - w;
      const y = G.y + G.h - 54 + (1 - E.out(k)) * 10;
      H.panel(g, x, y, w, 30, col, { alpha: k, cut: 7 });
      const bw = D.width(g, badge, { px: 10.5, w: 850 }) + 12;
      D.rect(g, x + 9, y + 7, bw, 16, { color: col, alpha: k, r: 2 });
      D.text(g, badge, x + 9 + bw / 2, y + 19, { px: 10.5, w: 850, color: "#05070c", align: "center", alpha: k });
      D.text(g, label, x + 9 + bw + 8, y + 20, { px: 13, w: 850, color: C_.ink, alpha: k });
      return { x, y, w, h: 30 };
    }
    const rows = o.rows ?? [];
    const w = o.w ?? (g.m ? 206 : 236);
    const h = 54 + rows.length * 19 + 5;
    const col = o.col ?? C_.ok;
    const G = g.G;
    // 새 병력 카드는 화면 오른쪽 아래에 붙박이로 뜬다(대열 패널의 짝). dock: false면 (x, y)에 둔다.
    const dock = o.dock !== false;
    const xx = dock ? G.x + G.w - w : clamp(x, G.x, G.x + G.w - w);
    const yy = (dock ? (g.m ? G.y + G.h - h - 26 : g.H - h - 18 / g.k) : clamp(y, G.y, G.y + G.h - h)) + (1 - E.out(k)) * 14;
    H.panel(g, xx, yy, w, h, col, { alpha: k });
    const badge = o.badge ?? "추가";
    const bw = D.width(g, badge, { px: 10.5, w: 850 }) + 12;
    D.rect(g, xx + 12, yy + 10, bw, 16, { color: col, alpha: k, r: 2 });
    D.text(g, badge, xx + 12 + bw / 2, yy + 22, { px: 10.5, w: 850, color: "#05070c", align: "center", alpha: k });
    if (o.line) D.text(g, o.line, xx + 12 + bw + 8, yy + 22, { px: 11, w: 800, color: col, alpha: k });
    D.text(g, o.name, xx + 12, yy + 46, { px: 17, w: 850, color: C_.ink, alpha: k });
    rows.forEach(([a, b, bad], i) => {
      const ry = yy + 66 + i * 19;
      D.text(g, a, xx + 12, ry, { px: 11, w: 650, color: C_.ink3, alpha: k });
      D.text(g, b, xx + 62, ry, { px: 12, w: 700, color: bad ? "#ff8aa3" : C_.ink2, alpha: k });
    });
    return { x: xx, y: yy, w, h };
      });
  },
  /** 대열 패널: 줄마다 가진 병력을 칸으로 보여 준다. have = 병력 이름 배열, now = 방금 얻은 병력, base 0..1 = 본진 방패. */
  roster(g, have, o = {}) {
    return fixed(g, () => {
    const G = g.G;
    const a = o.alpha ?? 1;
    const base = clamp(o.base ?? 1);
    const bc = base > 0.6 ? C_.ok : base > 0.3 ? C_.warn : C_.bad;
    if (g.m) {
      const y = G.y + G.h - 16;
      const w = G.w / 4;
      LINES.forEach((L, i) => {
        const x = G.x + i * w;
        D.text(g, L.id, x, y + 10, { px: 10.5, w: 800, color: L.c, alpha: a });
        L.units.forEach((un, j) => {
          const on = have.includes(un);
          D.rect(g, x + 27 + j * 10, y + 2, 7, 8, { color: on ? C_[un] : "rgba(255,255,255,0.09)", r: 1, alpha: a, glow: un === o.now ? 8 : 0 });
        });
      });
      return null;
    }
    const w = 158;
    const h = 126;
    const x = Math.max(16 / g.k, G.x - 46);
    const y = g.H - h - 18 / g.k;
    H.panel(g, x, y, w, h, "#9fb6ff", { alpha: a, edgeA: 0.4 });
    D.text(g, "대열", x + 12, y + 21, { px: 11.5, w: 850, color: C_.ink2, alpha: a });
    LINES.forEach((L, i) => {
      const ry = y + 43 + i * 18;
      D.text(g, L.id, x + 12, ry, { px: 11.5, w: 800, color: L.c, alpha: a });
      L.units.forEach((un, j) => {
        const on = have.includes(un);
        const px = x + 48 + j * 17;
        D.rect(g, px, ry - 10, 12, 12, { color: on ? C_[un] : "rgba(255,255,255,0.07)", stroke: on ? null : "rgba(255,255,255,0.14)", sw: 1, r: 2, alpha: a, glow: un === o.now ? 10 : 0 });
        if (un === o.now) D.rect(g, px - 3, ry - 13, 18, 18, { stroke: "#ffffff", sw: 1.2, r: 3, alpha: a * (0.6 + 0.4 * wob(g, 5)) });
      });
    });
    D.text(g, "본진 방패", x + 12, y + h - 10, { px: 10.5, w: 700, color: C_.ink3, alpha: a });
    D.rect(g, x + 64, y + h - 18, w - 76, 8, { color: "rgba(255,255,255,0.09)", alpha: a, r: 1 });
    D.rect(g, x + 64, y + h - 18, (w - 76) * base, 8, { color: bc, alpha: a, r: 1, glow: 6 });
    return { x, y, w, h };
      });
  },
  /** 떠오르는 글자. k 0..1 동안 올라가며 사라진다. */
  pop(g, x, y, s, k, col, o = {}) {
    if (k <= 0 || k >= 1) return;
    const a = Math.min(1, k * 6) * (1 - clamp((k - 0.72) / 0.28));
    D.text(g, s, x, y - E.out(k) * (o.rise ?? 24), { px: o.px ?? 13, w: 850, color: col, align: "center", stroke: 3.5, alpha: a * (o.alpha ?? 1), glow: 6, fam: o.fam });
  },
  /** 도장(「막았다」). k 0..1 */
  stamp(g, x, y, s, k, col, o = {}) {
    return fixed(g, () => {
    if (k <= 0.01) return;
    const c = g.ctx;
    const px = o.px ?? (g.m ? 22 : 28);
    const w = D.width(g, s, { px, w: 900 }) + px * 1.1;
    const h = px * 1.7;
    const sc = lerp(2.1, 1, E.out(clamp(k * 1.6)));
    if (g.B) y = Math.max(y, g.B.bottom + 46); // 모바일: 글 띠 아래에 찍는다
    c.save();
    c.translate(x, y);
    c.rotate(o.rot ?? -0.09);
    c.scale(sc, sc);
    c.globalAlpha *= clamp(k * 4);
    D.rect(g, -w / 2, -h / 2, w, h, { color: "rgba(5,10,14,0.86)", stroke: col, sw: 2.5, r: 5, glow: 14, glowColor: col });
    D.rect(g, -w / 2 + 4, -h / 2 + 4, w - 8, h - 8, { stroke: hexA(col, 0.5), sw: 1, r: 3 });
    D.text(g, s, 0, px * 0.36, { px, w: 900, color: col, align: "center", glow: 10 });
    c.restore();
      });
  },
  /** 경보: 화면 가장자리 붉은 빛 + 위아래 빗금 띠. 알파가 낮아 잉크로 세지 않는다. */
  alarm(g, a, col = C_.bad) {
    return fixed(g, () => {
    if (a <= 0.01) return;
    const c = g.ctx;
    const W = g.W;
    const Hh = g.H;
    const pulse = Engine.reduce ? 0.8 : 0.7 + 0.3 * Math.sin(g.t * 5);
    const al = clamp(a) * pulse;
    for (const [x0, x1] of [[0, W * 0.16], [W, W * 0.84]]) {
      const gr = c.createLinearGradient(x0, 0, x1, 0);
      gr.addColorStop(0, hexA(col, 0.26 * al));
      gr.addColorStop(1, hexA(col, 0));
      c.fillStyle = gr;
      c.fillRect(Math.min(x0, x1), 0, Math.abs(x1 - x0), Hh);
    }
    c.save();
    c.globalAlpha *= 0.3 * al;
    c.fillStyle = col;
    const off = Engine.reduce ? 0 : (g.t * 30) % 24;
    for (const y of [g.G.y - 14, Hh - 7]) for (let x = -24 + off; x < W; x += 24) D.shape(g, [[x, y], [x + 12, y], [x + 6, y + 6], [x - 6, y + 6]], { color: col });
    c.restore();
      });
  },
  /** 화살표 달린 설명 줄(화면 좌표). */
  note(g, x, y, s, col, o = {}) {
    D.text(g, s, x, y, { px: o.px ?? 12, w: 750, color: col, align: o.align ?? "center", stroke: 3.5, alpha: o.alpha, fam: o.fam });
  },
  /** 「예시」 꼬리표. */
  eg(g, x, y, o = {}) {
    D.text(g, "예시", x, y, { px: 10, w: 650, color: C_.ink3, align: o.align ?? "left", alpha: o.alpha });
  },
};
