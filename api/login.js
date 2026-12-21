// POST /api/login { password } -> cookie διαχειριστή,  DELETE /api/login -> αποσύνδεση
import { adminReady, passwordOk, loginCookie, logoutCookie } from '../lib/auth.js';
import { send, safe } from '../lib/http.js';

async function readJson(req) {
  if (req.body !== undefined) return typeof req.body === 'string' ? JSON.parse(req.body) : req.body; // Vercel
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 2000) return {};
  }
  return raw ? JSON.parse(raw) : {};
}

export default safe(async (req, res) => {
  if (req.method === 'DELETE') return send(res, 200, { ok: true }, { 'Set-Cookie': logoutCookie() });
  if (req.method !== 'POST') return send(res, 405, { error: 'Μόνο POST' });
  if (!adminReady()) return send(res, 503, { error: 'Λείπει το ADMIN_PASSWORD (τουλάχιστον 16 χαρακτήρες)' });
  let body;
  try { body = await readJson(req); } catch { body = {}; }
  if (!passwordOk(body?.password)) {
    await new Promise((ok) => setTimeout(ok, 1000)); // φρένο σε δοκιμές κωδικών
    return send(res, 401, { error: 'Λάθος κωδικός' });
  }
  send(res, 200, { ok: true }, { 'Set-Cookie': loginCookie() });
});
