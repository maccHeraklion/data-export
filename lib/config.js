// Πελάτες με εξαγωγή δεδομένων:
//   { "clients": [ { slug, name, disabled?, fields: [
//       { slug, name, disabled?, stations: [ { id, label, since?, until? } ] } ] } ] }
//
// Το link ενός πελάτη (/slug) δείχνει όλους τους αγρούς του· το link ενός αγρού μόνο εκείνον.
//
// Το repo είναι public, οπότε πελάτες και links ΔΕΝ μπαίνουν στον κώδικα:
//   - στο Vercel: environment variable CLIENTS με το JSON
//   - τοπικά: αρχείο clients.local.json (δεν ανεβαίνει στο GitHub)
import { readFileSync, existsSync } from 'node:fs';

let cache = null;

export function getConfig() {
  if (cache) return cache;
  let raw = process.env.CLIENTS;
  if (!raw && existsSync('clients.local.json')) raw = readFileSync('clients.local.json', 'utf8');
  const cfg = raw ? JSON.parse(raw) : { clients: [] };
  if (!Array.isArray(cfg.clients)) throw new Error('CLIENTS: λείπει ο πίνακας clients');
  cache = cfg;
  return cache;
}

// slug -> { name, fields } με μόνο όσους αγρούς είναι ενεργοί, ή null
export function resolveLink(slug) {
  if (typeof slug !== 'string' || !/^[a-z0-9-]{8,80}$/.test(slug)) return null;
  for (const c of getConfig().clients) {
    if (c.disabled) continue;
    const fields = c.fields.filter((f) => !f.disabled);
    if (c.slug === slug) return { name: c.name, fields };
    const f = fields.find((x) => x.slug === slug);
    if (f) return { name: f.name, fields: [f] };
  }
  return null;
}
