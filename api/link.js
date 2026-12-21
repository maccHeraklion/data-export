// GET /api/link?slug=<link>  ->  { name, fields: [{ name, stations: [{ id, label }] }] }
import { resolveLink } from '../lib/config.js';
import { send, safe } from '../lib/http.js';

export default safe((req, res) => {
  const link = resolveLink(new URL(req.url, 'http://localhost').searchParams.get('slug'));
  if (!link) return send(res, 404, { error: 'Το link δεν είναι έγκυρο' });
  send(res, 200, {
    name: link.name,
    fields: link.fields.map((f) => ({ name: f.name, stations: f.stations.map(({ id, label }) => ({ id, label })) })),
  });
});
