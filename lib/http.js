export function send(res, status, body, headers = {}) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.end(JSON.stringify(body));
}

// Κανένα απρόβλεπτο σφάλμα δεν βγάζει λεπτομέρειες προς τα έξω· μένουν στα logs.
export const safe = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (e) {
    console.error(e);
    send(res, 500, { error: 'Σφάλμα στον server ή στη ρύθμιση CLIENTS' });
  }
};
