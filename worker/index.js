// Service des photos de signature ZivRank.
// POST /photo  (corps = PNG rond de 192x192 fait par la page)  → { url }
// GET  /p/<id>.png                                              → la photo
// Les photos sont gardées dans un espace KV Cloudflare (gratuit), sans date d'expiration.

const ORIGINES = ["https://sam20054.github.io", "http://localhost:8765", "http://127.0.0.1:8765"];
const TAILLE_MAX = 400 * 1024;

function cors(req) {
  const o = req.headers.get("Origin") || "";
  return {
    "Access-Control-Allow-Origin": ORIGINES.includes(o) ? o : ORIGINES[0],
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin",
  };
}
const json = (req, obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", ...cors(req) } });

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === "OPTIONS") return new Response(null, { headers: cors(req) });

    if (req.method === "POST" && url.pathname === "/photo") {
      if (!ORIGINES.includes(req.headers.get("Origin") || "")) return json(req, { erreur: "origine refusée" }, 403);
      const buf = new Uint8Array(await req.arrayBuffer());
      if (buf.length > TAILLE_MAX) return json(req, { erreur: "photo trop lourde" }, 413);
      // Vérifie que c'est bien un PNG de 192 x 192 (celui que fabrique la page)
      const png = [137, 80, 78, 71, 13, 10, 26, 10].every((b, i) => buf[i] === b);
      const dv = new DataView(buf.buffer);
      if (!png || buf.length < 24 || dv.getUint32(16) !== 192 || dv.getUint32(20) !== 192)
        return json(req, { erreur: "format inattendu" }, 400);
      const id = crypto.randomUUID().replace(/-/g, "").slice(0, 20);
      await env.PHOTOS.put(id, buf);
      return json(req, { url: `${url.origin}/p/${id}.png` });
    }

    const m = url.pathname.match(/^\/p\/([a-f0-9]{20})\.png$/);
    if (req.method === "GET" && m) {
      const data = await env.PHOTOS.get(m[1], "arrayBuffer");
      if (!data) return new Response("Introuvable", { status: 404 });
      return new Response(data, {
        headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=31536000, immutable", ...cors(req) },
      });
    }
    return new Response("Signature ZivRank", { status: 200 });
  },
};
