'use client';

import dynamic from 'next/dynamic';
import { useWebgl } from './useWebgl';

const FooterPit = dynamic(() => import('./FooterPit'), { ssr: false });

export default function FooterPitGate() {
  return useWebgl() ? <FooterPit /> : null;
}
