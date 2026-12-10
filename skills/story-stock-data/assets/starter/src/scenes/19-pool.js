/* s19 커넥션 풀 — 가운데에 DB 연결 10칸(선반)이 한 줄로 서 있고(모바일은 2줄×5칸), DB 통으로 점선이 이어져요.
   박자 1: 주문 요청 알약이 왼쪽(모바일은 오른쪽)에서 들어와 선반 앞에서 점으로 줄어들고, 빈 칸 하나에 쏙 들어가요(칸이 주황으로 차고 DB 선이 빛나요).
   잠시 뒤 점이 칸에서 나와 돌아가고 칸은 다시 비어요. 요청 둘이 더 와서 같은 식으로 빌렸다 돌려줘요(세 번째는 첫 칸을 다시 써요).
   박자 2: 선반 아래로 괄호가 그어지며 「HikariCP 커넥션 풀」 이름이 붙고, application.yml 카드의 maximum-pool-size: 10 줄에서
   숫자 10이 떠올라 괄호 이름 옆으로 날아가 「10개」가 돼요(낱말이 그림이 되기).
   박자 3: 선반 앞에 요청 점 열 개가 줄지어 서 있다가 차례로 열 칸을 전부 채우고, 열한 번째로 온 주문 알약은 선반 앞에서 멈춰
   흔들리며 기다려요(11번째 · 줄 서기). 마지막에 칸 하나가 비자 기다리던 알약이 점이 되어 그 칸으로 들어가요. */

const ATS19 = [0, 0.33, 0.66];
const CODE19_YML = ["hikari:", "  maximum-pool-size: 10"];

function vis19(g, first, last, bi, p) {
  const after = g.m ? 0 : 0.3;
  if (Engine.reduce) return bi < first ? 0 : bi <= last ? 1 : after;
  if (p < ATS19[first]) return 0;
  if (last >= 2) return 1;
  return lerp(1, after, seg(p, ATS19[last + 1] - 0.06, ATS19[last + 1] - 0.012));
}
function ghost19(first, p) {
  if (Engine.reduce || first === 0 || p >= ATS19[first]) return 0;
  return 0.3 * seg(p, ATS19[first] - 0.05, ATS19[first] - 0.012);
}
const fill19 = (a) => `rgba(10,10,13,${(0.86 * clamp((a - 0.3) / 0.7)).toFixed(3)})`;
const textW19 = (g, s, px, w = 700, mono = false) => {
  g.ctx.save();
  D.font(g, px, w, mono ? MONO : SANS);
  const tw = g.ctx.measureText(s).width;
  g.ctx.restore();
  return tw;
};

function lay19(g) {
  const { G, m } = g;
  if (m) {
    const rack = { x: G.x, y: G.y + 137, cols: 5, rows: 2, sw: 36, sh: 36, gap: 6 };
    rack.w = rack.cols * rack.sw + (rack.cols - 1) * rack.gap; // 204
    rack.h = rack.rows * rack.sh + (rack.rows - 1) * rack.gap; // 78
    const cy = rack.y + rack.h / 2;
    const qx = G.x + G.w - 12; // 줄(세로) 자리
    return {
      m,
      rack,
      slot: (i) => [rack.x + (i % rack.cols) * (rack.sw + rack.gap) + rack.sw / 2, rack.y + Math.floor(i / rack.cols) * (rack.sh + rack.gap) + rack.sh / 2],
      park: (i) => [rack.x + (i % rack.cols) * (rack.sw + rack.gap) + rack.sw / 2, rack.y - 12],
      spawn: [G.x + G.w + 80, cy],
      stop: [qx, cy],
      queue: (i) => [qx, cy + i * 15],
      wait: [G.x + G.w - 40, cy],
      db: { x: G.x + 36, y: rack.y + 172, w: 72, h: 58 },
      line: [[G.x + 36, rack.y + rack.h + 2], [G.x + 36, rack.y + 172 - 31]],
      brace: { y: rack.y + rack.h + 12, label: rack.y + rack.h + 34 },
      yml: { x: G.x, y: rack.y + 240 },
      px: 13,
    };
  }
  const rack = { x: G.x + 300, y: G.y + 170, cols: 10, rows: 1, sw: 44, sh: 76, gap: 8 };
  rack.w = rack.cols * rack.sw + (rack.cols - 1) * rack.gap; // 512
  rack.h = rack.sh;
  const cy = rack.y + rack.sh / 2;
  const stop = rack.x - 90;
  return {
    m,
    rack,
    slot: (i) => [rack.x + i * (rack.sw + rack.gap) + rack.sw / 2, cy],
    park: (i) => [rack.x + i * (rack.sw + rack.gap) + rack.sw / 2, rack.y - 18],
    spawn: [G.x - 90, cy],
    stop: [stop, cy],
    queue: (i) => [stop - i * 22, cy],
    wait: [rack.x - 132, cy],
    db: { x: G.x + G.w - 64, y: cy, w: 116, h: 92 },
    line: [[rack.x + rack.w + 4, cy], [G.x + G.w - 64 - 58 - 4, cy]],
    brace: { y: rack.y + rack.sh + 14, label: rack.y + rack.sh + 40 },
    yml: { x: G.x, y: G.y + 338 },
    px: 16,
  };
}

/* 요청 하나의 여정. from이 없으면 바깥에서 들어오고(알약이면 점으로 줄어요), 있으면 그 자리(줄)에서 출발해요.
   구간: 들어오기(t0–t1) → 칸 위로 가서 들어감(t1–t2, 칸이 참) → 나와서 돌아감(t3–t4). 돌려주는 값: 칸이 차 있으면 true. */
function trip19(g, L, p, slot, [t0, t1, t2, t3, t4], o = {}) {
  const m = g.m;
  const dotR = m ? 5 : 7;
  const dot = (x, y, a = 1) => D.dot(g, x, y, dotR, { color: C_.row, glow: 14, alpha: a });
  const [sx, sy] = L.slot(slot);
  const [px, py] = L.park(slot);
  if (o.from && p < t0) {
    dot(o.from[0], o.from[1]);
    return false;
  }
  if (p < t0 || p >= t4) return p >= t2 && p < t3;
  if (p < t1) {
    if (o.from) {
      const k = E.inOut(seg(p, t0, t1));
      dot(lerp(o.from[0], L.stop[0], k), lerp(o.from[1], L.stop[1], k));
      return false;
    }
    // 바깥에서 멈춤 자리까지: 알약이 점으로 줄어요
    const k = E.inOut(seg(p, t0, t1));
    const x = lerp(L.spawn[0], L.stop[0], k);
    const y = L.spawn[1];
    const shrink = seg(k, 0.62, 1);
    if (o.pill) {
      if (shrink < 1) W.req(g, x, y, { text: m ? REQ.menu : undefined, s: lerp(m ? 0.9 : 1, 0.45, shrink), alpha: 1 - shrink, glow: 16 });
      if (shrink > 0) dot(x, y, shrink);
    } else dot(x, y, seg(k, 0, 0.2));
    return false;
  }
  if (p < t2) {
    const k = seg(p, t1, t2);
    const a = E.inOut(seg(k, 0, 0.6));
    const b = E.out(seg(k, 0.6, 1));
    dot(lerp(L.stop[0], px, a), lerp(lerp(L.stop[1], py, a), sy, b));
    return false;
  }
  if (p < t3) return true;
  const k = seg(p, t3, t4);
  const a = E.out(seg(k, 0, 0.35));
  const b = E.inOut(seg(k, 0.35, 1));
  dot(lerp(px, L.spawn[0], b), lerp(lerp(sy, py, a), L.spawn[1], b), 1 - seg(k, 0.75, 1));
  return false;
}

scene({
  id: "s19",
  len: 330,
  ...T("s19", ATS19, [0.36, 0.4, 0.34]),
  draw(g, p, bi) {
    const { m } = g;
    const L = lay19(g);
    const R = L.rack;
    const rd = Engine.reduce;
    D.grid(g, 0.45);

    const aB = vis19(g, 1, 2, bi, p); // 괄호 · 이름 · 10개
    const aY = vis19(g, 1, 1, bi, p); // yml 카드
    const gY = ghost19(1, p);

    // ── 시간표 ──
    const T1 = [0.02, 0.07, 0.1, 0.16, 0.2]; // 박자 1: 요청 셋이 차례로 빌렸다 돌려줘요
    const T2 = [0.09, 0.14, 0.17, 0.23, 0.27];
    const T3 = [0.17, 0.22, 0.25, 0.3, 0.325];
    const br = seg(p, 0.34, 0.4); // 박자 2: 괄호
    const nm = seg(p, 0.39, 0.43); // 이름
    const fl = seg(p, 0.45, 0.56); // 10이 날아감
    const st = E.stamp(seg(p, 0.56, 0.6)); // 10개 도장
    const burst = (i) => {
      // 박자 3: 줄 선 점 열 개가 차례로 칸에 들어가요. 네 번째 칸은 마지막에 비어요.
      const t0 = 0.665 + i * 0.011;
      return [t0, t0 + 0.035, t0 + 0.06, i === 3 ? 0.93 : 1.01, i === 3 ? 0.975 : 1.02];
    };
    const w1 = seg(p, 0.82, 0.88); // 11번째 알약이 와서 멈춤
    const lab = seg(p, 0.88, 0.91); // 11번째 · 줄 서기
    const w2 = seg(p, 0.93, 0.99); // 칸 하나가 비고 들어감

    // ── 여정 ──
    const busy = new Array(R.cols * R.rows).fill(false);
    const inBeat1 = p < ATS19[1] && !(rd && bi > 0);
    const inBeat3 = p >= ATS19[2] && !(rd && bi < 2);
    if (inBeat1) {
      if (trip19(g, L, p, 0, T1, { pill: true })) busy[0] = true;
      if (trip19(g, L, p, 1, T2)) busy[1] = true;
      if (trip19(g, L, p, 0, T3)) busy[0] = true;
    }
    if (inBeat3) {
      for (let i = 0; i < 10; i++) if (trip19(g, L, p, i, burst(i), { from: L.queue(i) })) busy[i] = true;
      if (w2 >= 0.9) busy[3] = true;
    }

    // ── DB 통과 점선 ──
    const anyBusy = busy.some(Boolean);
    D.line(g, L.line[0][0], L.line[0][1], L.line[1][0], L.line[1][1], { color: C_.db, w: 1.6, dash: [4, 6], alpha: anyBusy ? 0.95 : 0.5, glow: anyBusy ? 10 : 0 });
    W.db(g, L.db.x, L.db.y, "DB", { color: C_.db, glow: anyBusy ? 22 : 8, w: L.db.w, h: L.db.h });

    // ── 선반 칸 ──
    for (let i = 0; i < busy.length; i++) {
      const [cx, cy] = L.slot(i);
      const on = busy[i];
      D.rect(g, cx - R.sw / 2, cy - R.sh / 2, R.sw, R.sh, { color: on ? tint(C_.row, 0.3) : tint(C_.db, 0.05), stroke: on ? C_.row : C_.db, sw: 1.5, r: 8, glow: on ? 14 : 0 });
      if (on) D.dot(g, cx, cy, m ? 5 : 7, { color: C_.row, glow: 12 });
    }

    // ── 박자 2: 괄호 · 이름 · 10개 ──
    const bx0 = R.x - 6;
    const bx1 = R.x + R.w + 6;
    const by = L.brace.y;
    if (br > 0 && aB > 0) {
      const k = E.out(br);
      D.poly(g, [[bx0, by - 6], [bx0, by], [bx1, by], [bx1, by - 6]], k, { color: C_.db, w: 2, alpha: aB });
    }
    const namePx = m ? 14 : 17;
    const name = "HikariCP 커넥션 풀";
    const nameW = textW19(g, name, namePx, 800);
    const nameX = m ? bx1 - nameW - 52 : (bx0 + bx1) / 2 - (nameW + 64) / 2; // 10개 자리를 오른쪽에 비워요
    const nameY = L.brace.label + namePx * 0.36;
    if (nm > 0 && aB > 0) D.text(g, name, nameX, nameY, { px: namePx, w: 800, color: C_.db, alpha: aB * nm });
    const yml = W.code(g, L.yml.x, L.yml.y, CODE19_YML, { title: "application.yml", color: C_.root, hi: [1], px: L.px, alpha: aY, fill: fill19(aY) });
    if (gY > 0) D.rect(g, yml.x, yml.y, yml.w, yml.h, { stroke: C_.root, sw: 1.5, r: 10, alpha: gY });
    const yl = yml.lines[1];
    const tenX = yl.x + textW19(g, "  maximum-pool-size: ", L.px, 600, true);
    const landX = nameX + nameW + 12;
    if (fl > 0 && fl < 1 && aB > 0) {
      const k = E.inOut(fl);
      const x = lerp(tenX, landX, k);
      const y = lerp(yl.cy + L.px * 0.36, nameY, k) - Math.sin(k * Math.PI) * (m ? 40 : 90);
      D.text(g, "10", x, y, { px: lerp(L.px, namePx + 2, k), w: 800, fam: "mono", color: C_.amber, glow: 12, alpha: aB });
    }
    if (fl >= 1 && aB > 0) D.text(g, "10개", landX, nameY, { px: namePx * (0.8 + 0.2 * st), w: 800, color: C_.amber, glow: 10 * st, alpha: aB });

    // ── 박자 3: 11번째 알약이 선반 앞에서 기다려요 ──
    if (inBeat3) {
      const bob = rd ? 0 : Math.sin(g.t * 5) * 2.5;
      let x = lerp(L.spawn[0], L.wait[0], E.out(w1));
      let y = L.wait[1] + (w1 >= 1 ? bob : 0);
      let s = m ? 0.78 : 1;
      let a = w1 > 0 ? 1 : 0;
      if (w2 > 0) {
        const [sx, sy] = L.slot(3);
        const [px, py] = L.park(3);
        const shrink = seg(w2, 0, 0.3);
        const go = E.inOut(seg(w2, 0.3, 1));
        const tx = lerp(px, sx, seg(go, 0.8, 1));
        const ty = lerp(py, sy, seg(go, 0.8, 1));
        x = lerp(L.wait[0], tx, go);
        y = lerp(L.wait[1], ty, go);
        s *= lerp(1, 0.45, shrink);
        a = 1 - shrink;
        if (shrink > 0 && w2 < 0.9) D.dot(g, x, y, m ? 5 : 7, { color: C_.row, glow: 14, alpha: shrink });
      }
      if (a > 0 && w1 > 0) W.req(g, x, y, { text: m ? REQ.menu : undefined, s, alpha: a, glow: 18 + (rd ? 0 : Math.sin(g.t * 5) * 6) });
      // 라벨은 알약 아래쪽에만(위쪽은 글 자리)
      const la = lab * (1 - seg(w2, 0, 0.3));
      if (la > 0) {
        D.text(g, "11번째", L.wait[0], L.wait[1] + (m ? 30 : 38), { px: m ? 14 : 16, w: 800, color: C_.row, align: "center", alpha: la });
        D.text(g, "줄 서기", L.wait[0], L.wait[1] + (m ? 48 : 60), { px: m ? 14 : 16, w: 800, color: C_.ink2, align: "center", alpha: la });
      }
    }

    /* 시선 자리 */
    const [s0x, s0y] = L.slot(0);
    const q0 = L.queue(0);
    g.mark("pool", s0x, s0y);
    g.mark("hikari", yl.x + (m ? 50 : 70), yl.cy);
    g.mark("wait", q0[0], q0[1]);
  },
});
