/* Gerer les comptes admin de Memoire IFT (autant que necessaire, un par personne).
   Creer / reinitialiser : node create-admin.js <identifiant>
   Lister               : node create-admin.js --liste
   Supprimer            : node create-admin.js --supprimer <identifiant>
   Si DATABASE_URL est defini (variable ou fichier .env), les comptes sont
   enregistres dans la base (valable en ligne). Sinon : data/admins.json.
   Mots de passe haches (scrypt), jamais en clair. */
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto"), readline = require("readline");
try { // lit DATABASE_URL dans .env si besoin
  for (const l of fs.readFileSync(path.join(__dirname, ".env"), "utf8").split(/\r?\n/)) {
    const m = l.match(/^\s*DATABASE_URL\s*=\s*(.+?)\s*$/);
    if (m && !process.env.DATABASE_URL) process.env.DATABASE_URL = m[1].replace(/^["']|["']$/g, "");
  }
} catch {}
const URL_DB = process.env.DATABASE_URL || "";
const FILE = path.join(__dirname, "data", "admins.json");
const readFile = () => { try { return JSON.parse(fs.readFileSync(FILE, "utf8")); } catch { return []; } };
const writeFile = a => { fs.mkdirSync(path.dirname(FILE), { recursive: true }); fs.writeFileSync(FILE, JSON.stringify(a, null, 2)); };
const arg = process.argv[2] || "";
const target = String(process.argv[arg.startsWith("--") ? 3 : 2] || "").trim().toLowerCase();
const fail = m => { console.error(m); process.exit(1); };

(async () => {
  const store = URL_DB ? require("./store") : null;
  if (store) await store.connect(URL_DB);
  console.log("Stockage : " + (store ? "base PostgreSQL" : "fichier data/admins.json"));
  if (arg === "--liste") {
    const l = store ? await store.listAdmins() : readFile().map(a => a.username);
    console.log(l.length ? l.join("\n") : "Aucun compte (seul admin + ADMIN_PASSWORD fonctionne).");
  } else if (arg === "--supprimer") {
    if (!target) fail("Usage : node create-admin.js --supprimer <identifiant>");
    let ok;
    if (store) ok = await store.delAdmin(target);
    else { const a = readFile(), b = a.filter(x => x.username !== target); ok = a.length !== b.length; if (ok) writeFile(b); }
    console.log(ok ? `Compte "${target}" supprime.` : `Compte "${target}" introuvable.`);
  } else {
    if (!target || !/^[a-z0-9._-]{2,40}$/.test(target)) fail("Usage : node create-admin.js <identifiant>   (2 a 40 caracteres : lettres, chiffres, . _ -)");
    const pwd = await new Promise(r => { const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
      rl.question(`Mot de passe pour "${target}" (12 caracteres minimum) : `, p => { rl.close(); r(p); }); });
    if (!pwd || pwd.length < 12) fail("Trop court (12 caracteres minimum), recommence.");
    const salt = crypto.randomBytes(16), hash = crypto.scryptSync(pwd, salt, 64);
    const roleArg = (process.argv.find(a => a.startsWith("--role=")) || "").slice(7);
    const commArg = (process.argv.find(a => a.startsWith("--communaute=")) || "").slice(13);
    const role = roleArg === "responsable" ? "responsable" : "admin";
    const entry = { username: target, salt: salt.toString("hex"), hash: hash.toString("hex"), role, communaute: commArg };
    let existed;
    if (store) { existed = Boolean(await store.getAdmin(target)); await store.putAdmin(entry); }
    else { const a = readFile(), i = a.findIndex(x => x.username === target); existed = i > -1;
      const e = { ...entry, createdAt: new Date().toISOString() }; if (existed) a[i] = e; else a.push(e); writeFile(a); }
    console.log(`Compte "${target}" (${role}${commArg ? ", " + commArg : ""}) ${existed ? "mis a jour" : "cree"}. Connexion : lien secret + cet identifiant + ce mot de passe.`);
  }
  if (store) await store.close();
})().catch(e => fail("Erreur : " + e.message));
