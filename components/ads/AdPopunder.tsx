import { useEffect, useRef } from 'react';

const POPUNDER_KEY = 'REPLACE_WITH_YOUR_POPUNDER_KEY';

export default function AdPopunder() {
  const injected = useRef(false);

  useEffect(() => {
    if (injected.current) return;
    injected.current = true;

    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = `//www.highperformanceformat.com/${POPUNDER_KEY}/invoke.js`;
    script.async = true;
    document.head.appendChild(script);
  }, []);

  return null;
}
