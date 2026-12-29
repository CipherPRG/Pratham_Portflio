import { useEffect, useRef, useState } from 'react';
import { prefersStill } from '../hooks';

/** A silent screen recording that plays while it is on screen and can always be paused. */
export default function Clip({ src, poster, label }: { src: string; poster: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const stopped = useRef(prefersStill());
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const v = ref.current!;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !stopped.current) v.play().catch(() => undefined);
      else v.pause();
    }, { threshold: 0.35 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  const toggle = () => {
    const v = ref.current!;
    stopped.current = !v.paused;
    if (v.paused) v.play().catch(() => undefined);
    else v.pause();
  };
  return (
    <div className="clip">
      <video
        ref={ref} src={src} poster={poster} width={1440} height={822} muted loop playsInline preload="metadata"
        aria-label={label} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
      />
      <div className="steps"><button type="button" onClick={toggle}>{playing ? 'Pause' : 'Play'}</button></div>
    </div>
  );
}
