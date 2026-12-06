const { neon } = require('@neondatabase/serverless');

const CATS = ['Lunch', 'Dinner', 'Snacks', 'Transport', 'Bills', 'Shopping', 'Health', 'Entertainment', 'Other'];
const DB_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL;
const PIN = process.env.SPEND_PIN || '';

let sql = null;
let ready = null;

async function init() {
  sql = neon(DB_URL);
  await sql.query(`CREATE TABLE IF NOT EXISTS expenses (
    id SERIAL PRIMARY KEY,
    amount NUMERIC(12,2) NOT NULL,
    spent_on DATE NOT NULL,
    category TEXT NOT NULL,
    note TEXT NOT NULL DEFAULT ''
  )`);
  await sql.query('CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)');

  // One-time load of your previous expenses into an empty database.
  const claim = await sql.query("INSERT INTO meta (k, v) VALUES ('seeded', '1') ON CONFLICT (k) DO NOTHING RETURNING k");
  if (claim.length) {
    try {
      const [{ n }] = await sql.query('SELECT COUNT(*)::int AS n FROM expenses');
      if (n === 0) {
        const rows = require('../data/seed.json');
        await sql.query(
          `INSERT INTO expenses (amount, spent_on, category, note)
           SELECT (x->>'amount')::numeric, (x->>'date')::date, x->>'cat', x->>'note'
           FROM jsonb_array_elements($1::jsonb) AS x`,
          [JSON.stringify(rows)]
        );
      }
    } catch (e) {
      await sql.query("DELETE FROM meta WHERE k = 'seeded'");
      throw e;
    }
  }
}

module.exports = async (req, res) => {
  const fail = (code, msg) => res.status(code).json({ error: msg });
  try {
    if (!DB_URL) return fail(500, 'DATABASE_URL is not set. In Vercel: Storage > connect a Postgres (Neon) database to this project, then redeploy.');
    if (PIN && req.headers['x-pin'] !== PIN) return fail(401, 'PIN required');

    if (!ready) ready = init().catch((e) => { ready = null; throw e; });
    await ready;

    const action = (req.query && req.query.action) || 'list';
    const body = typeof req.body === 'object' && req.body ? req.body : {};

    if (action === 'list') {
      const rows = await sql.query(
        'SELECT id, amount::float8 AS amount, spent_on::text AS date, category AS cat, note FROM expenses ORDER BY spent_on, id'
      );
      return res.status(200).json({ expenses: rows });
    }

    if (action === 'add' && req.method === 'POST') {
      const amount = Number(body.amount);
      const date = String(body.date || '');
      const cat = String(body.cat || '');
      const note = String(body.note || '').trim().slice(0, 120);
      if (!(amount > 0) || amount > 100000000) return fail(400, 'Invalid amount');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(Date.parse(date))) return fail(400, 'Invalid date');
      if (!CATS.includes(cat)) return fail(400, 'Invalid category');
      const r = await sql.query(
        'INSERT INTO expenses (amount, spent_on, category, note) VALUES ($1, $2, $3, $4) RETURNING id',
        [amount, date, cat, note]
      );
      return res.status(200).json({ id: r[0].id });
    }

    if (action === 'delete' && req.method === 'POST') {
      await sql.query('DELETE FROM expenses WHERE id = $1', [parseInt(body.id, 10) || 0]);
      return res.status(200).json({ ok: true });
    }

    return fail(400, 'Unknown action');
  } catch (e) {
    return fail(500, 'Database error: ' + (e && e.message ? e.message : 'unknown'));
  }
};
