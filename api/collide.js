// 二物衝撃：2つのコンセプトをぶつけて、新しい視点を1つ生み出す（Vercel のサーバー関数）
// POST /api/collide  { a: {word, from, note}, b: {word, from, note} }
// → { word, reading, haiku: [5,7,5の3行], viewpoint, axes: {x,y,z} }
// Vercel の環境変数 ANTHROPIC_API_KEY が必要。無いときは 503 を返し、ページ側は簡易版で動く。
import Anthropic from "@anthropic-ai/sdk";

const MODEL = "claude-opus-5-5";

const SYSTEM = `あなたは、建築とデザインを学ぶ Yasuyuki Miyamoto の思考の相棒です。
彼のポートフォリオサイトには、これまでの作品から取り出したコンセプトが3次元の空間に浮かんでいます。
見る人が2つのコンセプトを選ぶと、あなたはそれを俳句の「二物衝撃（取り合わせ）」のようにぶつけ、
どちらか一方からは出てこない、新しい視点を1つだけ生み出します。

彼のデザインの考え方：「Beyond, by Redrawing ― 関係性を再編し、境界を越えるデザイン」。
都市と人、人と人、人とモノの関係を編み直し、その間の境界を越えていくこと。

書き方：
- word：衝突から生まれた新しいコンセプトを、短い日本語の名詞句で（2〜10字）。2つの言葉を並べただけにしない。
- reading：word が英語なら空文字、日本語なら短い英訳。
- haiku：5・7・5 の3行。季語は無くてよい。2つのコンセプトの像を直接は説明せずに響き合わせる。
- viewpoint：新しい視点を、建築やデザインの次の一手として読める1〜2文で。60字前後。
- axes：新しいコンセプトを空間に置く座標。各 -1〜1。
  x：モノ・物質（-1）↔ 情報・仕組み（+1）
  y：個人・身体（-1）↔ 都市・社会（+1）
  z：記憶・過去（-1）↔ 未来・更新（+1）
気取りすぎず、静かで、少し驚きのある言葉を選んでください。`;

const SCHEMA = {
  type: "object",
  properties: {
    word: { type: "string" },
    reading: { type: "string" },
    haiku: { type: "array", items: { type: "string" } },
    viewpoint: { type: "string" },
    axes: {
      type: "object",
      properties: { x: { type: "number" }, y: { type: "number" }, z: { type: "number" } },
      required: ["x", "y", "z"],
      additionalProperties: false,
    },
  },
  required: ["word", "reading", "haiku", "viewpoint", "axes"],
  additionalProperties: false,
};

// 同じインスタンスに来た連続リクエストだけを軽く抑える（費用の暴走よけ）
const recent = new Map();
function tooMany(ip) {
  const now = Date.now();
  const list = (recent.get(ip) || []).filter(t => now - t < 60_000);
  list.push(now);
  recent.set(ip, list);
  return list.length > 8;
}

const clip = (s, n) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, n);
const concept = c => ({ word: clip(c?.word, 40), from: clip(c?.from, 60), note: clip(c?.note, 240) });
const clamp = v => Math.max(-1, Math.min(1, Number(v) || 0));

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(503).json({ error: "no key" });
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0] || "?";
  if (tooMany(ip)) return res.status(429).json({ error: "slow down" });

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  const a = concept(body.a), b = concept(body.b);
  if (!a.word || !b.word) return res.status(400).json({ error: "two concepts needed" });

  const describe = (c, label) =>
    `${label}：「${c.word}」${c.from ? `（作品『${c.from}』より）` : ""}${c.note ? `\n  ${c.note}` : ""}`;

  try {
    const client = new Anthropic();
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
      system: SYSTEM,
      messages: [{
        role: "user",
        content: `${describe(a, "ひとつめ")}\n${describe(b, "ふたつめ")}\n\nこの2つを取り合わせてください。`,
      }],
    });
    if (response.stop_reason === "refusal") return res.status(422).json({ error: "declined" });
    const text = response.content.filter(x => x.type === "text").map(x => x.text).join("");
    const out = JSON.parse(text);
    return res.status(200).json({
      word: clip(out.word, 30),
      reading: clip(out.reading, 60),
      haiku: (out.haiku || []).slice(0, 3).map(l => clip(l, 30)),
      viewpoint: clip(out.viewpoint, 200),
      axes: { x: clamp(out.axes?.x), y: clamp(out.axes?.y), z: clamp(out.axes?.z) },
    });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return res.status(429).json({ error: "busy" });
    if (e instanceof Anthropic.APIError) { console.error("anthropic", e.status, e.message); return res.status(502).json({ error: "ai error" }); }
    console.error(e);
    return res.status(500).json({ error: "failed" });
  }
}
