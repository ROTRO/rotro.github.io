'use client';

import dynamic from 'next/dynamic';
import type { ObjectKind } from './PageObject';
import { useWebgl } from './useWebgl';

const PageObject = dynamic(() => import('./PageObject'), { ssr: false });

export default function PageObjectGate({ kind }: { kind: ObjectKind }) {
  return useWebgl() ? <PageObject kind={kind} /> : null;
}
