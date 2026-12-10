import { useEffect, useRef, useState } from 'react';
import { DigiSprite } from '@/components/DigiSprite';
import { OPENING, TRANSPARANTIE_HERINNERING } from '@/data/content';
import { MOOD_THEMES } from '@/data/moodThemes';
import type { MoodId } from '@/data/moodThemes';
import { cn } from '@/lib/utils';
import type { ChatMessage, Screen } from '@/types';

const API_URL = import.meta.env.VITE_API_URL;

const MOOD_LIST: MoodId[] = [
  'blij',
  'nieuwsgierig',
  'rustig',
  'opgewonden',
  'verdrietig',
  'boos',
  'bang',
  'slaperig',
];

const MOOD_COLORS: Record<MoodId, string> = {
  blij: '#FF6FA5',
  nieuwsgierig: '#5B8CFF',
  rustig: '#8B7CF6',
  opgewonden: '#FF4D8D',
  verdrietig: '#6C7FB8',
  boos: '#D84B5F',
  bang: '#C7B8FF',
  slaperig: '#B9A7FF',
};

interface Props {
  gaNaar: (s: Screen) => void;
  mood?: MoodId;
  onMoodChange?: (m: MoodId) => void;
}

export function Chat({ gaNaar, mood: parentMood, onMoodChange }: Props) {
  const [currentMood, setCurrentMood] = useState<MoodId>(parentMood || 'rustig');
  const [berichten, setBerichten] = useState<ChatMessage[]>([
    { van: 'digi', tekst: OPENING.tekst },
  ]);
  const [chips, setChips] = useState<string[]>(OPENING.chips);
  const [invoer, setInvoer] = useState('');
  const [crisis, setCrisis] = useState(false);
  const [toonInfo, setToonInfo] = useState(false);
  const [toonGeschiedenis, setToonGeschiedenis] = useState(false);
  const [isSpeakingSpeech, setIsSpeakingSpeech] = useState(false);

  // Typewriter effect state
  const [currentText, setCurrentText] = useState(OPENING.tekst);
  const [displayedText, setDisplayedText] = useState('');
  const [isTypewriting, setIsTypewriting] = useState(false);
  const typewriterTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const teller = useRef(0);

  // Keep synced if parent changes mood
  useEffect(() => {
    if (parentMood && parentMood !== currentMood) {
      setCurrentMood(parentMood);
    }
  }, [parentMood]);

  const startTypewriter = (text: string, onComplete?: () => void) => {
    if (typewriterTimeoutRef.current) {
      clearTimeout(typewriterTimeoutRef.current);
    }
    const words = text.split(' ');
    setDisplayedText('');
    setIsTypewriting(true);

    let wordIndex = 0;
    const nextWord = () => {
      wordIndex += 1;
      setDisplayedText(words.slice(0, wordIndex).join(' '));
      if (wordIndex < words.length) {
        typewriterTimeoutRef.current = setTimeout(nextWord, 120);
      } else {
        setIsTypewriting(false);
        onComplete?.();
      }
    };
    typewriterTimeoutRef.current = setTimeout(nextWord, 120);
  };

  const finishTypewriterEarly = () => {
    if (isTypewriting) {
      if (typewriterTimeoutRef.current) {
        clearTimeout(typewriterTimeoutRef.current);
      }
      setDisplayedText(currentText);
      setIsTypewriting(false);
    }
  };

  // Initial typewriter on mount
  useEffect(() => {
    startTypewriter(OPENING.tekst);
    return () => {
      if (typewriterTimeoutRef.current) {
        clearTimeout(typewriterTimeoutRef.current);
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const digiZegt = (teksten: string[], nieuwMood?: MoodId, nieuweChips?: string[]) => {
    setChips([]);
    if (nieuwMood) {
      setCurrentMood(nieuwMood);
      onMoodChange?.(nieuwMood);
    }
    let delay = 0;
    teksten.forEach((tekst, i) => {
      setTimeout(() => {
        setBerichten((prev) => [...prev, { van: 'digi', tekst }]);
        setCurrentText(tekst);
        startTypewriter(tekst, () => {
          if (i === teksten.length - 1 && nieuweChips) {
            setChips(nieuweChips);
          }
        });

        if (i === teksten.length - 1) {
          teller.current += 1;
          if (teller.current % 5 === 0) {
            setTimeout(() => {
              setBerichten((prev) => [
                ...prev,
                { van: 'systeem', tekst: TRANSPARANTIE_HERINNERING },
              ]);
            }, 700);
          }
        }
      }, delay);
      delay += Math.max(tekst.split(' ').length * 120 + 800, 1600);
    });
  };

  const kiesMood = (m: MoodId) => {
    setCurrentMood(m);
    onMoodChange?.(m);
    const reactie = MOOD_THEMES[m].reactie;
    setBerichten((prev) => [...prev, { van: 'digi', tekst: reactie }]);
    setCurrentText(reactie);
    startTypewriter(reactie);
  };

  const luisterTekst = () => {
    if (!('speechSynthesis' in window)) return;
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      setIsSpeakingSpeech(false);
      return;
    }
    const utter = new SpeechSynthesisUtterance(currentText || displayedText);
    utter.lang = 'nl-NL';
    utter.rate = 1.0;
    utter.onstart = () => setIsSpeakingSpeech(true);
    utter.onend = () => setIsSpeakingSpeech(false);
    utter.onerror = () => setIsSpeakingSpeech(false);
    window.speechSynthesis.speak(utter);
  };

  const beantwoord = async (tekst: string) => {

    const schoon = tekst.trim().toLowerCase();
    if (!schoon) return;
    setBerichten((prev) => [...prev, {van: 'jij', tekst: tekst.trim()}]);
    setInvoer('');

    // chip-specifieke antwoorden
    if (schoon === 'toon hulplijnen') {
      setTimeout(() => gaNaar('hulp'), 400);
      digiZegt(['Ik open de hulppagina voor je. Daar vind je mensen die écht voor je klaarstaan.']);
      return;
    }
    if (schoon === 'laat maar zien' || schoon === 'zoek iets om te doen' || schoon === 'ja, pauze-idee' || schoon === 'ik wil even iets leuks doen') {
      setTimeout(() => gaNaar('suggesties'), 500);
      digiZegt(['Leuk! Ik heb een paar offline ideeën voor je op een rij gezet.'], digiSprite('opgewonden.png'));
      return;
    }
    if (schoon === 'gewoon even kletsen') {
      digiZegt(
          [
            'Gezellig! Vertel eens: wat was het leukste moment van je dag tot nu toe?',
            'En hoe klein ook — een lekker broodje telt ook.',
          ],
          digiSprite('blij.png'),
      );
      return;
    }
    if (schoon === 'ik zit ergens mee') {
      digiZegt(
          [
            'Fijn dat je het durft te zeggen. Dat is al een grote stap.',
            'Wil je vertellen waar het over gaat? Ik luister zonder oordeel — en alles blijft op jouw telefoon.',
          ],
          digiSprite('rustig.png'),
      );
      return;
    }
    if (schoon === 'ik weet het niet') {
      digiZegt(
          [
            'Helemaal prima. Soms weet je gewoon niet precies wat er is.',
            'We kunnen klein beginnen: hoe voelde je dag vandaag? Eén woord is genoeg.',
          ],
          digiSprite('nieuwsgierig.png'),
      );
      return;
    }
    if (schoon === 'gewoon luisteren' || schoon === 'ik wil praten' || schoon === 'ik wil erover vertellen') {
      digiZegt(['Natuurlijk. Vertel maar alles — ik luister.'], digiSprite('rustig.png'));
      return;
    }
    if (schoon === 'samen kijken wat ik kan doen') {
      digiZegt(
          [
            'Goed plan. Eerst dit: je hoeft dit niet alleen op te lossen.',
            'Is er iemand in je omgeving die je vertrouwt? Een ouder, vriend, mentor of jongerenwerker?',
          ],
          digiSprite('nieuwsgierig.png'),
          ['Ja, er is iemand', 'Nee, niet echt'],
      );
      return;
    }
    if (schoon === 'ja, er is iemand') {
      digiZegt(
          [
            'Fijn om te horen. Zo\'n gesprek kan spannend zijn, maar het is het waard.',
            'Wil je dat ik je help om het gesprek voor te bereiden? Dan oefenen we samen wat je kunt zeggen.',
          ],
          digiSprite('blij.png'),
          ['Ja, laten we oefenen', 'Nee, ik red het zelf'],
      );
      return;
    }
    if (schoon === 'nee, niet echt' || schoon === 'nee, ik red het zelf') {
      digiZegt(
          [
            'Oké. Weet dat er altijd anonieme hulp is als je er toch over wilt praten — bijvoorbeeld de Kindertelefoon, gratis en zonder je naam.',
            'Kijk gerust op de hulppagina wanneer je er klaar voor bent.',
          ],
          digiSprite('rustig.png'),
          ['Toon hulplijnen'],
      );
      return;
    }
    if (schoon === 'ja, laten we oefenen') {
      digiZegt(
          [
            'Leuk! Stel, diegene vraagt: "Hoe gaat het met je?" Wat zou jij dan willen zeggen?',
            'Schrijf het hier rustig uit — niemand kijkt mee.',
          ],
          digiSprite('nieuwsgierig.png'),
      );
      return;
    }
    if (schoon === 'vertel meer over hulp') {
      setTimeout(() => gaNaar('hulp'), 400);
      digiZegt(['Zeker. Ik laat je zien waar je terechtkunt — anoniem en gratis.']);
      return;
    }
    if (schoon === 'oké, even ademhalen') {
      digiZegt(
          [
            'Samen: in… 2… 3… 4… en uit… 2… 3… 4…',
            'Nog eens: in… en uit… Goed zo. Hoe voel je je nu?',
          ],
          digiSprite('rustig.png'),
      );
      return;
    }
    if (schoon === 'oké, ik probeer het' || schoon === 'dat lukt niet') {
      digiZegt(
          schoon === 'oké, ik probeer het'
              ? ['Top! Kleine stap, groot verschil. Succes vanavond — ik duim voor je.', 'En morgen mag je me vertellen hoe het ging.']
              : ['Snap ik, verandering is lastig. Wat zou het makkelijker maken?', 'Soms helpt het om heel klein te beginnen — bijvoorbeeld 10 minuten in plaats van een uur.'],
          digiSprite('blij.png'),
      );
      return;
    }

    try {
      setTyping(true);
      setChips([]);

      const history = berichten
          .filter((m) => m.van !== 'systeem')
          .map((m) => ({
            role: m.van === 'jij' ? 'user' : 'assistant',
            content: m.tekst,
          }))
          .slice(-20);

      const response = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: tekst.trim(),
          history,
        }),
      });

      const data = await response.json();

      if (!response.ok || typeof data.response !== 'string') {
        throw new Error('Backend gaf geen geldig antwoord terug.');
      }
      if (data.safety === true) {
        setCrisis(true);
      }

      digiZegt([data.response], 'nieuwsgierig');
    } catch (error) {
      console.error('Fout bij het ophalen van Digi-antwoord:', error);
      digiZegt(
        ['Oeps, ik kan op dit moment even geen antwoord ophalen. Wil je het zo nog eens proberen?'],
        'rustig',
      );
    }
  };

  return (
    <div className="relative flex h-full min-h-0 flex-1 flex-col justify-between overflow-hidden">
      {/* Transparante header */}
      <header className="flex items-center justify-between px-4 pt-3 pb-1">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-display text-base font-extrabold tracking-tight text-[#3B2A5C]">
              Digi
            </span>
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-white" />
          </div>
          <p className="text-[11px] font-semibold text-[#3B2A5C]/65">
            Digitaal hulpmiddel · geen echt persoon
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Privacy-schildje */}
          <button
            type="button"
            onClick={() => setToonInfo(true)}
            aria-label="Over privacy in deze chat"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/60 bg-white/70 text-[#3B2A5C] shadow-sm backdrop-blur-md transition-all hover:bg-white active:scale-95"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4.5 w-4.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3Z" />
              <path d="M12 11v4M12 8h.01" />
            </svg>
          </button>

          {/* Klok-icoon voor geschiedenis-sheet */}
          <button
            type="button"
            onClick={() => setToonGeschiedenis(true)}
            aria-label="Geschiedenis van het gesprek bekijken"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/60 bg-white/70 text-[#3B2A5C] shadow-sm backdrop-blur-md transition-all hover:bg-white active:scale-95"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4.5 w-4.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6l4 2" />
            </svg>
          </button>
        </div>
      </header>

      {/* Klein dev-paneeltje met 8 mood-bolletjes om direct te testen */}
      <div className="flex items-center justify-center px-4 py-1">
        <div className="flex items-center gap-1.5 rounded-full border border-white/60 bg-white/65 px-3 py-1 shadow-sm backdrop-blur-md">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#3B2A5C]/60">
            Mood
          </span>
          <div className="flex items-center gap-1.5">
            {MOOD_LIST.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => kiesMood(m)}
                title={MOOD_THEMES[m].label}
                aria-label={`Zet stemming op ${MOOD_THEMES[m].label}`}
                className={cn(
                  'rounded-full transition-all duration-200 hover:scale-125 focus:outline-none',
                  currentMood === m
                    ? 'scale-115 ring-2 ring-white ring-offset-1 ring-offset-[#3B2A5C]/40 shadow-sm'
                    : 'opacity-70 hover:opacity-100',
                )}
                style={{ backgroundColor: MOOD_COLORS[m], width: '18px', height: '18px' }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Grote gecentreerde DigiSprite (55-65% hoogte) */}
      <div className="relative flex flex-1 min-h-[48vh] max-h-[62vh] items-center justify-center px-4 py-1">
        <DigiSprite
          mood={currentMood}
          speaking={isTypewriting || isSpeakingSpeech}
          bounce={isTypewriting || isSpeakingSpeech}
          float={!isTypewriting && !isSpeakingSpeech}
          className="h-full w-full max-h-[58vh] aspect-square object-contain"
        />
      </div>

          {/* Crisis-banner als relevant */}
      {crisis && (
        <div className="mx-4 mb-2 rounded-2xl border border-red-200 bg-white/80 p-3 shadow-md backdrop-blur-md">
          <p className="text-xs font-bold leading-relaxed text-[#3B2A5C]">
            Je hoeft dit niet alleen te dragen.{' '}
            <a href="tel:08000113" className="text-pink-600 underline">
              Bel 113 (0800-0113)
            </a>{' '}
            of{' '}
            <a href="tel:08000432" className="text-pink-600 underline">
              de Kindertelefoon (0800-0432)
            </a>
            . Bij acuut gevaar: <a href="tel:112" className="text-pink-600 underline">112</a>.
          </p>
        </div>
      )}

      {/* Glazen tekstkaart onderin (typewriter 120 ms/woord, dieppaarse tekst #3B2A5C, Luister-knop) */}
      <div
        onClick={finishTypewriterEarly}
        className="relative mx-4 mb-2 cursor-pointer rounded-3xl border border-white/60 bg-white/75 p-4 shadow-[0_8px_32px_rgba(59,42,92,0.12),0_2px_8px_rgba(255,255,255,0.6)_inset] backdrop-blur-xl transition-all hover:bg-white/80 sm:p-5"
      >
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#3B2A5C]/60">
            Digi
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              luisterTekst();
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/80 px-2.5 py-1 text-xs font-bold text-[#3B2A5C] shadow-sm backdrop-blur-md transition-all hover:bg-white active:scale-95"
            title="Luister naar Digi"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </svg>
            <span>{isSpeakingSpeech ? 'Stop' : 'Luister'}</span>
          </button>
        </div>

        <p className="min-h-[44px] text-[15px] font-semibold leading-relaxed text-[#3B2A5C] sm:text-base">
          {displayedText}
          {isTypewriting && (
            <span className="ml-1 inline-block h-3.5 w-1.5 animate-pulse rounded-full bg-[#3B2A5C]/60 align-middle" />
          )}
        </p>
      </div>

      {/* Zwevende glazen snelle antwoorden */}
      {chips.length > 0 && !isTypewriting && (
        <div className="flex flex-wrap items-center justify-center gap-1.5 px-4 pb-2">
          {chips.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => beantwoord(c)}
              className="rounded-full border border-white/60 bg-white/75 px-3.5 py-1.5 text-xs font-bold text-[#3B2A5C] shadow-sm backdrop-blur-md transition-all hover:bg-white/95 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-digi-purple"
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {/* Slanke invoerbalk */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          beantwoord(invoer);
        }}
        className="mx-4 mb-20 flex items-center gap-2 rounded-full border border-white/60 bg-white/75 px-4 py-1.5 shadow-[0_4px_20px_rgba(59,42,92,0.08),0_1px_4px_rgba(255,255,255,0.6)_inset] backdrop-blur-xl"
      >
        <label htmlFor="chat-invoer" className="sr-only">
          Typ een bericht
        </label>
        <input
          id="chat-invoer"
          type="text"
          value={invoer}
          onChange={(e) => setInvoer(e.target.value)}
          placeholder="Typ een bericht…"
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent py-1.5 text-sm font-semibold text-[#3B2A5C] placeholder:text-[#3B2A5C]/45 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!invoer.trim()}
          aria-label="Verstuur bericht"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-digi-purple text-white shadow-sm transition-all duration-150 hover:brightness-105 active:scale-90 disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-digi-purple"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" />
          </svg>
        </button>
      </form>

      {/* Privacy-sheet */}
      {toonInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-sm rounded-3xl border border-white/70 bg-white/90 p-5 shadow-2xl backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-[#3B2A5C]/10 pb-3">
              <h3 className="font-display text-base font-bold text-[#3B2A5C]">Over je privacy</h3>
              <button
                type="button"
                onClick={() => setToonInfo(false)}
                className="rounded-full p-1.5 text-[#3B2A5C]/70 hover:bg-black/5"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <p className="mt-3 text-sm font-medium leading-relaxed text-[#3B2A5C]/85">
              Deze chat slaat niets op: sluit je het scherm, dan is het gesprek weg. Digi is een
              eerste luisterend oor en verwijst je door naar echte hulp als dat nodig is. Alles
              blijft 100% op jouw eigen apparaat.
            </p>
          </div>
        </div>
      )}

      {/* Geschiedenis-sheet */}
      {toonGeschiedenis && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/30 p-0 sm:p-4 backdrop-blur-sm animate-fade-in">
          <div className="flex max-h-[80vh] w-full max-w-md flex-col rounded-t-[2rem] sm:rounded-3xl border border-white/70 bg-white/95 p-5 shadow-2xl backdrop-blur-2xl">
            <div className="flex items-center justify-between border-b border-[#3B2A5C]/10 pb-3">
              <div className="flex items-center gap-2">
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5 text-digi-purple"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 6v6l4 2" />
                </svg>
                <h3 className="font-display text-base font-bold text-[#3B2A5C]">
                  Gesprek van vandaag
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setToonGeschiedenis(false)}
                className="rounded-full p-1.5 text-[#3B2A5C]/70 hover:bg-black/5"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="mt-4 flex-1 space-y-2.5 overflow-y-auto pr-1">
              {berichten.map((m, i) => (
                <div
                  key={i}
                  className={cn(
                    'max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm font-medium leading-relaxed',
                    m.van === 'digi'
                      ? 'self-start bg-[#3B2A5C]/5 text-[#3B2A5C]'
                      : 'ml-auto self-end bg-digi-purple text-white',
                  )}
                >
                  <div className="mb-0.5 text-[10px] font-bold opacity-60">
                    {m.van === 'digi' ? 'Digi' : 'Jij'}
                  </div>
                  {m.tekst}
                </div>
              ))}
            </div>
            <p className="mt-3 text-center text-[11px] font-semibold text-[#3B2A5C]/50">
              Gesprekken worden nergens online bewaard.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
