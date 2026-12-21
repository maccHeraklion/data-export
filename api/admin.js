// GET /api/admin -> όλη η ρύθμιση + τελευταία μέτρηση κάθε σταθμού. Μόνο για διαχειριστή.
import { getConfig } from '../lib/config.js';
import { isAdmin } from '../lib/auth.js';
import { send, safe } from '../lib/http.js';

async function lastDate(station) {
  const { SUPABASE_URL, SUPABASE_KEY } = process.env;
  const p = new URLSearchParams({ select: 'date', station: `eq.${station}`, order: 'date.desc', limit: '1' });
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/macc_stations?${p}`, { headers: { apikey: SUPABASE_KEY } });
    if (!r.ok) return { error: true };
    const [row] = await r.json();
    return { last: row ? row.date : null };
  } catch {
    return { error: true };
  }
}

export default safe(async (req, res) => {
  if (!isAdmin(req)) return send(res, 401, { error: 'Χρειάζεται είσοδος' });
  const cfg = getConfig();
  const ids = [...new Set(cfg.clients.flatMap((c) => c.fields.flatMap((f) => f.stations.map((s) => s.id))))];
  const status = Object.fromEntries(await Promise.all(ids.map(async (id) => [id, await lastDate(id)])));
  send(res, 200, { config: cfg, status });
});
