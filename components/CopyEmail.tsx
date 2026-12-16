'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { SITE } from '@/lib/site';

/** Copies the contact address to the clipboard and confirms it. */
export default function CopyEmail() {
  const t = useTranslations('contact');
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setState('copied');
    } catch {
      setState('failed');
    }
    setTimeout(() => setState('idle'), 2200);
  };

  return (
    <button type="button" className="copy-btn" onClick={copy}>
      <span aria-live="polite">
        {state === 'copied' ? t('copied') : state === 'failed' ? t('copyFailed') : t('copyEmail')}
      </span>
    </button>
  );
}
