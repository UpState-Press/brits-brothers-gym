// POST /api/plan-lead
// Sends a training plan download into the Brits Brothers GHL sub-account so the UpState
// training plan nurture (from info@britsbrothersgym.com) can follow up. Formspree still
// gets its own copy for Olly; this is separate.
//
// The GHL token lives only in Vercel env (GHL_WEBSITE_TOKEN, contacts scope, Production only).
// If it is missing this returns 204 and does nothing, so the site never breaks and previews
// never write to Olly's CRM.
// The upstate-nurture tag is what api/eval-lead.js reads to credit a later booking to UpState.

const LOCATION_ID = 'vmfZgRdAoZXbZA38iuln';
const API = 'https://services.leadconnectorhq.com';
const TAGS = ['training-plan', 'upstate-nurture', 'email-consent'];
const ALLOWED_ORIGIN = /^https:\/\/(www\.)?britsbrothersgym\.com$|^https:\/\/brits-brothers-[a-z0-9-]+\.vercel\.app$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function ghl(path, token, body) {
  const res = await fetch(API + path, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      Version: '2021-07-28',
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const origin = req.headers.origin || '';
  if (origin && !ALLOWED_ORIGIN.test(origin)) return res.status(403).json({ ok: false });

  const token = process.env.GHL_WEBSITE_TOKEN;
  if (!token) {
    console.warn('plan-lead: GHL_WEBSITE_TOKEN not set, skipping');
    return res.status(204).end();
  }

  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const name = String(b.name || '').trim().slice(0, 80);
  const email = String(b.email || '').trim().toLowerCase().slice(0, 200);
  if (!name || !EMAIL.test(email) || b.consent !== true) return res.status(400).json({ ok: false });

  const up = await ghl('/contacts/upsert', token, {
    locationId: LOCATION_ID,
    firstName: name.split(/\s+/)[0],
    lastName: name.split(/\s+/).slice(1).join(' ') || undefined,
    email,
    source: 'Website: Training Plan',
  });
  const id = up.data?.contact?.id;
  if (!up.ok || !id) {
    console.error('plan-lead: upsert failed', up.status, JSON.stringify(up.data).slice(0, 300));
    return res.status(502).json({ ok: false });
  }

  // Tags go on in a separate call so the "tag added" trigger fires the workflow.
  const tg = await ghl(`/contacts/${id}/tags`, token, { tags: TAGS });
  if (!tg.ok) console.error('plan-lead: tag failed', tg.status, JSON.stringify(tg.data).slice(0, 300));

  return res.status(200).json({ ok: true, new: Boolean(up.data?.new) });
}
