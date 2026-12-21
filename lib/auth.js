// Είσοδος διαχειριστή με έναν κωδικό (env ADMIN_PASSWORD).
// Μετά την είσοδο μένει ένα υπογεγραμμένο cookie· αλλαγή κωδικού ακυρώνει όλες τις συνδέσεις.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const COOKIE = 'macc_admin';
const DAYS = 365; // ο κωδικός μπαίνει μία φορά σε κάθε συσκευή

const secret = () => {
  const p = process.env.ADMIN_PASSWORD || '';
  return p.length >= 16 ? p : null;
};
const sign = (exp, key) => createHmac('sha256', key).update(`admin:${exp}`).digest('hex');
const same = (a, b) => {
  const h = (x) => createHash('sha256').update(String(x)).digest();
  return timingSafeEqual(h(a), h(b));
};

export const adminReady = () => secret() !== null;
export const passwordOk = (given) => secret() !== null && typeof given === 'string' && same(given, secret());

export function loginCookie() {
  const exp = Date.now() + DAYS * 86400000;
  return `${COOKIE}=${exp}.${sign(exp, secret())}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Strict`;
}
export const logoutCookie = () => `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`;

export function isAdmin(req) {
  const key = secret();
  if (!key) return false;
  const m = (req.headers.cookie || '').match(/(?:^|;\s*)macc_admin=(\d+)\.([0-9a-f]{64})(?:;|$)/);
  return !!m && Number(m[1]) > Date.now() && same(m[2], sign(m[1], key));
}
