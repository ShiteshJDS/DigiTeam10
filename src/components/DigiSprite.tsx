import { cn } from '@/lib/utils';
import type { MoodId } from '@/data/moodThemes';
import { MOOD_THEMES } from '@/data/moodThemes';

export interface DigiSpriteProps {
  src?: string;
  mood?: MoodId;
  accessory?: string; // 'pet' | 'koptelefoon' | 'rugzak' | 'sjaal' | 'kroon' of bestandsnaam
  alt?: string;
  className?: string;
  speaking?: boolean;
  bounce?: boolean;
  float?: boolean;
  wiggle?: boolean;
  onClick?: () => void;
}

export function DigiSprite({
  src,
  mood = 'rustig',
  accessory,
  alt,
  className,
  speaking = false,
  bounce = false,
  float = true,
  wiggle = false,
  onClick,
}: DigiSpriteProps) {
  const theme = MOOD_THEMES[mood] || MOOD_THEMES.rustig;
  const accessibilityAlt = alt || `Digi, voelt zich ${theme.label}`;

  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const finalSrc = src || `${cleanBase}digi/${mood}.png`;

  const getAccessorySrc = (acc?: string) => {
    if (!acc || acc === 'geen' || acc === 'none') return null;
    if (acc.startsWith('/') || acc.startsWith('http')) return acc;
    const name = acc.startsWith('pose_')
      ? (acc.endsWith('.png') ? acc : `${acc}.png`)
      : `pose_${acc}${acc.endsWith('.png') ? '' : '.png'}`;
    return `${cleanBase}digi/${name}`;
  };

  const accessorySrc = getAccessorySrc(accessory);
  const isBouncing = speaking || bounce;

  return (
    <div
      onClick={onClick}
      className={cn(
        'relative inline-flex items-center justify-center transition-transform duration-300',
        onClick && 'cursor-pointer active:scale-95',
        className,
      )}
    >
      <style>{`
        @keyframes digiIdleFloat {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-8px) scale(1.02, 0.98); }
        }
        @keyframes digiSpeakBounce {
          0%, 100% { transform: translateY(0) scale(1); }
          30% { transform: translateY(-14px) scale(0.96, 1.05); }
          60% { transform: translateY(2px) scale(1.03, 0.97); }
        }
        @keyframes digiShadow {
          0%, 100% { transform: translateX(-50%) scale(1); opacity: 0.55; }
          50% { transform: translateX(-50%) scale(0.85); opacity: 0.35; }
        }
      `}</style>

      {/* Soft oval glow / shadow under Digi */}
      <div
        className="absolute -bottom-3 left-1/2 h-8 w-3/4 -translate-x-1/2 rounded-full blur-md transition-all duration-500"
        style={{
          background: theme.glow,
          animation: isBouncing
            ? 'digiShadow 0.5s ease-in-out infinite'
            : 'digiShadow 3.5s ease-in-out infinite',
        }}
      />

      {/* Main sprite image + accessory overlay */}
      <div
        className={cn(
          'relative z-10 flex h-full w-full items-center justify-center',
          wiggle && 'animate-digi-wiggle',
        )}
        style={{
          animation: isBouncing
            ? 'digiSpeakBounce 0.55s ease-in-out infinite'
            : float
            ? 'digiIdleFloat 3.6s ease-in-out infinite'
            : undefined,
          transformOrigin: 'bottom center',
        }}
      >
        <img
          src={finalSrc}
          alt={accessibilityAlt}
          draggable={false}
          className="relative select-none object-contain drop-shadow-[0_12px_24px_rgba(76,58,140,0.22)] max-h-full max-w-full"
        />

        {accessorySrc && (
          <img
            src={accessorySrc}
            alt=""
            aria-hidden="true"
            draggable={false}
            onError={(e) => {
              (e.currentTarget as HTMLElement).style.display = 'none';
            }}
            className="pointer-events-none absolute inset-0 z-20 h-full w-full select-none object-contain"
          />
        )}
      </div>
    </div>
  );
}


