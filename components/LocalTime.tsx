'use client';

import { useEffect, useState } from 'react';

/** Current time in Tunis, e.g. "14:32". Renders nothing until mounted, so server and client markup match. */
export default function LocalTime({ prefix = ' · ' }: { prefix?: string }) {
  const [time, setTime] = useState('');

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Tunis', hour: '2-digit', minute: '2-digit' });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 20000);
    return () => clearInterval(id);
  }, []);

  return time ? <span className="ltime">{prefix}{time}</span> : null;
}
