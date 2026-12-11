import { useState, useEffect, useRef } from 'react';
import { DigiSprite } from '@/components/DigiSprite';
import { digiSprite } from '@/lib/assets';
import { HOBBY_OPTIES } from '@/data/content';
import { cn } from '@/lib/utils';
import { generateSpeech } from '@/services/elevenlabs';

interface Props {
  klaar: (naam: string, hobbies: string[], metAccount: boolean) => void;
}

type Stap = 'welkom' | 'keuze' | 'profiel';

export function Onboarding({ klaar }: Props) {
  const [stap, setStap] = useState<Stap>('welkom');
  const [naam, setNaam] = useState('');
  const [hobbies, setHobbies] = useState<string[]>([]);
  const [isSlaperig, setIsSlaperig] = useState(true);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsSlaperig(false), 1500);
    return () => {
      clearTimeout(timer);
      stopAudio();
    };
  }, []);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsLoadingAudio(false);
  };

  const spreekTekst = async (tekst: string) => {
    if (isSpeaking || isLoadingAudio) {
      stopAudio();
      return;
    }

    const heeftElevenLabs = Boolean(
      localStorage.getItem('elevenlabs_api_key') || import.meta.env.VITE_ELEVENLABS_API_KEY,
    );

    if (heeftElevenLabs) {
      try {
        setIsLoadingAudio(true);
        const url = await generateSpeech(tekst);
        audioUrlRef.current = url;
        const audio = new Audio(url);
        audioRef.current = audio;

        audio.onplay = () => {
          setIsLoadingAudio(false);
          setIsSpeaking(true);
        };
        audio.onended = () => stopAudio();
        audio.onerror = () => {
          stopAudio();
          browserFallback(tekst);
        };

        await audio.play();
        return;
      } catch {
        stopAudio();
      }
    }

    browserFallback(tekst);
  };

  const browserFallback = (tekst: string) => {
    if (!('speechSynthesis' in window)) return;
    const utter = new SpeechSynthesisUtterance(tekst);
    utter.lang = 'nl-NL';
    utter.onstart = () => setIsSpeaking(true);
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utter);
  };

  const wisselStap = (volgende: Stap) => {
    stopAudio();
    setStap(volgende);
  };

  const handleAnoniem = () => {
    stopAudio();
    localStorage.setItem('digi_onboarded', 'true');
    klaar('', [], false);
  };

  const handleMetProfiel = () => {
    stopAudio();
    localStorage.setItem('digi_onboarded', 'true');
    klaar(naam.trim() || 'vriend', hobbies, true);
  };

  const toggleHobby = (h: string) =>
    setHobbies((prev) => (prev.includes(h) ? prev.filter((x) => x !== h) : [...prev, h]));

  const welkomTekst =
    'Hoi, ik ben Digi! Ik ben een digitaal hulpmiddel, geen echt persoon. Ik denk graag met je mee en help je om even stil te staan bij hoe het met je gaat.';
  const keuzeTekst =
    'Hoe wil je starten? Je kunt anoniem direct starten zonder gegevens op te slaan, of met een profiel zodat ik je naam en hobby’s lokaal onthoud.';
  const profielTekst =
    'Maak je profiel. Hoe mag Digi je noemen, en waar word je blij van?';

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
                speaking={isSpeaking}
                bounce={!isSlaperig || isSpeaking}
              />
            </button>
            <h1 className="mt-4 font-display text-3xl font-extrabold text-[#3B2A5C]">
              Hoi, ik ben Digi!
            </h1>
            <p className="mt-3 text-base font-medium leading-relaxed text-[#3B2A5C]/85">
              Ik ben een digitaal hulpmiddel, geen echt persoon. Ik denk graag met je mee en help je om even stil te staan bij hoe het met je gaat.
            </p>

            <button
              type="button"
              onClick={() => spreekTekst(welkomTekst)}
              className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/85 bg-white/90 px-4 py-1.5 text-xs font-extrabold text-[#3B2A5C] shadow-xs transition-all hover:bg-white active:scale-95"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
              <span>{isLoadingAudio ? 'Laden…' : isSpeaking ? 'Stop' : 'Luister naar Digi'}</span>
            </button>

            <button
              type="button"
              onClick={() => wisselStap('keuze')}
              className="mt-6 min-h-[48px] w-full rounded-full bg-[#8B7CF6] px-6 py-3.5 font-display text-base font-bold text-white shadow-md transition-all hover:brightness-105 active:scale-95"
            >
              Verder
            </button>
          </div>
        )}

        {stap === 'keuze' && (
          <div className="flex flex-col items-center text-center">
            <DigiSprite
              src={digiSprite('blij.png')}
              className="h-32 w-32"
              speaking={isSpeaking}
              float={!isSpeaking}
              bounce={isSpeaking}
            />
            <h2 className="mt-3 font-display text-2xl font-extrabold text-[#3B2A5C]">
              Hoe wil je starten?
            </h2>
            <p className="mt-1.5 text-sm font-medium text-[#3B2A5C]/75">
              Digitaal hulpmiddel · geen echt persoon
            </p>

            <button
              type="button"
              onClick={() => spreekTekst(keuzeTekst)}
              className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/85 bg-white/90 px-4 py-1.5 text-xs font-extrabold text-[#3B2A5C] shadow-xs transition-all hover:bg-white active:scale-95"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
              <span>{isLoadingAudio ? 'Laden…' : isSpeaking ? 'Stop' : 'Luister naar Digi'}</span>
            </button>

            <div className="mt-5 flex w-full flex-col gap-3.5">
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
                onClick={() => wisselStap('profiel')}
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
            <div className="mx-auto flex flex-col items-center">
              <DigiSprite
                src={digiSprite('nieuwsgierig.png')}
                className="h-24 w-24"
                speaking={isSpeaking}
                bounce={isSpeaking}
              />
              <button
                type="button"
                onClick={() => spreekTekst(profielTekst)}
                className="mt-2 inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/85 bg-white/90 px-3.5 py-1 text-xs font-extrabold text-[#3B2A5C] shadow-xs"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                </svg>
                <span>{isLoadingAudio ? 'Laden…' : isSpeaking ? 'Stop' : 'Luister'}</span>
              </button>
            </div>
            <h2 className="mt-2 text-center font-display text-2xl font-extrabold text-[#3B2A5C]">
              Maak je profiel
            </h2>

            <label htmlFor="naam" className="mt-4 block text-sm font-bold text-[#3B2A5C]">
              Hoe mag Digi je noemen?
            </label>
            <input
              id="naam"
              type="text"
              value={naam}
              onChange={(e) => setNaam(e.target.value)}
              placeholder="Bijv. Alex"
              maxLength={20}
              className="mt-1.5 min-h-[44px] w-full rounded-2xl border border-white/90 bg-white/90 px-4 py-3 text-base font-semibold text-[#3B2A5C] placeholder:text-[#3B2A5C]/40 focus:outline-none focus:ring-2 focus:ring-[#8B7CF6]"
            />

            <span className="mt-4 block text-sm font-bold text-[#3B2A5C]">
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
                        ? 'bg-[#8B7CF6] text-white shadow-sm'
                        : 'border border-white/80 bg-white/75 text-[#3B2A5C]/80 hover:bg-white',
                    )}
                  >
                    {h}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => wisselStap('keuze')}
                className="min-h-[48px] rounded-full border border-white/80 bg-white/80 px-5 py-3 font-display text-base font-bold text-[#3B2A5C]/80 hover:bg-white"
              >
                Terug
              </button>
              <button
                type="button"
                onClick={handleMetProfiel}
                className="min-h-[48px] flex-1 rounded-full bg-[#8B7CF6] py-3 font-display text-base font-bold text-white shadow-md transition-all hover:brightness-105 active:scale-95"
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