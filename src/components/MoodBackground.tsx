import { useMemo } from 'react';
import { MOOD_THEMES } from '@/data/moodThemes';
import type { MoodId } from '@/data/moodThemes';
import { cn } from '@/lib/utils';

interface Props {
  mood: MoodId;
  className?: string;
  disableParticles?: boolean;
}

export function MoodBackground({ mood, className, disableParticles = false }: Props) {
  const theme = MOOD_THEMES[mood] || MOOD_THEMES.rustig;

  // Vaste set van 12 lichte deeltjes (geen herberekening of layout-thrashing bij mood-wissel)
  const particles = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        id: i,
        x: (i * 29 + 11) % 94,
        y: (i * 43 + 7) % 90,
        size: (i % 3) * 2 + 4,
        duration: 18 + (i % 5) * 4,
        delay: -(i * 1.7),
      })),
    [],
  );

  const showParticles = !disableParticles && theme.deeltjesType !== 'warmtegolf';

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-colors duration-700 ease-in-out',
        className,
      )}
      style={{
        background: `radial-gradient(circle at 50% 28%, ${theme.bg1} 0%, ${theme.bg2} 55%, ${theme.bg3} 100%)`,
      }}
    >
      {/* Twee zachte blobs met radial-gradient (veel lichter voor de GPU dan blur-3xl) */}
      <div
        className="absolute -top-28 -left-28 h-[26rem] w-[26rem] rounded-full opacity-45 transition-opacity duration-700 motion-reduce:animate-none"
        style={{
          background: `radial-gradient(circle, ${theme.accent} 0%, transparent 70%)`,
          animation: 'float-slow 36s ease-in-out infinite',
          willChange: 'transform',
        }}
      />
      <div
        className="absolute -bottom-32 -right-28 h-[28rem] w-[28rem] rounded-full opacity-35 transition-opacity duration-700 motion-reduce:animate-none"
        style={{
          background: `radial-gradient(circle, ${theme.bg1} 0%, transparent 72%)`,
          animation: 'float-slow 42s ease-in-out infinite reverse',
          willChange: 'transform',
        }}
      />

      {/* Lichte korrellaag zonder dure mix-blend-mode */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(59, 42, 92, 0.35) 0.75px, transparent 0.75px)',
          backgroundSize: '14px 14px',
        }}
      />

      {/* Maximaal 12 pure GPU-deeltjes (geen backdrop-blur per deeltje) */}
      {showParticles &&
        particles.map((p) => (
          <span
            key={p.id}
            className="absolute rounded-full bg-white/45 motion-reduce:hidden"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              animation: `float-slow ${p.duration}s ease-in-out infinite`,
              animationDelay: `${p.delay}s`,
              willChange: 'transform',
              transform: 'translate3d(0, 0, 0)',
            }}
          />
        ))}

      {/* Subtiele vignet */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at center, transparent 58%, rgba(45, 42, 92, 0.10) 100%)',
        }}
      />
    </div>
  );
}