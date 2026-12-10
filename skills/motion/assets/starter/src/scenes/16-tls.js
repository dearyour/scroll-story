/* s16 엿보기 — 주문 한 줄이 공유기 · 라우터 밑을 지나갈 때 그 위의 눈이 빛줄기를 내리고, 알약의 글자가 한 자씩 빨려 올라가 눈 위 판에 그대로 찍혀요.
   자물쇠(TLS)가 알약에 채워지면 글자가 알아볼 수 없는 글자로 뒤섞이고, 눈이 빨아올린 글자도 뒤섞인 글자로 바뀌어 판을 덮어써요. 서버에 닿으면 자물쇠가 열리고 글자가 돌아와요.
   마지막엔 보내기 전에 노트북과 서버가 열쇠를 정하는 고리(가는 길 · 오는 길)가 한 번 더 그어져요(「왕복 한 번 더」).
   좌표는 (s, l): s = 노트북 → 서버 방향, l = 길에서 눈 쪽으로 벗어난 거리(음수). 데스크톱은 s가 가로, 모바일은 s가 세로이고 눈이 오른쪽에 있어요. */
const AT = [0, 0.34, 0.67];
const FULL = `${ROW.date}  ${ROW.menu}  ${ROW.won}`;
const SHORT = `${ROW.menu}  ${ROW.won}`;
const NOISE = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*+=<>/";
/** 알아볼 수 없는 글자: 한글은 아무 한글로, 나머지는 기호로. 공백은 그대로. k = 앞에서부터 뒤섞인 몫. */
const scramble = (s, seed, k = 1) =>
  [...s]
    .map((ch, i, arr) => {
      if (ch === " " || i / arr.length >= k) return ch;
      const h = hash(i * 131 + seed * 977 + 7);
      const c = ch.charCodeAt(0);
      return c >= 0xac00 && c <= 0xd7a3 ? String.fromCharCode(0xac00 + (h % 11172)) : NOISE[h % NOISE.length];
    })
    .join("");

function lay(g) {
  const { G, m } = g;
  if (m) {
    const PX = G.x + 82;
    return { m, G, PX, s: [G.y + 214, G.y + 318, G.y + 422, G.y + 526], eyeL: -116, hw: 70, hh: 46, ps: 1 };
  }
  const Y = G.y + G.h * 0.55;
  return { m, G, Y, s: [G.x + 160, G.x + G.w * 0.42, G.x + G.w * 0.68, G.x + G.w - 80], eyeL: -104, hw: 116, hh: 66, ps: 1.1 };
}
const P = (L, s, l = 0) => (L.m ? [L.PX - l, s] : [s, L.Y + l]);
const mono = (g, px) => D.font(g, px, 700, MONO);
const tw = (g, s, px) => {
  mono(g, px);
  return g.ctx.measureText(s).width;
};

/** 눈 하나. look = 알약 쪽을 보는 정도(-1..1). */
function eye(g, x, y, look, a, m) {
  const w = m ? 22 : 36;
  const h = m ? 11 : 17;
  const c = g.ctx;
  c.save();
  c.globalAlpha *= a;
  c.beginPath();
  c.moveTo(x - w, y);
  c.quadraticCurveTo(x, y - h * 2, x + w, y);
  c.quadraticCurveTo(x, y + h * 2, x - w, y);
  c.closePath();
  c.fillStyle = "rgba(255,90,110,0.10)";
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = C_.bad;
  c.shadowColor = C_.bad;
  c.shadowBlur = 10;
  c.stroke();
  c.restore();
  const lx = m ? 0 : look * w * 0.38;
  const ly = m ? look * h * 0.5 : 0;
  D.dot(g, x + lx, y + ly, m ? 5 : 8.5, { color: C_.bad, glow: 12, alpha: a });
  D.dot(g, x + lx, y + ly, m ? 2 : 3, { color: "#1a0508", alpha: a });
}
/** 자물쇠. open 0 = 잠김, 1 = 열림. */
function padlock(g, x, y, open, a, s = 1) {
  const bw = 20 * s;
  const bh = 16 * s;
  const r = 6.5 * s;
  const lift = 7 * s * open;
  const c = g.ctx;
  c.save();
  c.globalAlpha *= a;
  c.strokeStyle = C_.lock;
  c.lineWidth = 2.4 * s;
  c.shadowColor = C_.lock;
  c.shadowBlur = 10;
  c.beginPath();
  c.moveTo(x - r, y - bh / 2 - lift + 1);
  c.lineTo(x - r, y - bh / 2 - r - lift);
  c.arc(x, y - bh / 2 - r - lift, r, Math.PI, 0);
  c.lineTo(x + r, y - bh / 2 - lift + (open > 0.5 ? -2 : 1));
  c.stroke();
  c.restore();
  D.rect(g, x - bw / 2, y - bh / 2, bw, bh, { color: C_.lock, r: 3 * s, alpha: a, glow: 12 });
  D.dot(g, x, y + 1, 2 * s, { color: "#2a1a00", alpha: a });
}
/** 열쇠 아이콘. */
function key(g, x, y, a, s = 1, col = C_.lock) {
  D.dot(g, x - 9 * s, y, 6 * s, { fill: false, ring: col, ringW: 2.4 * s, alpha: a, glow: 10 });
  D.line(g, x - 3 * s, y, x + 13 * s, y, { color: col, w: 2.4 * s, alpha: a, glow: 8 });
  D.line(g, x + 8 * s, y, x + 8 * s, y + 5 * s, { color: col, w: 2.4 * s, alpha: a });
  D.line(g, x + 12.5 * s, y, x + 12.5 * s, y + 6 * s, { color: col, w: 2.4 * s, alpha: a });
}
const qb = (a, c, b, t) => {
  const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
};
const arcPts = (a, c, b, t1 = 1, n = 36) => Array.from({ length: n + 1 }, (_, i) => qb(a, c, b, (i / n) * t1));

scene({
  id: "s16",
  len: 340,
  ...T("s16", AT, [0.3, 0.34, 0.3]),
  draw(g, p) {
    const L = lay(g);
    const { m, s: S } = L;
    const rd = Engine.reduce;
    const Q = (s, l) => P(L, s, l);
    const ptxt = m ? SHORT : FULL; // 알약에 쓰는 글
    const off = m ? 0 : FULL.length - SHORT.length; // 알약 글 안에서 「아메리카노  4,500」이 시작하는 자리
    const px = 15 * L.ps * (m ? 0.82 : 1) < 13 ? 13 : 15 * L.ps * (m ? 0.82 : 1);
    const pw = tw(g, ptxt, px) + 34 * L.ps * (m ? 0.82 : 1);
    const s0 = m ? S[0] : Math.max(S[0], L.G.x + pw / 2 + 4);
    const s3 = m ? S[3] : Math.min(S[3], L.G.x + L.G.w - pw / 2);

    // ── 진행 ──
    const t1 = E.inOut(seg(p, 0.02, 0.26));
    const gone1 = seg(p, 0.265, 0.31);
    const lockK = E.out(seg(p, 0.355, 0.395));
    const shell = E.inOut(seg(p, 0.39, 0.42));
    const scr = seg(p, 0.395, 0.435);
    const t2 = E.inOut(seg(p, 0.44, 0.6));
    const unl = seg(p, 0.6, 0.645);
    const go = E.inOut(seg(p, 0.69, 0.79));
    const sKey = seg(p, 0.785, 0.81);
    const back = E.inOut(seg(p, 0.81, 0.905));
    const nKey = seg(p, 0.9, 0.925);
    const rtt = seg(p, 0.92, 0.965);
    const b3 = p >= AT[2];
    const dimB3 = b3 ? 1 - 0.8 * seg(p, 0.675, 0.7) : 1;

    // ── 길 · 컴퓨터 ──
    D.line(g, ...Q(S[0], 0), ...Q(S[3], 0), { color: C_.router, w: 2, dash: [4, 7], alpha: 0.55 });
    const NAMES = [
      ["노트북", C_.client],
      ["공유기", C_.router],
      ["라우터", C_.router],
      ["서버", C_.server],
    ];
    NAMES.forEach(([nm, col], i) => {
      const [x, y] = Q(S[i], 0);
      W.host(g, x, y, nm, col, { w: L.hw, h: L.hh, addr: i === 3 ? "order.example.com" : undefined, glow: i === 3 ? 6 : 0 });
    });

    // ── 알약 위치(박자마다 한 알) ──
    let pill = null; // { s, text, alpha, scale, lock, shell, seed }
    if (p < AT[1]) {
      const sv = lerp(s0, s3, t1);
      pill = { s: gone1 > 0 ? lerp(s3, S[3], gone1) : sv, text: ptxt, alpha: 1 - gone1, scale: 1 - 0.6 * gone1, locked: false, k: 0 };
    } else {
      const sv = lerp(s0, s3, t2);
      const tick = rd ? 3 : Math.floor(t2 * 26);
      const kk = scr * (1 - unl);
      pill = { s: sv, text: kk > 0 ? scramble(ptxt, 11 + tick, kk) : ptxt, alpha: b3 ? 1 - 0.6 * seg(p, 0.675, 0.7) : 1, scale: 1, locked: true, k: kk };
    }
    // 눈이 읽은 정도: 박자 1(그대로) · 박자 2(뒤섞인 글자)
    const readK = (n, sv) => seg(sv, S[n] - (m ? 30 : 60), S[n] + (m ? 70 : 150));
    const r1 = [1, 2].map((n) => (p < AT[1] ? readK(n, lerp(s0, s3, t1)) : 1));
    const r2 = [1, 2].map((n) => (p < AT[1] ? 0 : readK(n, lerp(s0, s3, t2))));

    // 눈 판(읽은 글) 자리
    const rpx = m ? 13 : 16;
    const boardAt = (n, i) => {
      if (!m) {
        const w = tw(g, SHORT, rpx);
        const [x, y] = Q(S[n], L.eyeL - 62);
        return [x - w / 2 + tw(g, SHORT.slice(0, i), rpx) + tw(g, SHORT[i], rpx) / 2, y + 5];
      }
      const [x, y] = Q(S[n], L.eyeL - 40);
      const line = i < ROW.menu.length ? 0 : 1;
      const head = line === 0 ? 0 : ROW.menu.length + 2;
      return [x + tw(g, SHORT.slice(head, i), rpx) + tw(g, SHORT[i], rpx) / 2, y - 4 + line * 19];
    };
    const pillCharAt = (i) => {
      const [x, y] = Q(pill.s, 0);
      const ww = tw(g, ptxt, px);
      const j = off + i;
      return [x - ww / 2 + tw(g, ptxt.slice(0, j), px) + tw(g, ptxt[j], px) / 2, y + 5];
    };

    // ── 눈 · 빛줄기 · 판 ──
    [1, 2].forEach((n, ni) => {
      const [ex, ey] = Q(S[n], L.eyeL);
      const a = dimB3;
      const kNow = p < AT[1] ? r1[ni] : r2[ni];
      const [pxp, pyp] = Q(pill.s, 0);
      const look = m ? clamp((pyp - ey) / 120, -1, 1) : clamp((pxp - ex) / 220, -1, 1);
      // 빛줄기: 알약이 밑을 지날 때만
      if (kNow > 0 && kNow < 1 && !rd) {
        const c = g.ctx;
        c.save();
        c.globalAlpha *= 0.9 * Math.sin(kNow * Math.PI);
        c.fillStyle = "rgba(255,90,110,0.13)";
        c.beginPath();
        if (m) {
          c.moveTo(ex - 20, ey);
          c.lineTo(pxp + 60, pyp - 16);
          c.lineTo(pxp + 60, pyp + 16);
        } else {
          c.moveTo(ex, ey + 14);
          c.lineTo(pxp - 80, pyp - 20);
          c.lineTo(pxp + 80, pyp - 20);
        }
        c.closePath();
        c.fill();
        c.restore();
      }
      eye(g, ex, ey, look, a, m);
      // 판: 읽은 글자가 한 자씩 날아와 찍힌다. 박자 2에서는 뒤섞인 글자가 날아와 덮어쓴다.
      const k1 = r1[ni];
      const k2 = r2[ni];
      const gib = scramble(SHORT, 40 + n);
      const N = SHORT.length;
      const fly = (k, i) => E.inOut(clamp((k - (i / N) * 0.45) / 0.45));
      let frameA = seg(k1, 0.75, 1);
      for (let i = 0; i < N; i++) {
        if (SHORT[i] === " ") continue;
        const tgt = boardAt(n, i);
        const f1 = fly(k1, i);
        const f2 = fly(k2, i);
        const o = { px: rpx, w: 700, fam: "mono", align: "center" };
        // 박자 1 글자(그대로)
        if (f1 > 0 && f2 < 1) {
          if (f1 < 1) {
            const src = p < AT[1] ? pillCharAt(i) : tgt;
            const ctl = [(src[0] + tgt[0]) / 2 + (m ? 40 : 0), Math.min(src[1], tgt[1]) - (m ? 0 : 50)];
            const [x, y] = qb(src, ctl, tgt, f1);
            D.text(g, SHORT[i], x, y, { ...o, color: C_.row, glow: 10, alpha: a });
          } else D.text(g, SHORT[i], tgt[0], tgt[1], { ...o, color: C_.row, alpha: a * (1 - f2) });
        }
        // 박자 2 글자(뒤섞인 글자)
        if (f2 > 0) {
          if (f2 < 1 && p < AT[2]) {
            const src = pillCharAt(i);
            const ctl = [(src[0] + tgt[0]) / 2 + (m ? 40 : 0), Math.min(src[1], tgt[1]) - (m ? 0 : 50)];
            const [x, y] = qb(src, ctl, tgt, f2);
            D.text(g, gib[i], x, y, { ...o, color: C_.lock, glow: 10, alpha: a });
          } else D.text(g, gib[i], tgt[0], tgt[1], { ...o, color: C_.ink3, alpha: a });
        }
      }
      if (frameA > 0) {
        const t0 = boardAt(n, 0);
        const tN = boardAt(n, N - 1);
        const pad = m ? 8 : 12;
        const x0 = (m ? t0[0] : t0[0]) - (m ? 8 : 12) - (m ? 6 : 6);
        const x1 = m ? x0 + tw(g, ROW.menu, rpx) + 2 * pad + 4 : tN[0] + 12 + 6;
        const y0 = t0[1] - (m ? 18 : 20);
        const y1 = (m ? tN[1] : t0[1]) + (m ? 9 : 10);
        D.rect(g, x0, y0, x1 - x0, y1 - y0, { color: "rgba(255,90,110,0.06)", stroke: C_.bad, sw: 1.3, r: 8, alpha: frameA * a * 0.8 });
      }
      // 알아볼 수 없을 때: 눈 옆 물음표
      const qa = seg(k2, 0.85, 1) * a;
      if (qa > 0.01) {
        const qx = m ? ex + 2 : ex + 42;
        const qy = m ? ey + 34 : ey + 8;
        D.text(g, "?", qx, qy, { px: m ? 18 : 22, w: 900, color: C_.bad, align: "center", alpha: qa });
      }
    });

    // ── 열쇠 정하기(박자 3): 노트북 → 서버 → 노트북, 왕복 한 번 ──
    if (b3) {
      const [ax, ay] = m ? [L.PX + 40, S[0] + 4] : [S[0], L.Y - L.hh / 2 - 4];
      const [bx, by] = m ? [L.PX + 40, S[3] - 4] : [S[3], L.Y - L.hh / 2 - 4];
      const midS = (S[0] + S[3]) / 2;
      const c1 = m ? [L.PX + 150, (ay + by) / 2] : [midS, L.Y - 230];
      const c2 = m ? [L.PX + 250, (ay + by) / 2] : [midS, L.Y - 380];
      if (go > 0) {
        D.poly(g, arcPts([ax, ay], c1, [bx, by], go), 1, { color: C_.lock, w: 2.2, glow: 12, alpha: 0.9 });
        if (go < 1) key(g, ...qb([ax, ay], c1, [bx, by], go), 1, m ? 0.9 : 1.1);
      }
      if (back > 0) {
        D.poly(g, arcPts([bx, by], c2, [ax, ay], back), 1, { color: C_.lock, w: 2.2, glow: 12, alpha: 0.9 });
        if (back < 1) key(g, ...qb([bx, by], c2, [ax, ay], back), 1, m ? 0.9 : 1.1);
      }
      if (go > 0.02) {
        const gp = qb([ax, ay], c1, [bx, by], 0.5);
        D.text(g, "가는 길", gp[0] + (m ? -8 : 0), gp[1] + (m ? 5 : 24), { px: m ? 13 : 15, w: 800, color: C_.lock, align: m ? "right" : "center", alpha: seg(go, 0.4, 0.7), stroke: 4 });
      }
      if (back > 0.02) {
        const bp = qb([bx, by], c2, [ax, ay], 0.5);
        D.text(g, "오는 길", bp[0] + (m ? 8 : 0), bp[1] + (m ? -6 : 24), { px: m ? 13 : 15, w: 800, color: C_.lock, align: m ? "left" : "center", alpha: seg(back, 0.4, 0.7), stroke: 4 });
      }
      // 양쪽에 열쇠가 생긴다
      const badge = (n, k) => {
        if (k <= 0) return;
        const st = E.stamp(k);
        const [hx, hy] = Q(S[n], 0);
        const bxx = m ? hx - L.hw / 2 - 26 : hx + L.hw / 2 - 4;
        const byy = m ? hy - 4 : hy - L.hh / 2 - 16;
        key(g, bxx, byy, Math.min(1, k * 2), (m ? 1 : 1.25) * (0.7 + 0.3 * st));
        D.text(g, "열쇠", bxx + (m ? 0 : 2), byy + (m ? 26 : -14), { px: m ? 13 : 14, w: 800, color: C_.lock, align: "center", alpha: Math.min(1, k * 2) });
      };
      badge(3, sKey);
      badge(0, nKey);
      if (rtt > 0) {
        const st = E.stamp(rtt);
        const bp = qb([bx, by], c2, [ax, ay], 0.5);
        if (m) D.text(g, "왕복 한 번 더", bp[0] + 8, bp[1] + 18, { px: 14 * (0.7 + 0.3 * st), w: 900, color: C_.lock, align: "left", alpha: Math.min(1, rtt * 2), stroke: 5 });
        else D.text(g, "왕복 한 번 더", bp[0], bp[1] - 16, { px: 22 * (0.7 + 0.3 * st), w: 900, color: C_.lock, align: "center", alpha: Math.min(1, rtt * 2), stroke: 5 });
      }
    }

    // ── 알약 ──
    if (pill && pill.alpha > 0.01) {
      const [x, y] = Q(pill.s, 0);
      const s = pill.scale;
      const ph = 34 * L.ps * (m ? 0.82 : 1);
      D.rect(g, x - (pw * s) / 2, y - (ph * s) / 2, pw * s, ph * s, { color: "#0b0b0e", r: (ph * s) / 2, alpha: pill.alpha });
      if (pill.locked) {
        const sh = shell * (1 - unl);
        if (sh > 0.01) {
          const h = ph + 14;
          D.rect(g, x - pw / 2 - 8, y - h / 2, pw + 16, h, { color: "rgba(255,194,74,0.10)", stroke: C_.lock, sw: 2, r: h / 2, alpha: sh * pill.alpha, glow: 16 });
        }
        W.row(g, x, y, { text: pill.text, alpha: pill.alpha, s: L.ps, color: pill.k > 0.3 ? C_.lock : C_.row, glow: 14 });
      } else W.row(g, x, y, { text: pill.text, alpha: pill.alpha, s: L.ps * s, glow: 18 });
      // 자물쇠(TLS): 박자 2 시작에 알약 위에 떠 있다가 내려와 채워진다
      if (p >= AT[1]) {
        const lx = x - pw / 2 + (m ? 4 : 8);
        const restY = y - (m ? 44 : 62);
        const ly = lerp(restY, y - (m ? 22 : 28), lockK);
        const open = unl > 0 ? seg(unl, 0, 0.5) : 1 - seg(lockK, 0.7, 1);
        padlock(g, lx, ly, open, pill.alpha, m ? 0.85 : 1);
        D.text(g, "TLS", lx + (m ? 16 : 20), ly + 5, { px: m ? 13 : 15, w: 900, fam: "mono", color: C_.lock, align: "left", alpha: pill.alpha * (1 - unl * 0.6), stroke: 4 });
      }
    }

    // ── 시선 자리 ──
    // 동작 줄이기는 박자의 완성 그림 옆에 글을 둔다: 읽힌 판이 있는 공유기, 자물쇠가 풀린 서버 쪽 알약
    g.mark("plain", ...(rd && !m ? Q(S[1], 0) : Q(s0, 0)));
    g.mark("tls", ...(rd ? Q(s3, 0) : m ? [L.PX - pw / 2 + 4, S[0] - 44] : [s0 - pw / 2 + 8, L.Y]));
    g.mark("key", ...(m ? [L.PX, S[0] - 24] : [S[0], L.Y]));
  },
});
