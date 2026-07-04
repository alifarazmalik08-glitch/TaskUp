import { useEffect, useRef } from 'react';

const SOCIAL_BAR_SRC = '//pl00000000.highperformanceformat.com/REPLACE_WITH_YOUR_SOCIAL_BAR_KEY/invoke.js';

export default function AdSocialBar() {
  const injected = useRef(false);

  useEffect(() => {
    if (injected.current) return;
    injected.current = true;

    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('data-cfasync', 'false');
    script.src = SOCIAL_BAR_SRC;
    document.body.appendChild(script);
  }, []);

  return null;
}
