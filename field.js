// Thought Field：作品のコンセプトを3次元の空間に浮かべ、2つを選ぶと「二物衝撃」で新しい視点を生む
// index.html の renderField() から import して mountField(el, ctx) を呼ぶ。

// 空間の3つの軸（-1〜1）。AI が新しいコンセプトを置くときも同じ軸を使う。
export const AXES = {
  x: ["モノ・物質", "情報・仕組み"],
  y: ["個人・身体", "都市・社会"],
  z: ["記憶・過去", "未来・更新"],
};

// 作品ごとのコンセプト（作品ID → [言葉, [x,y,z], ひとこと]）
// 作品に concepts 欄があればそちらを使い、ここに無い作品はタイトルだけをカテゴリの近くに置く。
export const DEFAULT_CONCEPTS = {
  "utsuwa-no-minato": [
    ["潮待ち", [-0.3, 0.4, -0.7], "潮を待つ港として栄えた町"],
    ["うつわ", [-0.8, 0.1, -0.3], "人と物を受けとめる器"],
    ["仮設の陳列棚", [-0.6, 0.5, 0.1], "マルシェのための仮設建築"],
    ["町の記憶", [0.1, 0.6, -0.9], "町の記憶をアーカイブする"],
  ],
  "work-mx4s160f": [
    ["透明な家", [-0.4, -0.7, 0.2], "A man lives in an invisible house."],
    ["見えない境界", [0.3, -0.4, 0.3], "内と外を分けない壁"],
  ],
  "yoi-no-to": [
    ["かそけき光", [-0.5, -0.2, -0.3], "Faint Light"],
    ["宵", [-0.1, -0.3, -0.6], "昼と夜のあいだ"],
    ["塔", [-0.7, 0.4, 0.2], "Tower of Twilight"],
  ],
  "the-view-from-the-water": [
    ["水のまなざし", [-0.2, 0.3, 0.0], "水面から都市を見る"],
    ["舟という視点", [-0.4, -0.3, 0.3], "舟を媒介とした都市のあらわれ"],
    ["水辺と都市", [-0.3, 0.9, 0.2], "中之島に競技場を挿入する"],
  ],
  "work-mx4s8s8g": [
    ["沈殿", [-0.6, 0.1, -0.8], "積もり、静まるもの"],
    ["蘇生", [-0.3, 0.2, 0.8], "ふたたび動きだすもの"],
  ],
  "work-mx72yl6i": [
    ["断章", [0.2, -0.2, -0.4], "空間の断章"],
    ["空間の切れはし", [-0.5, -0.1, -0.1], "切り取られた場面"],
  ],
  "x": [["X", [0.1, 0.0, 0.9], "まだ名前のないもの"]],
  "hondana": [
    ["本を展示する", [-0.2, -0.6, -0.2], "美術館のように本を並べる"],
    ["本棚の美術館", [0.2, -0.2, -0.3], "読書の記録を眺める"],
  ],
  "chiritsumo-buta": [
    ["ちりも積もれば", [0.4, -0.7, 0.4], "浮いたお金を記録する"],
    ["育つ貯金箱", [-0.1, -0.8, 0.6], "ぶたが育っていく"],
  ],
  "reimei": [
    ["黎明", [-0.4, 0.0, 0.9], "夜が明けはじめるとき"],
    ["夜明けのコラージュ", [-0.2, 0.1, 0.7], "縦に重ねた断片"],
  ],
  "work-mxefhrwt": [
    ["パドルのスツール", [-0.9, -0.6, 0.4], "漕ぐ道具を座る道具に"],
    ["漕ぐ／座る", [-0.6, -0.8, 0.1], "身体のふるまいの読み替え"],
  ],
  "focus-timer": [
    ["集中の25分", [0.7, -0.8, 0.3], "ポモドーロタイマー"],
    ["ただのとけい", [0.5, -0.5, -0.1], "時間をただ見る"],
  ],
  "kanshin-ryoiki": [
    ["関心領域", [0.8, -0.3, 0.2], "読書の星座"],
    ["本と本を結ぶ線", [0.9, -0.1, -0.2], "関連のある本同士を線で繋ぐ"],
  ],
};
// 考え方（フィロソフィー）の言葉。作品の外側から空間を張る
export const PHILOSOPHY = [
  ["関係性の再編", [0.6, 0.8, 0.4], "Beyond, by Redrawing"],
  ["Beyond the Border", [0.4, 0.7, 0.6], "既存の枠組みを再編し、境界を越える"],
  ["Beyond Now", [0.5, 0.3, 0.95], "築いた枠組みに満足せず、更新し続ける"],
  ["Beyond the Seen", [0.2, -0.1, -0.5], "見えないプロセスにこそ誠実である"],
  ["Beyond the Possible", [0.6, 0.5, 0.9], "新しい気づきと驚きを届ける"],
];
const CAT_POS = { architecture: [-0.5, 0.5, 0], product: [-0.8, -0.5, 0.2], photograph: [-0.2, 0.2, -0.6], drawing: [-0.4, 0, 0.5], app: [0.7, -0.6, 0.2], project: [0.3, 0.3, 0.6] };
const STORE = "field-born-v1";
const R = 260; // 空間の半径（px相当）

const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967295; };
const load = () => { try { return JSON.parse(localStorage.getItem(STORE) || "[]"); } catch (e) { return []; } };
const keep = list => { try { localStorage.setItem(STORE, JSON.stringify(list.slice(-40))); } catch (e) {} };

export function mountField(root, { works, esc, go }) {
  // ---- コンセプトを集める ----
  const nodes = [];
  const add = (n) => { n.i = nodes.length; nodes.push(n); return n; };
  for (const w of works) {
    if (!w.title?.trim()) continue;
    const list = (Array.isArray(w.concepts) && w.concepts.length ? w.concepts : DEFAULT_CONCEPTS[w.id]) ||
      [[w.title, (CAT_POS[w.category] || [0, 0, 0]).map((v, k) => v + (hash(w.id + k) - 0.5) * 0.5), w.lead || w.subtitle || ""]];
    list.forEach(([word, p, note]) => add({ word, p: p.map(v => v * R), note, from: w.title, work: w.id, cat: w.category }));
  }
  PHILOSOPHY.forEach(([word, p, note]) => add({ word, p: p.map(v => v * R), note, from: "", kind: "philo" }));
  let born = load();
  const addBorn = b => {
    const parents = b.parents.map(w => nodes.find(n => n.word === w)).filter(Boolean);
    return add({ word: b.word, p: [b.axes.x, b.axes.y, b.axes.z].map(v => v * R), note: b.viewpoint, from: "", kind: "born", data: b, parents });
  };
  born.forEach(addBorn);

  // 同じ作品のコンセプトどうしを細い線で結ぶ
  const links = [];
  const byWork = {};
  nodes.forEach(n => { if (n.work) (byWork[n.work] ||= []).push(n); });
  Object.values(byWork).forEach(g => { for (let i = 1; i < g.length; i++) links.push([g[i - 1], g[i], "work"]); });
  nodes.filter(n => n.kind === "born").forEach(n => n.parents.forEach(p => links.push([p, n, "born"])));

  // ---- DOM ----
  root.innerHTML = `
    <div class="fd">
      <canvas class="fd-cv"></canvas>
      <div class="fd-words"></div>
      <div class="fd-ax"></div>
      <div class="fd-hint">言葉を2つ選ぶと、ぶつかって新しい視点が生まれます。<br>ドラッグで回転、ホイール／ピンチで拡大。</div>
      <div class="fd-tools">
        <button class="fd-rand" type="button">偶然の取り合わせ</button>
        <button class="fd-clear" type="button" ${born.length ? "" : "hidden"}>生まれた言葉を消す</button>
      </div>
      <div class="fd-card" hidden></div>
    </div>`;
  const wrap = root.querySelector(".fd"), cv = root.querySelector(".fd-cv"), ctx = cv.getContext("2d");
  const wordsEl = root.querySelector(".fd-words"), axEl = root.querySelector(".fd-ax"), card = root.querySelector(".fd-card");
  const makeLabel = n => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "fd-w" + (n.kind ? " " + n.kind : "");
    el.innerHTML = `<span>${esc(n.word)}</span>`;
    el.title = [n.from && `『${n.from}』`, n.note].filter(Boolean).join("  ");
    el.onclick = e => { e.stopPropagation(); pick(n); };
    wordsEl.appendChild(el); n.el = el;
  };
  nodes.forEach(makeLabel);
  // 軸の端の言葉
  const axisEnds = [];
  Object.entries(AXES).forEach(([k, [neg, pos]], ai) => {
    [[-1, neg], [1, pos]].forEach(([s, label]) => {
      const p = [0, 0, 0]; p[ai] = s * R * 1.22;
      const el = document.createElement("span"); el.className = "fd-axl"; el.textContent = label;
      axEl.appendChild(el); axisEnds.push({ p, el });
    });
  });

  // ---- カメラ ----
  let rotY = -0.6, rotX = 0.35, zoom = 1, W = 0, H = 0, dpr = 1;
  let auto = true, lastInput = 0;
  const resize = () => {
    const r = wrap.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px";
  };
  const project = p => {
    const cy = Math.cos(rotY), sy = Math.sin(rotY), cx = Math.cos(rotX), sx = Math.sin(rotX);
    let x = p[0] * cy - p[2] * sy, z = p[0] * sy + p[2] * cy;
    let y = -p[1] * cx - z * sx; z = -p[1] * sx + z * cx;
    const scale = Math.min(W, H) / (W < 600 ? 470 : 640) * zoom;
    const f = 900 / (900 + z * 1.1);
    return { x: W / 2 + x * f * scale, y: H / 2 + y * f * scale, z, f };
  };

  // ---- 操作 ----
  const pointers = new Map(); let pinch0 = 0, zoom0 = 1, moved = 0;
  wrap.addEventListener("pointerdown", e => {
    if (e.target.closest(".fd-card,.fd-tools")) return;
    pointers.set(e.pointerId, [e.clientX, e.clientY]); moved = 0;
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); zoom0 = zoom; }
  });
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
  function onMove(e) {
    if (!pointers.has(e.pointerId)) return;
    const prev = pointers.get(e.pointerId); pointers.set(e.pointerId, [e.clientX, e.clientY]);
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; zoom = Math.max(0.5, Math.min(2.6, zoom0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / (pinch0 || 1))); return; }
    const dx = e.clientX - prev[0], dy = e.clientY - prev[1]; moved += Math.abs(dx) + Math.abs(dy);
    rotY += dx * 0.006; rotX = Math.max(-1.3, Math.min(1.3, rotX + dy * 0.006));
    auto = false; lastInput = performance.now();
  }
  function onUp(e) { pointers.delete(e.pointerId); }
  wrap.addEventListener("wheel", e => { e.preventDefault(); zoom = Math.max(0.5, Math.min(2.6, zoom * Math.exp(-e.deltaY * 0.0012))); lastInput = performance.now(); }, { passive: false });
  wrap.addEventListener("click", e => { if (!e.target.closest(".fd-w,.fd-card,.fd-tools") && moved < 6) clearSel(); });

  // ---- 選択と衝突 ----
  let sel = [], busy = false, sparks = [], flights = [], fmid = null;
  function clearSel() { sel.forEach(n => n.el.classList.remove("on")); sel = []; }
  function pick(n) {
    if (busy || moved > 6) return;
    if (sel.includes(n)) { n.el.classList.remove("on"); sel = sel.filter(x => x !== n); return; }
    sel.push(n); n.el.classList.add("on");
    if (sel.length === 2) collide(sel[0], sel[1]);
  }
  root.querySelector(".fd-rand").onclick = () => {
    if (busy) return; clearSel();
    const pool = nodes.filter(n => n.kind !== "born");
    const a = pool[Math.floor(Math.random() * pool.length)];
    // できるだけ遠いもの同士を取り合わせる
    const far = pool.filter(n => n !== a).sort((p, q) => dist(q.p, a.p) - dist(p.p, a.p)).slice(0, 6);
    const b = far[Math.floor(Math.random() * far.length)];
    pick(a); setTimeout(() => pick(b), 350);
  };
  root.querySelector(".fd-clear").onclick = () => {
    born = []; keep(born);
    for (const n of nodes.filter(n => n.kind === "born")) n.el.remove();
    for (let i = nodes.length - 1; i >= 0; i--) if (nodes[i].kind === "born") nodes.splice(i, 1);
    for (let i = links.length - 1; i >= 0; i--) if (links[i][2] === "born") links.splice(i, 1);
    root.querySelector(".fd-clear").hidden = true; card.hidden = true;
  };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

  async function collide(a, b) {
    busy = true; card.hidden = true;
    a.el.classList.add("hit"); b.el.classList.add("hit");
    const mid = a.p.map((v, k) => (v + b.p[k]) / 2);
    flights = [{ n: a, from: a.p.slice(), t0: performance.now() }, { n: b, from: b.p.slice(), t0: performance.now() }];
    fmid = mid;
    const ask = fetch("/api/collide", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ a: { word: a.word, from: a.from, note: a.note }, b: { word: b.word, from: b.from, note: b.note } }),
    }).then(r => r.ok ? r.json() : Promise.reject(r.status)).catch(() => null);
    await new Promise(r => setTimeout(r, 900));
    burst(mid);
    showCard({ loading: true, a, b });
    let out = await ask, offline = false;
    if (!out || !out.word) { out = localCollide(a, b); offline = true; }
    // ぶつかった2つは元の位置へ戻す
    flights.forEach(f => { f.back = true; f.t0 = performance.now(); });
    const b2 = { word: out.word, reading: out.reading || "", haiku: out.haiku || [], viewpoint: out.viewpoint || "", axes: out.axes, parents: [a.word, b.word], offline, at: Date.now() };
    born.push(b2); keep(born);
    const n = addBorn(b2); makeLabel(n); n.el.classList.add("new");
    n.parents.forEach(p => links.push([p, n, "born"]));
    n.birth = performance.now();
    root.querySelector(".fd-clear").hidden = false;
    showCard({ a, b, out: b2 });
    clearSel(); a.el.classList.remove("hit"); b.el.classList.remove("hit");
    busy = false;
  }
  // AI が使えないときの簡易版（言葉の取り合わせだけをつくる）
  function localCollide(a, b) {
    const tail = s => [...s].slice(-2).join("");
    return {
      word: `${tail(a.word)}の${b.word}`,
      haiku: [a.word, `${b.word}を 透かして`, "まだ名のない場所"],
      viewpoint: `「${a.word}」の性質を「${b.word}」に移しかえてみると、どこに境界が引き直されるか。`,
      axes: { x: (a.p[0] + b.p[0]) / 2 / R, y: (a.p[1] + b.p[1]) / 2 / R, z: Math.min(1, (a.p[2] + b.p[2]) / 2 / R + 0.35) },
    };
  }
  function burst(p) {
    for (let i = 0; i < 70; i++) {
      const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1), s = 1.5 + Math.random() * 3.5;
      sparks.push({ p: p.slice(), v: [Math.sin(ph) * Math.cos(th) * s, Math.sin(ph) * Math.sin(th) * s, Math.cos(ph) * s], life: 1 });
    }
  }
  function showCard({ loading, a, b, out }) {
    card.hidden = false;
    const src = n => n.work ? `<a data-work="${esc(n.work)}">${esc(n.word)}</a>` : `<span>${esc(n.word)}</span>`;
    const head = `<p class="fd-src">${src(a)} <i>×</i> ${src(b)}</p>`;
    card.innerHTML = loading
      ? `${head}<p class="fd-wait">取り合わせています…</p>`
      : `${head}
        <h3>${esc(out.word)}${out.reading ? `<small>${esc(out.reading)}</small>` : ""}</h3>
        ${out.haiku?.length ? `<p class="fd-haiku">${out.haiku.map(esc).join("<br>")}</p>` : ""}
        <p class="fd-view">${esc(out.viewpoint)}</p>
        ${out.offline ? `<p class="fd-off">AI に接続できなかったため、簡易版で取り合わせました。</p>` : ""}
        <button type="button" class="fd-x" aria-label="閉じる">×</button>`;
    card.querySelectorAll("[data-work]").forEach(el => el.onclick = () => go("work/" + el.dataset.work));
    const x = card.querySelector(".fd-x"); if (x) x.onclick = () => { card.hidden = true; };
  }

  // ---- 描画 ----
  const ease = t => t < 0 ? 0 : t > 1 ? 1 : 1 - Math.pow(1 - t, 3);
  let raf = 0;
  const frame = now => {
    if (!root.isConnected) { stop(); return; }
    raf = requestAnimationFrame(frame);
    if (!auto && now - lastInput > 4000) auto = true;
    if (auto && !pointers.size) rotY += 0.0012;
    // 飛んでいく2つ
    flights.forEach(f => {
      const t = ease((now - f.t0) / (f.back ? 1200 : 900));
      const near = fmid.map((v, k) => v + (f.from[k] - v) * 0.12); // 中心のすぐ手前で止める
      const [from, to] = f.back ? [near, f.from] : [f.from, near];
      f.n.p = from.map((v, k) => v + (to[k] - v) * t);
    });
    flights = flights.filter(f => !(f.back && now - f.t0 > 1200));

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // 軸
    ctx.lineWidth = 1;
    Object.keys(AXES).forEach((k, ai) => {
      const a = [0, 0, 0], b = [0, 0, 0]; a[ai] = -R * 1.15; b[ai] = R * 1.15;
      const pa = project(a), pb = project(b);
      ctx.strokeStyle = "rgba(28,28,26,.10)"; ctx.setLineDash([2, 5]);
      ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
    });
    ctx.setLineDash([]);
    // 星くず（奥行きの手がかり）
    for (let i = 0; i < 160; i++) {
      const p = [(hash("x" + i) - 0.5) * R * 2.6, (hash("y" + i) - 0.5) * R * 2.6, (hash("z" + i) - 0.5) * R * 2.6];
      const q = project(p); ctx.fillStyle = `rgba(28,28,26,${0.05 + 0.12 * (q.f - 0.6)})`;
      ctx.fillRect(q.x, q.y, 1.2, 1.2);
    }
    const P = nodes.map(n => project(n.p));
    // 線
    links.forEach(([a, b, kind]) => {
      const pa = P[a.i], pb = P[b.i]; if (!pa || !pb) return;
      ctx.strokeStyle = kind === "born" ? "rgba(47,93,138,.45)" : "rgba(28,28,26,.16)";
      ctx.setLineDash(kind === "born" ? [3, 4] : []);
      ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
    });
    ctx.setLineDash([]);
    // 選んだ2つを結ぶ予告線
    if (sel.length === 1) { const p = P[sel[0].i]; ctx.strokeStyle = "rgba(47,93,138,.5)"; ctx.beginPath(); ctx.arc(p.x, p.y, 16 + Math.sin(now / 200) * 3, 0, Math.PI * 2); ctx.stroke(); }
    // 火花
    sparks.forEach(s => { s.p = s.p.map((v, k) => v + s.v[k]); s.v = s.v.map(v => v * 0.965); s.life -= 0.012; });
    sparks = sparks.filter(s => s.life > 0);
    sparks.forEach(s => { const q = project(s.p); ctx.fillStyle = `rgba(47,93,138,${s.life * 0.8})`; ctx.beginPath(); ctx.arc(q.x, q.y, 1.6 * q.f, 0, Math.PI * 2); ctx.fill(); });
    // 点と言葉
    const order = nodes.map((n, i) => [n, P[i]]).sort((a, b) => b[1].z - a[1].z);
    order.forEach(([n, q], k) => {
      const depth = Math.max(0, Math.min(1, (q.f - 0.72) / 0.6));
      ctx.fillStyle = n.kind === "born" ? "rgba(47,93,138,.9)" : n.kind === "philo" ? "rgba(28,28,26,.35)" : "rgba(28,28,26,.75)";
      ctx.beginPath(); ctx.arc(q.x, q.y, (n.kind === "born" ? 3 : 2) * q.f, 0, Math.PI * 2); ctx.fill();
      const grow = n.birth ? ease((now - n.birth) / 1400) : 1;
      n.el.style.transform = `translate(${q.x}px,${q.y}px) translate(-50%,-140%) scale(${(0.72 + depth * 0.5) * grow})`;
      n.el.style.opacity = (0.28 + depth * 0.72) * grow;
      n.el.style.zIndex = k + 1;
    });
    axisEnds.forEach(({ p, el }) => { const q = project(p); el.style.transform = `translate(${q.x}px,${q.y}px) translate(-50%,-50%)`; el.style.opacity = 0.25 + 0.5 * Math.max(0, Math.min(1, (q.f - 0.7) / 0.6)); });
  };
  const ro = new ResizeObserver(resize); ro.observe(wrap); resize();
  raf = requestAnimationFrame(frame);
  function stop() {
    cancelAnimationFrame(raf); ro.disconnect();
    window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp); window.removeEventListener("pointercancel", onUp);
  }
  return stop;
}
