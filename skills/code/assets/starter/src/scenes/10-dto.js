/* s10 DTO — 주문 요청 알약이 dto/ 서류철로 내려오며 글자가 JSON 모양 `{ "menu": "아메리카노", "qty": 1 }`로 바뀌어요.
   두 번째 박자에 서류철이 열리며 받는 모양 OrderCreateRequest와 주는 모양 OrderResponse 카드가 양쪽으로 미끄러져 나오고,
   요청 JSON의 조각("menu" · "qty")이 하나씩 떠올라 왼쪽 카드의 필드 줄 옆에 꽂혀요. 오른쪽에는 응답 JSON이 찍히고 조각이 오른쪽 카드 필드에 꽂혀요.
   세 번째 박자에 `record` 낱말이 밝고, 그 아래로 생성자 · getter 흐린 막대가 저절로 펼쳐져 나와요(쓰지 않아도 생기는 코드). */

const REQ10_D = ["public record OrderCreateRequest(", "    String menu,", "    int qty", ") {}"];
const RES10_D = ["public record OrderResponse(", "    Long id,", "    String status,", "    int won", ") {}"];
const REQ10_M = ["record OrderCreateRequest(", "    String menu,", "    int qty", ") {}"];
const RES10_M = ["record OrderResponse(", "    Long id,", "    String status,", "    int won", ") {}"];
const RES10_JSON = '{ "id": 1031, "status": "PAID", "won": 4500 }';
const RES10_JSON_M = ['{ "id": 1031, "status": "PAID",', '  "won": 4500 }'];
/* JSON 조각: [조각 글, 카드 줄 번호, (모바일) 코드 카드 줄] */
const REQ10_PIECES = [['"menu": "아메리카노"', 1], ['"qty": 1', 2]];
const RES10_PIECES = [['"id": 1031', 1, 0], ['"status": "PAID"', 2, 0], ['"won": 4500', 3, 1]];
const GHOST10 = [
  { label: "생성자", w: 0.78 },
  { label: "getter", w: 0.52 },
  { label: "getter", w: 0.46 },
];

function mw10(g, s, px, wgt = 600) {
  const c = g.ctx;
  c.save();
  D.font(g, px, wgt, MONO);
  const w = c.measureText(s).width;
  c.restore();
  return w;
}
function codeW10(g, lines, px) {
  return Math.max(...lines.map((l) => mw10(g, l, px)), 60) + 32;
}

function lay10(g) {
  const { G, m } = g;
  const cx = G.x + G.w / 2;
  if (m) {
    const px = 13;
    return {
      m,
      cx,
      px,
      pill0: { x: cx, y: G.y + 36 },
      folder: { x: cx - 120, y: G.y + 170, w: 240, h: 84 },
      json1: { x: cx, y: G.y + 30 },
      card1: { x: G.x + 8, y: G.y + 60 },
      card2: { x: G.x + 8, y: G.y + 400 },
      json2: { x: G.x + 8, y: G.y + 560 },
      ghost: { x: G.x + 24, y: G.y + 420, w: 220, gap: 30 },
    };
  }
  const px = 15;
  const w1 = codeW10(g, REQ10_D, px);
  const w2 = codeW10(g, RES10_D, px);
  return {
    m,
    cx,
    px,
    pill0: { x: cx, y: G.y + 40 },
    folder: { x: cx - 130, y: G.y + 150, w: 260, h: 110 },
    card1: { x: G.x + 10, y: G.y + 150, w: w1 },
    card2: { x: G.x + G.w - 10 - w2, y: G.y + 150, w: w2 },
    json1: { y: G.y + 350 },
    json2: { y: G.y + 350 },
    ghost: { x: G.x + 30, y: G.y + 338, w: 300, gap: 30 },
  };
}

/** 알약 글자 너비와 글씨 크기(조각 자리 계산용). */
function pillText10(g, s0, txt) {
  const s = s0 * (g.m ? 0.82 : 1);
  const px = Math.max(13, 15 * s);
  const tw = mw10(g, txt, px, 700);
  return { px, tw, half: (tw + 34 * s) / 2 };
}

scene({
  id: "s10",
  len: 330,
  ...T("s10", [0, 0.33, 0.66]),
  draw(g, p) {
    const { G, m } = g;
    const L = lay10(g);
    const rd = Engine.reduce;
    const pulse = rd ? 0 : Math.sin(g.t * 2.2) * 0.5 + 0.5;
    // 박자 1: 알약이 서류철로 → 글자가 JSON으로
    const d1 = E.inOut(seg(p, 0.02, 0.14));
    const t1 = seg(p, 0.15, 0.28);
    // 박자 2: 알약이 제자리로 → 카드 둘이 서류철에서 나옴 → 조각이 필드에 꽂힘 → 응답 JSON
    const a2 = E.inOut(seg(p, 0.34, 0.42));
    const c2 = E.out(seg(p, 0.42, 0.52));
    const lk = [seg(p, 0.52, 0.56), seg(p, 0.555, 0.595)];
    const r2 = seg(p, 0.59, 0.62);
    const r3 = seg(p, 0.615, 0.655);
    // 박자 3: record 밝음 → 생성자 · getter 펼침
    const g3 = seg(p, 0.68, 0.74);
    const u3 = seg(p, 0.72, 0.92);

    D.grid(g, 0.45);

    const fcx = L.folder.x + L.folder.w / 2;
    const fcy = L.folder.y + L.folder.h / 2;

    // ── dto/ 서류철(박자 2에서 열리며 사라짐) ──
    const fa = 1 - c2;
    if (fa > 0) {
      const fpx = m ? 14 : 16;
      W.folder(g, L.folder.x, L.folder.y, L.folder.w, L.folder.h, "dto/", C_.dto, { alpha: fa, glow: 10 + 10 * pulse * (1 - d1) + 14 * t1 * fa, px: fpx, fill: tint(C_.dto, 0.08 + 0.1 * t1) });
      const fy0 = L.folder.y + 14 + fpx + 10;
      D.text(g, "OrderCreateRequest.java", L.folder.x + 16, fy0 + 24, { px: m ? 13 : 14, w: 600, fam: "mono", color: C_.ink2, alpha: fa * 0.9 });
      D.text(g, "OrderResponse.java", L.folder.x + 16, fy0 + 46, { px: m ? 13 : 14, w: 600, fam: "mono", color: C_.ink2, alpha: fa * 0.9 });
    }

    // ── 카드 둘(서류철에서 미끄러져 나옴) ──
    const lines1 = m ? REQ10_M : REQ10_D;
    const lines2 = m ? RES10_M : RES10_D;
    const w1 = m ? codeW10(g, lines1, L.px) : L.card1.w;
    const w2 = m ? codeW10(g, lines2, L.px) : L.card2.w;
    let card1 = null;
    let card2 = null;
    const hi1 = [];
    const hi2 = [];
    if (p >= 0.66 || g3 > 0) hi1.push(0);
    REQ10_PIECES.forEach(([, row], i) => {
      if (lk[i] > 0.8) hi1.push(row);
    });
    RES10_PIECES.forEach(([, row], i) => {
      if (seg(r3, i / 3, (i + 1) / 3) > 0.8) hi2.push(row);
    });
    const card2A = m ? 1 - g3 : 1;
    if (c2 > 0) {
      const x1 = lerp(fcx - w1 / 2, L.card1.x, c2);
      const y1 = lerp(fcy - 40, L.card1.y, c2);
      card1 = W.code(g, x1, y1, lines1, { title: "OrderCreateRequest.java", color: C_.dto, px: L.px, alpha: Math.min(1, c2 * 2), hi: hi1.length ? hi1 : undefined, dim: 0.5 });
      const x2 = lerp(fcx - w2 / 2, L.card2.x, c2);
      const y2 = lerp(fcy - 40, L.card2.y, c2);
      if (card2A > 0) card2 = W.code(g, x2, y2, lines2, { title: "OrderResponse.java", color: C_.dto, px: L.px, alpha: Math.min(1, c2 * 2) * card2A, hi: hi2.length ? hi2 : undefined, dim: 0.5 });
    }
    // 받는 모양 · 주는 모양 라벨
    if (c2 >= 1) {
      D.text(g, "받는 모양", (card1?.x ?? 0) + (card1?.w ?? 0) - 12, (card1?.y ?? 0) + L.px + 7, { px: m ? 13 : 14, w: 800, color: C_.dto, align: "right", alpha: 0.9 });
      if (card2 && card2A > 0) D.text(g, "주는 모양", card2.x + card2.w - 12, card2.y + L.px + 7, { px: m ? 13 : 14, w: 800, color: C_.dto, align: "right", alpha: 0.9 * card2A });
    }

    // ── 주인공 알약: 위에서 서류철로 → JSON 글자로 → 제자리(json1) ──
    const oldTxt = `${REQ.line}  ${REQ.menu}`;
    let txt = oldTxt;
    if (t1 > 0) txt = t1 < 0.5 ? typedS(oldTxt, 1 - t1 * 2) || " " : typedS(REQ.json, (t1 - 0.5) * 2) || " ";
    if (p >= 0.33) txt = REQ.json;
    const pt = pillText10(g, 1, REQ.json);
    const jx = m ? L.json1.x : L.card1.x + pt.half;
    const jy = m ? L.json1.y : L.json1.y;
    const landY = L.folder.y - (m ? 20 : 24); // 서류철 탭 위에 앉는다(안의 파일 이름을 가리지 않게)
    let rx = lerp(L.pill0.x, fcx, d1);
    let ry = lerp(L.pill0.y, landY, d1);
    if (a2 > 0) {
      rx = lerp(fcx, jx, a2);
      ry = lerp(landY, jy, a2);
    }
    const json1A = m ? 1 : 1 - g3;
    if (json1A > 0) W.req(g, rx, ry, { text: txt, glow: 14 + 12 * pulse, alpha: json1A });
    if (d1 < 1) D.text(g, "프론트에서", L.pill0.x, L.pill0.y - (m ? 28 : 34), { px: m ? 13 : 15, w: 700, color: C_.ink3, align: "center", alpha: 1 - d1 });

    // ── 응답 JSON(오른쪽 · 아래) ──
    let json2 = null;
    if (r2 > 0 && card2A > 0) {
      if (m) {
        json2 = W.code(g, L.json2.x, L.json2.y, RES10_JSON_M, { color: C_.row, px: 13, k: r2, alpha: card2A, fill: tint(C_.row, 0.08) });
      } else {
        const pt2 = pillText10(g, 1, RES10_JSON);
        const cx2 = L.card2.x + L.card2.w - pt2.half;
        W.req(g, cx2, L.json2.y, { text: typedS(RES10_JSON, r2) || " ", glow: 12 });
        json2 = { cx: cx2, y: L.json2.y, pt: pt2 };
      }
    }

    // ── 조각이 필드에 꽂힘 ──
    const s = m ? 0.82 : 1;
    const pieceAt = (jsonTxt, piece, cxPill, ptx) => {
      const i = jsonTxt.indexOf(piece);
      const left = cxPill - ptx.tw / 2;
      return { x: left + mw10(g, jsonTxt.slice(0, i), ptx.px, 700) + mw10(g, piece, ptx.px, 700) / 2, w: mw10(g, piece, ptx.px, 700) };
    };
    const chip = (sTxt, x, y, a, col = C_.amber) => {
      const px = m ? 13 : 14;
      const w = mw10(g, sTxt, px, 700) + 16;
      const h = px + 12;
      D.rect(g, x - w / 2, y - h / 2, w, h, { color: tint(col, 0.18), stroke: col, sw: 1.3, r: 6, alpha: a, glow: 10 });
      D.text(g, sTxt, x, y + px * 0.36, { px, w: 700, fam: "mono", color: col, align: "center", alpha: a });
      return w;
    };
    // 요청 조각 → 왼쪽 카드
    if (card1 && c2 >= 1 && json1A > 0) {
      REQ10_PIECES.forEach(([piece, row], i) => {
        const k = lk[i];
        if (k <= 0) return;
        const pa = pieceAt(REQ.json, piece, rx, pt);
        const ln = card1.lines[row];
        if (m) {
          // 모바일: 조각이 밝아지고 선이 카드 줄로 내려가 줄이 켜진다
          D.rect(g, pa.x - pa.w / 2 - 4, ry - 11, pa.w + 8, 22, { stroke: C_.amber, sw: 1.2, r: 5, alpha: json1A });
          const kk = E.inOut(k);
          D.poly(g, [[pa.x, ry + 12], [pa.x, card1.y - 6], [card1.x + card1.w + 6, card1.y - 6], [card1.x + card1.w + 6, ln.cy], [ln.x + ln.w + 8, ln.cy]], kk, { color: C_.amber, w: 1.4, alpha: 0.85 * json1A, dash: [3, 4] });
        } else {
          const kk = E.inOut(k);
          const cw = mw10(g, piece, 14, 700) + 16;
          const tx = card1.x + card1.w + 14 + cw / 2;
          const x = lerp(pa.x, tx, kk);
          const y = lerp(ry, ln.cy, kk);
          chip(piece, x, y, json1A);
          if (k >= 1) D.line(g, ln.x + ln.w + 4, ln.cy, tx - cw / 2 - 2, ln.cy, { color: C_.amber, w: 1.2, alpha: 0.8 * json1A });
        }
      });
    }
    // 응답 조각 → 오른쪽 카드
    if (card2 && json2 && card2A > 0) {
      RES10_PIECES.forEach(([piece, row, jl], i) => {
        const k = seg(r3, i / 3, (i + 1) / 3);
        if (k <= 0) return;
        const ln = card2.lines[row];
        if (m) {
          const jln = json2.lines[jl];
          const line = RES10_JSON_M[jl];
          const i0 = line.indexOf(piece);
          const px0 = jln.x + mw10(g, line.slice(0, i0), 13) + mw10(g, piece, 13) / 2;
          D.rect(g, px0 - mw10(g, piece, 13) / 2 - 4, jln.cy - 11, mw10(g, piece, 13) + 8, 22, { stroke: C_.amber, sw: 1.2, r: 5, alpha: card2A });
          const kk = E.inOut(k);
          D.poly(g, [[px0, jln.cy - 12], [px0, card2.y + card2.h + 6 + i * 4], [card2.x + card2.w + 6, card2.y + card2.h + 6 + i * 4], [card2.x + card2.w + 6, ln.cy], [ln.x + ln.w + 8, ln.cy]], kk, { color: C_.amber, w: 1.4, alpha: 0.85 * card2A, dash: [3, 4] });
        } else {
          const pa = pieceAt(RES10_JSON, piece, json2.cx, json2.pt);
          const kk = E.inOut(k);
          const cw = mw10(g, piece, 14, 700) + 16;
          const tx = card2.x - 14 - cw / 2;
          const x = lerp(pa.x, tx, kk);
          const y = lerp(json2.y, ln.cy, kk);
          chip(piece, x, y, 1);
          if (k >= 1) D.line(g, tx + cw / 2 + 2, ln.cy, card2.x + 10, ln.cy, { color: C_.amber, w: 1.2, alpha: 0.8 });
        }
      });
    }

    // ── 박자 3: record 낱말이 밝고, 생성자 · getter가 저절로 펼쳐진다 ──
    let recX = L.card1.x + 60;
    let recY = L.card1.y + 50;
    if (card1) {
      const ln = card1.lines[0];
      const pre = m ? "" : "public ";
      const rw = mw10(g, "record", L.px);
      recX = ln.x + mw10(g, pre, L.px) + rw / 2;
      recY = ln.cy;
      if (g3 > 0) {
        const st = E.stamp(g3);
        D.rect(g, recX - rw / 2 - 6, recY - L.px * 0.75 - 2, rw + 12, L.px * 1.5 + 4, { color: tint(C_.dto, 0.22 * st), stroke: C_.dto, sw: 1.4, r: 6, alpha: g3, glow: 16 * st });
        D.text(g, "record", recX, recY + L.px * 0.36, { px: L.px, w: 800, fam: "mono", color: C_.dto, align: "center", glow: 12 * st });
      }
      if (u3 > 0) {
        const gx = L.ghost.x;
        const gy0 = L.ghost.y;
        // record 줄에서 아래 묶음으로 가는 점선
        const lead = E.out(seg(u3, 0, 0.3));
        D.poly(g, [[recX, recY + L.px * 0.9], [recX, card1.y + card1.h + 10], [gx - 10, card1.y + card1.h + 10], [gx - 10, gy0 + GHOST10.length * L.ghost.gap - 14]], lead, { color: C_.dto, w: 1.3, dash: [3, 5], alpha: 0.7 });
        GHOST10.forEach((gh, i) => {
          const k = E.out(seg(u3, 0.25 + i * 0.22, 0.5 + i * 0.22));
          if (k <= 0) return;
          const y = gy0 + i * L.ghost.gap;
          const w = L.ghost.w * gh.w * k;
          D.rect(g, gx, y - 8, w, 16, { color: tint(C_.dto, 0.12), stroke: C_.dto, sw: 1, r: 4, alpha: 0.55 * k, dash: [4, 4] });
          // 코드처럼 보이는 짧은 금 몇 개(글자 아님)
          for (let j = 0; j < 3; j++) {
            const sx = gx + 10 + j * 28;
            if (sx + 18 > gx + w) break;
            D.line(g, sx, y, sx + 18, y, { color: C_.dto, w: 3, alpha: 0.25 * k });
          }
          D.text(g, gh.label, gx + L.ghost.w * gh.w + 12, y + 5, { px: m ? 13 : 15, w: 800, color: C_.ink2, alpha: Math.min(1, k * 1.5) });
        });
      }
    }

    /* 시선 자리 */
    g.mark("dto", fcx, fcy);
    g.mark("two", fcx, fcy);
    g.mark("record", recX, recY);
  },
});
