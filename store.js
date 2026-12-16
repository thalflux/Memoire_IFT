/* Stockage : PostgreSQL si DATABASE_URL est defini, sinon fichier data/db.json */
"use strict";
let pool = null;
const ADM = "CREATE TABLE IF NOT EXISTS admins (username TEXT PRIMARY KEY, salt TEXT NOT NULL, hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'admin', communaute TEXT NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT now())";
const ADM_MIGRATE = "ALTER TABLE admins ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'admin', ADD COLUMN IF NOT EXISTS communaute TEXT NOT NULL DEFAULT ''";
const UPSERT = "INSERT INTO archives (id, status, data) VALUES ($1,$2,$3) ON CONFLICT (id) DO UPDATE SET status = $2, data = $3";

async function init(url, local) {
  const { Pool } = require("pg");
  pool = new Pool({ connectionString: url, max: 5, connectionTimeoutMillis: 10000 });
  pool.on("error", e => console.error("Base :", e.message));
  const c = await pool.connect();
  try {
    await c.query("BEGIN");
    await c.query("CREATE TABLE IF NOT EXISTS archives (id TEXT PRIMARY KEY, status TEXT NOT NULL CHECK (status IN ('pub','wait')), data JSONB NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now())");
    await c.query("CREATE TABLE IF NOT EXISTS subscribers (email TEXT PRIMARY KEY, created_at TIMESTAMPTZ NOT NULL DEFAULT now())");
    await c.query(ADM); await c.query(ADM_MIGRATE);
    await c.query("CREATE TABLE IF NOT EXISTS partners (position INT PRIMARY KEY, data JSONB NOT NULL)");
    await c.query("CREATE TABLE IF NOT EXISTS conventions (id TEXT PRIMARY KEY, data JSONB NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now())");
    await c.query("CREATE TABLE IF NOT EXISTS audit_log (id BIGSERIAL PRIMARY KEY, data JSONB NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now())");
    if (!(await c.query("SELECT 1 FROM conventions LIMIT 1")).rowCount) {
      for (const cv of (local.conventions || [])) await c.query("INSERT INTO conventions (id, data) VALUES ($1,$2)", [cv.id, cv]);
    }
    // Premier demarrage : on importe les donnees locales existantes
    if (!(await c.query("SELECT 1 FROM partners LIMIT 1")).rowCount) {
      for (const [i, p] of local.partners.entries()) await c.query("INSERT INTO partners VALUES ($1,$2)", [i, p]);
      for (const a of local.archives) await c.query(UPSERT, [a.id, a.status, a]);
    }
    await c.query("COMMIT");
  } catch (e) { await c.query("ROLLBACK"); throw e; }
  finally { c.release(); }
  return {
    archives: (await pool.query("SELECT data FROM archives ORDER BY created_at, id")).rows.map(r => r.data),
    partners: (await pool.query("SELECT data FROM partners ORDER BY position")).rows.map(r => r.data),
    conventions: (await pool.query("SELECT data FROM conventions ORDER BY created_at DESC")).rows.map(r => r.data),
    audit: (await pool.query("SELECT data FROM audit_log ORDER BY id DESC LIMIT 500")).rows.map(r => r.data)
  };
}
// Les requetes sont parametrees : pas d'injection SQL
const put = a => pool.query(UPSERT, [a.id, a.status, a]);
const del = id => pool.query("DELETE FROM archives WHERE id = $1", [id]);
const addSub = async email => (await pool.query("INSERT INTO subscribers (email) VALUES ($1) ON CONFLICT DO NOTHING", [email])).rowCount > 0;
const listSubs = async () => (await pool.query("SELECT email, created_at FROM subscribers ORDER BY created_at")).rows
  .map(r => ({ email: r.email, date: r.created_at.toISOString() }));
function connect(url) {
  if (!pool) { const { Pool } = require("pg"); pool = new Pool({ connectionString: url, max: 2, connectionTimeoutMillis: 10000 }); }
  return pool.query(ADM).then(() => pool.query(ADM_MIGRATE));
}
const getAdmin = async u => (await pool.query("SELECT username, salt, hash, role, communaute FROM admins WHERE username = $1", [u])).rows[0] || null;
const putAdmin = e => pool.query("INSERT INTO admins (username, salt, hash, role, communaute) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (username) DO UPDATE SET salt = $2, hash = $3, role = $4, communaute = $5", [e.username, e.salt, e.hash, e.role || "admin", e.communaute || ""]);
const delAdmin = async u => (await pool.query("DELETE FROM admins WHERE username = $1", [u])).rowCount > 0;
const listAdmins = async () => (await pool.query("SELECT username FROM admins ORDER BY username")).rows.map(r => r.username);
const close = () => pool && pool.end();
const putConvention = cv => pool.query("INSERT INTO conventions (id, data) VALUES ($1,$2) ON CONFLICT (id) DO UPDATE SET data = $2", [cv.id, cv]);
const delConvention = id => pool.query("DELETE FROM conventions WHERE id = $1", [id]);
const putAudit = e => pool.query("INSERT INTO audit_log (data) VALUES ($1)", [e]).catch(() => {});
module.exports = { init, put, del, addSub, listSubs, connect, getAdmin, putAdmin, delAdmin, listAdmins, close, putConvention, delConvention, putAudit };
