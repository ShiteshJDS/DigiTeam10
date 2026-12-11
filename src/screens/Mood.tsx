import { useState } from 'react';
import { DigiSprite } from '@/components/DigiSprite';
import { MOOD_THEMES } from '@/data/moodThemes';
import type { MoodId } from '@/data/moodThemes';
import { digiSprite } from '@/lib/assets';
import { cn } from '@/lib/utils';
import type { Profile, Screen } from '@/types';

interface Props {
  profile: Profile;
  gaNaar: (s: Screen) => void;
  startSuggestie?: (id: string) => void;
  mood?: MoodId;
  onMoodChange?: (m: MoodId) => void;
}

const MOOD_OPTIES: { id: MoodId; label: string; sprite: string }[] = [
  { id: 'blij', label: 'Blij', sprite: 'blij.png' },
  { id: 'nieuwsgierig', label: 'Nieuwsgierig', sprite: 'nieuwsgierig.png' },
  { id: 'rustig', label: 'Rustig', sprite: 'rustig.png' },
  { id: 'opgewonden', label: 'Opgewonden', sprite: 'opgewonden.png' },
  { id: 'verdrietig', label: 'Verdrietig', sprite: 'verdrietig.png' },
  { id: 'boos', label: 'Boos', sprite: 'boos.png' },
  { id: 'bang', label: 'Bang', sprite: 'bang.png' },
  { id: 'slaperig', label: 'Slaperig', sprite: 'slaperig.png' },
];

export function Mood({ gaNaar, mood = 'rustig', onMoodChange }: Props) {
  const [gekozen, setGekozen] = useState<MoodId | null>(null);
  const [hopTrigger, setHopTrigger] = useState(0);

  const actieveMood = gekozen || mood;
  const theme = MOOD_THEMES[actieveMood] || MOOD_THEMES.rustig;

  const kiesMood = (m: MoodId) => {
    setGekozen(m);
    setHopTrigger((prev) => prev + 1);
    onMoodChange?.(m);
  };

  return (
    <div
      className="flex h-full min-h-0 flex-1 flex-col justify-between overflow-y-auto px-5 pt-5"
      style={{ paddingBottom: 'calc(5.75rem + env(safe-area-inset-bottom))' }}
    >
      {/* Header met kleine Digi-preview */}
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#3B2A5C]">
            Hoe voel je je nu?
          </h1>
          <p className="mt-0.5 text-xs font-semibold text-[#3B2A5C]/75">
            Kies wat het dichtstbij ligt · geen goed of fout
          </p>
        </div>

        <div key={hopTrigger} className="shrink-0">
          <DigiSprite
            mood={actieveMood}
            bounce={gekozen !== null}
            float={gekozen === null}
            className="h-20 w-20 object-contain"
          />
        </div>
      </header>

      {/* 8 grote tegels in 2 kolommen met eigen mood-gradient */}
      <div className="my-4 grid grid-cols-2 gap-3">
        {MOOD_OPTIES.map((m) => {
          const mTheme = MOOD_THEMES[m.id];
          const isSelected = gekozen === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => kiesMood(m.id)}
              className={cn(
                'group relative flex min-h-[96px] flex-col items-center justify-center rounded-[28px] border p-3 text-center shadow-sm transition-all duration-200 active:scale-95',
                isSelected
                  ? 'scale-[1.02] border-white ring-2 ring-[#3B2A5C]/30 shadow-md'
                  : 'border-white/75 hover:-translate-y-0.5',
              )}
              style={{
                background: `linear-gradient(135deg, ${mTheme.bg1}CC 0%, ${mTheme.bg2}CC 55%, ${mTheme.bg3}CC 100%)`,
              }}
            >
              <img
                src={digiSprite(m.sprite)}
                alt={`Digi, voelt zich ${m.label.toLowerCase()}`}
                className="h-14 w-14 object-contain transition-transform duration-200 group-hover:scale-110"
              />
              <span className="mt-1 font-display text-sm font-extrabold text-[#3B2A5C]">
                {m.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Reactie van Digi + vervolgknoppen na keuze (of overslaan) */}
      <div className="flex flex-col gap-2.5">
        {gekozen ? (
          <>
            <div className="rounded-[28px] border border-white/80 bg-white/75 p-4 text-center shadow-sm backdrop-blur-md">
              <p className="text-sm font-bold leading-relaxed text-[#3B2A5C]">
                {theme.reactie}
              </p>
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => gaNaar('chat')}
                className="min-h-[48px] flex-1 rounded-full py-3 font-display text-sm font-extrabold text-white shadow-md transition-all hover:brightness-105 active:scale-95"
                style={{ backgroundColor: theme.accent }}
              >
                Praat erover
              </button>
              <button
                type="button"
                onClick={() => gaNaar('suggesties')}
                className="min-h-[48px] flex-1 rounded-full border border-white/80 bg-white/80 py-3 font-display text-sm font-extrabold text-[#3B2A5C] shadow-sm backdrop-blur-md transition-all hover:bg-white active:scale-95"
              >
                Iets doen
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => gaNaar('home')}
            className="mx-auto min-h-[44px] rounded-full border border-white/70 bg-white/60 px-5 py-2 text-xs font-bold text-[#3B2A5C]/75 backdrop-blur-md transition-colors hover:bg-white/80"
          >
            Overslaan
          </button>
        )}
      </div>
    </div>
  );
}