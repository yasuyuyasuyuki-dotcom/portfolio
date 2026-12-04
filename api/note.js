// note の記事一覧を RSS から取ってきて JSON で返す（Vercel のサーバー関数）
// 使い方: /api/note?user=<noteのユーザー名>
export default async function handler(req, res) {
  const user = String(req.query.user || "");
  if (!/^[A-Za-z0-9_]{1,40}$/.test(user)) return res.status(400).json({ error: "bad user" });
  try {
    const r = await fetch(`https://note.com/${user}/rss`, { headers: { "User-Agent": "portfolio-site" } });
    if (!r.ok) return res.status(502).json({ error: "note " + r.status });
    const xml = await r.text();
    const pick = (s, tag) => {
      const m = s.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
      return m ? m[1].replace(/^<!\[CDATA\[|\]\]>$/g, "").trim() : "";
    };
    const strip = h => h.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 50).map(([, it]) => {
      const d = new Date(pick(it, "pubDate"));
      const jst = new Date(d.getTime() + 9 * 3600e3);
      const thumb = (it.match(/<media:thumbnail[^>]*>([^<]+)<\/media:thumbnail>/) || it.match(/<media:thumbnail[^>]*url="([^"]+)"/) || [])[1] || "";
      return {
        title: strip(pick(it, "title")),
        url: pick(it, "link"),
        date: isNaN(d) ? "" : `${jst.getUTCFullYear()}.${String(jst.getUTCMonth() + 1).padStart(2, "0")}.${String(jst.getUTCDate()).padStart(2, "0")}`,
        excerpt: strip(pick(it, "description")).slice(0, 160),
        image: thumb.trim()
      };
    });
    res.setHeader("Cache-Control", "s-maxage=1800, stale-while-revalidate=86400");
    res.status(200).json({ items });
  } catch (e) {
    res.status(500).json({ error: String(e) });
  }
}
