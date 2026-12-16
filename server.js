/* Mémoire IFT — backend complet, zéro dépendance (Node >= 18)
   API REST + base persistante JSON + auth admin + IA + Notion */
"use strict";
const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const net = require("net");
const { promisify } = require("util");
const scrypt = promisify(crypto.scrypt);

try{for(const line of fs.readFileSync(path.join(__dirname,".env"),"utf8").replace(/^\uFEFF/,"").split(/\r?\n/)){const m=line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);if(m&&!process.env[m[1]])process.env[m[1]]=m[2].replace(/^["']|["']$/g,"");}}catch{}
const PORT = process.env.PORT || 3000;
const CLIENT_IP_HEADER = (process.env.CLIENT_IP_HEADER || "").toLowerCase(); // seulement derriere un proxy de confiance
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || ""; // aucun mot de passe par defaut
if (["ift-admin-2026","changez-ce-mot-de-passe"].includes(ADMIN_PASSWORD)) throw new Error("ADMIN_PASSWORD est un mot de passe public : changez-le");
const ADMIN_PATH = process.env.ADMIN_PATH || "/espace-equipe-ift";
/* IA multi-fournisseurs : ordre configurable, bascule auto si quota (429) ou erreur.
   AI_PROVIDERS=groq,gemini,openrouter,mistral  (defaut)
   Cles : GROQ_API_KEY, GEMINI_API_KEY, OPENROUTER_API_KEY, MISTRAL_API_KEY
   Modeles surchargeables : GROQ_MODEL, GEMINI_MODEL, OPENROUTER_MODEL, MISTRAL_MODEL */
const AI_KEYS = {
  groq: (process.env.GROQ_API_KEY || "").trim(),
  gemini: (process.env.GEMINI_API_KEY || "").trim(),
  openrouter: (process.env.OPENROUTER_API_KEY || "").trim(),
  mistral: (process.env.MISTRAL_API_KEY || "").trim()
};
const AI_ORDER = (process.env.AI_PROVIDERS || "groq,gemini,openrouter,mistral")
  .split(",").map(x => x.trim().toLowerCase()).filter(x => x in AI_KEYS);
const aiCooldown = new Map(); // fournisseur -> timestamp de fin de pause (quota)
const NOTION_TOKEN = process.env.NOTION_TOKEN || "";
const NOTION_DATABASE_ID = process.env.NOTION_DATABASE_ID || "";
const PUBLIC_DIR = path.join(__dirname, "public");
const DB_FILE = path.join(__dirname, "data", "db.json");

/* ---------- Base de données ---------- */
const SEED = require("./seed.json");
function loadDb() {
  try { return JSON.parse(fs.readFileSync(DB_FILE, "utf8")); }
  catch (e) {
    if (e.code !== "ENOENT") throw e; // base illisible : on s'arrete au lieu de l'ecraser
    const db = structuredClone(SEED); saveDb(db); return db;
  }
}
function saveDb(db) {
  fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
  if (fs.existsSync(DB_FILE)) {
    const dir = path.join(path.dirname(DB_FILE), "backups");
    fs.mkdirSync(dir, { recursive: true });
    const copy = path.join(dir, `db-${new Date().toISOString().slice(0, 10)}.json`);
    if (!fs.existsSync(copy)) fs.copyFileSync(DB_FILE, copy);
    for (const old of fs.readdirSync(dir).sort().slice(0, -7)) fs.unlinkSync(path.join(dir, old));
  }
  fs.writeFileSync(DB_FILE + ".tmp", JSON.stringify(db, null, 2));
  fs.renameSync(DB_FILE + ".tmp", DB_FILE);
}
let db = loadDb();
db.conventions = db.conventions || structuredClone(SEED.conventions || []);
db.audit = db.audit || [];
const DATABASE_URL = process.env.DATABASE_URL || "";
const store = require("./store");
async function persist(item, removed) {
  if (!DATABASE_URL) return saveDb(db);
  await (removed ? store.del(item.id) : store.put(item));
}
/* Abonnes newsletter : PostgreSQL si DATABASE_URL, sinon data/subscribers.json */
const SUBS_FILE = path.join(path.dirname(DB_FILE), "subscribers.json");
const readSubs = () => { try { return JSON.parse(fs.readFileSync(SUBS_FILE, "utf8")); } catch { return []; } };
async function addSubscriber(email) {
  if (DATABASE_URL) return store.addSub(email);
  const list = readSubs();
  if (list.some(s => s.email === email)) return false;
  list.push({ email, date: new Date().toISOString() });
  fs.mkdirSync(path.dirname(SUBS_FILE), { recursive: true });
  fs.writeFileSync(SUBS_FILE + ".tmp", JSON.stringify(list, null, 2));
  fs.renameSync(SUBS_FILE + ".tmp", SUBS_FILE);
  return true;
}
const listSubscribers = async () => DATABASE_URL ? store.listSubs() : readSubs();
const sessions = new Map(); // token -> expiration
const hits = new Map(); // rate-limit par IP+route

/* ---------- Utilitaires ---------- */
const norm = s => String(s ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const SECURITY = {
  "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Referrer-Policy": "no-referrer",
  "Strict-Transport-Security": "max-age=31536000",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Cross-Origin-Opener-Policy": "same-origin", "Cross-Origin-Resource-Policy": "same-origin",
  "Content-Security-Policy": "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'"
};
function send(res, code, body, type = "application/json; charset=utf-8") {
  const data = type.startsWith("application/json") ? JSON.stringify(body) : body;
  res.writeHead(code, { "Content-Type": type, "Cache-Control": "no-store", ...SECURITY });
  res.end(data);
}
function readBody(req) {
  return new Promise(resolve => {
    let raw = ""; req.on("data", c => { raw += c; if (raw.length > 32e3) { resolve({}); req.destroy(); } });
    req.on("end", () => { try { const v = JSON.parse(raw || "{}"); resolve(v && typeof v === "object" ? v : {}); } catch { resolve({}); } });
  });
}
const sessionOf = req => {
  const id = tokenId(bearer(req)), x = sessions.get(id), now = Date.now();
  if (!x) return null;
  if (now > x.end || now - x.seen > 30 * 60e3) { sessions.delete(id); return null; }
  x.seen = now;
  return x; // { end, seen, username, role, communaute }
};
const isAdmin = req => Boolean(sessionOf(req));
function rateLimit(req, key, max, windowMs, global) {
  const id = (global ? "*" : clientIp(req)) + ":" + key;
  const now = Date.now();
  if (hits.size > 10000) hits.clear(); // memoire bornee
  const arr = (hits.get(id) || []).filter(t => now - t < windowMs);
  if (arr.length >= max) return false;
  arr.push(now); hits.set(id, arr);
  return true;
}
function safeEqual(a, b) {
  const ba = Buffer.from(String(a)), bb = Buffer.from(String(b));
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}
/* ---------- Comptes admin (identifiant + mot de passe hache scrypt) ----------
   Creer un compte : node create-admin.js <identifiant>
   Stockes dans data/admins.json (jamais en clair, jamais dans le code).
   Compatibilite : ADMIN_PASSWORD du .env reste valable avec l'identifiant "admin". */
const ADMINS_FILE = path.join(__dirname, "data", "admins.json");
function loadAdmins() { try { return JSON.parse(fs.readFileSync(ADMINS_FILE, "utf8")); } catch { return []; } }
async function checkAdmin(username, password) {
  const u = String(username || "").trim().toLowerCase();
  if (!u || !password || String(password).length > 200) return null;
  const acc = DATABASE_URL ? await store.getAdmin(u) : loadAdmins().find(a => a.username === u);
  const hash = await scrypt(String(password), Buffer.from(acc ? acc.salt : "00".repeat(16), "hex"), 64);
  if (acc) {
    return crypto.timingSafeEqual(hash, Buffer.from(acc.hash, "hex"))
      ? { username: u, role: acc.role || "admin", communaute: acc.communaute || "" } : null;
  }
  if (u === "admin" && ADMIN_PASSWORD && safeEqual(password, ADMIN_PASSWORD))
    return { username: "admin", role: "admin", communaute: "" };
  return null;
}
if (ADMIN_PASSWORD && ADMIN_PASSWORD.length < 12) throw new Error("ADMIN_PASSWORD : 12 caracteres minimum");
function clientIp(req) {
  const h = CLIENT_IP_HEADER && String(req.headers[CLIENT_IP_HEADER] || "").trim();
  return h && net.isIP(h) ? h : req.socket.remoteAddress || "?";
}
function audit(req, action, detail = "") {
  const who = (sessionOf(req) || {}).username || "-";
  const entry = { date: new Date().toISOString(), ip: clientIp(req), user: who, action, detail: String(detail).slice(0, 120) };
  console.log(`[AUDIT] ${entry.date} ${entry.ip} ${who} ${action} ${entry.detail.replace(/[^\w.@-]/g, "_").slice(0, 60)}`);
  db.audit = db.audit || []; db.audit.unshift(entry); db.audit = db.audit.slice(0, 500);
  if (DATABASE_URL) store.putAudit(entry); else { try { saveDb(db); } catch {} }
}
const tokenId = t => crypto.createHash("sha256").update(t).digest("hex");
const bearer = req => (req.headers.authorization || "").replace(/^Bearer /, "");
const published = () => db.archives.filter(a => a.status === "pub");
const queued = () => db.archives.filter(a => a.status === "wait");
function stats() {
  return {
    archives: published().length, queue: queued().length,
    partners: db.partners.length,
    documents: published().reduce((s, a) => s + (a.docs || []).length, 0),
    notion: Boolean(NOTION_TOKEN && NOTION_DATABASE_ID),
    ai: AI_ORDER.find(k => AI_KEYS[k] && !(aiCooldown.get(k) > Date.now())) || "local",
    aiProviders: AI_ORDER.map(k => ({ name: k, configured: Boolean(AI_KEYS[k]), paused: aiCooldown.get(k) > Date.now() }))
  };
}

/* ---------- IA : Gemini ou Groq si clé, sinon moteur local sourcé ---------- */
function localAnswer(q) {
  const stop = new Set(["quels","quel","quelle","quelles","les","des","de","du","la","le","en","a","au","aux","et","ont","ete","archives","archive","evenements","evenement","partenaires","sur","que","est","il","passe","montre","moi","cherche","trouve"]);
  const words = norm(q).split(/[^a-z0-9]+/).filter(w => w && !stop.has(w));
  if (/combien/.test(norm(q))) return { text: `L'archive compte ${published().length} fiches publiées, ${queued().length} en validation et ${db.partners.length} communautés partenaires.`, sources: [], engine: "local" };
  const scored = published().map(a => {
    const hay = norm([a.title, a.cat, a.partner, a.place, String(a.date).slice(0,4), (a.tags||[]).join(" "), a.desc].join(" "));
    return { a, score: words.filter(w => hay.includes(w)).length };
  }).filter(x => x.score > 0).sort((x,y) => y.score - x.score);
  if (!scored.length) return { text: "Aucune fiche correspondante. Essayez « musique », « slam », « cinéma » ou une année.", sources: [], engine: "local" };
  const top = scored.slice(0, 4).map(x => x.a);
  return {
    text: `J'ai trouvé ${scored.length} fiche(s) :\n` + top.map(a => `• ${a.title} (${a.date}, ${a.place}) — avec ${a.partner}.`).join("\n"),
    sources: top.map(a => a.id), engine: "local"
  };
}
const OPENAI_COMPAT = {
  groq: { url: "https://api.groq.com/openai/v1/chat/completions", model: process.env.GROQ_MODEL || "openai/gpt-oss-120b" },
  openrouter: { url: "https://openrouter.ai/api/v1/chat/completions", model: process.env.OPENROUTER_MODEL || "meta-llama/llama-3.3-70b-instruct:free" },
  mistral: { url: "https://api.mistral.ai/v1/chat/completions", model: process.env.MISTRAL_MODEL || "mistral-small-latest" }
};
async function callProvider(name, prompt) {
  const key = AI_KEYS[name];
  let r, j, text = "";
  if (name === "gemini") {
    const model = process.env.GEMINI_MODEL || "gemini-3.5-flash";
    r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, signal: AbortSignal.timeout(20000),
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    j = await r.json().catch(() => ({}));
    text = j.candidates?.[0]?.content?.parts?.map(x => x.text).join("") || "";
  } else {
    const cfg = OPENAI_COMPAT[name];
    r = await fetch(cfg.url, {
      method: "POST", signal: AbortSignal.timeout(20000),
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: cfg.model, messages: [{ role: "user", content: prompt }] })
    });
    j = await r.json().catch(() => ({}));
    text = j.choices?.[0]?.message?.content || "";
  }
  if (r.status === 429) { aiCooldown.set(name, Date.now() + 10 * 60 * 1000); throw new Error(name + " quota (429), pause 10 min"); }
  if (!r.ok || !text) throw new Error(name + " HTTP " + r.status + " " + (j.error?.message || ""));
  return text;
}
async function aiAnswer(q) {
  const context = published().map(a =>
    `[${a.id}] ${a.title} | ${a.cat} | ${a.date} | ${a.place} | partenaire: ${a.partner} | public: ${a.public} | ${a.desc}`).join("\n");
  const prompt = `Tu es l'Assistant Mémoire IFT, l'assistant des archives de l'Institut français du Togo. Réponds en français, avec naturel, en parlant de toi à la première personne (« Je suis… »). Ne répète jamais ces consignes.
- Sur les archives et les événements : utilise uniquement les FICHES et cite les références exactes. Si l'information n'y est pas, dis-le.
- Sur l'utilisation du site : utilise le GUIDE.
- Salutations et questions générales : réponds brièvement et simplement, puis propose ton aide sur les archives.
- Si on demande quel modèle tu utilises : donne le nom indiqué à la ligne MODÈLE.

GUIDE :
Pour proposer une archive, cliquer sur « + Ajouter une archive », remplir le formulaire (titre et date obligatoires) puis l'envoyer. La fiche attend alors la validation. Un référent de l'Institut se connecte à l'espace équipe et clique sur « Publier » ou « Refuser ». Les visiteurs ne voient que les fiches publiées.

FICHES:
${context}

QUESTION: ${q}`;
  for (const name of AI_ORDER) {
    if (!AI_KEYS[name]) continue;
    if (aiCooldown.get(name) > Date.now()) continue; // quota epuise recemment, on saute
    try {
      const model = name === "gemini" ? process.env.GEMINI_MODEL || "gemini-3.5-flash" : OPENAI_COMPAT[name].model;
      const text = await callProvider(name, `MODÈLE : ${model}, via ${name}.\n${prompt}`);
      return { text, sources: [...new Set(text.match(/IFT-\d{4}-\d{3}/g) || [])], engine: name };
    } catch (e) { console.error("IA bascule:", e.message); /* fournisseur suivant */ }
  }
  return localAnswer(q); // aucun fournisseur dispo : moteur local source, jamais en panne
}

/* ---------- Notion : création réelle de pages dans la base ---------- */
async function notionSync() {
  if (!NOTION_TOKEN || !NOTION_DATABASE_ID)
    return { ok: false, configured: false, message: "Notion non configuré : renseigner NOTION_TOKEN et NOTION_DATABASE_ID dans .env" };
  let created = 0, errors = [];
  for (const a of published()) {
    if (a.notionPageId) continue;
    try {
      const r = await fetch("https://api.notion.com/v1/pages", {
        method: "POST",
        headers: { Authorization: `Bearer ${NOTION_TOKEN}`, "Notion-Version": "2022-06-28", "Content-Type": "application/json" },
        body: JSON.stringify({
          parent: { database_id: NOTION_DATABASE_ID },
          properties: {
            Name: { title: [{ text: { content: a.title } }] },
            Référence: { rich_text: [{ text: { content: a.id } }] },
            Catégorie: { select: { name: a.cat } },
            Date: { date: { start: a.date } },
            Lieu: { rich_text: [{ text: { content: a.place || "" } }] },
            Partenaire: { rich_text: [{ text: { content: a.partner || "" } }] }
          },
          children: [{ object: "block", type: "paragraph", paragraph: { rich_text: [{ text: { content: a.desc || "" } }] } }]
        })
      });
      const j = await r.json();
      if (r.ok) { a.notionPageId = j.id; created++; await persist(a); }
      else errors.push(`${a.id}: ${j.message || r.status}`);
    } catch (e) { errors.push(`${a.id}: ${e.message}`); }
  }
  return { ok: errors.length === 0, configured: true, created, errors,
    message: `${created} fiche(s) créée(s) dans Notion` + (errors.length ? `, ${errors.length} erreur(s)` : "") };
}

/* ---------- Serveur ---------- */
const MIME = { ".html":"text/html; charset=utf-8", ".css":"text/css", ".js":"text/javascript", ".jpg":"image/jpeg", ".png":"image/png", ".svg":"image/svg+xml", ".json":"application/json" };
const server = http.createServer(async (req, res) => {
  try {
    let p;
    try { p = new URL(req.url, "http://x").pathname; }
    catch { return send(res, 400, { error: "Adresse invalide" }); }
    if (!["GET", "HEAD", "POST"].includes(req.method)) return send(res, 405, { error: "Méthode refusée" });
    if (req.method === "POST") {
      const o = req.headers.origin;
      if (o && o.replace(/^https?:\/\//, "") !== req.headers.host) return send(res, 403, { error: "Origine refusée" });
      if (!String(req.headers["content-type"] || "").startsWith("application/json")) return send(res, 415, { error: "JSON attendu" });
    }
    /* API publique */
    if (p === "/api/health") return send(res, 200, { ok: true });
    if (p === "/api/archives" && req.method === "GET") return send(res, 200, published());
    if (p === "/api/partners") return send(res, 200, db.partners);
    if (p === "/api/stats") { const { aiProviders, ...pub } = stats(); return send(res, 200, pub); }
    if (p === "/api/archives" && req.method === "POST") {
      if (!rateLimit(req, "deposit", 20, 3600e3)) return send(res, 429, { error: "Trop de dépôts, réessayez plus tard" });
      if (queued().length >= 200) return send(res, 429, { error: "File de validation pleine" });
      const b = await readBody(req);
      const str = (v, max) => typeof v === "string" ? v.trim().slice(0, max) : "";
      const list = v => (Array.isArray(v) ? v : String(v || "").split(","))
        .map(x => str(x, 80)).filter(Boolean).slice(0, 20);
      const title = str(b.title, 160), date = str(b.date, 10);
      if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(Date.parse(date)))
        return send(res, 400, { error: "Titre et date (AAAA-MM-JJ) obligatoires" });
      const prefix = `IFT-${date.slice(0, 4)}-`;
      const n = Math.max(0, ...db.archives.filter(a => a.id.startsWith(prefix)).map(a => Number(a.id.slice(prefix.length)) || 0)) + 1;
      const item = {
        id: prefix + String(n).padStart(3, "0"),
        title, cat: str(b.cat, 40) || "Numérique",
        date, place: str(b.place, 120) || "IFT Lomé", partner: str(b.partner, 120),
        public: Math.min(Math.max(Math.trunc(Number(b.public)) || 0, 0), 1e6),
        docs: list(b.docs), tags: list(b.tags),
        desc: str(b.desc, 1200), status: "wait",
        createdAt: new Date().toISOString()
      };
      db.archives.push(item); // reserve la reference avant l'ecriture
      try { await persist(item); } catch (e) { db.archives = db.archives.filter(a => a !== item); throw e; }
      return send(res, 201, item);
    }
    if (p === "/api/ask" && req.method === "POST") {
      if (!rateLimit(req, "ask", 60, 3600e3)) return send(res, 429, { error: "Trop de questions, réessayez plus tard" });
      if (!rateLimit(req, "ask-total", 500, 3600e3, true)) return send(res, 429, { error: "Assistant très sollicité, réessayez plus tard" });
      const { question } = await readBody(req);
      if (!question) return send(res, 400, { error: "Question manquante" });
      return send(res, 200, await aiAnswer(String(question).slice(0, 500)));
    }
    if (p === "/api/subscribe" && req.method === "POST") {
      if (!rateLimit(req, "subscribe", 5, 3600e3)) return send(res, 429, { error: "Trop de tentatives, réessayez plus tard" });
      const b = await readBody(req);
      const email = String(b.email || "").trim().toLowerCase().slice(0, 254);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return send(res, 400, { error: "Adresse email invalide" });
      const isNew = await addSubscriber(email);
      return send(res, 200, { ok: true, already: !isNew });
    }
    /* Auth admin */
    if (p === "/api/admin/login" && req.method === "POST") {
      if (!rateLimit(req, "login", 10, 900e3)) return send(res, 429, { error: "Trop de tentatives, réessayez dans 15 minutes" });
      const { username, password } = await readBody(req);
      const user = await checkAdmin(username, password);
      if (!user) audit(req, "login-echec", username);
      if (!user) return send(res, 401, { error: "Identifiant ou mot de passe incorrect" });
      const token = crypto.randomBytes(32).toString("hex");
      for (const [id, x] of sessions) if (Date.now() > x.end) sessions.delete(id);
      if (sessions.size >= 50) sessions.delete(sessions.keys().next().value);
      sessions.set(tokenId(token), { end: Date.now() + 4 * 3600e3, seen: Date.now(), username: user.username, role: user.role, communaute: user.communaute });
      audit(req, "login", user.username + " (" + user.role + ")");
      return send(res, 200, { token, username: user.username, role: user.role, communaute: user.communaute });
    }
    if (p.startsWith("/api/admin/")) {
      if (!isAdmin(req)) return send(res, 401, { error: "Connexion admin requise" });
      if (p === "/api/admin/logout" && req.method === "POST") {
        sessions.delete(tokenId(bearer(req))); audit(req, "logout");
        return send(res, 200, { ok: true });
      }
      const sess = sessionOf(req);
      const adminOnly = () => sess.role === "admin";
      /* Conventions : registre etanche, Admin Institut uniquement (brief) */
      if (p === "/api/admin/conventions" && req.method === "GET") {
        if (!adminOnly()) return send(res, 403, { error: "Registre des conventions réservé à l'Admin Institut" });
        const now = Date.now();
        return send(res, 200, db.conventions.map(c => ({ ...c,
          joursRestants: Math.round((new Date(c.echeance) - now) / 864e5),
          alerte: new Date(c.echeance) < now ? "expiree" : (new Date(c.echeance) - now < 90 * 864e5 ? "bientot" : "ok") })));
      }
      if (p === "/api/admin/conventions" && req.method === "POST") {
        if (!adminOnly()) return send(res, 403, { error: "Registre des conventions réservé à l'Admin Institut" });
        const b = await readBody(req);
        const str = (v, max) => typeof v === "string" ? v.trim().slice(0, max) : "";
        const conv = { id: "CONV-" + new Date().getFullYear() + "-" + String(db.conventions.length + 1).padStart(3, "0"),
          communaute: str(b.communaute, 120), objet: str(b.objet, 300),
          debut: str(b.debut, 10), echeance: str(b.echeance, 10), statut: "active" };
        if (!conv.communaute || !conv.objet || !/^\d{4}-\d{2}-\d{2}$/.test(conv.echeance))
          return send(res, 400, { error: "Communauté, objet et échéance (AAAA-MM-JJ) requis" });
        db.conventions.unshift(conv); if (DATABASE_URL) await store.putConvention(conv); else saveDb(db);
        audit(req, "convention-creation", conv.id + " " + conv.communaute);
        return send(res, 201, conv);
      }
      const cm = p.match(/^\/api\/admin\/conventions\/([\w-]+)\/delete$/);
      if (cm && req.method === "POST") {
        if (!adminOnly()) return send(res, 403, { error: "Registre des conventions réservé à l'Admin Institut" });
        db.conventions = db.conventions.filter(c => c.id !== cm[1]);
        if (DATABASE_URL) await store.delConvention(cm[1]); else saveDb(db);
        audit(req, "convention-suppression", cm[1]);
        return send(res, 200, { ok: true });
      }
      /* Journal des actions sensibles : Admin Institut uniquement */
      if (p === "/api/admin/journal") {
        if (!adminOnly()) return send(res, 403, { error: "Journal réservé à l'Admin Institut" });
        return send(res, 200, db.audit || []);
      }
      /* Bilan chiffre pour les rapports d'activite */
      if (p === "/api/admin/bilan") {
        const pub = published();
        const parAnnee = {}, parCat = {}, parCommunaute = {};
        for (const a of pub) {
          const y = String(a.date).slice(0, 4);
          parAnnee[y] = parAnnee[y] || { evenements: 0, participants: 0 };
          parAnnee[y].evenements++; parAnnee[y].participants += a.public || 0;
          parCat[a.cat] = (parCat[a.cat] || 0) + 1;
          parCommunaute[a.partner] = parCommunaute[a.partner] || { evenements: 0, participants: 0 };
          parCommunaute[a.partner].evenements++; parCommunaute[a.partner].participants += a.public || 0;
        }
        const now = Date.now();
        return send(res, 200, {
          communautes: db.partners.length,
          membres: db.partners.reduce((t, x) => t + (x.membres || 0), 0),
          evenements: pub.length, enValidation: queued().length,
          participants: pub.reduce((t, a) => t + (a.public || 0), 0),
          conventionsActives: db.conventions.filter(c => new Date(c.echeance) >= now).length,
          conventionsBientotExpirees: db.conventions.filter(c => { const d = new Date(c.echeance) - now; return d >= 0 && d < 90 * 864e5; }).length,
          parAnnee, parCat, parCommunaute
        });
      }
      if (p === "/api/admin/subscribers") {
        if (!adminOnly()) return send(res, 403, { error: "Réservé à l'Admin Institut" });
        return send(res, 200, await listSubscribers());
      }
      if (p === "/api/admin/queue") return send(res, 200, queued());
      const m = p.match(/^\/api\/admin\/archives\/([\w-]+)\/(approve|reject)$/);
      if (m && req.method === "POST") {
        if (!adminOnly()) return send(res, 403, { error: "Validation réservée à l'Admin Institut" });
        const item = queued().find(a => a.id === m[1]); // seulement la file d'attente
        if (!item) return send(res, 404, { error: "Fiche introuvable" });
        if (m[2] === "approve") {
          item.status = "pub";
          try { await persist(item); } catch (e) { item.status = "wait"; throw e; }
        } else {
          if (DATABASE_URL) await store.del(item.id);
          db.archives = db.archives.filter(a => a !== item);
          if (!DATABASE_URL) saveDb(db);
        }
        audit(req, m[2], item.id);
        return send(res, 200, { ok: true, item });
      }
      const dm = p.match(/^\/api\/admin\/archives\/([\w-]+)\/delete$/);
      if (dm && req.method === "POST") {
        if (!adminOnly()) return send(res, 403, { error: "Suppression réservée à l'Admin Institut" });
        const item = db.archives.find(a => a.id === dm[1]);
        if (!item) return send(res, 404, { error: "Fiche introuvable" });
        if (DATABASE_URL) await store.del(item.id);
        db.archives = db.archives.filter(a => a !== item);
        if (!DATABASE_URL) saveDb(db);
        audit(req, "delete", item.id);
        return send(res, 200, { ok: true });
      }
      if (p === "/api/admin/notion/sync" && req.method === "POST")
        return send(res, 200, await notionSync());
      if (p === "/api/admin/export.json") return send(res, 200, published());
    }
    if (p.startsWith("/api/")) return send(res, 404, { error: "Route inconnue" });

    /* Fichiers statiques */
    const file = (p === "/" || p === ADMIN_PATH) ? "index.html" : p.slice(1);
    const full = path.normalize(path.join(PUBLIC_DIR, file));
    if (!full.startsWith(PUBLIC_DIR) || !fs.existsSync(full) || fs.statSync(full).isDirectory())
      return send(res, 404, "Introuvable", "text/plain; charset=utf-8");
    res.writeHead(200, { "Content-Type": MIME[path.extname(full)] || "application/octet-stream", ...SECURITY });
    fs.createReadStream(full).pipe(res);
  } catch (e) {
    console.error(e);
    send(res, 500, { error: "Erreur serveur" });
  }
});
server.requestTimeout = 15000;
server.headersTimeout = 10000;
(async () => {
  if (DATABASE_URL) db = await store.init(DATABASE_URL, db);
  console.log("Données : " + (DATABASE_URL ? "PostgreSQL" : "fichier local data/db.json"));
  server.listen(PORT, () => {
  console.log(`Mémoire IFT : http://localhost:${PORT}`);
  const conf = AI_ORDER.filter(k => AI_KEYS[k]);
  console.log(`IA : ${stats().ai}${conf.length ? " (cles chargees : " + conf.join(", ") + ")" : " (aucune cle lue dans .env)"} | Notion : ${stats().notion ? "configuré" : "non configuré (.env)"}`);
});
})().catch(e => { console.error("Démarrage impossible (base de données) :", e.message); process.exit(1); });
