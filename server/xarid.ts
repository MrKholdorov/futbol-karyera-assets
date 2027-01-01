// Google Play xaridini tekshirish. Coin faqat Google "to'langan" desa, har chekka bir marta beriladi.
// Sozlama (Edge Functions > Secrets): GOOGLE_SA - Google xizmat akkaunti JSON fayli, to'liq matni.
const E = (k: string) => Deno.env.get(k) || "";
const PKG = E("PLAY_PKG") || "uz.kochafutboli.app", API = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PKG}/purchases`;
const H = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, apikey, content-type", "access-control-allow-methods": "GET, POST", "content-type": "application/json" };
const out = (st: number, x: unknown) => new Response(JSON.stringify(x), { status: st, headers: H });
const wait = () => AbortSignal.timeout(8000);

async function db(fn: string, a: unknown) {
  const k = E("SUPABASE_SERVICE_ROLE_KEY");
  const r = await fetch(`${E("SUPABASE_URL")}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: k, authorization: `Bearer ${k}`, "content-type": "application/json" }, body: JSON.stringify(a), signal: wait() });
  const t = await r.text();
  if (!r.ok) throw new Error(`db ${r.status} ${t.slice(0, 160)}`);
  return JSON.parse(t);
}

const b64 = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
let tok = "", exp = 0, stop = 0;
async function google(): Promise<string> {
  const now = Math.floor(Date.now() / 1e3);
  if (tok && exp > now + 60) return tok;
  const sa = JSON.parse(E("GOOGLE_SA")), e = new TextEncoder(), j = (x: unknown) => b64(e.encode(JSON.stringify(x)));
  const body = j({ alg: "RS256", typ: "JWT" }) + "." + j({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/androidpublisher", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 });
  const der = Uint8Array.from(atob(sa.private_key.replace(/-----[^-]+-----|\s/g, "")), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, e.encode(body)));
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${body}.${b64(sig)}` }), signal: wait() });
  const x = await r.json();
  if (!r.ok || !x.access_token) throw new Error(`google token ${r.status} ${x.error || ""}`);
  tok = x.access_token; exp = now + (x.expires_in || 3600);
  return tok;
}
const play = async (path: string, method = "GET") => fetch(API + path, { method, headers: { authorization: `Bearer ${await google()}` }, signal: wait() });

/* qaytarilgan to'lovlar, olti soatda bir marta */
async function voided() {
  const L: string[] = []; let page = "";
  for (let i = 0; i < 10; i++) {
    const r = await play(`/voidedpurchases${page ? `?token=${encodeURIComponent(page)}` : ""}`);
    if (!r.ok) throw new Error(`void ${r.status}`);
    const x = await r.json();
    for (const v of x.voidedPurchases || []) if (v.purchaseToken) L.push(v.purchaseToken);
    page = x.tokenPagination?.nextPageToken || ""; if (!page) break;
  }
  if (L.length) await db("fk_w_void", { p_tokens: L });
}

Deno.serve(async (q: Request) => {
  if (q.method === "OPTIONS") return new Response(null, { status: 204, headers: H });
  /* sotuvni ochish mumkinmi: kalit kiritilgan va Google uni qabul qiladi */
  if (q.method === "GET") { if (!E("GOOGLE_SA")) return out(200, { ok: false }); try { if (Date.now() > stop) await google(); else return out(200, { ok: false }); return out(200, { ok: true }) } catch (e) { stop = Date.now() + 6e4; console.error(String(e)); return out(200, { ok: false }) } }
  if (q.method !== "POST") return out(405, { e: "method" });
  let w = "", sku = "", t = "";
  try { const s = await q.text(); if (s.length > 4000) throw 0; const b = JSON.parse(s); w = String(b.w); sku = String(b.sku); t = String(b.t) } catch { return out(400, { e: "bad" }) }
  if (!/^[0-9a-f]{64}$/.test(w) || !/^[a-z0-9_.]{3,40}$/.test(sku) || !/^[\w.\-:~+/=]{8,2000}$/.test(t)) return out(400, { e: "bad" });
  try {
    const a = await db("fk_w_try", { p_w: w, p_sku: sku, p_token: t });
    if (a.busy) return out(429, { e: "busy" });
    if (!E("GOOGLE_SA")) return out(503, { e: "setup" });
    const path = `/products/${encodeURIComponent(sku)}/tokens/${encodeURIComponent(t)}`;
    const use = async () => { try { const r = await play(`${path}:consume`, "POST"); await r.body?.cancel(); return r.ok } catch { return false } };
    if (a.known) { const c = await use(); return out(200, { ...await db("fk_w_get", { p_w: w }), n: 0, c }) }
    const r = await play(path);
    if (r.status === 400 || r.status === 404 || r.status === 410) { await r.body?.cancel(); return out(422, { e: "no" }) }
    if (!r.ok) { const m = (await r.text()).slice(0, 200); console.error("play", r.status, m); return out(502, { e: "google" }) }
    const p = await r.json();
    if (p.productId && p.productId !== sku) return out(422, { e: "no" });
    if (p.purchaseState === 2) return out(202, { e: "pending" });
    if (p.purchaseState !== 0) return out(422, { e: "no" });
    /* avval hisobga yoziladi, keyin Google'da yopiladi: aloqa uzilsa, keyingi safar faqat yopiladi */
    const s = await db("fk_w_credit", { p_w: w, p_sku: sku, p_token: t, p_order: p.orderId || "", p_qty: p.quantity || 1, p_test: p.purchaseType === 0 });
    const c = await use();
    if (a.void) try { await voided() } catch (e) { console.error(String(e)) }
    return out(200, { ...s, c });
  } catch (e) { console.error(String(e)); return out(502, { e: "server" }) }
});
