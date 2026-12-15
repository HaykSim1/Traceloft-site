// Receives a project brief from the site and emails it to the Traceloft team via Resend.
// Needs two environment variables in the Vercel project:
//   RESEND_API_KEY  – API key from resend.com
//   BRIEF_TO_EMAIL  – address that receives briefs (the Resend account's email)
const INTERESTS = ['AI agents', 'Intelligent search', 'Workflow automation', 'Help me decide'];
const LIMITS = { name: 120, email: 200, task: 1500, systems: 300, metric: 300 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function clean(v, max) {
  return typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max) : '';
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body);
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 20000) throw new Error('too large');
  }
  return JSON.parse(raw || '{}');
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'method' });
  }
  const origin = req.headers.origin;
  if (origin && new URL(origin).host !== req.headers.host) {
    return res.status(403).json({ ok: false, error: 'origin' });
  }

  let data;
  try { data = await readBody(req); } catch { return res.status(400).json({ ok: false, error: 'body' }); }

  // Honeypot: real visitors never see this field.
  if (clean(data.website, 200)) return res.status(200).json({ ok: true });

  const f = {
    name: clean(data.name, LIMITS.name),
    email: clean(data.email, LIMITS.email),
    task: clean(data.task, LIMITS.task),
    systems: clean(data.systems, LIMITS.systems),
    metric: clean(data.metric, LIMITS.metric),
    interest: INTERESTS.includes(data.interest) ? data.interest : 'Help me decide',
  };
  if (!EMAIL_RE.test(f.email) || !f.task) return res.status(400).json({ ok: false, error: 'fields' });

  const key = process.env.RESEND_API_KEY, to = process.env.BRIEF_TO_EMAIL;
  if (!key || !to) return res.status(503).json({ ok: false, error: 'not_configured' });

  const text = [
    'New project brief from traceloft.vercel.app', '',
    'Name: ' + (f.name || '—'),
    'Email: ' + f.email,
    'Area of interest: ' + f.interest, '',
    'Current task', f.task, '',
    'Tools and data sources', f.systems || 'Not given', '',
    'Success criteria', f.metric || 'Not given', '',
    'Reply to this email to answer the visitor.',
  ].join('\n');

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'Traceloft site <onboarding@resend.dev>',
        to: [to],
        reply_to: f.email,
        subject: 'New brief: ' + f.interest + ' — ' + (f.name || f.email),
        text,
      }),
    });
    if (!r.ok) {
      console.error('Resend error', r.status, await r.text());
      return res.status(502).json({ ok: false, error: 'send' });
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('Resend request failed', e);
    return res.status(502).json({ ok: false, error: 'send' });
  }
};
