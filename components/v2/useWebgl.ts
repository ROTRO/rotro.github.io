'use client';

import { useEffect, useState } from 'react';

/** True once we know WebGL2 exists and the visitor isn't on Save-Data. */
export function useWebgl(): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    let gl = false;
    try {
      gl = !!document.createElement('canvas').getContext('webgl2');
    } catch {
      gl = false;
    }
    setOk(gl && !saveData);
  }, []);
  return ok;
}
