import { notFound } from 'next/navigation';

/** Catch-all for unknown v2 URLs, so they render the v2 `not-found.tsx`. */
export default function CatchAllV2() {
  notFound();
}
