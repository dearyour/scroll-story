/* s06 켜질 때 로그 · 오른쪽 위 터미널 한 판에 켜질 때 로그가 한 줄씩 올라와요(첫 줄만 보이다가 넷이 차례로 찍혀요). 글은 왼쪽 빈자리에 앉아요.
   두 번째 박자에 `Tomcat started on port 8080` 줄이 초록으로 밝고, 그 줄 끝에서 빛 한 점이 아래 서버 상자의 문(8080)으로 날아가요.
   문이 열리고, 왼쪽 아래에서 주문 요청 알약이 올라와 문 앞에 서요(요청을 받을 준비).
   세 번째 박자에 둘째 줄부터 아래가 흐려지고, 둘째 줄 자리에 빨간 실패 로그가 타자로 찍혀요. 커서가 그 아래에서 멈추고, 톰캣 줄은 흐린 자국만 남아요.
   서버 상자가 어두워지고, 실패 줄 앞에서 꺾인 화살표가 왼쪽 아래 application.yml 카드의 `url: …localhost:5432/cafe` 줄로 내려가요(같은 5432). */

const LOG06_D = ["Starting CafeApplication using Java 21", "HikariPool-1 - Start completed.", "Flyway: applied 1 migration", "Tomcat started on port 8080 (http)", "Started CafeApplication in 2.4 seconds"];
const LOG06_M = ["Starting CafeApplication", "HikariPool-1 - Start completed.", "Flyway: applied 1 migration", "Tomcat started on port 8080", "Started in 2.4 seconds"];
const FAIL06_D = "Connection to localhost:5432 refused";
const FAIL06_M = "localhost:5432 refused";
const YML06_D = ["datasource:", "  url: jdbc:postgresql://localhost:5432/cafe"];
const YML06_M = ["datasource:", "  url: localhost:5432/cafe"];

function lay06(g) {
  const { G, m } = g;
  if (m) {
    const term = { x: G.x, y: G.y + 170, w: G.w, px: 13 };
    const box = { x: G.x + 120, y: G.y + 442, w: G.w - 120, h: 100 };
    const door = { x: box.x, y: box.y + box.h / 2, w: 44, h: 70, side: "left" };
    return { m, term, box, door, pillFrom: { x: G.x - 110, y: door.y }, pillTo: { x: door.x - 22 - 16 - 38, y: door.y }, card: { x: G.x, y: G.y + 457, px: 13 }, ax: G.x + G.w - 30 };
  }
  // 왼쪽은 글이 앉는 빈자리(글 상자 너비 + 여유). 터미널은 그 오른쪽에 붙인다.
  const textW = Math.min(720 / g.k, 0.46 * g.W);
  let tx = G.x + textW + 44 + 8 + 6;
  let tw = G.x + G.w - tx;
  if (tw > 560) {
    tw = 560;
    tx = G.x + G.w - 560;
  }
  const term = { x: tx, y: G.y + 40, w: tw, px: tw >= 440 ? 17 : 15 };
  const box = { x: G.x + G.w - 300, y: G.y + 250, w: 300, h: 170 };
  const door = { x: box.x, y: box.y + box.h / 2, w: 60, h: 104, side: "left" };
  const cardW = 428;
  return { m, term, box, door, pillFrom: { x: G.x + 250, y: G.y + G.h - 60 }, pillTo: { x: door.x - 30 - 16 - 118, y: door.y }, card: { x: G.x, y: G.y + G.h - 130, px: 15, w: cardW }, ax: tx - 20 };
}

/** 터미널 한 판(W.term과 같되 모바일은 테두리 없이 어두운 판만 · 글 상자가 윗변과 겹쳐도 잉크가 안 생긴다). */
function term06(g, x, y, w, lines, o = {}) {
  const px = o.px ?? 14;
  const lh = px * 1.7;
  const pad = 14;
  const h = lines.length * lh + pad * 2 + 10;
  D.rect(g, x, y, w, h, { color: "rgba(8,8,10,0.9)", stroke: g.m ? undefined : C_.line2, sw: 1.2, r: 10 });
  if (o.title) D.text(g, o.title, x + pad, y + pad + 2, { px: px - 2, w: 800, fam: "mono", color: C_.ink2 });
  const n = o.k == null ? lines.length : Math.ceil(clamp(o.k) * lines.length);
  const out = [];
  lines.forEach((l, i) => {
    const yy = y + pad + 12 + (i + 1) * lh;
    if (i < n) D.text(g, l.t, x + pad, yy, { px, w: 600, fam: "mono", color: l.c ?? C_.ink2 });
    out.push({ x: x + pad, y: yy - px * 0.4 });
  });
  return { x, y, w, h, lines: out };
}

/** 서버 상자 + 왼벽의 문(8080). open 0..1 문이 열리는 정도(문짝이 위쪽을 축으로 접힌다). */
function server06(g, L, { alpha = 1, open = 0, glow = 0 }) {
  const { box, door, m } = L;
  const col = C_.ok;
  W.box(g, box.x, box.y, box.w, box.h, "", C_.ink2, { alpha });
  D.text(g, "서버", box.x + door.w / 2 + 22, box.y + 24, { px: m ? 14 : 16, w: 800, color: C_.ink2, alpha });
  const x0 = door.x - door.w / 2;
  const y0 = door.y - door.h / 2;
  D.rect(g, x0, y0, door.w, door.h, { color: "rgba(8,8,10,0.9)", stroke: col, sw: 1.8, r: 8, alpha, glow });
  const lh = (door.h - 10) * (1 - 0.86 * open);
  D.rect(g, x0 + 5, y0 + 5, door.w - 10, lh, { color: tint(col, 0.18), stroke: col, sw: 1.2, r: 4, alpha });
  if (open > 0.1) D.rect(g, x0 + 5, y0 + 5 + lh, door.w - 10, door.h - 10 - lh, { color: tint(col, 0.06 + 0.22 * open), r: 4, alpha });
  D.text(g, "8080", door.x, y0 - 10, { px: m ? 14 : 16, w: 800, fam: "mono", color: col, align: "center", alpha });
}

scene({
  id: "s06",
  len: 330,
  ...T("s06", [0, 0.33, 0.66]),
  draw(g, p) {
    const { m } = g;
    const L = lay06(g);
    const rd = Engine.reduce;
    const LOG = m ? LOG06_M : LOG06_D;
    const FAIL = m ? FAIL06_M : FAIL06_D;
    const px = L.term.px;

    // ── 시간표 ──
    const lk = seg(p, 0.02, 0.26); // 로그 줄이 하나씩
    const hk = seg(p, 0.35, 0.4); // 톰캣 줄 밝음
    const tk = seg(p, 0.4, 0.48); // 빛 한 점이 문으로
    const dk = E.out(seg(p, 0.48, 0.55)); // 문 열림
    const pk = E.inOut(seg(p, 0.55, 0.64)); // 요청 알약이 문 앞으로
    const fk = seg(p, 0.67, 0.72); // 둘째 줄 아래가 흐려짐
    const ft = seg(p, 0.72, 0.8); // 실패 로그 타자
    const ck = E.reveal(seg(p, 0.82, 0.88)); // yml 카드
    const ak = seg(p, 0.87, 0.96); // 화살표

    D.grid(g, 0.45);

    // ── 서버 상자 · 문 · 요청 알약(둘째 박자부터) ──
    const srvA = hk > 0 ? 1 - (m ? 1 : 0.78) * fk : 0;
    if (srvA > 0) {
      server06(g, L, { alpha: srvA, open: dk, glow: tk >= 1 && fk <= 0 ? 18 : 0 });
      if (pk > 0) {
        const x = lerp(L.pillFrom.x, L.pillTo.x, pk);
        const y = lerp(L.pillFrom.y, L.pillTo.y, pk);
        W.req(g, x, y, { s: m ? 0.75 : 0.95, text: m ? REQ.menu : undefined, alpha: Math.min(1, pk * 4) * srvA, glow: 16 * (1 - fk) });
      }
    }

    // ── 터미널 ──
    const ghostA = lerp(1, m ? 0.12 : 0.18, fk);
    const lines = LOG.map((t, i) => {
      let c = C_.ink2;
      if (i === 3 && hk > 0 && fk <= 0) c = C_.ok;
      if (fk > 0 && i >= 2) c = tint(i === 3 ? C_.ok : C_.ink2, ghostA);
      if (fk > 0 && i === 1) c = tint(C_.ink2, 1 - fk);
      return { t, c };
    });
    if (fk >= 1) lines[1] = { t: typedS(FAIL, ft), c: C_.bad };
    const termK = p < 0.33 ? lerp(0.2, 1, lk) : 1;
    const T6 = term06(g, L.term.x, L.term.y, L.term.w, lines, { px, k: termK, title: m ? "" : "cafe-api" });
    const lh = px * 1.7;
    // 톰캣 줄 밝힘
    if (hk > 0 && fk <= 0) {
      const row = T6.lines[3];
      D.rect(g, L.term.x + 6, row.y - lh / 2, L.term.w - 12, lh, { color: tint(C_.ok, 0.1 * hk), r: 4, glow: 14 * hk });
    }
    // 실패 줄 뒤 커서
    if (ft >= 1) {
      const row = T6.lines[2];
      const blink = rd ? 1 : Math.sign(Math.sin(g.t * 7)) > 0 ? 1 : 0.15;
      D.rect(g, row.x, row.y - px * 0.55, px * 0.6, px * 1.1, { color: C_.bad, alpha: blink });
    }
    // 빛 한 점: 톰캣 줄 끝 → 문
    if (tk > 0 && fk <= 0) {
      const row = T6.lines[3];
      g.ctx.save();
      D.font(g, px, 600, MONO);
      const tw = g.ctx.measureText(LOG[3]).width;
      g.ctx.restore();
      const x1 = row.x + tw + 10;
      const y1 = row.y;
      const x2 = L.door.x - L.door.w / 2 - 6;
      const y2 = L.door.y - L.door.h / 2 - 6;
      D.line(g, x1, y1, lerp(x1, x2, tk), lerp(y1, y2, tk), { color: C_.ok, w: 1.4, dash: [4, 6], alpha: 0.7 });
      D.dot(g, lerp(x1, x2, tk), lerp(y1, y2, tk), m ? 4 : 5, { color: C_.ok, glow: 18 });
    }

    // ── application.yml 카드 · 화살표(셋째 박자) ──
    if (ck > 0) {
      const card = W.code(g, L.card.x, L.card.y, m ? YML06_M : YML06_D, { title: "application.yml", color: C_.root, hi: [1], px: L.card.px, w: L.card.w, alpha: ck });
      if (ak > 0) {
        const row = T6.lines[1];
        const kk = E.inOut(ak);
        let pts;
        let tip;
        if (m) {
          g.ctx.save();
          D.font(g, px, 600, MONO);
          const tw = g.ctx.measureText(FAIL).width;
          g.ctx.restore();
          pts = [[row.x + tw + 12, row.y], [L.ax, row.y], [L.ax, card.y - 8]];
          tip = [[L.ax, card.y - 30], [L.ax, card.y - 6]];
        } else {
          const ly = card.lines[1].cy;
          pts = [[row.x - 8, row.y], [L.ax, row.y], [L.ax, ly], [card.x + card.w + 8, ly]];
          tip = [[card.x + card.w + 30, ly], [card.x + card.w + 6, ly]];
        }
        const head = D.poly(g, pts, kk, { color: C_.bad, w: 2 });
        if (ak >= 0.98) D.arrow(g, tip[0][0], tip[0][1], tip[1][0], tip[1][1], { color: C_.bad, w: 2, head: 12 });
        else D.dot(g, head[0], head[1], 3, { color: C_.bad, glow: 10 });
      }
    }

    /* 시선 자리 */
    g.mark("log", L.term.x + 8, m ? L.term.y + 12 : T6.lines[0].y);
    g.mark("port", L.term.x + 8, T6.lines[3].y);
    g.mark("fail", L.term.x + 8, T6.lines[1].y);
  },
});
