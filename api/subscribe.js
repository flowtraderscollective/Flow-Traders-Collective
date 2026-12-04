// Vercel serverless function: saves a free-guide sign-up to Kit.
// Needs two environment variables in Vercel (Project → Settings → Environment Variables):
//   KIT_API_KEY  – a Kit v4 API key (Kit → Settings → Developer). Keep it secret.
//   KIT_FORM_ID  – the numeric ID of the Kit form sign-ups should be added to.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const KIT = 'https://api.kit.com/v4';

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }
  body = body || {};

  // Honeypot: real visitors never fill this hidden field, bots often do.
  if (body.website) return res.status(200).json({ ok: true });

  const email = String(body.email || '').trim().toLowerCase();
  if (!EMAIL.test(email) || email.length > 254) {
    return res.status(400).json({ ok: false, error: 'invalid_email' });
  }

  const apiKey = process.env.KIT_API_KEY;
  const formId = process.env.KIT_FORM_ID;
  if (!apiKey || !formId) {
    console.error('subscribe: KIT_API_KEY or KIT_FORM_ID is not set');
    return res.status(500).json({ ok: false, error: 'not_configured' });
  }

  const headers = { 'Content-Type': 'application/json', 'X-Kit-Api-Key': apiKey };

  try {
    // 1. Create the subscriber (or update them if they already exist).
    const created = await fetch(`${KIT}/subscribers`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ email_address: email })
    });
    if (!created.ok) {
      console.error('subscribe: create failed', created.status, await created.text());
      return res.status(502).json({ ok: false, error: 'provider_error' });
    }

    // 2. Add them to the free-guide form.
    const added = await fetch(`${KIT}/forms/${encodeURIComponent(formId)}/subscribers`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        email_address: email,
        referrer: 'https://www.flowtraderscollective.com/' + (body.source ? '#' + String(body.source).slice(0, 20) : '')
      })
    });
    if (!added.ok) {
      console.error('subscribe: add to form failed', added.status, await added.text());
      return res.status(502).json({ ok: false, error: 'provider_error' });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('subscribe: request error', err);
    return res.status(502).json({ ok: false, error: 'provider_error' });
  }
};
