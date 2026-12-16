'use client';

import { useEffect, useRef, useState } from 'react';

/** Gradient curtain that sweeps across the viewport after each route change. */
export default function PageWipe({ pathname }: { pathname: string }) {
  const first = useRef(true);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setRun((n) => n + 1);
  }, [pathname]);

  return run ? <div key={run} className="wipe" aria-hidden="true" /> : null;
}
