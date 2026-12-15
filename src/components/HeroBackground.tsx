import { useEffect, useRef, useState } from 'react';

export default function HeroBackground() {
  const layer = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);
  const [requested, setRequested] = useState(false);
  const [src, setSrc] = useState('');
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = layer.current;
    if (!el) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const mobile = matchMedia('(max-width: 767px)');
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const updatePreference = () => setRequested(!reduced.matches && !connection?.saveData);
    const updateSource = () => {
      setStarted(false);
      setSrc(mobile.matches ? '/images/carplus-fundo-animado-mobile.mp4' : '/images/carplus-fundo-animado.mp4');
    };
    updatePreference();
    updateSource();
    const visibility = () => { if (document.hidden) video.current?.pause(); };
    document.addEventListener('visibilitychange', visibility);
    reduced.addEventListener('change', updatePreference);
    mobile.addEventListener('change', updateSource);
    const observer = typeof IntersectionObserver === 'undefined' ? null :
      new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.1 });
    if (observer) observer.observe(el);
    else setVisible(true);
    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      reduced.removeEventListener('change', updatePreference);
      mobile.removeEventListener('change', updateSource);
    };
  }, []);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (!visible || !requested) { el.pause(); return; }
    const start = () => { if (!document.hidden) void el.play().catch(() => setPlaying(false)); };
    start();
    document.addEventListener('visibilitychange', start);
    return () => document.removeEventListener('visibilitychange', start);
  }, [visible, requested, src]);

  return (
    <>
      <div ref={layer} className="absolute inset-0 z-0 carplus-no-photo cv-motion-bg" aria-hidden="true">
        {src && !failed && (started || (visible && requested)) && (
          <video key={src} ref={video} src={src} muted playsInline loop preload="none"
            className={started ? 'cv-motion-video cv-motion-ready' : 'cv-motion-video'}
            onPlaying={() => { setStarted(true); setPlaying(true); }} onPause={() => setPlaying(false)}
            onError={() => { setFailed(true); setPlaying(false); }} />
        )}
        {started && !failed && <div className="cv-motion-shade" />}
      </div>
      {src && !failed && <button type="button" className="cv-motion-toggle"
        onClick={() => {
          if (playing) { setRequested(false); video.current?.pause(); }
          else { setRequested(true); void video.current?.play().catch(() => setPlaying(false)); }
        }}>
        {playing ? 'Pausar fundo' : 'Animar fundo'}
      </button>}
    </>
  );
}
