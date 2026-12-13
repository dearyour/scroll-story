/* Boot — 장면(SCENES)마다 섹션 · 캔버스 · 글(시선 자리 옆)을 만들고 스크롤 엔진에 건다. 그다음 스테이지 목록 · HUD · grain을 연결한다.
   CHAPTERS는 build.mjs가 page.html의 <!--ch-x-->에서 만든다(이 스타터에는 없다). */

const CHAPTERS = [
/*__CHAPTERS__*/
].filter(([id, mod]) => mod && document.getElementById(id));

const host = $("#scenes");
const total = SCENES.length + CHAPTERS.length;
const two = (n) => String(n).padStart(2, "0");
// 모바일 빼기: page.html이 <html data-mobile="off">면 휴대폰 배치를 만들지 않은 이야기다. 좁은 화면에도 데스크톱 그림을 쓰고
// 「큰 화면에서 열어 주세요」 안내로 덮는다(base.css .desk-only).
const DESK_ONLY = document.documentElement.dataset.mobile === "off";
if (DESK_ONLY) document.body.insertAdjacentHTML("beforeend", `<div class="desk-only" role="note"><p>이 이야기는 큰 화면에 맞춰 만들었어요.<br>컴퓨터에서 열어 주세요.</p></div>`);

/* ── 시선 한 점(v2) ──
   사람의 시선은 한 번에 한 곳만 본다. 그래서 글과 그림이 같은 곳을, 다른 때에 쓴다.
   박자마다 두 구간이 있다.
   1) 읽기: 그림은 박자 첫 상태에서 멈추고 시선 자리(pin) 둘레만 밝다. 글은 pin 바로 옆, 그림 잉크가 가장 적은 자리에 뜬다.
   2) 보기: 글은 색 그대로 제자리에 남고 그림이 움직인다. 움직임은 pin에서 시작해 다음 박자의 pin에서 끝난다.
   장면은 draw 안에서 g.mark("이름", x, y)로 자리를 알려 주고, 박자는 { pin: "이름" }으로 그 자리를 고른다. */
const HOLD = 0.3; // 박자 앞쪽 몇 할을 읽기 구간으로 쓸지(박자마다 hold로 바꿀 수 있다)
const INK_S = 0.5; // 잉크 측정 해상도
const PROTECT = 40;
// 무대 확대: 장면은 작은 기준 무대(데스크톱 1120×720 · 모바일 350×760)에 맞춰 그리고, 큰 화면에서는 통째로 키운다.
// 그래야 큰 모니터에서 그림 · 라벨이 작아 보이지 않는다(2026-12-08 사용자: "모션 크기가 story-stock에 비해 너무 작다").
const STAGE = { desk: [1120, 720, 1.6], mob: [350, 760, 1.3] }; // pin 둘레에서 글이 비켜 앉는 반지름(pin의 점 · 바로 옆 라벨 자리)
const inkCv = document.createElement("canvas");
const inkCtx = inkCv.getContext("2d", { willReadFrequently: true });
const GAZE = (window.__gaze = {});
const STATES = {};

/** 사각형(CSS px)을 12px 칸으로 나눠, 밝은 그림이 한 점이라도 지나가는 칸의 비율. 가는 선이 글을 가로질러도 잡힌다.
    어두운 칠(스포트라이트 · 글 그늘)과 옅은 격자 · 옅은 띠는 세지 않는다. */
const CELL = 12;
function inkIn(data, w, h, r, s) {
  const cs = Math.max(1, Math.round(CELL * s));
  const x0 = Math.max(0, Math.floor(r.x * s));
  const y0 = Math.max(0, Math.floor(r.y * s));
  const x1 = Math.min(w, Math.ceil((r.x + r.w) * s));
  const y1 = Math.min(h, Math.ceil((r.y + r.h) * s));
  let n = 0;
  let on = 0;
  for (let cy = y0; cy < y1; cy += cs)
    for (let cx = x0; cx < x1; cx += cs) {
      n++;
      hit: for (let y = cy; y < Math.min(y1, cy + cs); y++)
        for (let x = cx; x < Math.min(x1, cx + cs); x++) {
          const i = (y * w + x) * 4;
          if (data[i + 3] > 90 && (data[i] + data[i + 1] + data[i + 2]) / 3 > 70) {
            on++;
            break hit;
          }
        }
    }
  return n ? on / n : 0;
}
/** inkIn과 같은 칸 세기를, 미리 만든 켜짐 지도(0/1)로 한다. */
function inkMaskIn(mask, w, h, r, s) {
  const cs = Math.max(1, Math.round(CELL * s));
  const x0 = Math.max(0, Math.floor(r.x * s));
  const y0 = Math.max(0, Math.floor(r.y * s));
  const x1 = Math.min(w, Math.ceil((r.x + r.w) * s));
  const y1 = Math.min(h, Math.ceil((r.y + r.h) * s));
  let n = 0;
  let on = 0;
  for (let cy = y0; cy < y1; cy += cs)
    for (let cx = x0; cx < x1; cx += cs) {
      n++;
      hit: for (let y = cy; y < Math.min(y1, cy + cs); y++)
        for (let x = cx; x < Math.min(x1, cx + cs); x++)
          if (mask[y * w + x]) {
            on++;
            break hit;
          }
    }
  return n ? on / n : 0;
}
let inkMask = null;
const distTo = (r, x, y) => Math.hypot(Math.max(r.x - x, 0, x - (r.x + r.w)), Math.max(r.y - y, 0, y - (r.y + r.h)));

/** 글 한 박자를 채운다. 태그 = 위계 딱지(하위 · 정예 · 중간 보스 · 최종 보스 …) + 사고 이름. */
function fillSay(say, beat, def) {
  setHTML($(".say-tag", say), `<span class="kd">${esc(def.kind)}</span>${esc(def.name)}`);
  setHTML($(".say-plain", say), esc(beat.plain));
  if (!Engine.reduce) {
    say.classList.remove("is-swap");
    void say.offsetWidth;
    say.classList.add("is-swap");
  }
}

/** 모바일: 박자마다 그림을 세로로 얼마나 옮길지(시선 자리를 글 띠 바로 아래로 데려온다). 화면에 붙은 것(fixed)을 가리키면 0. */
function pansOf(S) {
  const { def, g } = S;
  if (!g.B) return null;
  if (S.pans) return S.pans;
  const W2 = Math.ceil(g.W * g.k * INK_S);
  const H2 = Math.ceil(g.H * g.k * INK_S);
  if (inkCv.width !== W2 || inkCv.height !== H2) {
    inkCv.width = W2;
    inkCv.height = H2;
  }
  const og = { ...g, ctx: inkCtx, marks: {}, ink: true, oy: 0 };
  og.mark = (n, x, y, o) => {
    og.marks[n] = [x, y, o];
  };
  S.pans = def.beats.map((bt, bi) => {
    og.marks = {};
    inkCtx.setTransform(INK_S * g.k, 0, 0, INK_S * g.k, 0, 0);
    inkCtx.clearRect(0, 0, g.W, g.H);
    const b = def.beats[bi + 1]?.at ?? 1;
    def.draw(og, Engine.reduce ? Math.min(0.999, b - 0.001) : bt.at, bi);
    const m = og.marks[bt.pin];
    if (!m || m[2]?.fixed) return 0;
    return Math.round(g.B.bottom + 20 + Math.min(140, m[2]?.up ?? 76) - m[1]);
  });
  return S.pans;
}
/** 모바일 글 띠 자리의 그림을 지운다(띠 아래 가장자리는 부드럽게). */
function eraseBand(c, g, def) {
  const B = g.B;
  const y0 = def.safeTop ? B.top : 0;
  c.save();
  c.globalAlpha = 1;
  c.globalCompositeOperation = "destination-out";
  c.fillStyle = "#000";
  c.fillRect(0, y0, g.W, B.bottom - 8 - y0);
  const gr = c.createLinearGradient(0, B.bottom - 8, 0, B.bottom + 22);
  gr.addColorStop(0, "rgba(0,0,0,1)");
  gr.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = gr;
  c.fillRect(0, B.bottom - 8, g.W, 30);
  c.restore();
}

/** 박자의 글 자리를 정한다: 박자 첫 · 가운데 · 끝 그림을 따로 그려 잉크를 재고, pin 둘레 후보 중 가장 빈 곳을 고른다.
    모바일은 글이 위쪽 글 띠에 늘 같은 자리에 앉고, 그림이 세로로 움직여 pin을 띠 아래로 데려온다. */
function placeSay(S, bi) {
  const { def, g, say } = S;
  const beat = def.beats[bi];
  const a = def.beats[bi].at;
  const b = def.beats[bi + 1]?.at ?? 1;
  const pEnd = Math.min(0.999, b - 0.001);
  const SW = g.W * g.k;
  const SH = g.H * g.k;
  const W2 = Math.ceil(SW * INK_S);
  const H2 = Math.ceil(SH * INK_S);
  const pans = pansOf(S);
  const oy = pans ? pans[bi] : 0;
  if (inkCv.width !== W2 || inkCv.height !== H2) {
    inkCv.width = W2;
    inkCv.height = H2;
  }
  const N = W2 * H2;
  if (!inkMask || inkMask.length !== N) inkMask = new Uint8Array(N);
  else inkMask.fill(0);
  const og = { ...g, ctx: inkCtx, marks: {}, ink: true, oy }; // ink: 요청 흐름은 지나가는 길 전체를 칠한다(글이 길 위에 앉지 않게)
  og.mark = (n, x, y, o) => {
    og.marks[n] = [x, o?.fixed ? y : y + oy];
  };
  const shot = (pp) => {
    inkCtx.setTransform(1, 0, 0, 1, 0, 0);
    inkCtx.clearRect(0, 0, W2, H2);
    inkCtx.setTransform(INK_S * g.k, 0, 0, INK_S * g.k, 0, INK_S * g.k * oy);
    def.draw(og, pp, bi);
    if (g.B) {
      inkCtx.setTransform(INK_S * g.k, 0, 0, INK_S * g.k, 0, 0);
      eraseBand(inkCtx, g, def);
    }
    const d = inkCtx.getImageData(0, 0, W2, H2).data;
    for (let i = 0, j = 0; i < N; i++, j += 4) if (d[j + 3] > 90 && d[j] + d[j + 1] + d[j + 2] > 210) inkMask[i] = 1;
  };
  shot(Engine.reduce ? pEnd : a);
  const first = og.marks;
  og.marks = {};
  if (!Engine.reduce) {
    shot(lerp(a, pEnd, 0.5));
    if (!g.B) shot(pEnd);
  }
  const missing = !beat.pin || !first[beat.pin];
  const pin = (missing ? [g.G.x + g.G.w * 0.5, g.G.y + g.G.h * 0.42] : first[beat.pin]).map((v) => v * g.k);
  const [px, py] = pin;
  const w = say.offsetWidth;
  const h = say.offsetHeight;
  let best = null;
  if (g.B) {
    const r = { x: 16, y: Math.round(Math.max(g.B.top * g.k + 4, g.B.bottom * g.k - h - 10)), w, h }; // 띠 아래쪽에 붙여, 글 바로 밑이 그림이 되게
    best = { ...r, ink: inkMaskIn(inkMask, W2, H2, r, INK_S), cost: 0 };
  } else {
    const topPad = (def.safeTop ?? 0) * g.k; // 보스 체력 바가 있는 장면은 그만큼 내려서 글을 둔다
    const safe = { x0: g.G.x * g.k, y0: 74 + topPad, x1: SW - 96, y1: SH - 22 };
    const cands = [];
    for (const d of [PROTECT + 4, 80, 140, 220, 300]) {
      const e = d * 0.72;
      cands.push(
        [px + d, py - h / 2, d], [px - d - w, py - h / 2, d + 8],
        [px - w / 2, py + d, d], [px - w / 2, py - d - h, d],
        [px + e, py + e, d], [px - w - e, py + e, d + 8],
        [px + e, py - h - e, d], [px - w - e, py - h - e, d + 8],
        // 같은 거리에서 글 상자를 옆 · 위아래로 밀어 본 자리(빈 띠를 더 잘 찾는다)
        [px + d, py - h * 0.12, d + 4], [px + d, py - h * 0.88, d + 4],
        [px - d - w, py - h * 0.12, d + 10], [px - d - w, py - h * 0.88, d + 10],
        [px - w * 0.14, py + d, d + 4], [px - w * 0.86, py + d, d + 4],
        [px - w * 0.14, py - d - h, d + 4], [px - w * 0.86, py - d - h, d + 4],
      );
    }
    for (const [x0, y0, d] of cands) {
      const x = clamp(x0, safe.x0, Math.max(safe.x0, safe.x1 - w));
      const y = clamp(y0, safe.y0, Math.max(safe.y0, safe.y1 - h));
      const r = { x, y, w, h };
      // pin과 그 바로 옆 라벨(반지름 PROTECT)은 글이 덮지 않는다.
      const covers = distTo(r, px, py) < PROTECT;
      const ink = inkMaskIn(inkMask, W2, H2, r, INK_S);
      // 왼쪽 아래 대열 패널 자리는 비워 둔다.
      const onRoster = x < (Math.max(16 / g.k, g.G.x - 46) + 158 + 10) * g.k && y + h > (g.H - 126 - 18 / g.k - 10) * g.k;
      const cost = (onRoster ? 5000 : 0) + ink * 2200 + d * 0.45 + Math.hypot(x - x0, y - y0) * 1.1 + (covers ? 6000 : 0);
      if (!best || cost < best.cost) best = { ...r, ink, cost };
    }
  }
  say.style.transform = `translate(${Math.round(best.x)}px, ${Math.round(best.y)}px)`;
  S.place = { pin, rect: best };
  GAZE[def.id] = {
    beat: bi,
    pin: beat.pin || null,
    missing,
    at: pin.map(Math.round),
    rect: [best.x, best.y, best.w, best.h].map(Math.round),
    ink: +best.ink.toFixed(3),
    dist: Math.round(distTo(best, px, py)),
  };
  if (missing) console.warn(`[gaze] ${def.id} 박자 ${bi}: pin "${beat.pin}"을 g.mark로 알려 주지 않았어요`);
}

/** 지금 화면(살아 있는 캔버스)에서 글 자리 밑의 잉크. check.mjs가 부른다. */
window.__gazeInk = (id) => {
  const S = STATES[id];
  if (!S?.place) return null;
  const { cv, g } = S;
  const k = document.createElement("canvas");
  k.width = cv.width;
  k.height = cv.height;
  const kc = k.getContext("2d", { willReadFrequently: true });
  kc.drawImage(cv, 0, 0);
  return +inkIn(kc.getImageData(0, 0, k.width, k.height).data, k.width, k.height, S.place.rect, g.dpr).toFixed(3);
};

const marks = [];
SCENES.forEach((def, idx) => {
  const sec = el(`<section class="sc" id="${def.id}" style="--len:${def.len};--fc:${LV[(def.ch || 1) - 1].c}" aria-label="${two(idx + 1)} ${esc(def.name)}">
      <div class="st">
        <canvas aria-hidden="true"></canvas>
        <div class="say" aria-hidden="true"><p class="say-tag"></p><p class="say-plain"></p></div>
        <div class="sr-only">${def.beats.map((b) => `<p>${esc(b.plain)}</p>`).join("")}</div>
      </div>
    </section>`);
  host.appendChild(sec);
  const cv = $("canvas", sec);
  const say = $(".say", sec);
  say.style.setProperty("--fc", LV[(def.ch || 1) - 1].c);
  say.style.setProperty("--kc", KIND[kindOf(def.kind)].c);
  const g = { ctx: cv.getContext("2d"), W: 1, H: 1, m: false, G: { x: 0, y: 0, w: 1, h: 1 }, t: 0, dpr: 1, k: 1, marks: {}, oy: 0, B: null };
  g.mark = (n, x, y, o) => {
    g.marks[n] = [x, o?.fixed ? y : y + g.oy];
  };
  const S = (STATES[def.id] = { def, g, cv, say, place: null });
  const ats = def.beats.map((b) => b.at);
  let beatNow = -1;
  let opNow = -1;
  const size = () => {
    const W = innerWidth;
    const H = Engine.vh || innerHeight;
    const dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    g.m = W < 820 && !DESK_ONLY;
    const [bw, bh, kmax] = g.m ? STAGE.mob : STAGE.desk;
    g.k = clamp(Math.min(W / bw, H / bh), 1, kmax);
    g.W = W / g.k;
    g.H = H / g.k;
    g.dpr = dpr;
    // 아래 캡션 띠가 없다. 그림이 HUD 아래 화면 전체를 쓰고, 글은 그림 위 시선 자리 옆에 앉는다.
    const k = g.k;
    if (g.m) {
      g.G = { x: 16 / k, y: 70 / k, w: g.W - 32 / k, h: g.H - (70 + 28) / k };
      // 글 띠: 위 막대(또는 보스 체력 바) 바로 아래 150(무대 단위). 그림은 이 띠를 비워 두고 그 아래에서 논다.
      const top = g.G.y + (def.safeTop ? def.safeTop - 6 : -4);
      g.B = { top, h: 150, bottom: top + 150 };
    } else {
      const gut = Math.max(24, Math.min(80, W * 0.05));
      g.G = { x: gut / k, y: 92 / k, w: g.W - (gut + 120) / k, h: g.H - (92 + 44) / k };
      g.B = null;
    }
    S.pans = null;
    beatNow = -1;
  };
  const s = Engine.add({
    id: def.id,
    resize: size,
    update(p, sc) {
      const bi = stepOf(p, ats);
      const a = ats[bi];
      const b = ats[bi + 1] ?? 1;
      const hEnd = a + (b - a) * (def.beats[bi].hold ?? HOLD);
      // 읽기 구간에서는 그림이 박자 첫 상태로 멈춘다. 보기 구간에서 박자 전체 움직임을 다 보여 준다.
      // 동작 줄이기: 박자의 완성 상태를 그리고, 글과 그림을 함께 둔다.
      let pe;
      let k;
      if (Engine.reduce) {
        pe = Math.min(0.999, b - 0.001);
        k = 1;
      } else if (p < hEnd) {
        pe = a;
        k = 0;
      } else {
        k = (p - hEnd) / Math.max(1e-6, b - hEnd);
        pe = a + k * (b - a);
      }
      if (bi !== beatNow) {
        beatNow = bi;
        fillSay(say, def.beats[bi], def);
        placeSay(S, bi);
        hudSync();
      }
      g.t = Engine.reduce ? 0 : Engine.t;
      const c = g.ctx;
      // 모바일: 박자의 시선 자리가 글 띠 아래에 오도록 그림을 세로로 옮긴다. 다음 박자 자리로는 박자 끝 24%에서 옮겨 간다.
      const pans = pansOf(S);
      let oy = 0;
      if (pans) {
        const kk = bi + 1 < ats.length ? E.inOut(clamp((pe - (a + (b - a) * 0.76)) / ((b - a) * 0.24))) : 0;
        oy = lerp(pans[bi], pans[bi + 1] ?? pans[bi], kk);
      }
      g.oy = oy;
      c.setTransform(g.dpr * g.k, 0, 0, g.dpr * g.k, 0, 0);
      c.clearRect(0, 0, g.W, g.H);
      c.setTransform(g.dpr * g.k, 0, 0, g.dpr * g.k, 0, g.dpr * g.k * oy);
      // 장면 사이: 나가는 그림은 무대가 밀려 올라가기 시작하면 빠르게 사라지고, 들어오는 그림은 무대가 거의 다 들어온 뒤 켜진다.
      const fade = Engine.reduce ? 1 : clamp((sc.enter - 0.5) / 0.45) * (1 - clamp(sc.exit * 2.5));
      c.globalAlpha = fade;
      def.draw(g, pe, bi);
      c.globalAlpha = 1;
      if (g.B) {
        c.setTransform(g.dpr * g.k, 0, 0, g.dpr * g.k, 0, 0);
        eraseBand(c, g, def);
      }
      // 시선 자리: 읽는 동안 pin 둘레만 밝히고, 글과 pin을 가는 선으로 잇는다. 그림이 움직이기 시작하면 걷힌다.
      // 시선 표시(빛 · 고리 · 이음선)는 화면 좌표로 그린다.
      c.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
      const P = S.place;
      const spot = Engine.reduce ? 0.55 : 1 - E.out(clamp(k / 0.35));
      if (P && spot > 0.01) {
        const [px, py] = P.pin;
        const r = P.rect;
        const R0 = g.m ? 90 : 150;
        const R1 = g.m ? 330 : 560;
        const gr = c.createRadialGradient(px, py, R0, px, py, R1);
        gr.addColorStop(0, "rgba(4,6,12,0)");
        gr.addColorStop(1, "rgba(4,6,12,0.8)");
        c.save();
        c.globalAlpha = spot * fade;
        c.fillStyle = gr;
        c.fillRect(0, 0, g.W * g.k, g.H * g.k);
        const nx = clamp(px, r.x, r.x + r.w);
        const ny = clamp(py, r.y, r.y + r.h);
        const ring = 13 + (Engine.reduce ? 0 : Math.sin(g.t * 3) * 2.5);
        const dd = Math.hypot(px - nx, py - ny);
        D.dot(g, px, py, ring, { fill: false, ring: C_.ink2, ringW: 1.5 });
        if (dd > ring + 10) {
          const ux = (nx - px) / dd;
          const uy = (ny - py) / dd;
          D.line(g, px + ux * (ring + 4), py + uy * (ring + 4), nx - ux * 6, ny - uy * 6, { color: C_.ink2, w: 1, alpha: 0.8 });
        }
        c.restore();
      }
      if (document.documentElement.classList.contains("gaze-debug") && P) {
        D.rect(g, P.rect.x - 4, P.rect.y - 4, P.rect.w + 8, P.rect.h + 8, { stroke: "#ff2bd6", sw: 2 });
        D.dot(g, P.pin[0], P.pin[1], 5, { color: "#ff2bd6" });
      }
      // 글: 색을 그대로 둔다. 사람들은 글을 먼저 읽고 그림을 보니까 흐리게 할 필요가 없다(2026-12-08 사용자).
      const op = Math.round(fade * 100) / 100;
      if (op !== opNow) {
        opNow = op;
        say.style.opacity = op;
      }
    },
  });
  marks.push({ id: def.id, num: two(idx + 1), name: def.name, s });
});

for (const [id, mod] of CHAPTERS) {
  mod.build?.();
  const s = Engine.add({ id, update: (p, sc) => mod.update?.(p, sc), resize: (sc) => mod.resize?.(sc), hide: (sc) => mod.hide?.(sc) });
  marks.push({ id, num: two(marks.length + 1), name: "원문 번역", s });
}

/* 장 칩: 장면의 ch(장 번호)로 묶는다. 칩을 누르면 그 장 첫 장면으로 간다. */
const chipHost = $("#hudCh");
if (chipHost && typeof CH_NAMES !== "undefined") {
  chipHost.innerHTML = CH_NAMES.map((n, i) => {
    const first = SCENES.find((d) => d.ch === i + 1);
    return first ? `<li><a href="#${first.id}" data-jump="${first.id}" data-ch="${i + 1}" style="--fc:${LV[i].c}"><i>${esc(LV[i].id)}</i>${esc(n)}</a></li>` : "";
  }).join("");
}
const chipLinks = chipHost ? $$("a", chipHost) : [];

/* 레일 · HUD */
const rail = $("#rail");
// 심도계: 심도가 바뀌는 자리마다 심도 이름표(L5 메인보드 · 30cm)를 넣는다. 지금 심도는 밝게, 지난 심도는 켜진 채로 남는다.
rail.innerHTML = marks
  .map((m, i) => {
    const d = SCENES.find((x) => x.id === m.id);
    const prev = i > 0 ? SCENES.find((x) => x.id === marks[i - 1].id) : null;
    const f = d ? LV[(d.ch || 1) - 1] : null;
    const kd = d ? kindOf(d.kind) : "ready";
    const head = f && (!prev || prev.ch !== d.ch) ? `<li class="fl" data-ch="${d.ch}" style="--fc:${f.c}" aria-hidden="true"><span>${esc(f.name)}</span><b>${esc(f.id)}</b></li>` : "";
    return `${head}<li><a href="#${m.id}" data-i="${i}" data-ch="${d ? d.ch : 0}" data-kind="${kd}" style="--kc:${KIND[kd].c}"><span>${d ? esc(d.kind) + " · " : ""}${esc(m.name)}</span><i></i></a></li>`;
  })
  .join("");
const railLv = $$(".fl", rail);
const hudLv = $("#hudLv");
const railLinks = $$("a", rail);
const jump = (id) => {
  const s = Engine.scenes.find((x) => x.id === id);
  if (!s) return;
  scrollTo({ top: s.top + 2, behavior: Engine.reduce ? "auto" : "smooth" });
};
rail.addEventListener("click", (e) => {
  const a = e.target.closest("a");
  if (!a) return;
  e.preventDefault();
  jump(marks[Number(a.dataset.i)].id);
});
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-jump]");
  if (!a) return;
  e.preventDefault();
  jump(a.dataset.jump);
});
$("#hudTotal").textContent = two(total);
let cur = -1;
function hudSync() {
  const mid = Engine.y + Engine.vh * 0.5;
  let ci = 0;
  marks.forEach((m, i) => {
    if (mid >= m.s.top) ci = i;
  });
  if (ci === cur) return;
  cur = ci;
  $("#hudNum").textContent = marks[ci].num;
  const chNow = SCENES.find((d) => d.id === marks[ci].id)?.ch;
  chipLinks.forEach((a) => (Number(a.dataset.ch) === chNow ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  railLv.forEach((li) => {
    const c = Number(li.dataset.ch);
    li.classList.toggle("is-now", c === chNow);
    li.classList.toggle("is-past", c < chNow);
  });
  railLinks.forEach((a) => a.classList.toggle("is-past", Number(a.dataset.ch) < chNow));
  const dNow = SCENES.find((d) => d.id === marks[ci].id);
  if (hudLv && dNow) {
    const kd = KIND[kindOf(dNow.kind)];
    hudLv.innerHTML = `<span class="kd">${esc(dNow.kind)}</span>${esc(dNow.name)}`;
    hudLv.style.setProperty("--kc", kd.c);
  }
  chipLinks.forEach((a) => a.classList.toggle("is-past", Number(a.dataset.ch) < chNow));
  railLinks.forEach((a, i) => (i === ci ? a.setAttribute("aria-current", "step") : a.removeAttribute("aria-current")));
}

/* grain */
(() => {
  const c = document.createElement("canvas");
  c.width = c.height = 180;
  const x = c.getContext("2d");
  const img = x.createImageData(180, 180);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = (Math.random() * 255) | 0;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  $("#grain").style.backgroundImage = `url(${c.toDataURL()})`;
})();
let grainT = 0;
const xp = $("#hudXp");
let xpNow = -1;
Engine.on((E2) => {
  hudSync();
  // 작전 진행 막대: 페이지 전체 스크롤 비율(숫자는 찍지 않는다). 색은 지금 층 색.
  const max = Math.max(1, document.documentElement.scrollHeight - E2.vh);
  const k = Math.round(clamp(E2.y / max) * 400) / 400;
  if (xp && k !== xpNow) {
    xpNow = k;
    xp.style.width = `${k * 100}%`;
    const d = SCENES.find((x) => x.id === marks[Math.max(0, cur)]?.id);
    if (d) xp.style.setProperty("--xc", LV[(d.ch || 1) - 1].c);
  }
  if (!E2.reduce && E2.t - grainT > 0.09) {
    grainT = E2.t;
    $("#grain").style.backgroundPosition = `${(Math.random() * 180) | 0}px ${(Math.random() * 180) | 0}px`;
  }
});

Engine.start();
