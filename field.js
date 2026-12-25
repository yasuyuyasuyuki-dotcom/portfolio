// Thought Scape：作品のコンセプトを3次元の空間に浮かべ、思考の広がりを眺める
// index.html の renderField() から import して mountField(el, ctx) を呼ぶ。

// 空間の3つの軸（-1〜1）
export const AXES = {
  x: ["物・物質", "情報・仕組み"],
  y: ["自分・身体", "都市・社会"],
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
  "be-big": [
    ["人として大きくなる", [0.2, -0.9, 0.8], "鍛えた分だけ、体が育つ"],
    ["記録が筋肉になる", [-0.1, -0.6, 0.5], "日々の記録がキャラクターの体つきに出る"],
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
const R = 260; // 空間の半径（px相当）

const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967295; };

export function mountField(root, { works, esc, go }) {
  // ---- コンセプトを集める ----
  const nodes = [];
  const add = (n) => { n.i = nodes.length; nodes.push(n); return n; };
  for (const w of works) {
    if (!w.title?.trim()) continue;
    const list = (Array.isArray(w.concepts) && w.concepts.length ? w.concepts : DEFAULT_CONCEPTS[w.id]) ||
      [[w.title, (CAT_POS[w.category] || [0, 0, 0]).map((v, k) => v + (hash(w.id + k) - 0.5) * 0.5), w.lead || w.subtitle || ""]];
    const own = list.map(([word, p, note]) => add({ word, p: p.map(v => v * R), note, from: w.title, work: w.id, cat: w.category }));
    // エッセイの【】で囲んだ言葉：その作品の言葉のまわりに、自動で浮かべる
    const center = [0, 1, 2].map(k => own.reduce((a, n) => a + n.p[k], 0) / own.length);
    const have = new Set(own.map(n => n.word));
    for (const m of String(w.essay || "").matchAll(/【([^】\n]{1,24})】/g)) {
      const word = m[1].trim(); if (!word || have.has(word)) continue; have.add(word);
      const th = hash(word + "a") * Math.PI * 2, ph = Math.acos(2 * hash(word + "b") - 1), r = R * (0.18 + 0.14 * hash(word + "c"));
      const p = [center[0] + r * Math.sin(ph) * Math.cos(th), center[1] + r * Math.cos(ph), center[2] + r * Math.sin(ph) * Math.sin(th)].map(v => Math.max(-R, Math.min(R, v)));
      add({ word, p, note: "おぼえがきより", from: w.title, work: w.id, cat: w.category, kind: "essay" });
    }
  }
  PHILOSOPHY.forEach(([word, p, note]) => add({ word, p: p.map(v => v * R), note, from: "", kind: "philo" }));
  // 同じ作品のコンセプトどうしを細い線で結ぶ
  const links = [];
  const byWork = {};
  nodes.forEach(n => { if (n.work) (byWork[n.work] ||= []).push(n); });
  Object.values(byWork).forEach(g => { for (let i = 1; i < g.length; i++) links.push([g[i - 1], g[i], "work"]); });

  // ---- DOM ----
  root.innerHTML = `
    <div class="fd">
      <canvas class="fd-cv"></canvas>
      <div class="fd-words"></div>
      <div class="fd-ax"></div>
      <div class="fd-hint">ドラッグで回転、ホイール／ピンチで拡大。<br>言葉を押すと、その作品のページへ。</div>
    </div>`;
  const wrap = root.querySelector(".fd"), cv = root.querySelector(".fd-cv"), ctx = cv.getContext("2d");
  const wordsEl = root.querySelector(".fd-words"), axEl = root.querySelector(".fd-ax");
  const makeLabel = n => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "fd-w" + (n.kind ? " " + n.kind : "");
    el.innerHTML = `<span>${esc(n.word)}</span>`;
    el.title = [n.from && `『${n.from}』`, n.note].filter(Boolean).join("  ");
    el.onclick = e => { e.stopPropagation(); if (moved < 6 && n.work) go("work/" + n.work); };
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

  // ---- 地形：言葉の密度を、空間の床に起伏として立ち上げる ----
  // 物↔情報（x）と記憶↔未来（z）の平面に、言葉が集まる所ほど高い山をつくる
  const GN = 44, SPAN = R * 1.25, BASE = -R * 1.05, SIG = R * 0.15;
  const terrain = [];
  {
    let max = 0;
    for (let i = 0; i <= GN; i++) {
      const row = [];
      for (let j = 0; j <= GN; j++) {
        const x = -SPAN + (2 * SPAN * j) / GN, z = -SPAN + (2 * SPAN * i) / GN;
        let h = 0;
        for (const n of nodes) { const dx = n.p[0] - x, dz = n.p[2] - z; h += (n.kind === "philo" ? 0.6 : 1) * Math.exp(-(dx * dx + dz * dz) / (2 * SIG * SIG)); }
        row.push(h); if (h > max) max = h;
      }
      terrain.push(row);
    }
    const edge = (i, j) => Math.min(i, j, GN - i, GN - j) / GN; // 縁に向かって静かに沈める
    for (let i = 0; i <= GN; i++) for (let j = 0; j <= GN; j++) {
      const x = -SPAN + (2 * SPAN * j) / GN, z = -SPAN + (2 * SPAN * i) / GN;
      const t = terrain[i][j] / (max || 1);
      terrain[i][j] = { p: [x, BASE + t * R * 0.5 * Math.min(1, edge(i, j) * 6), z], t };
    }
  }

  // ---- カメラ ----
  let rotY = -0.6, rotX = 0.42, zoom = 0.8, W = 0, H = 0, dpr = 1;
  let auto = true, lastInput = 0;
  const resize = () => {
    const r = wrap.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px";
  };
  const project = p => {
    const cy = Math.cos(rotY), sy = Math.sin(rotY), cx = Math.cos(rotX), sx = Math.sin(rotX);
    let x = p[0] * cy - p[2] * sy, z = p[0] * sy + p[2] * cy;
    const py = p[1] + R * 0.12; // 地形も入るよう、少し下を中心に見る
    let y = -py * cx - z * sx; z = -py * sx + z * cx;
    const scale = Math.min(W, H) / (W < 600 ? 470 : 640) * zoom;
    const f = 900 / (900 + z * 1.1);
    return { x: W / 2 + x * f * scale, y: H / 2 + y * f * scale, z, f };
  };

  // ---- 操作 ----
  const pointers = new Map(); let pinch0 = 0, zoom0 = 1, moved = 0;
  wrap.addEventListener("pointerdown", e => {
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

  // ---- 描画 ----
  let raf = 0;
  const frame = now => {
    if (!root.isConnected) { stop(); return; }
    raf = requestAnimationFrame(frame);
    if (!auto && now - lastInput > 4000) auto = true;
    if (auto && !pointers.size) rotY += 0.0012;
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
    // 地形のワイヤーフレーム（高い所ほど濃く）
    const T = terrain.map(row => row.map(c => ({ q: project(c.p), t: c.t })));
    ctx.lineWidth = 0.8;
    for (let i = 0; i <= GN; i++) for (let j = 0; j <= GN; j++) {
      const a = T[i][j];
      for (const [di, dj] of [[0, 1], [1, 0]]) {
        const b = T[i + di]?.[j + dj]; if (!b) continue;
        const t = (a.t + b.t) / 2, depth = Math.max(0, Math.min(1, ((a.q.f + b.q.f) / 2 - 0.6) / 0.7));
        ctx.strokeStyle = `rgba(28,28,26,${(0.035 + t * 0.2) * (0.4 + depth * 0.6)})`;
        ctx.beginPath(); ctx.moveTo(a.q.x, a.q.y); ctx.lineTo(b.q.x, b.q.y); ctx.stroke();
      }
    }
    ctx.lineWidth = 1;
    const P = nodes.map(n => project(n.p));
    // 言葉から地形へ、細い垂線を下ろす
    nodes.forEach((n, k) => {
      if (n.kind === "philo") return;
      const g = project([n.p[0], BASE, n.p[2]]);
      ctx.strokeStyle = "rgba(28,28,26,.06)"; ctx.beginPath(); ctx.moveTo(P[k].x, P[k].y); ctx.lineTo(g.x, g.y); ctx.stroke();
    });
    // 線
    links.forEach(([a, b, kind]) => {
      const pa = P[a.i], pb = P[b.i]; if (!pa || !pb) return;
      ctx.strokeStyle = "rgba(28,28,26,.16)";
      ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
    });
    ctx.setLineDash([]);
    // 点と言葉
    const order = nodes.map((n, i) => [n, P[i]]).sort((a, b) => b[1].z - a[1].z);
    order.forEach(([n, q], k) => {
      const depth = Math.max(0, Math.min(1, (q.f - 0.72) / 0.6));
      ctx.fillStyle = n.kind === "philo" ? "rgba(28,28,26,.35)" : "rgba(28,28,26,.75)";
      ctx.beginPath(); ctx.arc(q.x, q.y, 2 * q.f, 0, Math.PI * 2); ctx.fill();
      n.el.style.transform = `translate(${q.x}px,${q.y}px) translate(-50%,-140%) scale(${0.72 + depth * 0.5})`;
      n.el.style.opacity = 0.28 + depth * 0.72;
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
