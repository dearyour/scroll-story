/* s20 마이그레이션 — 왼쪽에 V1__orders.sql 카드, 오른쪽에 orders 테이블, 오른쪽 위에 Flyway 상자(모바일은 세로로 쌓아요).
   박자 1: 카드의 칸 줄(id · menu · qty · won · status)이 하나씩 밝아지고, 그 줄의 칸 이름이 낱말째 떨어져 나와 테이블 머리칸으로 날아가
   칸이 하나씩 생겨요(SQL 파일이 테이블 모양을 정해요). 끝에 주문 한 줄(1031 · 아메리카노 · 1 · 4500 · PAID)이 테이블로 미끄러져 들어와요.
   박자 2: Flyway 상자에 파일 목록이 뜨고, 빛줄이 V1 줄을 훑은 뒤 체크가 찍히고 applied 1 migration 로그가 찍혀요.
   박자 3: V2__orders_memo.sql 카드가 V1 아래 오고, add column memo 줄에서 memo 낱말이 날아가 테이블 오른쪽 끝에 새 칸이 자라요.
   Flyway 목록에 V2가 더해져 V2만 훑고 체크돼요. V1 카드는 그대로예요(제목은 밝게, 몸통만 흐리게 — 모바일은 자리가 없어 제목만 남겨요). */

const ATS20 = [0, 0.33, 0.66];
const SQL20_V1 = ["create table orders (", "  id bigserial primary key,", "  menu varchar(50) not null,", "  qty int not null,", "  won int not null,", "  status varchar(20) not null"];
const SQL20_V2 = ["alter table orders", "  add column memo varchar(200);"];
const COLS20 = ["id", "menu", "qty", "won", "status"];
const ROW20 = ["1031", "아메리카노", "1", "4500", "PAID"];
const LOG20 = "applied 1 migration";

function vis20(g, first, last, bi, p, after = 0.3) {
  if (Engine.reduce) return bi < first ? 0 : bi <= last ? 1 : after;
  if (p < ATS20[first]) return 0;
  if (last >= 2) return 1;
  return lerp(1, after, seg(p, ATS20[last + 1] - 0.06, ATS20[last + 1] - 0.012));
}
function ghost20(first, p) {
  if (Engine.reduce || first === 0 || p >= ATS20[first]) return 0;
  return 0.3 * seg(p, ATS20[first] - 0.05, ATS20[first] - 0.012);
}
const fill20 = (a) => `rgba(10,10,13,${(0.86 * clamp((a - 0.3) / 0.7)).toFixed(3)})`;
const textW20 = (g, s, px, w = 700, mono = false) => {
  g.ctx.save();
  D.font(g, px, w, mono ? MONO : SANS);
  const tw = g.ctx.measureText(s).width;
  g.ctx.restore();
  return tw;
};

function lay20(g) {
  const { G, m } = g;
  if (m) {
    const slot = G.y + 135;
    return {
      m,
      px: 13,
      v1: { x: G.x, y: slot },
      v2: { x: G.x, y: slot + 191, title: true },
      tbl: { x: G.x + 2, y: slot + 332, hdr: 28, row: 28, cols: [34, 74, 34, 44, 54], memo: 44, px: 13 },
      fly: { x: G.x, y: slot + 402, w: G.w, h: 118, r0: 48, rh: 26, log: 104 },
    };
  }
  return {
    m,
    px: 15,
    v1: { x: G.x, y: G.y + 150 },
    tbl: { x: G.x + 380, y: G.y + 250, hdr: 36, row: 36, cols: [60, 120, 60, 76, 92], memo: 92, px: 15 },
    fly: { x: G.x + G.w - 300, y: G.y + 10, w: 300, h: 150, r0: 54, rh: 28, log: 122 },
    v2: { x: G.x, y: G.y + 484, title: false },
  };
}

/* 테이블: 머리칸(kCols = 보이는 수, 소수면 마지막 칸이 자라는 중)과 주문 한 줄(kRow), memo 칸(memoK). */
function table20(g, T, kCols, kRow, memoK, alpha = 1) {
  const n = Math.min(COLS20.length, kCols);
  let x = T.x;
  const cells = [];
  for (let i = 0; i < COLS20.length; i++) {
    const full = T.cols[i];
    const w = i < Math.floor(n) ? full : i < n ? full * E.out(n - i) : 0;
    cells.push({ x, w, name: COLS20[i], val: ROW20[i] });
    x += w;
  }
  const memoW = T.memo * E.out(memoK);
  cells.push({ x, w: memoW, name: "memo", val: "" });
  const totalW = x + memoW - T.x;
  const c = g.ctx;
  for (const cell of cells) {
    if (cell.w <= 0.5) continue;
    c.save();
    c.beginPath();
    c.rect(cell.x, T.y, cell.w, T.hdr + T.row);
    c.clip();
    D.rect(g, cell.x, T.y, cell.w, T.hdr, { color: tint(C_.db, 0.18), stroke: C_.db, sw: 1.2, alpha });
    D.text(g, cell.name, cell.x + 8, T.y + T.hdr * 0.5 + T.px * 0.36, { px: T.px, w: 800, fam: "mono", color: C_.db, alpha });
    c.restore();
  }
  if (kRow > 0 && totalW > 0) {
    const k = E.out(kRow);
    c.save();
    c.beginPath();
    c.rect(T.x, T.y + T.hdr, totalW, T.row);
    c.clip();
    const dx = (1 - k) * -totalW;
    D.rect(g, T.x + dx, T.y + T.hdr, totalW, T.row, { color: tint(C_.row, 0.14), stroke: C_.row, sw: 1.2, alpha });
    for (const cell of cells) {
      if (cell.w <= 0.5 || !cell.val) continue;
      D.text(g, cell.val, cell.x + dx + 8, T.y + T.hdr + T.row * 0.5 + T.px * 0.36, { px: T.px, w: 700, fam: /^[0-9A-Z]+$/.test(cell.val) ? "mono" : undefined, color: C_.ink, alpha });
    }
    c.restore();
  }
  return { cells, totalW, h: T.hdr + T.row };
}

/* Flyway 상자: 파일 목록(체크 동그라미 · 이름 · 훑는 빛줄)과 로그. */
function flyway20(g, F, rows, logs, alpha, m) {
  if (alpha <= 0) return;
  const px = m ? 13 : 14;
  W.box(g, F.x, F.y, F.w, F.h, "Flyway", C_.db, { alpha, px: m ? 14 : 15 });
  rows.forEach((r, i) => {
    const y = F.y + F.r0 + i * F.rh;
    const a = alpha * r.alpha;
    if (a <= 0) return;
    D.dot(g, F.x + 24, y - 4, 7, { fill: false, ring: r.check > 0 ? C_.ok : C_.ink3, ringW: 1.4, alpha: a });
    if (r.check > 0) D.poly(g, [[F.x + 20, y - 4], [F.x + 23, y - 1], [F.x + 29, y - 8]], E.out(r.check), { color: C_.ok, w: 2, alpha: a });
    D.text(g, r.name, F.x + 44, y, { px, w: 700, fam: "mono", color: r.check > 0 ? C_.ink : C_.ink2, alpha: a });
    if (r.scan > 0 && r.scan < 1) {
      const sx = F.x + 14 + (F.w - 28) * r.scan;
      D.line(g, sx, y - px, sx, y + 5, { color: C_.amber, w: 2, glow: 14, alpha: a });
      D.rect(g, sx - 60, y - px, 60, px + 5, { color: tint(C_.amber, 0.12), alpha: a });
    }
  });
  logs.forEach((k, i) => {
    if (k <= 0) return;
    D.text(g, typedS(LOG20, k), F.x + 24, F.y + F.log + i * 20, { px: m ? 12.5 : 13, w: 600, fam: "mono", color: C_.ok, alpha });
  });
}

scene({
  id: "s20",
  len: 330,
  ...T("s20", ATS20, [0.38, 0.32, 0.34]),
  draw(g, p, bi) {
    const { m } = g;
    const L = lay20(g);
    const rd = Engine.reduce;
    D.grid(g, 0.45);

    const a1 = vis20(g, 0, 0, bi, p, m ? 0 : 0.3); // V1 몸통(제목은 늘 밝게)
    const aF = vis20(g, 1, 2, bi, p); // Flyway 상자
    const a2 = vis20(g, 2, 2, bi, p); // V2 카드
    const gF = ghost20(1, p);
    const g2 = ghost20(2, p);

    // ── 시간표 ──
    const wordT = (i) => seg(p, 0.03 + i * 0.045, 0.03 + i * 0.045 + 0.045); // 박자 1: 줄 1..5 낱말 비행
    const rowK = seg(p, 0.26, 0.31);
    const f0 = seg(p, 0.34, 0.38); // 박자 2: 목록 등장
    const f1 = seg(p, 0.4, 0.47); // V1 훑기
    const f2 = seg(p, 0.47, 0.5); // 체크
    const f3 = seg(p, 0.51, 0.6); // 로그
    const v0 = seg(p, 0.66, 0.7); // 박자 3: V2 카드 제자리로
    const v1 = seg(p, 0.71, 0.81); // memo 낱말 비행
    const v2 = seg(p, 0.8, 0.87); // 칸이 자라요
    const v3 = seg(p, 0.88, 0.91); // 목록에 V2
    const v4 = seg(p, 0.91, 0.96); // V2 훑기
    const v5 = seg(p, 0.96, 0.985); // 체크
    const v6 = seg(p, 0.97, 1); // 로그

    // ── V1 카드 ──
    const hiLines = [];
    for (let i = 0; i < 5; i++) if (wordT(i) > 0 && p < ATS20[1]) hiLines.push(i + 1);
    const card1 = W.code(g, L.v1.x, L.v1.y, SQL20_V1, { title: "V1__orders.sql", color: C_.db, hi: hiLines.length ? hiLines : undefined, px: L.px, alpha: a1, fill: fill20(a1) });
    if (a1 < 1) D.text(g, "V1__orders.sql", card1.x + 16, card1.y + L.px + 4, { px: L.px - 2, w: 700, fam: "mono", color: C_.db, alpha: 0.9 }); // V1은 고치지 않아요
    const v1Pin = [card1.x + 16 + 40, card1.y + 16];

    // ── 테이블 ──
    let kCols = 0;
    for (let i = 0; i < 5; i++) {
      const t = wordT(i);
      if (t >= 1) kCols = i + 1;
      else if (t > 0) kCols = i + seg(t, 0.75, 1);
    }
    if (p >= ATS20[1]) kCols = 5;
    const memoK = p >= 0.66 ? (rd && bi < 2 ? 0 : v2) : 0;
    table20(g, L.tbl, kCols, p >= ATS20[1] ? 1 : rowK, memoK);
    const hdrY = L.tbl.y + L.tbl.hdr * 0.5 + L.tbl.px * 0.36;
    const colX = (i) => L.tbl.x + L.tbl.cols.slice(0, i).reduce((s, w) => s + w, 0) + 8;
    const flyWord = (word, from, to, t) => {
      if (t <= 0 || t >= 1) return;
      const k = E.inOut(t);
      const x = lerp(from[0], to[0], k);
      const y = lerp(from[1], to[1], k) - Math.sin(k * Math.PI) * (m ? 16 : 30);
      D.text(g, word, x, y, { px: lerp(L.px, L.tbl.px, k), w: 800, fam: "mono", color: C_.db, glow: 12 });
    };
    if (p < ATS20[1] && !(rd && bi > 0)) {
      const indent = textW20(g, "  ", L.px, 600, true);
      for (let i = 0; i < 5; i++) {
        const line = card1.lines[i + 1];
        flyWord(COLS20[i], [line.x + indent, line.cy + L.px * 0.36], [colX(i), hdrY], seg(wordT(i), 0, 0.8));
      }
    }

    // ── Flyway 상자 ──
    const F = L.fly;
    const inB3 = p >= ATS20[2] && !(rd && bi < 2);
    const rows = [{ name: "V1__orders.sql", scan: p >= 0.66 ? 1 : f1, check: p >= 0.66 ? 1 : f2, alpha: p >= 0.66 ? 1 : f0 }];
    if (inB3) rows.push({ name: "V2__orders_memo.sql", scan: v4, check: v5, alpha: v3 });
    const logs = [p >= 0.66 ? 1 : f3];
    if (inB3) logs.push(v6);
    flyway20(g, F, rows, logs, aF, m);
    if (gF > 0) D.rect(g, F.x, F.y, F.w, F.h, { stroke: C_.db, sw: 1.5, r: 14, alpha: gF });
    const flyPin = [F.x + 24, F.y + F.r0 - 4];

    // ── V2 카드 ──
    const lift = (1 - E.out(v0)) * 14;
    const card2 = W.code(g, L.v2.x, L.v2.y + lift, SQL20_V2, { title: L.v2.title ? "V2__orders_memo.sql" : undefined, color: C_.db, hi: v1 > 0 || v2 > 0 ? [1] : [0, 1], px: L.px, alpha: a2, fill: fill20(a2) });
    if (g2 > 0) D.rect(g, card2.x, card2.y, card2.w, card2.h, { stroke: C_.db, sw: 1.5, r: 10, alpha: g2 });
    if (!L.v2.title) D.text(g, "V2__orders_memo.sql", card2.x + 16, card2.y + card2.h + 20, { px: L.px - 1, w: 700, fam: "mono", color: C_.db, alpha: a2 * 0.9 });
    const v2Pin = L.v2.title ? [card2.x + 16 + 40, L.v2.y + 16] : [card2.lines[0].x + 40, card2.lines[0].cy - lift];
    if (inB3) {
      const line = card2.lines[1];
      flyWord("memo", [line.x + textW20(g, "  add column ", L.px, 600, true), line.cy + L.px * 0.36], [colX(5), hdrY], v1);
    }

    /* 시선 자리 */
    g.mark("migrate", v1Pin[0], v1Pin[1]);
    g.mark("flyway", flyPin[0], flyPin[1]);
    g.mark("v2", v2Pin[0], v2Pin[1]);
  },
});
