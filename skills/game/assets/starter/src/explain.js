/* 로컬 설명 더하기 — dist HTML을 파일(file://)로 열었을 때만 켜진다.
   배포한 페이지(http · https)와 브라우저 검사(navigator.webdriver)에서는 아무것도 하지 않고, build.mjs --publish 사본에서는 통째로 빠진다.
   글(한 박자 문장)을 누르면 「이 문장 더 풀어 주세요」 칩이 뜬다. 칩을 누르면
   1) 같은 작업 폴더의 설명 서버(node explain.mjs, 127.0.0.1:4791~4799)에 Claude가 기다리고 있으면 그리로 보낸다.
      Claude가 그 문장을 다시 풀어 주는 장면을 바로 뒤에 끼우는 동안, 아래 진행 카드에 흐른 시간과 지금 단계
      (요청 받음 · 글 쓰기 · 장면 그리기 · 검사 · 빌드)를 보여 준다. 다 붙이면 그 장면으로 다시 열린다.
   2) 기다리는 Claude가 없으면 요청 글을 클립보드에 복사한다. Claude Code 창에 붙여 넣으면 같은 일을 한다. */
(() => {
  const CFG = Object.assign({ name: "", skill: "" }, /*__EXPLAIN__*/ null);
  if (location.protocol !== "file:" || navigator.webdriver) return;

  const PORTS = [4791, 4792, 4793, 4794, 4795, 4796, 4797, 4798, 4799];
  const KEY = `scroll-story-explain:${CFG.name}`;
  const STEPS = [
    ["read", "요청 받음"],
    ["write", "글 쓰기"],
    ["draw", "장면 그리기"],
    ["check", "검사"],
    ["build", "빌드"],
  ];
  const load = (k) => {
    try {
      return JSON.parse(sessionStorage.getItem(k) || "null");
    } catch {
      return null;
    }
  };
  const save = (k, v) => {
    try {
      if (v == null) sessionStorage.removeItem(k);
      else sessionStorage.setItem(k, JSON.stringify(v));
    } catch {}
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  const style = document.createElement("style");
  style.textContent = `
.explain-on .say { pointer-events: auto; cursor: pointer; }
.xp-box { position: fixed; z-index: 60; pointer-events: none; border: 1.5px dashed rgba(255, 214, 120, 0.75); border-radius: 14px; background: rgba(255, 214, 120, 0.05); opacity: 0; transition: opacity 0.15s; }
.xp-chip { position: fixed; z-index: 62; display: none; align-items: center; gap: 8px; margin: 0; padding: 10px 16px; border-radius: 999px; border: 1px solid rgba(255, 214, 120, 0.6); background: rgba(12, 12, 14, 0.97); color: #ffd678; font: 800 15px/1.3 var(--sans, system-ui, sans-serif); box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55); cursor: pointer; }
.xp-chip:hover, .xp-chip:focus-visible { border-color: #ffd678; background: rgba(40, 32, 14, 0.97); outline: none; }
.xp-pill { position: fixed; z-index: 61; right: 132px; bottom: 16px; max-width: min(560px, calc(100vw - 32px)); padding: 11px 15px; border-radius: 12px; border: 1px solid rgba(255, 255, 255, 0.14); background: rgba(12, 12, 14, 0.95); color: #e9e4da; font: 600 14px/1.5 var(--sans, system-ui, sans-serif); white-space: pre-line; pointer-events: none; opacity: 0; transform: translateY(8px); transition: opacity 0.2s, transform 0.2s; }
.xp-pill.on { opacity: 1; transform: none; }
.xp-card { position: fixed; z-index: 61; right: 132px; bottom: 16px; width: min(420px, calc(100vw - 32px)); padding: 15px 17px 14px; border-radius: 16px; border: 1px solid rgba(255, 214, 120, 0.45); background: rgba(10, 10, 12, 0.96); color: #e9e4da; font: 600 14px/1.5 var(--sans, system-ui, sans-serif); box-shadow: 0 16px 40px rgba(0, 0, 0, 0.6); display: none; }
.xp-card.on { display: block; }
.xp-head { display: flex; align-items: center; gap: 9px; margin: 0; font-weight: 800; font-size: 15px; color: #f4efe6; }
.xp-head b { flex: 1; font-weight: 800; }
.xp-dot { width: 9px; height: 9px; border-radius: 50%; background: #ffd678; box-shadow: 0 0 0 0 rgba(255, 214, 120, 0.6); animation: xpPulse 1.4s infinite; flex: none; }
.xp-card.is-done .xp-dot { animation: none; background: #7ee2a8; }
@keyframes xpPulse { 70% { box-shadow: 0 0 0 9px rgba(255, 214, 120, 0); } 100% { box-shadow: 0 0 0 0 rgba(255, 214, 120, 0); } }
.xp-time { font: 700 13px/1 ui-monospace, SFMono-Regular, Menlo, monospace; color: #b9b2a5; }
.xp-stop { margin: 0 0 0 4px; padding: 5px 10px; border-radius: 999px; border: 1px solid rgba(255, 255, 255, 0.22); background: transparent; color: #e9e4da; font: 700 12px/1 var(--sans, system-ui, sans-serif); cursor: pointer; }
.xp-stop:hover, .xp-stop:focus-visible { border-color: #ff8a7a; color: #ff8a7a; outline: none; }
.xp-card.is-stop .xp-dot { animation: none; background: #ff8a7a; }
.xp-quote { margin: 9px 0 11px; padding-left: 10px; border-left: 2px solid rgba(255, 214, 120, 0.5); color: #cfc8bb; font-weight: 600; font-size: 13.5px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.xp-steps { display: flex; gap: 4px; margin: 0; padding: 0; list-style: none; }
.xp-steps li { flex: 1; padding-top: 7px; border-top: 3px solid rgba(255, 255, 255, 0.12); font-size: 11.5px; font-weight: 700; color: #7d776d; white-space: nowrap; }
.xp-steps li.ok { border-color: rgba(255, 214, 120, 0.55); color: #b9b2a5; }
.xp-steps li.now { border-color: #ffd678; color: #ffd678; }
.xp-note { margin: 9px 0 0; color: #9d968a; font-size: 12.5px; }
.xp-note:empty { display: none; }
@media (prefers-reduced-motion: reduce) { .xp-dot { animation: none; } }
@media (max-width: 819px) { .xp-pill, .xp-card { right: 16px; left: 16px; width: auto; max-width: none; } }
`;
  document.head.appendChild(style);
  document.documentElement.classList.add("explain-on");

  const box = document.createElement("div");
  box.className = "xp-box";
  const chip = document.createElement("button");
  chip.type = "button";
  chip.className = "xp-chip";
  chip.textContent = "이 문장 더 풀어 주세요";
  const pill = document.createElement("div");
  pill.className = "xp-pill";
  pill.setAttribute("role", "status");
  const card = document.createElement("div");
  card.className = "xp-card";
  card.setAttribute("role", "status");
  document.body.append(box, chip, pill, card);

  let pillT = 0;
  const show = (msg, ms = 0) => {
    pill.style.bottom = card.classList.contains("on") ? `${card.offsetHeight + 28}px` : "16px";
    pill.textContent = msg;
    pill.classList.add("on");
    clearTimeout(pillT);
    if (ms) pillT = setTimeout(() => pill.classList.remove("on"), ms);
  };
  const hidePill = () => pill.classList.remove("on");

  /* 글 위에 올리면 문장 전체에 점선 테두리 */
  const frame = (say) => {
    const r = say.getBoundingClientRect();
    return { left: r.left - 14, top: r.top - 10, width: r.width + 28, height: r.height + 20 };
  };
  document.addEventListener("mouseover", (e) => {
    const say = e.target.closest?.(".say");
    if (!say || chip.style.display === "inline-flex") {
      if (chip.style.display !== "inline-flex") box.style.opacity = "0";
      return;
    }
    const f = frame(say);
    Object.assign(box.style, { left: `${f.left}px`, top: `${f.top}px`, width: `${f.width}px`, height: `${f.height}px`, opacity: "1" });
  });

  /* 누르면 칩 */
  let pick = null;
  const hideChip = () => {
    chip.style.display = "none";
    box.style.opacity = "0";
  };
  document.addEventListener("click", (e) => {
    if (e.target.closest(".xp-chip")) return;
    const say = e.target.closest(".say");
    if (!say) return hideChip();
    const sec = say.closest("section[id]");
    const text = say.querySelector(".say-plain")?.textContent.replace(/\s+/g, " ").trim() || "";
    if (!sec || !text) return hideChip();
    if (openReq()) {
      hideChip();
      return show(BUSY, 6000);
    }
    pick = {
      scene: sec.id,
      sceneName: (sec.getAttribute("aria-label") || "").replace(/^\d+\s*/, ""),
      beat: window.__gaze?.[sec.id]?.beat ?? 0,
      tag: say.querySelector(".say-tag")?.textContent.replace(/\s+/g, " ").trim() || "",
      text,
    };
    const f = frame(say);
    Object.assign(box.style, { left: `${f.left}px`, top: `${f.top}px`, width: `${f.width}px`, height: `${f.height}px`, opacity: "1" });
    chip.style.display = "inline-flex";
    const cw = chip.offsetWidth;
    const ch = chip.offsetHeight;
    const left = Math.max(12, Math.min(innerWidth - cw - 12, f.left + f.width - cw));
    const top = f.top - ch - 8 < 66 ? f.top + f.height + 8 : f.top - ch - 8;
    Object.assign(chip.style, { left: `${left}px`, top: `${top}px` });
    chip.focus({ preventScroll: true });
  });
  addEventListener("scroll", hideChip, { passive: true });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") hideChip();
  });
  chip.addEventListener("click", () => {
    hideChip();
    if (pick) send(pick);
  });

  /* 한 번에 한 문장만: 앞 요청이 끝나거나 그만둘 때까지 새 요청을 보내지 않는다. */
  const BUSY = "앞에 보낸 문장을 풀어 쓰는 중이에요.\n다 붙이거나 카드의 「그만두기」로 멈춘 뒤 다시 골라 주세요.";
  const CLOSED = ["done", "canceled", "gone"];
  const openReq = () => (load(KEY) || []).find((x) => !CLOSED.includes(last[x.id]?.state));

  /* 같은 이야기의 설명 서버 찾기 */
  let port = 0;
  async function ping(p) {
    const ac = new AbortController();
    const tm = setTimeout(() => ac.abort(), 900);
    try {
      const r = await fetch(`http://127.0.0.1:${p}/ping`, { signal: ac.signal, cache: "no-store" });
      const j = await r.json();
      return j.app === "scroll-story" && j.name === CFG.name ? { ...j, port: p } : null;
    } catch {
      return null;
    } finally {
      clearTimeout(tm);
    }
  }
  async function findServer() {
    const first = port ? await ping(port) : null;
    if (first) return first;
    const all = await Promise.all(PORTS.map(ping));
    const hit = all.find(Boolean) || null;
    port = hit?.port || 0;
    return hit;
  }

  const promptText = (q) =>
    [
      `/${CFG.skill} 설명 더하기`,
      `이야기: ${CFG.name} (dist 폴더의 HTML)`,
      `장면: ${q.scene} ${q.sceneName} · ${q.beat + 1}번째 박자`,
      `더 풀어 줄 문장: ${q.text}`,
    ].join("\n");
  async function copy(s) {
    try {
      await navigator.clipboard.writeText(s);
      return true;
    } catch {}
    try {
      const ta = document.createElement("textarea");
      ta.value = s;
      ta.style.cssText = "position:fixed;left:-9999px;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  async function send(q) {
    if (openReq()) return show(BUSY, 6000);
    show("보내는 중이에요…");
    const srv = await findServer();
    if (srv) {
      try {
        const r = await fetch(`http://127.0.0.1:${srv.port}/explain`, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify({ name: CFG.name, ...q }) });
        const j = await r.json();
        if (r.ok && j.busy) return show(BUSY, 6000);
        if (r.ok && j.ok && j.id) {
          hidePill();
          save(KEY, [{ id: j.id, text: q.text, scene: q.scene, t: Date.now() }]);
          render({ [j.id]: { state: "new", step: "" } });
          watch();
          return;
        }
      } catch {}
    }
    const ok = await copy(promptText(q));
    show(
      ok
        ? "Claude Code가 지금 기다리고 있지 않아요.\n요청 글을 복사했어요. Claude Code 창에 붙여 넣으면 이 문장을 풀어 붙여요."
        : `복사하지 못했어요. Claude Code에 이렇게 적어 주세요.\n${promptText(q)}`,
      10000,
    );
  }

  /* 진행 카드 */
  const two = (n) => String(n).padStart(2, "0");
  const clock = (ms) => `${Math.floor(ms / 60000)}:${two(Math.floor(ms / 1000) % 60)}`;
  let last = {};
  let lastKey = "";
  function render(status) {
    last = { ...last, ...status };
    const list = load(KEY) || [];
    if (!list.length) {
      lastKey = "";
      return card.classList.remove("on");
    }
    const cur = list[list.length - 1];
    const st = last[cur.id] || { state: "new" };
    if (st.state === "canceled" || st.state === "gone") {
      lastKey = "";
      return card.classList.remove("on");
    }
    const head =
      st.state === "done"
        ? "다 붙였어요. 그 장면으로 다시 열어요"
        : st.state === "canceling"
          ? "그만두는 중이에요. Claude가 지금 단계를 마치면 멈추고 되돌려요"
          : st.state === "taken"
            ? "Claude가 이 문장을 풀어 쓰고 있어요"
            : "Claude Code에 보냈어요. 곧 시작해요";
    const canStop = st.state === "new" || st.state === "taken";
    const si = STEPS.findIndex(([k]) => k === st.step);
    const key = [cur.id, st.state, si, st.note].join("|");
    if (key === lastKey && card.classList.contains("on")) {
      const tm = card.querySelector(".xp-time");
      if (tm) tm.textContent = clock(Date.now() - cur.t);
      return;
    }
    lastKey = key;
    card.classList.toggle("is-done", st.state === "done");
    card.classList.toggle("is-stop", st.state === "canceling");
    card.innerHTML = `<p class="xp-head"><i class="xp-dot"></i><b>${head}</b><span class="xp-time">${clock(Date.now() - cur.t)}</span>${canStop ? `<button type="button" class="xp-stop" data-id="${esc(cur.id)}">그만두기</button>` : ""}</p>
<p class="xp-quote">${esc(cur.text)}</p>
<ol class="xp-steps">${STEPS.map(([, label], i) => `<li class="${st.state === "done" || i < si ? "ok" : i === si ? "now" : ""}">${label}</li>`).join("")}</ol>
<p class="xp-note">${esc(st.note || "")}</p>`;
    card.classList.add("on");
  }
  setInterval(() => {
    if (card.classList.contains("on")) render({});
  }, 1000);

  /* 그만두기: 받기 전이면 바로 사라지고, 작업 중이면 Claude가 다음 단계에서 멈추고 되돌린다. */
  card.addEventListener("click", async (e) => {
    const b = e.target.closest(".xp-stop");
    if (!b) return;
    b.disabled = true;
    const srv = await findServer();
    const r = srv && (await fetch(`http://127.0.0.1:${srv.port}/cancel`, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify({ id: b.dataset.id }) }).then((x) => x.json()).catch(() => null));
    if (!r?.ok) return show("그만두지 못했어요. Claude Code 창에서 Esc로 멈춰 주세요.", 7000);
    render({ [b.dataset.id]: { ...last[b.dataset.id], state: r.state } });
    watch();
  });

  /* 보낸 뒤: 서버에 상태를 묻다가 다 붙이면 그 장면으로 다시 연다. */
  let watching = false;
  async function watch() {
    if (watching) return;
    watching = true;
    while (true) {
      const list = load(KEY) || [];
      if (!list.length) break;
      const srv = await findServer();
      if (srv) {
        const status = Object.fromEntries(list.map((x) => [x.id, srv.reqs?.[x.id] || { state: "gone" }]));
        render(status);
        const done = list.find((x) => status[x.id].state === "done");
        const open = list.filter((x) => ["new", "taken", "canceling"].includes(status[x.id].state));
        const stopped = list.filter((x) => status[x.id].state === "canceled");
        if (stopped.length && !open.length && !done) {
          save(KEY, null);
          card.classList.remove("on");
          show("그만뒀어요. 페이지는 그대로예요.", 5000);
          break;
        }
        if (done && !open.length) {
          save(KEY, null);
          save(`${KEY}:landed`, { text: done.text, scene: status[done.id].scene });
          await new Promise((ok) => setTimeout(ok, 900));
          location.hash = `#${status[done.id].scene}`;
          location.reload();
          return;
        }
        if (!open.length && !done) {
          save(KEY, null);
          card.classList.remove("on");
          show("요청이 사라졌어요(설명 서버가 다시 떴어요). 다시 눌러 주세요.", 7000);
          break;
        }
      } else if (list.every((x) => Date.now() - x.t > 3 * 3600e3)) {
        save(KEY, null);
        card.classList.remove("on");
        break;
      }
      await new Promise((ok) => setTimeout(ok, 1500));
    }
    watching = false;
  }

  /* 열 때: 붙인 장면(또는 주소의 #장면)으로 가고, 기다리던 요청이 있으면 카드를 다시 띄운다. */
  const landed = load(`${KEY}:landed`);
  save(`${KEY}:landed`, null);
  addEventListener("load", () =>
    setTimeout(async () => {
      const id = landed?.scene || location.hash.slice(1);
      const s = id && Engine.scenes.find((x) => x.id === id);
      if (s) scrollTo({ top: s.top + 2, behavior: "auto" });
      if (landed) {
        const n = Engine.scenes.findIndex((x) => x.id === landed.scene) + 1;
        return show(`${n ? `${n}장에` : "바로 뒤에"} 이 문장을 풀어 붙였어요. 뒤 장면은 한 장씩 밀렸어요.\n「${landed.text}」`, 8000);
      }
      if (load(KEY)) return watch();
      if (load(`${KEY}:hinted`)) return;
      save(`${KEY}:hinted`, 1);
      const srv = await findServer();
      show(
        srv?.waiting
          ? "파일로 열어서 설명 더하기가 켜져 있어요.\n글을 누르면 Claude가 그 문장을 더 풀어 장면으로 붙여요."
          : "파일로 열어서 설명 더하기가 켜져 있어요.\n글을 누르면 그 문장을 더 풀어 달라는 요청이 복사돼요.",
        7000,
      );
    }, 150),
  );
})();
