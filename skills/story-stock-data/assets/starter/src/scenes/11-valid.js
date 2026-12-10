/* s11 검증 — OrderCreateRequest 카드의 필드 줄에 `@NotBlank` · `@Min(1)` 알약이 바깥에서 날아와 꽂히고, 꽂히는 순간 코드 글자가 돼요.
   두 번째 박자에 아래 줄이 켜져요: 프론트에서 → OrderController 카드 → `@Valid` 관문 → service/ 상자.
   qty 0인 요청 알약이 컨트롤러를 지나 관문에 닿는 순간 빨갛게 튕겨요. service/ 상자는 끝까지 어둡게 남아요(거기까지 못 가요).
   세 번째 박자에 관문 앞에서 400 도장이 찍히고, `{ "field": "qty", "message": "1 이상이어야 해요" }` 카드가 프론트 쪽으로 돌아가요. */

const DTO11_D = ["public record OrderCreateRequest(", "    String menu,", "    int qty", ") {}"];
const DTO11_M = ["record OrderCreateRequest(", "  String menu,", "  int qty", ") {}"];
const RULES11 = [
  { anno: "@NotBlank", row: 1, plain: ["    String menu,", "  String menu,"], full: ["    @NotBlank String menu,", "  @NotBlank String menu,"] },
  { anno: "@Min(1)", row: 2, plain: ["    int qty", "  int qty"], full: ["    @Min(1) int qty", "  @Min(1) int qty"] },
];
const CTRL11 = ["@PostMapping", "create(@Valid @RequestBody", "    OrderCreateRequest req)"];
const BAD11 = '"qty": 0'; // 어긋난 요청(JSON 조각만 짧게)
const ERR11_D = ['{ "field": "qty", "message": "1 이상이어야 해요" }'];
const ERR11_M = ['{ "field": "qty",', '  "message": "1 이상이어야 해요" }'];

function mw11(g, s, px, wgt = 600) {
  const c = g.ctx;
  c.save();
  D.font(g, px, wgt, MONO);
  const w = c.measureText(s).width;
  c.restore();
  return w;
}
function codeW11(g, lines, px) {
  return Math.max(...lines.map((l) => mw11(g, l, px)), 60) + 32;
}

function lay11(g) {
  const { G, m } = g;
  if (m) {
    const px = 13;
    return {
      m,
      px,
      front: { x: G.x + 10, y: G.y + 14 },
      pill0: { x: G.x + G.w / 2, y: G.y + 44 },
      ctrl: { x: G.x + 8, y: G.y + 100 },
      gate: { x: G.x + G.w / 2, y: G.y + 230, len: 200 },
      svc: { x: G.x + 8, y: G.y + 400, w: G.w - 16, h: 70 },
      dto: { x: G.x + 8, y: G.y + 490 },
      err: { x: G.x + 8, y: G.y + 8 },
    };
  }
  const px = 15;
  const rowY = G.y + 400;
  const ctrlW = codeW11(g, CTRL11, px);
  return {
    m,
    px,
    rowY,
    front: { x: G.x + 40, y: rowY - 44 },
    pill0: { x: G.x + 160, y: rowY },
    ctrl: { x: G.x + 300, y: rowY - 62, w: ctrlW },
    gate: { x: G.x + 720, y: rowY, len: 124 },
    svc: { x: G.x + 834, y: rowY - 60, w: G.w - 834, h: 120 },
    dto: { x: G.x + 10, y: G.y + 20 },
    err: { x: G.x + 10, y: G.y + 490 },
  };
}

scene({
  id: "s11",
  len: 330,
  ...T("s11", [0, 0.33, 0.66]),
  draw(g, p) {
    const { G, m } = g;
    const L = lay11(g);
    const rd = Engine.reduce;
    const pulse = rd ? 0 : Math.sin(g.t * 2.4) * 0.5 + 0.5;
    // 박자 1: 규칙 알약 둘이 날아와 꽂힌다
    const rk = RULES11.map((_, i) => seg(p, 0.04 + i * 0.13, 0.17 + i * 0.13));
    // 박자 2: 줄이 켜짐 → 요청이 컨트롤러로 → 관문으로 → 튕김
    const row2 = E.out(seg(p, 0.29, 0.33)); // 박자 1 끝에 미리 켜져 박자 2 시작에 보인다
    const rowB = m ? E.out(seg(p, 0.35, 0.41)) : row2; // 모바일은 관문만 미리 켜고 나머지는 박자 2에서(아래 DTO 카드 옆 글 자리를 비운다)
    const m1 = E.inOut(seg(p, 0.41, 0.49));
    const m2 = E.inOut(seg(p, 0.5, 0.57));
    const bk = seg(p, 0.57, 0.64);
    // 박자 3: 400 도장 → 응답 카드가 프론트로
    const st3 = seg(p, 0.68, 0.74);
    const e3 = E.inOut(seg(p, 0.75, 0.9));
    const f3 = seg(p, 0.9, 0.97);

    D.grid(g, 0.45);

    // ── DTO 카드 ──
    const base = m ? DTO11_M : DTO11_D;
    const lines = base.slice();
    RULES11.forEach((r, i) => {
      if (rk[i] >= 1) lines[r.row] = r.full[m ? 1 : 0];
    });
    const hiD = RULES11.filter((_, i) => rk[i] > 0 && rk[i] < 1).map((r) => r.row);
    const dto = W.code(g, L.dto.x, L.dto.y, lines, { title: "OrderCreateRequest.java", color: C_.dto, px: L.px, hi: hiD.length ? hiD : undefined, dim: 0.6 });
    // 규칙 알약이 날아와 그 줄 앞에 꽂힌다(꽂히면 글자가 된다)
    RULES11.forEach((r, i) => {
      const k = rk[i];
      if (k <= 0 || k >= 1) return;
      const ln = dto.lines[r.row];
      const indent = m ? "  " : "    ";
      const tx = ln.x + mw11(g, indent, L.px) + mw11(g, r.anno, L.px, 800) / 2;
      const sx = m ? dto.x + dto.w + 70 : dto.x + dto.w + 170;
      const kk = E.inOut(k);
      const x = lerp(sx, tx, kk);
      const y = ln.cy - Math.sin(kk * Math.PI) * (m ? 10 : 18);
      W.anno(g, r.anno, x, y, C_.dto, { px: L.px, alpha: Math.min(1, k * 3), glow: 14 + 10 * (1 - kk) });
    });
    if (rk[0] >= 1) D.text(g, "검증 규칙", dto.x + dto.w - 12, dto.y + L.px + 7, { px: m ? 13 : 14, w: 800, color: C_.dto, align: "right", alpha: 0.9 });

    // ── 박자 2 줄: 프론트에서 → 컨트롤러 → @Valid 관문 → service/ ──
    const gate = L.gate;
    let ctrl = null;
    if (row2 > 0) {
      const a = row2;
      if (rowB > 0) {
        D.text(g, "프론트에서", L.front.x, L.front.y, { px: m ? 13 : 15, w: 700, color: C_.ink3, alpha: rowB });
        const ctrlHi = m1 >= 1 && m2 < 1 ? [1] : undefined;
        ctrl = W.code(g, L.ctrl.x, L.ctrl.y, CTRL11, { title: "OrderController.java", color: C_.ctrl, px: L.px, alpha: rowB, hi: ctrlHi, dim: ctrlHi ? 0.45 : 1 });
      }
      // 관문: 문설주 둘 + @Valid 알약
      const hot = bk > 0 && bk < 1 ? E.out(1 - bk) : 0;
      const gcol = hot > 0.2 ? C_.bad : C_.ctrl;
      const sh = D.shake(g, 4 * hot, 1);
      if (m) {
        D.line(g, gate.x - gate.len / 2, gate.y + sh, gate.x + gate.len / 2, gate.y + sh, { color: gcol, w: 5, alpha: a, glow: 10 + 20 * hot });
        D.rect(g, gate.x - gate.len / 2 - 4, gate.y - 14 + sh, 8, 28, { color: gcol, r: 3, alpha: a });
        D.rect(g, gate.x + gate.len / 2 - 4, gate.y - 14 + sh, 8, 28, { color: gcol, r: 3, alpha: a });
        W.anno(g, "@Valid", gate.x + gate.len / 2 - 34, gate.y - 28 + sh, gcol, { px: 14, alpha: a, glow: 12 + 18 * hot });
      } else {
        D.line(g, gate.x + sh, gate.y - gate.len / 2, gate.x + sh, gate.y + gate.len / 2, { color: gcol, w: 5, alpha: a, glow: 10 + 20 * hot });
        D.rect(g, gate.x - 14 + sh, gate.y - gate.len / 2 - 4, 28, 8, { color: gcol, r: 3, alpha: a });
        D.rect(g, gate.x - 14 + sh, gate.y + gate.len / 2 - 4, 28, 8, { color: gcol, r: 3, alpha: a });
        W.anno(g, "@Valid", gate.x + 56 + sh, gate.y - 28, gcol, { px: 16, alpha: a, glow: 12 + 18 * hot }); // 관문 오른쪽에 매달린다(위 글 자리를 비운다)
      }
      D.text(g, "관문", m ? gate.x - gate.len / 2 : gate.x + 14, m ? gate.y - 20 : gate.y + gate.len / 2 - 4, { px: m ? 13 : 14, w: 800, color: C_.ink2, align: "left", alpha: a });
      // service/ 상자: 끝까지 어둡다
      const svcA = (m && st3 > 0 ? rowB * (1 - st3 * 0.7) : rowB);
      W.box(g, L.svc.x, L.svc.y, L.svc.w, L.svc.h, "service/", C_.svc, { alpha: svcA * 0.45, px: m ? 14 : 15 });
      D.text(g, "OrderService.java", L.svc.x + 14, L.svc.y + L.svc.h - 16, { px: m ? 13 : 14, w: 600, fam: "mono", color: C_.svc, alpha: svcA * 0.4 });
    }

    // ── 어긋난 요청 알약(qty 0) ──
    if (rowB > 0 && e3 <= 0) {
      const s = m ? 1 : 1;
      let x = L.pill0.x;
      let y = L.pill0.y;
      const cmid = ctrl ? (m ? { x: ctrl.x + ctrl.w / 2, y: ctrl.y + ctrl.h / 2 } : { x: ctrl.x + ctrl.w / 2, y: L.rowY }) : { x, y };
      const stop = m ? { x: gate.x, y: gate.y - 22 } : { x: gate.x - 26, y: gate.y };
      const back = m ? { x: gate.x, y: gate.y - 48 } : { x: gate.x - 92, y: gate.y };
      if (m1 > 0) {
        x = lerp(L.pill0.x, cmid.x, m1);
        y = lerp(L.pill0.y, cmid.y, m1);
      }
      if (m2 > 0) {
        x = lerp(cmid.x, stop.x, m2);
        y = lerp(cmid.y, stop.y, m2);
      }
      let col = C_.row;
      if (bk > 0) {
        const kb = E.out(bk);
        x = lerp(stop.x, back.x, kb);
        y = lerp(stop.y, back.y, kb);
        col = C_.bad;
        x += D.shake(g, 3 * (1 - bk), 1);
      }
      const a = Math.min(1, rowB * 2) * (st3 > 0 ? 1 - st3 : 1);
      if (a > 0) W.req(g, x, y, { s, text: BAD11, color: col, glow: 14 + 10 * pulse, alpha: a });
      // 튕기는 순간 관문에 빨간 금
      if (bk > 0 && bk < 0.5) {
        const r = 10 + 40 * bk;
        D.dot(g, stop.x + (m ? 0 : 22), stop.y + (m ? 20 : 0), r, { fill: false, ring: C_.bad, ringW: 2.5, alpha: 1 - bk * 2, glow: 14 });
      }
    }

    // ── 박자 3: 400 도장 → 응답 카드가 프론트로 돌아간다 ──
    const stampAt = m ? { x: gate.x, y: gate.y - 48 } : { x: gate.x - 92, y: gate.y };
    if (st3 > 0) {
      const errLines = m ? ERR11_M : ERR11_D;
      const ew = codeW11(g, errLines, L.px);
      const eh = (m ? 2 : 1) * L.px * 1.62 + 22.4;
      const from = { x: stampAt.x - ew / 2, y: stampAt.y - eh / 2 };
      const to = { x: L.err.x, y: L.err.y };
      const x = lerp(from.x, to.x, e3);
      const y = lerp(from.y, to.y, e3);
      const card = W.code(g, x, y, errLines, { color: C_.bad, px: L.px, alpha: Math.min(1, st3 * 2), fill: "rgba(28,8,8,0.9)", k: e3 > 0 ? 1 : st3 });
      // 400 도장(카드 왼쪽 위 모서리에 찍힌다)
      const ss = E.stamp(st3);
      const sp = m ? 15 : 17;
      const sw = mw11(g, "400", sp, 900) + 18;
      const sx = card.x + 10 + sw / 2;
      const sy = card.y - 2;
      D.rect(g, sx - sw / 2, sy - sp / 2 - 7, sw, sp + 12, { color: C_.bad, r: 6, alpha: Math.min(1, st3 * 2), glow: 16 * ss });
      D.text(g, "400", sx, sy + sp * 0.36, { px: sp * (0.7 + 0.3 * ss), w: 900, fam: "mono", color: "#1a0606", align: "center", alpha: Math.min(1, st3 * 2) });
      // 어느 필드가 왜 틀렸는지: 라벨
      if (e3 >= 1) {
        const ln = card.lines[0];
        const i0 = errLines[0].indexOf('"qty"');
        const fx = ln.x + mw11(g, errLines[0].slice(0, i0), L.px) + mw11(g, '"qty"', L.px) / 2;
        D.text(g, "어느 필드", fx, card.y + card.h + 20, { px: m ? 13 : 14, w: 800, color: C_.bad, align: "center", alpha: f3 });
        const ml = m ? card.lines[1] : ln;
        const mline = m ? errLines[1] : errLines[0];
        const i1 = mline.indexOf('"1 이상');
        const mx = ml.x + mw11(g, mline.slice(0, i1), L.px) + mw11(g, '"1 이상이어야 해요"', L.px) / 2;
        D.text(g, "왜", mx, card.y + card.h + 20, { px: m ? 13 : 14, w: 800, color: C_.bad, align: "center", alpha: f3 });
      }
    }

    /* 시선 자리 */
    const l1 = dto.lines[1];
    g.mark("rule", l1.x + 12, l1.cy);
    g.mark("valid", gate.x, gate.y);
    g.mark("four", stampAt.x, stampAt.y);
  },
});
