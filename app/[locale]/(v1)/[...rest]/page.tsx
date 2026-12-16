import { notFound } from 'next/navigation';

/**
 * Catch-all for unknown URLs. Without it Next serves its bare default 404;
 * throwing here renders the styled `not-found.tsx` of this route group.
 */
export default function CatchAll() {
  notFound();
}
