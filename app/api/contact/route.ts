import { NextResponse } from 'next/server';
import { SITE } from '@/lib/site';

/**
 * Contact form delivery through Resend (https://resend.com).
 *
 * Needs RESEND_API_KEY in the environment. Optional:
 *   CONTACT_TO   - inbox that receives messages (defaults to SITE.email)
 *   CONTACT_FROM - verified sender, e.g. "Portfolio <hello@your-domain>"
 *                  (defaults to Resend's shared test sender, which only
 *                  delivers to the address that owns the Resend account)
 * Without the key the route answers 503 and the form falls back to mailto.
 */
export const runtime = 'nodejs';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export async function POST(request: Request) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return NextResponse.json({ error: 'not_configured' }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid' }, { status: 400 });
  }

  // Honeypot: real visitors never fill this hidden field. Pretend success.
  if (clean(body.company, 200)) return NextResponse.json({ ok: true });

  const name = clean(body.name, 120);
  const email = clean(body.email, 200);
  const subject = clean(body.subject, 200).replace(/[\r\n]+/g, ' ');
  const message = clean(body.message, 5000);
  if (!name || !EMAIL.test(email) || !message) {
    return NextResponse.json({ error: 'invalid' }, { status: 400 });
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM || 'Portfolio <onboarding@resend.dev>',
      to: [process.env.CONTACT_TO || SITE.email],
      reply_to: email,
      subject: subject || `Project enquiry from ${name}`,
      text: `${message}\n\n${name}\n${email}`,
    }),
  });

  if (!res.ok) {
    console.error('contact: Resend responded', res.status, await res.text().catch(() => ''));
    return NextResponse.json({ error: 'send_failed' }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
