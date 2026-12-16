'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { startAmbient, stopAmbient } from '@/lib/ambientSound';

/**
 * Header sound toggle (thorgal-style "activer le son"): animated equalizer
 * bars while playing. Preference persists in localStorage; if previously on,
 * audio re-arms on the first user gesture (autoplay policy).
 */
export default function SoundToggle() {
  const t = useTranslations('sound');
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (localStorage.getItem('nv-sound') !== 'on') return;
    const arm = () => {
      startAmbient();
      setOn(true);
    };
    window.addEventListener('pointerdown', arm, { once: true });
    window.addEventListener('keydown', arm, { once: true });
    return () => {
      window.removeEventListener('pointerdown', arm);
      window.removeEventListener('keydown', arm);
    };
  }, []);

  useEffect(() => () => stopAmbient(), []);

  // the command palette toggles sound via this event
  useEffect(() => {
    const onToggle = () => toggle();
    window.addEventListener('nv:sound-toggle', onToggle);
    return () => window.removeEventListener('nv:sound-toggle', onToggle);
  });

  const toggle = () => {
    if (on) {
      stopAmbient();
      localStorage.setItem('nv-sound', 'off');
      setOn(false);
    } else {
      startAmbient();
      localStorage.setItem('nv-sound', 'on');
      setOn(true);
    }
  };

  return (
    <button
      type="button"
      className={`snd${on ? ' on' : ''}`}
      aria-pressed={on}
      aria-label={on ? t('disable') : t('enable')}
      onClick={toggle}
    >
      <span className="snd__bars" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="snd__lbl">{t('label')}</span>
    </button>
  );
}
