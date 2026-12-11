import { useState } from 'react';
import { DigiSprite } from '@/components/DigiSprite';
import { HOBBY_OPTIES } from '@/data/content';
import { digiSprite } from '@/lib/assets';
import { cn } from '@/lib/utils';
import type { Profile } from '@/types';

interface Props {
  profile: Profile;
  opslaan: (naam: string, hobbies: string[]) => void;
  wissen: () => void;
}

const ACCESSOIRES = [
  { id: 'geen', label: 'Geen accessoire', sprite: 'pose_neutraal.png', note: '' },
  { id: 'pet', label: 'Pet', sprite: 'pose_pet.png', note: '' },
  { id: 'koptelefoon', label: 'Koptelefoon', sprite: 'pose_koptelefoon.png', note: '' },
  { id: 'rugzak', label: 'Rugzak', sprite: 'pose_rugzak.png', note: '' },
  { id: 'sjaal', label: 'Sjaal', sprite: 'pose_neutraal.png', note: 'Binnenkort beschikbaar' },
  { id: 'kroon', label: 'Kroon', sprite: 'pose_blij2.png', note: 'Binnenkort beschikbaar' },
];

export function Profiel({ profile, opslaan, wissen }: Props) {
  const [bewerken, setBewerken] = useState(false);
  const [naam, setNaam] = useState(profile.naam);
  const [hobbies, setHobbies] = useState<string[]>(profile.hobbies);
  const [bevestigWis, setBevestigWis] = useState(false);

  const [accIndex, setAccIndex] = useState(() => {
    const saved = localStorage.getItem('digi_accessory');
    const idx = ACCESSOIRES.findIndex((a) => a.id === saved);
    return idx >= 0 ? idx : 0;
  });

  // Privacy-schakelaars & herinnering (standaard uit)
  const [bewaarNaam, setBewaarNaam] = useState(profile.heeftAccount);
  const [bewaarHobbies, setBewaarHobbies] = useState(profile.hobbies.length > 0);
  const [herinneringAan, setHerinneringAan] = useState(
    () => localStorage.getItem('digi_reminder_on') === 'true',
  );
  const [herinneringType, setHerinneringType] = useState<'ochtend' | 'avond'>('ochtend');
  const [herinneringTijd, setHerinneringTijd] = useState('08:30');

  // AI & ElevenLabs (Rachel) instellingen
  const [aiMode, setAiMode] = useState<'ollama' | 'gemini'>(
    () => (localStorage.getItem('digi_ai_mode') as 'ollama' | 'gemini') || 'ollama',
  );
  const [geminiKey, setGeminiKey] = useState(
    () => localStorage.getItem('gemini_api_key') || '',
  );
  const [elevenLabsKey, setElevenLabsKey] = useState(
    () => localStorage.getItem('elevenlabs_api_key') || '',
  );
  const [statusMelding, setStatusMelding] = useState<string | null>(null);

  const huidigAcc = ACCESSOIRES[accIndex];

  const toonStatus = (tekst: string) => {
    setStatusMelding(tekst);
    window.setTimeout(() => setStatusMelding(null), 2500);
  };

  const wisselAccessoire = (richting: -1 | 1) => {
    const nieuwIdx = (accIndex + richting + ACCESSOIRES.length) % ACCESSOIRES.length;
    setAccIndex(nieuwIdx);
    localStorage.setItem('digi_accessory', ACCESSOIRES[nieuwIdx].id);
  };

  const toggleHobby = (h: string) =>
    setHobbies((prev) => (prev.includes(h) ? prev.filter((x) => x !== h) : [...prev, h]));

  const slaGeminiOp = () => {
    const schoon = geminiKey.trim();
    if (schoon) {
      localStorage.setItem('gemini_api_key', schoon);
      toonStatus('Google Gemini API-key opgeslagen!');
    } else {
      localStorage.removeItem('gemini_api_key');
      toonStatus('Google Gemini API-key verwijderd.');
    }
  };

  const slaElevenLabsOp = () => {
    const schoon = elevenLabsKey.trim();
    if (schoon) {
      localStorage.setItem('elevenlabs_api_key', schoon);
      toonStatus('ElevenLabs API-key (Rachel stem) opgeslagen!');
    } else {
      localStorage.removeItem('elevenlabs_api_key');
      toonStatus('ElevenLabs API-key verwijderd.');
    }
  };

  return (
    <div
      className="flex h-full min-h-0 flex-1 flex-col overflow-y-auto px-5 pt-5"
      style={{ paddingBottom: 'calc(5.75rem + env(safe-area-inset-bottom))' }}
    >
      {statusMelding && (
        <div className="mb-3 rounded-2xl border border-emerald-200 bg-emerald-50/95 px-4 py-2.5 text-center text-xs font-extrabold text-emerald-900 shadow-sm">
          {statusMelding}
        </div>
      )}

      {/* Grote live Digi-preview met accessoire-kiezer */}
      <section className="flex flex-col items-center rounded-[28px] border border-white/80 bg-white/75 p-5 text-center shadow-sm backdrop-blur-md">
        <div className="flex w-full items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => wisselAccessoire(-1)}
            aria-label="Vorig accessoire"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/80 bg-white/85 text-lg font-extrabold text-[#3B2A5C] shadow-sm hover:bg-white active:scale-90"
          >
            ‹
          </button>

          <div className="flex flex-col items-center">
            <DigiSprite
              src={digiSprite(huidigAcc.sprite)}
              className="h-36 w-36 object-contain"
              float
            />
            <span className="mt-1 rounded-full bg-[#3B2A5C]/10 px-3 py-1 text-xs font-extrabold text-[#3B2A5C]">
              {huidigAcc.label}
            </span>
            {huidigAcc.note && (
              <span className="mt-0.5 text-[10px] font-semibold text-[#3B2A5C]/55">
                {huidigAcc.note}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => wisselAccessoire(1)}
            aria-label="Volgend accessoire"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/80 bg-white/85 text-lg font-extrabold text-[#3B2A5C] shadow-sm hover:bg-white active:scale-90"
          >
            ›
          </button>
        </div>

        <h1 className="mt-3 font-display text-xl font-extrabold text-[#3B2A5C]">
          {profile.heeftAccount ? `Hoi, ${profile.naam}!` : 'Anonieme modus'}
        </h1>
        <p className="mt-0.5 text-xs font-semibold text-[#3B2A5C]/70">
          Digitaal hulpmiddel · geen echt persoon
        </p>

        {!bewerken ? (
          <button
            type="button"
            onClick={() => {
              setNaam(profile.naam);
              setHobbies(profile.hobbies);
              setBewerken(true);
            }}
            className="mt-4 min-h-[44px] rounded-full bg-[#8B7CF6] px-6 py-2.5 text-xs font-extrabold text-white shadow-sm transition-all hover:brightness-105 active:scale-95"
          >
            {profile.heeftAccount ? 'Naam & hobby’s aanpassen' : 'Profiel instellen'}
          </button>
        ) : (
          <div className="mt-4 w-full text-left">
            <label htmlFor="profiel-naam" className="block text-xs font-bold text-[#3B2A5C]">
              Naam
            </label>
            <input
              id="profiel-naam"
              type="text"
              value={naam}
              onChange={(e) => setNaam(e.target.value)}
              maxLength={20}
              className="mt-1 min-h-[44px] w-full rounded-2xl border border-white/90 bg-white/90 px-3.5 py-2 text-sm font-semibold text-[#3B2A5C]"
            />
            <span className="mt-3 block text-xs font-bold text-[#3B2A5C]">Hobby’s</span>
            <div className="mt-1.5 flex max-h-28 flex-wrap gap-1.5 overflow-y-auto">
              {HOBBY_OPTIES.map((h) => {
                const aan = hobbies.includes(h);
                return (
                  <button
                    key={h}
                    type="button"
                    onClick={() => toggleHobby(h)}
                    className={cn(
                      'rounded-full px-3 py-1 text-xs font-bold',
                      aan ? 'bg-[#8B7CF6] text-white' : 'bg-white/80 text-[#3B2A5C]/75',
                    )}
                  >
                    {h}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  opslaan(naam || 'vriend', hobbies);
                  setBewaarNaam(true);
                  setBewerken(false);
                }}
                disabled={!naam.trim()}
                className="min-h-[44px] flex-1 rounded-full bg-[#8B7CF6] py-2 text-xs font-extrabold text-white disabled:opacity-40"
              >
                Opslaan
              </button>
              <button
                type="button"
                onClick={() => setBewerken(false)}
                className="min-h-[44px] flex-1 rounded-full bg-white/85 py-2 text-xs font-extrabold text-[#3B2A5C]"
              >
                Annuleren
              </button>
            </div>
          </div>
        )}
      </section>

      {/* AI Koppeling (Gemini API) & ElevenLabs Stem (Rachel) */}
      <section className="mt-4 rounded-[28px] border border-white/80 bg-white/75 p-5 shadow-sm backdrop-blur-md">
        <h2 className="font-display text-base font-extrabold text-[#3B2A5C]">
          AI & Stem instellingen
        </h2>
        <p className="mt-1 text-xs font-medium text-[#3B2A5C]/75">
          Koppel je eigen Google Gemini API-key en ElevenLabs API-key (stem: Rachel). Sleutels blijven lokaal op dit apparaat.
        </p>

        {/* AI Modus schakelaar */}
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={() => {
              setAiMode('ollama');
              localStorage.setItem('digi_ai_mode', 'ollama');
              toonStatus('AI-modus gezet op Lokaal (Ollama)');
            }}
            className={cn(
              'min-h-[40px] flex-1 rounded-full text-xs font-extrabold transition-all',
              aiMode === 'ollama'
                ? 'bg-[#8B7CF6] text-white shadow-sm'
                : 'bg-white/80 text-[#3B2A5C] hover:bg-white',
            )}
          >
            Lokaal (Ollama)
          </button>
          <button
            type="button"
            onClick={() => {
              setAiMode('gemini');
              localStorage.setItem('digi_ai_mode', 'gemini');
              toonStatus('AI-modus gezet op Google Gemini API');
            }}
            className={cn(
              'min-h-[40px] flex-1 rounded-full text-xs font-extrabold transition-all',
              aiMode === 'gemini'
                ? 'bg-[#8B7CF6] text-white shadow-sm'
                : 'bg-white/80 text-[#3B2A5C] hover:bg-white',
            )}
          >
            Google Gemini API
          </button>
        </div>

        {/* Google Gemini API-key veld */}
        <div className="mt-3.5">
          <label htmlFor="gemini-key-input" className="block text-xs font-bold text-[#3B2A5C]">
            Google Gemini API-key
          </label>
          <div className="mt-1 flex gap-2">
            <input
              id="gemini-key-input"
              type="password"
              placeholder="AIzaSy..."
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              className="min-h-[44px] min-w-0 flex-1 rounded-2xl border border-white/90 bg-white/90 px-3.5 py-2 text-xs font-semibold text-[#3B2A5C] placeholder:text-[#3B2A5C]/40 focus:outline-none"
            />
            <button
              type="button"
              onClick={slaGeminiOp}
              className="min-h-[44px] shrink-0 rounded-full bg-[#8B7CF6] px-4 py-2 text-xs font-extrabold text-white shadow-sm active:scale-95"
            >
              Opslaan
            </button>
          </div>
        </div>

        {/* ElevenLabs API-key veld (Rachel) */}
        <div className="mt-3.5">
          <label htmlFor="elevenlabs-key-input" className="block text-xs font-bold text-[#3B2A5C]">
            ElevenLabs API-key (stem: Rachel)
          </label>
          <div className="mt-1 flex gap-2">
            <input
              id="elevenlabs-key-input"
              type="password"
              placeholder="sk_..."
              value={elevenLabsKey}
              onChange={(e) => setElevenLabsKey(e.target.value)}
              className="min-h-[44px] min-w-0 flex-1 rounded-2xl border border-white/90 bg-white/90 px-3.5 py-2 text-xs font-semibold text-[#3B2A5C] placeholder:text-[#3B2A5C]/40 focus:outline-none"
            />
            <button
              type="button"
              onClick={slaElevenLabsOp}
              className="min-h-[44px] shrink-0 rounded-full bg-[#8B7CF6] px-4 py-2 text-xs font-extrabold text-white shadow-sm active:scale-95"
            >
              Opslaan
            </button>
          </div>
        </div>
      </section>

      {/* Privacy in jip-en-janneketaal */}
      <section className="mt-4 rounded-[28px] border border-white/80 bg-white/75 p-5 shadow-sm backdrop-blur-md">
        <h2 className="font-display text-base font-extrabold text-[#3B2A5C]">
          Wat bewaart Digi?
        </h2>
        <p className="mt-1 text-xs font-semibold leading-relaxed text-[#3B2A5C]/80">
          Alles blijft op jouw telefoon. Er gaat niets naar een bedrijf of school, en jij bepaalt
          zelf wat Digi onthoudt.
        </p>

        <div className="mt-3.5 space-y-2.5">
          <label className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-2xl bg-white/70 px-3.5 py-2">
            <span className="text-xs font-bold text-[#3B2A5C]">Mijn naam onthouden</span>
            <input
              type="checkbox"
              checked={bewaarNaam}
              onChange={(e) => {
                setBewaarNaam(e.target.checked);
                if (!e.target.checked) wissen();
              }}
              className="h-5 w-5 accent-[#8B7CF6]"
            />
          </label>

          <label className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-2xl bg-white/70 px-3.5 py-2">
            <span className="text-xs font-bold text-[#3B2A5C]">Mijn hobby’s onthouden</span>
            <input
              type="checkbox"
              checked={bewaarHobbies}
              onChange={(e) => {
                setBewaarHobbies(e.target.checked);
                if (!e.target.checked && profile.heeftAccount) opslaan(profile.naam, []);
              }}
              className="h-5 w-5 accent-[#8B7CF6]"
            />
          </label>
        </div>

        {/* Wis alles met bevestiging */}
        <div className="mt-4">
          {bevestigWis ? (
            <div className="rounded-2xl border border-rose-200 bg-white/90 p-3.5">
              <p className="text-xs font-bold text-[#3B2A5C]">
                Weet je het zeker? Alle opgeslagen gegevens op dit apparaat worden gewist.
              </p>
              <div className="mt-2.5 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    wissen();
                    setBewaarNaam(false);
                    setBewaarHobbies(false);
                    setBevestigWis(false);
                  }}
                  className="min-h-[44px] flex-1 rounded-full bg-rose-500 py-2 text-xs font-extrabold text-white"
                >
                  Ja, wis alles
                </button>
                <button
                  type="button"
                  onClick={() => setBevestigWis(false)}
                  className="min-h-[44px] flex-1 rounded-full bg-[#3B2A5C]/10 py-2 text-xs font-extrabold text-[#3B2A5C]"
                >
                  Toch niet
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setBevestigWis(true)}
              className="min-h-[44px] w-full rounded-full border border-white/80 bg-white/85 py-2.5 text-xs font-extrabold text-[#3B2A5C] hover:bg-white"
            >
              Wis alles
            </button>
          )}
        </div>
      </section>

      {/* Herinnering (mock-up, standaard uit) */}
      <section className="mt-4 rounded-[28px] border border-white/80 bg-white/75 p-5 shadow-sm backdrop-blur-md">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-extrabold text-[#3B2A5C]">
              Rustige check-in (optioneel)
            </h2>
            <p className="text-xs font-medium text-[#3B2A5C]/70">
              Standaard uit · geen verplichte meldingen
            </p>
          </div>
          <input
            type="checkbox"
            checked={herinneringAan}
            onChange={(e) => {
              setHerinneringAan(e.target.checked);
              localStorage.setItem('digi_reminder_on', String(e.target.checked));
            }}
            aria-label="Check-in herinnering aan of uit"
            className="h-5 w-5 accent-[#8B7CF6]"
          />
        </div>

        {herinneringAan && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setHerinneringType('ochtend')}
              className={cn(
                'min-h-[40px] rounded-full px-3.5 py-1.5 text-xs font-bold',
                herinneringType === 'ochtend'
                  ? 'bg-[#8B7CF6] text-white'
                  : 'bg-white/80 text-[#3B2A5C]',
              )}
            >
              Goedemorgen
            </button>
            <button
              type="button"
              onClick={() => setHerinneringType('avond')}
              className={cn(
                'min-h-[40px] rounded-full px-3.5 py-1.5 text-xs font-bold',
                herinneringType === 'avond'
                  ? 'bg-[#8B7CF6] text-white'
                  : 'bg-white/80 text-[#3B2A5C]',
              )}
            >
              Slaap lekker
            </button>
            <input
              type="time"
              value={herinneringTijd}
              onChange={(e) => setHerinneringTijd(e.target.value)}
              className="min-h-[40px] rounded-full border border-white/80 bg-white/90 px-3 py-1 text-xs font-bold text-[#3B2A5C]"
            />
          </div>
        )}
      </section>
    </div>
  );
}