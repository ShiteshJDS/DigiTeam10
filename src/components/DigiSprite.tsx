import { cn } from '@/lib/utils';
import type { MoodId } from '@/data/moodThemes';
import { MOOD_THEMES } from '@/data/moodThemes';

interface Props {
  src: string;
  mood?: MoodId;
  accessory?: string; // 'pet' | 'koptelefoon' | 'rugzak' | 'sjaal' | 'kroon'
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
  float = false,
  wiggle = false,
  onClick,
}: Props) {
  const theme = MOOD_THEMES[mood] || MOOD_THEMES.rustig;
  const accessibilityAlt = alt || `Digi, voelt zich ${theme.label}`;

  return (
    <div
      onClick={onClick}
      className={cn(
        'relative inline-flex items-center justify-center transition-transform duration-300',
        onClick && 'cursor-pointer active:scale-95',
        className,
      )}
    >
      {/* Soft oval glow / shadow under Digi */}
      <div
        className="absolute -bottom-3 left-1/2 h-8 w-3/4 -translate-x-1/2 rounded-full blur-md transition-all duration-500"
        style={{
          background: theme.glow,
          transform: speaking || bounce ? 'translateX(-50%) scale(0.85)' : 'translateX(-50%) scale(1)',
          opacity: speaking ? 0.9 : 0.6,
        }}
      />

      {/* Main sprite image */}
      <img
        src={src}
        alt={accessibilityAlt}
        draggable={false}
        className={cn(
          'relative z-10 select-none object-contain drop-shadow-[0_12px_24px_rgba(76,58,140,0.25)] transition-transform duration-200',
          speaking ? 'animate-digi-speak origin-bottom' : 'animate-digi-breathe origin-bottom',
          bounce && 'animate-digi-bounce',
          float && 'animate-float-slow',
          wiggle && 'animate-digi-wiggle',
        )}
      />

      {/* Optional accessory badge/overlay mock if specified */}
      {accessory && accessory !== 'geen' && (
        <span className="absolute -top-2 right-4 z-20 rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-bold text-digi-deep shadow-sm backdrop-blur">
          {accessory}
        </span>
      )}
    </div>
  );
}

