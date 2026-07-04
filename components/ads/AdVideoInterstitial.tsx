import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

const VIDEO_AD_KEY = 'REPLACE_WITH_YOUR_INTERSTITIAL_KEY';

interface AdVideoInterstitialProps {
  triggerAfterSeconds?: number;
  onClose?: () => void;
}

export default function AdVideoInterstitial({ triggerAfterSeconds = 5, onClose }: AdVideoInterstitialProps) {
  const [show, setShow] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const containerRef = useRef<HTMLDivElement>(null);
  const injected = useRef(false);
  const SESSION_KEY = 'taskup_video_ad_shown';

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY)) return;

    const trigger = setTimeout(() => {
      setShow(true);
      sessionStorage.setItem(SESSION_KEY, '1');
    }, triggerAfterSeconds * 1000);

    return () => clearTimeout(trigger);
  }, [triggerAfterSeconds]);

  useEffect(() => {
    if (!show || injected.current || !containerRef.current) return;
    injected.current = true;

    const optScript = document.createElement('script');
    optScript.type = 'text/javascript';
    optScript.text = `atOptions = { 'key': '${VIDEO_AD_KEY}', 'format': 'iframe', 'height': 250, 'width': 300, 'params': {} };`;
    containerRef.current.appendChild(optScript);

    const invokeScript = document.createElement('script');
    invokeScript.type = 'text/javascript';
    invokeScript.src = `//www.highperformancedisplayformat.com/${VIDEO_AD_KEY}/invoke.js`;
    containerRef.current.appendChild(invokeScript);
  }, [show]);

  useEffect(() => {
    if (!show) return;
    if (countdown <= 0) return;
    const t = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(t);
  }, [show, countdown]);

  const handleClose = () => {
    setShow(false);
    onClose?.();
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="relative bg-[#0F252E] border border-[#C8F5FF]/20 rounded-2xl overflow-hidden w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#C8F5FF]/10">
          <span className="text-xs text-white/40">Advertisement</span>
          {countdown > 0 ? (
            <span className="text-xs font-bold text-[#B9E85C] bg-[#B9E85C]/10 px-2 py-1 rounded-full">
              Skip in {countdown}s
            </span>
          ) : (
            <button onClick={handleClose}
              className="flex items-center gap-1 text-xs font-bold text-white bg-white/10 hover:bg-white/20 px-2 py-1 rounded-full transition-colors">
              <X className="w-3 h-3" /> Close
            </button>
          )}
        </div>
        <div className="p-4 flex justify-center">
          <div ref={containerRef} style={{ width: 300, height: 250 }} />
        </div>
        <div className="px-4 pb-3 text-center">
          <p className="text-[10px] text-white/20">Ads help keep TaskUp free for everyone</p>
        </div>
      </div>
    </div>
  );
}
