import { useEffect, useRef } from 'react';

interface AdBannerProps {
  adKey: string;
  width: number;
  height: number;
  className?: string;
}

export default function AdBanner({ adKey, width, height, className = '' }: AdBannerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const injected = useRef(false);

  useEffect(() => {
    if (injected.current || !containerRef.current) return;
    injected.current = true;

    const optScript = document.createElement('script');
    optScript.type = 'text/javascript';
    optScript.text = `atOptions = { 'key': '${adKey}', 'format': 'iframe', 'height': ${height}, 'width': ${width}, 'params': {} };`;
    containerRef.current.appendChild(optScript);

    const invokeScript = document.createElement('script');
    invokeScript.type = 'text/javascript';
    invokeScript.src = `//www.highperformancedisplayformat.com/${adKey}/invoke.js`;
    containerRef.current.appendChild(invokeScript);

    return () => {
      injected.current = false;
    };
  }, [adKey, width, height]);

  return (
    <div className={`flex justify-center items-center overflow-hidden ${className}`}
      style={{ minHeight: height, minWidth: width }}>
      <div ref={containerRef} style={{ width, height }} />
    </div>
  );
}
