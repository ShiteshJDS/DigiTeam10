import { useState, useEffect } from 'react';
import { DigiSprite } from '@/components/DigiSprite';
import { digiSprite } from '@/lib/assets';
import { HOBBY_OPTIES } from '@/data/content';
import { cn } from '@/lib/utils';

interface Props {
  klaar: (naam: string, hobbies: string[], metAccount: boolean) => void;
}

type Stap = 'welkom' | 'keuze' | 'profiel';

export function Onboarding({ klaar }: Props) {
  const [stap, setStap] = useState<Stap>('welkom');
  const [naam, setNaam] = useState('');
  const [hobbies, setHobbies] = useState<string[]>([]);
  const [isSlaperig, setIsSlaperig] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsSlaperig(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleAnoniem = () => {
    localStorage.setItem('digi_onboarded', 'true');
    klaar('', [], false);
  };

  const handleMetProfiel = () => {
    localStorage.setItem('digi_onboarded', 'true');
    klaar(naam.trim() || 'vriend', hobbies, true);
  };

  const toggleHobby = (h: string) =>
    setHobbies((prev) => (prev.includes(h) ? prev.filter((x) => x !== h) : [...prev, h]));

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-4 py-8">
      <div className="relative w-full max-w-md overflow-hidden rounded-[28px] border border-white/80 bg-white/75 p-7 shadow-[0_12px_40px_rgba(59,42,92,0.12)] backdrop-blur-md">

        {stap === 'welkom' && (
          <div className="flex flex-col items-center text-center">
            <button
              type="button"
              onClick={() => setIsSlaperig(false)}
              className="cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95"
              title="Tik op Digi"
            >
              <DigiSprite
                src={digiSprite(isSlaperig ? 'slaperig.png' : 'blij.png')}
                className="h-44 w-44"
                bounce={!isSlaperig}
              />
            </button>
            <h1 className="mt-4 font-display text-3xl font-extrabold text-[#3B2A5C]">Hoi, ik ben Digi!</h1>
            <p className="mt-3 text-base font-medium leading-relaxed text-[#3B2A5C]/85">
              Ik ben een digitaal hulpmiddel, geen echt persoon. Ik denk graag met je mee en help je om even stil te staan bij hoe het met je gaat.
            </p>
            <button
              type="button"
              onClick={() => setStap('keuze')}
              className="mt-8 min-h-[48px] w-full rounded-full bg-[var(--accent,#8B7CF6)] px-6 py-3.5 font-display text-base font-bold text-white shadow-md transition-all hover:brightness-105 active:scale-95"
            >
              Verder
            </button>
          </div>
        )}

        {stap === 'keuze' && (
          <div className="flex flex-col items-center text-center">
            <DigiSprite src={digiSprite('blij.png')} className="h-32 w-32" float />
            <h2 className="mt-3 font-display text-2xl font-extrabold text-[#3B2A5C]">
              Hoe wil je starten?
            </h2>
            <p className="mt-1.5 text-sm font-medium text-[#3B2A5C]/75">
              Digitaal hulpmiddel · geen echt persoon
            </p>

            <div className="mt-6 flex w-full flex-col gap-3.5">
              <button
                type="button"
                onClick={handleAnoniem}
                className="min-h-[48px] w-full rounded-2xl border border-white/80 bg-white/85 p-4 text-left shadow-sm transition-all hover:bg-white active:scale-98"
              >
                <span className="block font-display text-lg font-bold text-[#3B2A5C]">Anoniem</span>
                <span className="mt-0.5 block text-sm text-[#3B2A5C]/75">
                  Direct starten zonder gegevens op te slaan.
                </span>
              </button>

              <button
                type="button"
                onClick={() => setStap('profiel')}
                className="min-h-[48px] w-full rounded-2xl border border-white/80 bg-white/85 p-4 text-left shadow-sm transition-all hover:bg-white active:scale-98"
              >
                <span className="block font-display text-lg font-bold text-[#3B2A5C]">Met profiel</span>
                <span className="mt-0.5 block text-sm text-[#3B2A5C]/75">
                  Kies je naam en hobby's (blijft lokaal op jouw telefoon).
                </span>
              </button>
            </div>
          </div>
        )}

        {stap === 'profiel' && (
          <div className="flex flex-col text-left">
            <div className="mx-auto">
              <DigiSprite src={digiSprite('nieuwsgierig.png')} className="h-24 w-24" />
            </div>
            <h2 className="mt-2 text-center font-display text-2xl font-extrabold text-[#3B2A5C]">
              Maak je profiel
            </h2>

            <label htmlFor="naam" className="mt-5 block text-sm font-bold text-[#3B2A5C]">
              Hoe mag Digi je noemen?
            </label>
            <input
              id="naam"
              type="text"
              value={naam}
              onChange={(e) => setNaam(e.target.value)}
              placeholder="Bijv. Alex"
              maxLength={20}
              className="mt-1.5 min-h-[44px] w-full rounded-2xl border border-white/90 bg-white/90 px-4 py-3 text-base font-semibold text-[#3B2A5C] placeholder:text-[#3B2A5C]/40 focus:outline-none focus:ring-2 focus:ring-[var(--accent,#8B7CF6)]"
            />

            <span className="mt-5 block text-sm font-bold text-[#3B2A5C]">
              Waar word je blij van? <span className="font-normal text-[#3B2A5C]/60">(optioneel)</span>
            </span>
            <div className="mt-2 flex max-h-36 flex-wrap gap-2 overflow-y-auto pr-1">
              {HOBBY_OPTIES.map((h) => {
                const aan = hobbies.includes(h);
                return (
                  <button
                    key={h}
                    type="button"
                    onClick={() => toggleHobby(h)}
                    aria-pressed={aan}
                    className={cn(
                      'min-h-[36px] rounded-full px-3.5 py-1.5 text-sm font-bold transition-colors',
                      aan
                        ? 'bg-[var(--accent,#8B7CF6)] text-white shadow-sm'
                        : 'border border-white/80 bg-white/75 text-[#3B2A5C]/80 hover:bg-white',
                    )}
                  >
                    {h}
                  </button>
                );
              })}
            </div>

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                onClick={() => setStap('keuze')}
                className="min-h-[48px] rounded-full border border-white/80 bg-white/80 px-5 py-3 font-display text-base font-bold text-[#3B2A5C]/80 hover:bg-white"
              >
                Terug
              </button>
              <button
                type="button"
                onClick={handleMetProfiel}
                className="min-h-[48px] flex-1 rounded-full bg-[var(--accent,#8B7CF6)] py-3 font-display text-base font-bold text-white shadow-md transition-all hover:brightness-105 active:scale-95"
              >
                Starten
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}