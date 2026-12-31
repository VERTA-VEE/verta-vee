import { useEffect, useState } from 'react';

// True once something has been busy for 4 seconds, which usually means the server is waking up.
export function useSlow(busy) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    setSlow(false);
    if (!busy) return undefined;
    const id = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(id);
  }, [busy]);
  return slow;
}
