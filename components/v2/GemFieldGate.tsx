'use client';

import dynamic from 'next/dynamic';
import { useWebgl } from './useWebgl';

const GemField = dynamic(() => import('./GemField'), { ssr: false });

export default function GemFieldGate() {
  return useWebgl() ? <GemField /> : null;
}
