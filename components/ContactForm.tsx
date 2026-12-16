'use client';

import { useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { SITE } from '@/lib/site';

type Field = 'name' | 'email' | 'message';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Contact form. Validates inline, then:
 * - `direct` (RESEND_API_KEY set at build): posts to /api/contact and reports
 *   the real outcome. A failure shows the email address instead of pretending.
 * - otherwise: opens the visitor's mail app with the message pre-filled.
 * The helper text under the button always says which of the two will happen.
 */
export default function ContactForm({ direct = false }: { direct?: boolean }) {
  const t = useTranslations('contact.form');
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) ?? '').trim();
    const name = value('name');
    const email = value('email');
    const subject = value('subject');
    const message = value('message');

    const next: Partial<Record<Field, string>> = {};
    if (!name) next.name = t('errName');
    if (!EMAIL.test(email)) next.email = t('errEmail');
    if (!message) next.message = t('errMessage');
    setErrors(next);

    const firstBad = (['name', 'email', 'message'] as Field[]).find((f) => next[f]);
    if (firstBad) {
      form.querySelector<HTMLElement>(`[name="${firstBad}"]`)?.focus();
      return;
    }

    if (direct) {
      setStatus('sending');
      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, subject, message, company: value('company') }),
        });
        if (!res.ok) throw new Error(String(res.status));
        form.reset();
        setStatus('sent');
      } catch {
        setStatus('failed');
      }
      return;
    }

    const mailSubject = encodeURIComponent(subject || t('mailSubject', { name }));
    const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
    window.location.href = `mailto:${SITE.email}?subject=${mailSubject}&body=${body}`;
  };

  const invalid = (id: Field) =>
    errors[id] ? { 'aria-invalid': true, 'aria-describedby': `${id}-err` } : {};
  const error = (id: Field) =>
    errors[id] && (
      <span className="field__err" id={`${id}-err`} role="alert">
        {errors[id]}
      </span>
    );

  return (
    <form className="card form ticks" data-reveal data-reveal-delay="1" noValidate onSubmit={onSubmit}>
      <div className="row2">
        <div className="field">
          <label htmlFor="name">{t('name')}</label>
          <input id="name" name="name" type="text" autoComplete="name" placeholder={t('namePlaceholder')} required {...invalid('name')} />
          {error('name')}
        </div>
        <div className="field">
          <label htmlFor="email">{t('email')}</label>
          <input id="email" name="email" type="email" autoComplete="email" placeholder={t('emailPlaceholder')} required {...invalid('email')} />
          {error('email')}
        </div>
      </div>
      <div className="field">
        <label htmlFor="subject">{t('subject')}</label>
        <input id="subject" name="subject" type="text" placeholder={t('subjectPlaceholder')} />
      </div>
      <div className="field">
        <label htmlFor="message">{t('message')}</label>
        <textarea id="message" name="message" rows={5} placeholder={t('messagePlaceholder')} required {...invalid('message')} />
        {error('message')}
      </div>
      {/* honeypot: hidden from people, filled by bots */}
      <input className="field__hp" name="company" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="form__foot">
        <button className="btn btn--primary" type="submit" data-magnetic="0.25" aria-describedby="form-note" disabled={status === 'sending'}>
          {status === 'sending' ? t('sending') : t('send')} <span className="arrow">→</span>
        </button>
        <span className="form__note" id="form-note">{direct ? t('noteDirect') : t('note')}</span>
      </div>
      <p className="form__status" role="status" aria-live="polite">
        {status === 'sent' && t('sent')}
        {status === 'failed' && (
          <>
            {t('failed')} <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
          </>
        )}
      </p>
    </form>
  );
}
