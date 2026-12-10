import { useEffect, useState } from 'react';
import { MOOD_THEMES } from '@/data/moodThemes';
import type { MoodId } from '@/data/moodThemes';
import { cn } from '@/lib/utils';

interface Props {
  mood: MoodId;
  className?: string;
}

export function MoodBackground({ mood, className }: Props) {
  const theme = MOOD_THEMES[mood] || MOOD_THEMES.rustig;
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; size: number; duration: number; delay: number }>>([]);

  useEffect(() => {
    const list = Array.from({ length: 18 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 6 + 4,
      duration: Math.random() * 10 + 15,
      delay: Math.random() * 5,
    }));
    setParticles(list);
  }, [mood]);

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-all duration-800 ease-in-out',
        className,
      )}
      style={{
        background: `radial-gradient(circle at 50% 30%, ${theme.bg1} 0%, ${theme.bg2} 55%, ${theme.bg3} 100%)`,
      }}
    >
      {/* Drifting blobs */}
      <div
        className="absolute -top-24 -left-24 h-96 w-96 rounded-full opacity-40 blur-3xl transition-all duration-1000"
        style={{ background: theme.accent, animation: 'float-slow 35s ease-in-out infinite' }}
      />
      <div
        className="absolute -bottom-24 -right-24 h-[30rem] w-[30rem] rounded-full opacity-30 blur-3xl transition-all duration-1000"
        style={{ background: theme.bg1, animation: 'float-slow 40s ease-in-out infinite reverse' }}
      />

      {/* Subtle grain overlay */}
      <div
        className="absolute inset-0 opacity-[0.05] mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Floating particles */}
      {theme.deeltjesType !== 'warmtegolf' && particles.map((p) => (
        <span
          key={p.id}
          className="absolute rounded-full bg-white/40 backdrop-blur-[1px]"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animation: `float-slow ${p.duration}s ease-in-out infinite`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}

      {/* Vignette */}
      <div className="absolute inset-0 bg-radial from-transparent via-transparent to-black/10" />
    </div>
  );
}
