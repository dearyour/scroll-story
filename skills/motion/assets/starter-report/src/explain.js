/* 로컬 설명 더하기 — dist HTML을 파일(file://)로 열었을 때만 켜진다.
   배포한 페이지(http · https)와 브라우저 검사(navigator.webdriver)에서는 아무것도 하지 않고, build.mjs --publish 사본에서는 통째로 빠진다.
   글(태그 · 쉬운 말)의 낱말을 누르거나 끌어서 고르면 「더 풀어 주세요」 칩이 뜬다. 칩을 누르면
   1) 같은 작업 폴더에서 node explain.mjs가 떠 있으면(127.0.0.1:4791~4799) 그리로 보낸다. 그 명령이 끝나며 Claude Code가 깨어나
      설명 장면(또는 박자)을 붙여 다시 빌드하고 explain.mjs를 --done으로 다시 띄운다. 페이지는 그걸 보고 붙인 장면으로 다시 열린다.
   2) 떠 있지 않으면 요청 글을 클립보드에 복사한다. Claude Code 창에 붙여 넣으면 같은 일을 한다. */
(() => {
  const CFG = Object.assign({ name: "", skill: "" }, /*__EXPLAIN__*/ null);
  if (location.protocol !== "file:" || navigator.webdriver) return;

  const PORTS = [4791, 4792, 4793, 4794, 4795, 4796, 4797, 4798, 4799];
  const KEY = `scroll-story-explain:${CFG.name}`;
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

  const style = document.createElement("style");
  style.textContent = `
.explain-on .say { pointer-events: auto; }
.explain-on .say-tag, .explain-on .say-plain { cursor: help; -webkit-user-select: text; user-select: text; }
.xp-word { position: fixed; z-index: 60; pointer-events: none; border-radius: 4px; background: rgba(255, 214, 120, 0.14); box-shadow: inset 0 -2px 0 rgba(255, 214, 120, 0.9); opacity: 0; transition: opacity 0.12s; }
.xp-chip { position: fixed; z-index: 61; display: none; align-items: center; gap: 8px; margin: 0; padding: 9px 15px; border-radius: 999px; border: 1px solid rgba(255, 214, 120, 0.55); background: rgba(12, 12, 14, 0.96); color: #f4efe6; font: 700 15px/1.3 var(--sans, system-ui, sans-serif); box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55); cursor: pointer; }
.xp-chip b { color: #ffd678; font-weight: 800; }
.xp-chip:hover, .xp-chip:focus-visible { border-color: #ffd678; outline: none; }
.xp-pill { position: fixed; z-index: 61; left: 16px; bottom: 16px; max-width: min(560px, calc(100vw - 32px)); padding: 11px 15px; border-radius: 12px; border: 1px solid rgba(255, 255, 255, 0.14); background: rgba(12, 12, 14, 0.95); color: #e9e4da; font: 600 14px/1.5 var(--sans, system-ui, sans-serif); white-space: pre-line; pointer-events: none; opacity: 0; transform: translateY(8px); transition: opacity 0.2s, transform 0.2s; }
.xp-pill.on { opacity: 1; transform: none; }
`;
  document.head.appendChild(style);
  document.documentElement.classList.add("explain-on");

  const word = document.createElement("div");
  word.className = "xp-word";
  const chip = document.createElement("button");
  chip.type = "button";
  chip.className = "xp-chip";
  const pill = document.createElement("div");
  pill.className = "xp-pill";
  pill.setAttribute("role", "status");
  document.body.append(word, chip, pill);

  let pillT = 0;
  const show = (msg, ms = 0) => {
    pill.textContent = msg;
    pill.classList.add("on");
    clearTimeout(pillT);
    if (ms) pillT = setTimeout(() => pill.classList.remove("on"), ms);
  };

  /* 누른 자리의 낱말: 띄어쓰기 · 문장부호 · 괄호 사이 한 덩어리(「시간(TTL)」을 누르면 「TTL」).
     점은 낱말 안(Node.js · 203.0.113.10)에서는 두고, 앞뒤 끝에서만 뗀다. */
  const STOP = /[\s,!?·「」『』()[\]{}:;"'“”‘’…/~<>]/;
  const caretAt = (x, y) => {
    if (document.caretPositionFromPoint) {
      const c = document.caretPositionFromPoint(x, y);
      return c && { node: c.offsetNode, off: c.offset };
    }
    const r = document.caretRangeFromPoint?.(x, y);
    return r && { node: r.startContainer, off: r.startOffset };
  };
  function wordAt(x, y) {
    const c = caretAt(x, y);
    if (!c || c.node.nodeType !== 3 || !c.node.parentElement?.closest(".say-plain, .say-tag")) return null;
    const t = c.node.data;
    let a = Math.min(c.off, t.length);
    if ((a >= t.length || STOP.test(t[a])) && a > 0 && !STOP.test(t[a - 1])) a--;
    if (a >= t.length || STOP.test(t[a])) return null;
    let b = a;
    while (a > 0 && !STOP.test(t[a - 1])) a--;
    while (b < t.length && !STOP.test(t[b])) b++;
    while (b > a && t[b - 1] === ".") b--;
    while (a < b && t[a] === ".") a++;
    if (a === b) return null;
    const range = document.createRange();
    range.setStart(c.node, a);
    range.setEnd(c.node, b);
    // 캐럿 API는 가장 가까운 글자로 붙는다. 포인터가 정말 그 낱말 위에 있을 때만 낱말로 친다.
    const hit = [...range.getClientRects()].find((q) => x >= q.left - 2 && x <= q.right + 2 && y >= q.top - 2 && y <= q.bottom + 2);
    return hit ? { text: t.slice(a, b), rect: hit } : null;
  }
  /* 낱말 끝 조사 떼기: 「API로」 → 「API」, 「패킷은」 → 「패킷」. 헷갈리면 떼지 않는다(Claude가 글 전체를 함께 받는다). */
  const bare = (w) => {
    const latin = w.match(/^([A-Za-z0-9][\w.+#-]*)[가-힣]{1,3}$/);
    if (latin) return latin[1];
    const multi = w.match(/^(.{2,}?)(에서|에게|한테|으로|까지|부터|처럼|보다|이라는|라는|이라고|라고|이에요|예요)$/);
    if (multi) return multi[1];
    const one = w.match(/^([가-힣]{2,})[은는을를에]$/);
    return one ? one[1] : w;
  };

  /* 낱말 위에 올리면 밑줄 */
  let hoverF = 0;
  document.addEventListener("mousemove", (e) => {
    if (hoverF) return;
    hoverF = requestAnimationFrame(() => {
      hoverF = 0;
      const w = e.target.closest?.(".say") ? wordAt(e.clientX, e.clientY) : null;
      if (!w) {
        word.style.opacity = "0";
        return;
      }
      Object.assign(word.style, { left: `${w.rect.left - 2}px`, top: `${w.rect.top}px`, width: `${w.rect.width + 4}px`, height: `${w.rect.height}px`, opacity: "1" });
    });
  });

  /* 누르면 칩 */
  let pick = null;
  const hideChip = () => {
    chip.style.display = "none";
    word.style.opacity = "0";
  };
  document.addEventListener("click", (e) => {
    if (e.target.closest(".xp-chip")) return;
    const say = e.target.closest(".say");
    if (!say) return hideChip();
    const sel = getSelection();
    let term = "";
    let rect = null;
    if (sel && !sel.isCollapsed && say.contains(sel.anchorNode)) {
      term = sel.toString();
      rect = sel.getRangeAt(0).getBoundingClientRect();
    } else {
      const w = wordAt(e.clientX, e.clientY);
      if (w) {
        term = bare(w.text);
        rect = w.rect;
      }
    }
    term = term.replace(/\s+/g, " ").trim().slice(0, 60);
    if (!term) return hideChip();
    const sec = say.closest("section[id]");
    pick = {
      term,
      scene: sec.id,
      sceneName: (sec.getAttribute("aria-label") || "").replace(/^\d+\s*/, ""),
      beat: window.__gaze?.[sec.id]?.beat ?? 0,
      tag: say.querySelector(".say-tag")?.textContent.trim() || "",
      text: say.querySelector(".say-plain")?.textContent.trim() || "",
    };
    chip.innerHTML = "";
    const b = document.createElement("b");
    b.textContent = `「${term}」`;
    chip.append(b, " 더 풀어 주세요");
    chip.style.display = "inline-flex";
    const cw = chip.offsetWidth;
    const ch = chip.offsetHeight;
    const left = Math.max(12, Math.min(innerWidth - cw - 12, rect.left + rect.width / 2 - cw / 2));
    const top = rect.top - ch - 10 < 70 ? rect.bottom + 10 : rect.top - ch - 10;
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

  /* 같은 이야기의 explain.mjs 찾기 */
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
  async function findServer(quick = false) {
    const first = port ? await ping(port) : null;
    if (first || (quick && port)) return first;
    const all = await Promise.all(PORTS.map(ping));
    const hit = all.find(Boolean) || null;
    port = hit?.port || 0;
    return hit;
  }

  const promptText = (q) =>
    [
      `/${CFG.skill} 설명 더하기`,
      `이야기: ${CFG.name} (dist/${CFG.name}.html)`,
      `장면: ${q.scene} ${q.sceneName} · ${q.beat + 1}번째 박자`,
      `글: ${q.text}`,
      `더 풀어 줄 말: ${q.term}`,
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
    const wait = load(KEY);
    const srv = await findServer();
    // 앞 요청이 이미 Claude에게 넘어가 서버가 내려가 있으면(설명을 만드는 중) 새 요청은 받지 않는다.
    if (wait && !srv) return show(`앞에 보낸 「${wait.terms.join(" · ")}」 설명을 만드는 중이에요.\n다 붙이면 이 페이지가 그 장면으로 다시 열려요. 그다음 다시 눌러 주세요.`, 7000);
    if (srv) {
      try {
        const r = await fetch(`http://127.0.0.1:${srv.port}/explain`, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify({ name: CFG.name, ...q }) });
        const j = await r.json();
        if (r.ok && j.id) {
          const w = wait && srv.got?.some((id) => wait.ids.includes(id)) ? wait : { ids: [], terms: [], scene: q.scene, t: Date.now() };
          w.ids.push(j.id);
          w.terms.push(q.term);
          save(KEY, w);
          show(`「${w.terms.join(" · ")}」 설명을 Claude Code에 보냈어요.\n다 붙이면 그 장면으로 다시 열려요.`);
          if (w.ids.length === 1) setTimeout(watch, 2500);
          return;
        }
      } catch {}
    }
    const ok = await copy(promptText(q));
    show(ok ? `「${q.term}」 요청을 복사했어요.\nClaude Code 창에 붙여 넣으면 설명을 붙여 줘요.` : `복사하지 못했어요. Claude Code에 이렇게 적어 주세요.\n${promptText(q)}`, 9000);
  }

  /* 보낸 뒤: 서버가 내려갔다가(Claude가 작업 중) --done으로 다시 뜨면 붙인 장면으로 다시 연다. */
  let tick = 0;
  async function watch() {
    const w = load(KEY);
    if (!w?.ids?.length) return;
    const srv = await findServer(++tick % 4 !== 0);
    if (srv) {
      const doneAt = w.ids.map((id) => srv.done?.[id]).find(Boolean);
      const still = w.ids.some((id) => srv.got?.includes(id));
      if (doneAt || !still) {
        save(KEY, null);
        save(`${KEY}:landed`, { terms: w.terms, scene: doneAt || w.scene });
        location.hash = `#${doneAt || w.scene}`;
        location.reload();
        return;
      }
    }
    if (Date.now() - w.t > 3600e3) {
      save(KEY, null);
      return show("설명을 기다리다 멈췄어요. 다시 눌러 주세요.", 7000);
    }
    setTimeout(watch, 2500);
  }

  /* 다시 열렸을 때: 붙인 장면(또는 주소의 #장면)으로 간다. */
  const landed = load(`${KEY}:landed`);
  save(`${KEY}:landed`, null);
  addEventListener("load", () =>
    setTimeout(() => {
      const id = landed?.scene || location.hash.slice(1);
      const s = id && Engine.scenes.find((x) => x.id === id);
      if (s) scrollTo({ top: s.top + 2, behavior: "auto" });
      if (landed) show(`「${landed.terms.join(" · ")}」 설명을 붙였어요.`, 6000);
      else if (load(KEY)) {
        show(`「${load(KEY).terms.join(" · ")}」 설명을 기다리는 중이에요.`, 5000);
        watch();
      } else if (!load(`${KEY}:hinted`)) {
        save(`${KEY}:hinted`, 1);
        show("파일로 열어서 설명 더하기가 켜져 있어요.\n글의 낱말을 누르면 그 말을 더 풀어 달라고 할 수 있어요.", 7000);
      }
    }, 150),
  );
})();
