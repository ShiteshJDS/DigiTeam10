import { DigiSprite } from '@/components/DigiSprite';
import { ActivityIcon } from '@/components/ActivityIcon';
import { getActivitiesForMood } from '@/data/activities';
import { MOOD_THEMES } from '@/data/moodThemes';
import type { MoodId } from '@/data/moodThemes';
import { digiSprite } from '@/lib/assets';
import type { Profile, Screen } from '@/types';

export const DIGI_NAME = 'Digi';
export const TAGLINE = 'Jouw digitale maatje';

interface Props {
  profile: Profile;
  gaNaar: (s: Screen) => void;
  startSuggestie: (id: string) => void;
  mood?: MoodId;
}

function begroeting(mood: MoodId): string {
  const uur = new Date().getHours();
  if (mood === 'slaperig' || uur < 6) return 'Nog wakker? Doe maar lekker rustig aan.';
  if (uur < 12) return 'Goedemorgen! Fijn dat je er bent.';
  if (uur < 18) return 'Hoi, fijn dat je er bent.';
  return 'Goedenavond! Hoe was je dag tot nu toe?';
}

export function Home({ profile, gaNaar, startSuggestie, mood = 'rustig' }: Props) {
  const theme = MOOD_THEMES[mood] || MOOD_THEMES.rustig;
  const moodActiviteiten = getActivitiesForMood(mood);
  const tip = moodActiviteiten[0];
  const naam = profile.heeftAccount && profile.naam ? `, ${profile.naam}` : '';

  return (
    <div
      className="flex h-full min-h-0 flex-1 flex-col justify-between overflow-y-auto px-5 pt-5"
      style={{ paddingBottom: 'calc(5.75rem + env(safe-area-inset-bottom))' }}
    >
      {/* Transparante header */}
      <header className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-display text-xl font-extrabold tracking-tight text-[#3B2A5C]">
              {DIGI_NAME}
            </span>
            <span className="rounded-full border border-white/70 bg-white/60 px-2.5 py-0.5 text-[11px] font-bold text-[#3B2A5C]/80 backdrop-blur-sm">
              {TAGLINE}
            </span>
          </div>
          <p className="mt-0.5 text-[11px] font-semibold text-[#3B2A5C]/65">
            Digitaal hulpmiddel · geen echt persoon
          </p>
        </div>

        <button
          type="button"
          onClick={() => gaNaar('profiel')}
          aria-label="Naar je profiel en accessoires"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/80 bg-white/70 p-1.5 shadow-sm backdrop-blur-md transition-transform duration-150 hover:scale-105 active:scale-95"
        >
          <img
            src={digiSprite('pose_neutraal.png')}
            alt=""
            className="h-full w-full object-contain"
          />
        </button>
      </header>

      {/* Standaard paarse Digi (`pose_neutraal.png`) + warme begroeting */}
      <section className="my-2 flex flex-col items-center text-center">
        <div className="relative flex h-44 w-44 items-center justify-center sm:h-48 sm:w-48">
          <DigiSprite
            src={digiSprite('pose_neutraal.png')}
            float
            className="h-full w-full object-contain"
          />
        </div>
        <h1 className="mt-1 max-w-xs font-display text-2xl font-extrabold leading-tight text-[#3B2A5C]">
          Hoi{naam}!
        </h1>
        <p className="mt-1 max-w-xs text-sm font-semibold text-[#3B2A5C]/80">
          {begroeting(mood)}
        </p>
      </section>

      {/* Twee grote glazen hoofdacties + één voorgestelde activiteit */}
      <div className="flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => gaNaar('mood')}
            className="group flex min-h-[116px] flex-col justify-between rounded-[28px] border border-white/80 bg-white/75 p-4 text-left shadow-[0_8px_24px_rgba(59,42,92,0.08)] backdrop-blur-md transition-all duration-150 hover:-translate-y-0.5 hover:bg-white/85 active:scale-95"
          >
            <div
              className="flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-sm"
              style={{ backgroundColor: theme.accent }}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M8 14s1.5 2 4 2 4-2 4-2" />
                <line x1="9" y1="9" x2="9.01" y2="9" />
                <line x1="15" y1="9" x2="15.01" y2="9" />
              </svg>
            </div>
            <div className="mt-3">
              <span className="block font-display text-base font-extrabold text-[#3B2A5C]">
                Hoe voel je je?
              </span>
              <span className="mt-0.5 block text-xs font-semibold text-[#3B2A5C]/65">
                Kies je stemming
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => gaNaar('chat')}
            className="group flex min-h-[116px] flex-col justify-between rounded-[28px] border border-white/80 bg-white/75 p-4 text-left shadow-[0_8px_24px_rgba(59,42,92,0.08)] backdrop-blur-md transition-all duration-150 hover:-translate-y-0.5 hover:bg-white/85 active:scale-95"
          >
            <div
              className="flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-sm"
              style={{ backgroundColor: theme.accent }}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <div className="mt-3">
              <span className="block font-display text-base font-extrabold text-[#3B2A5C]">
                Praat met {DIGI_NAME}
              </span>
              <span className="mt-0.5 block text-xs font-semibold text-[#3B2A5C]/65">
                Even kletsen of delen
              </span>
            </div>
          </button>
        </div>

        {/* Eén voorgestelde offline activiteit passend bij de huidige mood */}
        {tip && (
          <button
            type="button"
            onClick={() => startSuggestie(tip.id)}
            className="flex min-h-[76px] w-full items-center gap-3.5 rounded-[28px] border border-white/80 bg-white/75 p-4 text-left shadow-[0_8px_24px_rgba(59,42,92,0.08)] backdrop-blur-md transition-all duration-150 hover:-translate-y-0.5 hover:bg-white/85 active:scale-98"
          >
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
              style={{ backgroundColor: theme.accent }}
            >
              <ActivityIcon naam={tip.icoon} className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[#3B2A5C]/60">
                Ideetje voor nu · ± {tip.minuten} min
              </span>
              <span className="block truncate font-display text-base font-bold text-[#3B2A5C]">
                {tip.titel}
              </span>
            </div>
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 shrink-0 text-[#3B2A5C]/50"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m9 6 6 6-6 6" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}