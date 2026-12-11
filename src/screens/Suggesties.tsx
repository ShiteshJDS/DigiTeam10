import { useMemo, useState } from 'react';
import { ActivityIcon } from '@/components/ActivityIcon';
import { DigiSprite } from '@/components/DigiSprite';
import { ACTIVITIES, getActivitiesForMood } from '@/data/activities';
import { MOOD_THEMES } from '@/data/moodThemes';
import type { MoodId } from '@/data/moodThemes';
import { digiSprite } from '@/lib/assets';
import type { Profile } from '@/types';

interface Props {
  profile: Profile;
  actiefId: string | null;
  setActiefId: (id: string | null) => void;
  mood?: MoodId;
}

export function Suggesties({ actiefId, setActiefId, mood = 'rustig' }: Props) {
  const [pauzeScherm, setPauzeScherm] = useState<boolean>(Boolean(actiefId));
  const theme = MOOD_THEMES[mood] || MOOD_THEMES.rustig;

  const moodActiviteiten = useMemo(() => getActivitiesForMood(mood), [mood]);
  const hoofdSuggestie = moodActiviteiten[0] || ACTIVITIES[0];
  const andereIdeeen = useMemo(
    () => ACTIVITIES.filter((a) => a.id !== hoofdSuggestie.id),
    [hoofdSuggestie.id],
  );

  const gekozenActiviteit = useMemo(
    () => ACTIVITIES.find((a) => a.id === actiefId) || hoofdSuggestie,
    [actiefId, hoofdSuggestie],
  );

  const startActiviteit = (id: string) => {
    setActiefId(id);
    setPauzeScherm(true);
  };

  const terugNaarLijst = () => {
    setActiefId(null);
    setPauzeScherm(false);
  };

  // Rustig scherm: "Leg je telefoon even weg, ik ben er straks weer" (Digi zwaait)
  if (pauzeScherm) {
    return (
      <div
        className="flex h-full min-h-0 flex-1 flex-col items-center justify-center px-6 text-center"
        style={{ paddingBottom: 'calc(5.75rem + env(safe-area-inset-bottom))' }}
      >
        <div className="w-full max-w-sm rounded-[28px] border border-white/80 bg-white/75 p-7 shadow-[0_12px_36px_rgba(59,42,92,0.10)] backdrop-blur-md">
          <DigiSprite
            src={digiSprite('pose_zwaai.png')}
            className="mx-auto h-40 w-40 object-contain"
            float
          />
          <span
            className="mt-3 inline-block rounded-full px-3.5 py-1 text-xs font-extrabold text-white"
            style={{ backgroundColor: theme.accent }}
          >
            {gekozenActiviteit.titel} · ± {gekozenActiviteit.minuten} min
          </span>
          <h1 className="mt-4 font-display text-2xl font-extrabold leading-snug text-[#3B2A5C]">
            Leg je telefoon even weg, ik ben er straks weer
          </h1>
          <p className="mt-2.5 text-sm font-medium leading-relaxed text-[#3B2A5C]/80">
            {gekozenActiviteit.beschrijving}
          </p>

          <button
            type="button"
            onClick={terugNaarLijst}
            className="mt-7 min-h-[48px] w-full rounded-full border border-white/80 bg-white/85 px-6 py-3 font-display text-base font-extrabold text-[#3B2A5C] shadow-sm transition-all hover:bg-white active:scale-95"
          >
            Ik ben weer terug
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex h-full min-h-0 flex-1 flex-col justify-between overflow-y-auto px-5 pt-5"
      style={{ paddingBottom: 'calc(5.75rem + env(safe-area-inset-bottom))' }}
    >
      {/* Header met kleine Digi */}
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#3B2A5C]">
            Even iets doen
          </h1>
          <p className="mt-0.5 text-xs font-semibold text-[#3B2A5C]/75">
            Offline ideeën passend bij hoe je je voelt
          </p>
        </div>
        <DigiSprite mood={mood} float className="h-16 w-16 shrink-0 object-contain" />
      </header>

      {/* Grote suggestiekaart bovenaan voor de huidige mood */}
      <section className="mt-4 rounded-[28px] border border-white/85 bg-white/75 p-5 shadow-[0_10px_30px_rgba(59,42,92,0.10)] backdrop-blur-md">
        <div className="flex items-center justify-between">
          <span
            className="rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white"
            style={{ backgroundColor: theme.accent }}
          >
            Past bij jouw mood · {theme.label}
          </span>
          <span className="text-xs font-bold text-[#3B2A5C]/65">
            ± {hoofdSuggestie.minuten} min
          </span>
        </div>

        <div className="mt-4 flex items-start gap-3.5">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
            style={{ backgroundColor: theme.accent }}
          >
            <ActivityIcon naam={hoofdSuggestie.icoon} className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-display text-xl font-extrabold text-[#3B2A5C]">
              {hoofdSuggestie.titel}
            </h2>
            <p className="mt-1 text-sm font-medium leading-relaxed text-[#3B2A5C]/80">
              {hoofdSuggestie.beschrijving}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => startActiviteit(hoofdSuggestie.id)}
          className="mt-5 min-h-[48px] w-full rounded-full py-3 font-display text-base font-extrabold text-white shadow-md transition-all hover:brightness-105 active:scale-95"
          style={{ backgroundColor: theme.accent }}
        >
          Ik ga dit doen
        </button>
      </section>

      {/* Horizontaal swipebare kaarten: Andere ideeën */}
      <section className="mt-5">
        <h2 className="font-display text-base font-extrabold text-[#3B2A5C]">
          Andere ideeën
        </h2>
        <div className="scrollbar-none -mx-5 mt-2.5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2">
          {andereIdeeen.map((item) => (
            <article
              key={item.id}
              className="flex w-64 shrink-0 snap-start flex-col justify-between rounded-[28px] border border-white/80 bg-white/75 p-4 shadow-sm backdrop-blur-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#3B2A5C]/10 text-[#3B2A5C]">
                    <ActivityIcon naam={item.icoon} className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-bold text-[#3B2A5C]/60">
                    ± {item.minuten} min
                  </span>
                </div>
                <h3 className="mt-3 font-display text-base font-extrabold text-[#3B2A5C]">
                  {item.titel}
                </h3>
                <p className="mt-1 text-xs font-medium leading-relaxed text-[#3B2A5C]/75">
                  {item.beschrijving}
                </p>
              </div>

              <button
                type="button"
                onClick={() => startActiviteit(item.id)}
                className="mt-4 min-h-[44px] w-full rounded-full border border-white/80 bg-white/85 py-2 text-xs font-extrabold text-[#3B2A5C] transition-colors hover:bg-white active:scale-95"
              >
                Ik ga dit doen
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}