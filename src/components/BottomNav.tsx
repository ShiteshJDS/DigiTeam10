import type { ReactElement } from 'react';
import { cn } from '@/lib/utils';
import type { Screen } from '@/types';

const ITEMS: { id: Screen; label: string; icoon: ReactElement }[] = [
  {
    id: 'home',
    label: 'Home',
    icoon: (
      <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1v-9.5Z" />
    ),
  },
  {
    id: 'mood',
    label: 'Mood',
    icoon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M8.5 14.5s1 1.5 3.5 1.5 3.5-1.5 3.5-1.5" />
        <path d="M9 9.5h.01M15 9.5h.01" strokeWidth="2.4" />
      </>
    ),
  },
  {
    id: 'chat',
    label: 'Praat',
    icoon: (
      <path d="M21 12a8 8 0 0 1-8 8H4l2.2-3.1A8 8 0 1 1 21 12Z" />
    ),
  },
  {
    id: 'suggesties',
    label: 'Doen',
    icoon: (
      <>
        <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
        <circle cx="12" cy="12" r="4.5" />
      </>
    ),
  },
  {
    id: 'hulp',
    label: 'Hulp',
    icoon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M9.5 9.3a2.6 2.6 0 0 1 5.1.8c0 1.7-2.6 2.2-2.6 3.9" />
        <path d="M12 17.2h.01" strokeWidth="2.4" />
      </>
    ),
  },
];

interface Props {
  actief: Screen;
  gaNaar: (s: Screen) => void;
}

export function BottomNav({ actief, gaNaar }: Props) {
  return (
    <nav
      aria-label="Hoofdnavigatie"
      className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 px-2"
    >
      <div className="flex items-center justify-around rounded-full border border-white/60 bg-white/75 p-1.5 shadow-[0_8px_32px_rgba(59,42,92,0.12),0_2px_8px_rgba(255,255,255,0.6)_inset] backdrop-blur-xl">
        {ITEMS.map((item) => {
          const isActief = actief === item.id;
          return (
            <button
              key={item.id}
              onClick={() => gaNaar(item.id)}
              aria-current={isActief ? 'page' : undefined}
              className={cn(
                'flex min-h-[46px] flex-1 flex-col items-center justify-center gap-0.5 rounded-full py-1.5 transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-digi-purple',
                isActief
                  ? 'bg-white/90 text-digi-purple font-extrabold shadow-sm'
                  : 'text-[#3B2A5C]/60 hover:text-[#3B2A5C] hover:bg-white/40',
              )}
            >
              <svg
                viewBox="0 0 24 24"
                className={cn('h-5 w-5 transition-transform duration-200', isActief && 'scale-110')}
                fill="none"
                stroke="currentColor"
                strokeWidth={isActief ? '2.4' : '2'}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {item.icoon}
              </svg>
              <span className={cn('text-[10px] font-bold tracking-tight', isActief ? 'opacity-100' : 'opacity-70')}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

