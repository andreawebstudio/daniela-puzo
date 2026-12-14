/**
 * Daniela Puzo — Funzione serverless Vercel per il form contatti.
 * Validazione lato server + antispam (honeypot, tempo minimo di compilazione).
 *
 * ATTIVAZIONE (Vercel → Project → Settings → Environment Variables):
 *   RESEND_API_KEY  chiave API di Resend (https://resend.com)
 *   CONTACT_TO      email confermata di Daniela che riceve le richieste
 *   CONTACT_FROM    mittente verificato su Resend, es. "Sito Daniela Puzo <noreply@dominio.it>"
 * Finché mancano, la funzione risponde 503 e il sito NON mostra alcuna conferma di invio.
 */

const ALLOWED = [
  'Personal Training', 'Pilates e Posturale', 'Yoga', 'Lezioni online',
  'Non so ancora quale percorso scegliere', 'Altre informazioni',
];

function clean(v, max) {
  return String(v == null ? '' : v).replace(/[\r\0]/g, '').trim().slice(0, max);
}

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const reply = (code, success, message) => res.status(code).send(JSON.stringify({ success, message }));

  if (req.method !== 'POST') return reply(405, false, 'Metodo non consentito.');

  const { RESEND_API_KEY, CONTACT_TO, CONTACT_FROM } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO || !CONTACT_FROM) {
    return reply(503, false, 'Il modulo non è ancora attivo. Nel frattempo puoi scrivermi su Instagram @daniela_puzo_pt.');
  }

  let body = req.body || {};
  if (typeof body === 'string') body = Object.fromEntries(new URLSearchParams(body));

  // Antispam
  if (body.website) return reply(400, false, 'Richiesta non valida.');
  const ts = parseInt(body.ts, 10);
  if (ts && Date.now() - ts < 3000) return reply(400, false, 'Richiesta non valida. Riprova.');

  // Validazione
  const name = clean(body.name, 100);
  const email = clean(body.email, 150);
  const phone = clean(body.phone, 30);
  const interest = clean(body.interest, 80);
  const message = clean(body.message, 2000);
  const privacy = body.privacy === 'on' || body.privacy === 'true';

  const errors = [];
  if (name.length < 2 || /[\n<>]/.test(name)) errors.push('nome');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.push('email');
  if (phone && !/^[0-9+\s().\-]{6,30}$/.test(phone)) errors.push('telefono');
  if (!ALLOWED.includes(interest)) errors.push('percorso');
  if (message.length < 10) errors.push('messaggio');
  if (!privacy) errors.push('privacy');
  if (errors.length) return reply(422, false, 'Controlla i campi: ' + errors.join(', ') + '.');

  const text =
    'Nuova richiesta dal sito\n\n' +
    `Nome e cognome: ${name}\nEmail: ${email}\nTelefono: ${phone || '—'}\n` +
    `Percorso di interesse: ${interest}\n\nMessaggio:\n${message}\n\n` +
    `Presa visione informativa privacy: sì (${new Date().toLocaleString('it-IT', { timeZone: 'Europe/Rome' })})\n`;

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: CONTACT_FROM,
        to: [CONTACT_TO],
        reply_to: email,
        subject: 'Nuova richiesta di consulenza dal sito',
        text,
      }),
    });
    if (!r.ok) return reply(502, false, 'Non è stato possibile inviare la richiesta. Riprova più tardi.');
    return reply(200, true, 'Richiesta inviata.');
  } catch (e) {
    return reply(500, false, 'Non è stato possibile inviare la richiesta. Riprova più tardi.');
  }
};
