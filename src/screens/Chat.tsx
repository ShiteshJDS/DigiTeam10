import { useEffect, useRef, useState } from 'react';
import { DigiSprite } from '@/components/DigiSprite';
import { OPENING, TRANSPARANTIE_HERINNERING } from '@/data/content';
import { MOOD_THEMES } from '@/data/moodThemes';
import type { MoodId } from '@/data/moodThemes';
import { digiSprite } from '@/lib/assets';
import { cn } from '@/lib/utils';
import { generateSpeech } from '@/services/elevenlabs';
import { callGeminiApi } from '@/services/gemini';
import type { ChatMessage, Screen } from '@/types';

const API_URL = import.meta.env.VITE_API_URL;
const DIGI_NAME = 'Digi';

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
  rustig: '#40916C',
  opgewonden: '#FF4D8D',
  verdrietig: '#6C7FB8',
  boos: '#D84B5F',
  bang: '#C7B8FF',
  slaperig: '#B9A7FF',
};

function detecteerMood(gebruikerTekst: string, digiTekst: string = ''): MoodId {
  const u = gebruikerTekst.toLowerCase();
  const d = digiTekst.toLowerCase();
  const alles = `${u} ${d}`;

  // 1. Verdrietig / somber / pijn
  if (
    /(verdrietig|huilen|huil|somber|depri|eenzaam|alleen|pijn|rot|kut|klote|teleurgesteld|mis |gemis|zwaar|moeilijk|niet meer)/.test(
      alles,
    )
  ) {
    return 'verdrietig';
  }

  // 2. Boos / geïrriteerd / gefrustreerd
  if (
    /(boos|kwaad|woedend|irritant|geïrriteerd|geirriteerd|frustratie|gefrustreerd|haat|oneerlijk|ruzie|stom|pisnijdig)/.test(
      alles,
    )
  ) {
    return 'boos';
  }

  // 3. Bang / gestrest / zenuwachtig / paniek
  if (
    /(bang|angst|angstig|zenuwachtig|spanning|gespannen|stress|gestrest|paniek|onzeker|eng|twijfel|pieker|overweldigd)/.test(
      alles,
    )
  ) {
    return 'bang';
  }

  // 4. Slaperig / moe / uitgeput
  if (
    /(moe|slaperig|slaap|uitgeput|geen energie|futloos|kapot|wakker|laat|bed|gaap)/.test(
      alles,
    )
  ) {
    return 'slaperig';
  }

  // 5. Opgewonden / enthousiast / hype
  if (
    /(opgewonden|enthousiast|zin in|vet|gaaf|geweldig|super|wauw|wow|yes|yeah|feest|trots|gelukt|geslaagd|omg)/.test(
      alles,
    )
  ) {
    return 'opgewonden';
  }

  // 6. Blij / vrolijk / dankbaar
  if (
    /(blij|vrolijk|fijn|leuk|gelukkig|top|lekker|goed|dankbaar|lachen|haha|gezellig|mooi|lief)/.test(
      alles,
    )
  ) {
    return 'blij';
  }

  // 7. Rustig / ademhalen / ontspannen
  if (
    /(rustig|kalm|adem|ontspan|ontspannen|chill|relax|even pauze|stil|veilig)/.test(
      alles,
    )
  ) {
    return 'rustig';
  }

  // 8. Nieuwsgierig (als Digi een open vraag stelt of gebruiker iets vraagt)
  if (d.includes('?') || u.includes('?') || /(benieuwd|vertel|hoe|waarom|wat vind|leg uit)/.test(alles)) {
    return 'nieuwsgierig';
  }

  return 'nieuwsgierig';
}

interface Props {
  gaNaar: (s: Screen) => void;
  mood?: MoodId;
  onMoodChange?: (m: MoodId) => void;
}

export function Chat({ gaNaar, mood: parentMood, onMoodChange }: Props) {
  const [currentMood, setCurrentMood] = useState<MoodId>(parentMood || 'rustig');
  const [heeftCustomMood, setHeeftCustomMood] = useState(false);
  const [berichten, setBerichten] = useState<ChatMessage[]>([
    { van: 'digi', tekst: OPENING.tekst },
  ]);
  const [chips, setChips] = useState<string[]>(OPENING.chips);
  const [invoer, setInvoer] = useState('');
  const [crisis, setCrisis] = useState(false);
  const [toonInfo, setToonInfo] = useState(false);
  const [toonGeschiedenis, setToonGeschiedenis] = useState(false);
  const [isSpeakingSpeech, setIsSpeakingSpeech] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [isThinking, setIsThinking] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  const [laatsteUserPil, setLaatsteUserPil] = useState<string | null>(null);
  const userPilTimerRef = useRef<number | null>(null);

  const [isListening, setIsListening] = useState(false);
  const [sttError, setSttError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  const [currentText, setCurrentText] = useState(OPENING.tekst);
  const [displayedText, setDisplayedText] = useState('');
  const [isTypewriting, setIsTypewriting] = useState(false);
  const typewriterTimeoutRef = useRef<number | null>(null);

  const teller = useRef(0);

  useEffect(() => {
    if (parentMood && parentMood !== currentMood) {
      setCurrentMood(parentMood);
      if (parentMood !== 'rustig') setHeeftCustomMood(true);
    }
  }, [parentMood]);

  const stopAlleAudio = () => {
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
    setIsSpeakingSpeech(false);
    setIsLoadingAudio(false);
  };

  const pasMoodAan = (nieuwMood: MoodId) => {
    setCurrentMood(nieuwMood);
    setHeeftCustomMood(true);
    onMoodChange?.(nieuwMood);
  };

  const startTypewriter = (text: string, onComplete?: () => void) => {
    if (typewriterTimeoutRef.current) {
      window.clearTimeout(typewriterTimeoutRef.current);
    }
    const words = text.split(' ');
    setDisplayedText('');
    setIsTypewriting(true);

    let wordIndex = 0;
    const nextWord = () => {
      wordIndex += 1;
      setDisplayedText(words.slice(0, wordIndex).join(' '));
      if (wordIndex < words.length) {
        typewriterTimeoutRef.current = window.setTimeout(nextWord, 120);
      } else {
        setIsTypewriting(false);
        onComplete?.();
      }
    };
    typewriterTimeoutRef.current = window.setTimeout(nextWord, 120);
  };

  const finishTypewriterEarly = () => {
    if (isTypewriting) {
      if (typewriterTimeoutRef.current) {
        window.clearTimeout(typewriterTimeoutRef.current);
      }
      setDisplayedText(currentText);
      setIsTypewriting(false);
    }
  };

  useEffect(() => {
    startTypewriter(OPENING.tekst);
    return () => {
      if (typewriterTimeoutRef.current) window.clearTimeout(typewriterTimeoutRef.current);
      if (userPilTimerRef.current) window.clearTimeout(userPilTimerRef.current);
      stopAlleAudio();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // negeer
        }
      }
    };
  }, []);

  const digiZegt = (teksten: string[], nieuwMood?: MoodId, nieuweChips?: string[]) => {
    setChips([]);
    setIsThinking(false);
    if (nieuwMood) {
      pasMoodAan(nieuwMood);
    }
    let delay = 0;
    teksten.forEach((tekst, i) => {
      window.setTimeout(() => {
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
            window.setTimeout(() => {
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
    pasMoodAan(m);
    const reactie = MOOD_THEMES[m].reactie;
    setBerichten((prev) => [...prev, { van: 'digi', tekst: reactie }]);
    setCurrentText(reactie);
    startTypewriter(reactie);
  };

  const spreekMetBrowserFallback = (tekst: string) => {
    if (!('speechSynthesis' in window)) {
      setIsSpeakingSpeech(false);
      return;
    }
    const utter = new SpeechSynthesisUtterance(tekst);
    utter.lang = 'nl-NL';
    utter.rate = 1.0;
    utter.onstart = () => setIsSpeakingSpeech(true);
    utter.onend = () => setIsSpeakingSpeech(false);
    utter.onerror = () => setIsSpeakingSpeech(false);
    window.speechSynthesis.speak(utter);
  };

  const luisterTekst = async (tekstOmTeLezen?: string) => {
    if (isSpeakingSpeech || isLoadingAudio) {
      stopAlleAudio();
      return;
    }

    const tekst = (tekstOmTeLezen || currentText || displayedText).trim();
    if (!tekst) return;

    const heeftElevenLabsKey = Boolean(
      localStorage.getItem('elevenlabs_api_key') || import.meta.env.VITE_ELEVENLABS_API_KEY,
    );

    if (heeftElevenLabsKey) {
      try {
        setIsLoadingAudio(true);
        const url = await generateSpeech(tekst);
        audioUrlRef.current = url;
        const audio = new Audio(url);
        audioRef.current = audio;

        audio.onplay = () => {
          setIsLoadingAudio(false);
          setIsSpeakingSpeech(true);
        };
        audio.onended = () => stopAlleAudio();
        audio.onerror = () => {
          stopAlleAudio();
          spreekMetBrowserFallback(tekst);
        };

        await audio.play();
        return;
      } catch (err) {
        console.warn('ElevenLabs TTS fout, schakel over op browser-stem:', err);
        stopAlleAudio();
      }
    }

    spreekMetBrowserFallback(tekst);
  };

  const toggleSpraakInvoer = () => {
    setSttError(null);
    const SpeechRecognitionAPI =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      setSttError('Spraakinvoer wordt helaas niet ondersteund in deze browser.');
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognitionAPI();
      recognition.lang = 'nl-NL';
      recognition.interimResults = true;
      recognition.continuous = false;

      recognition.onstart = () => setIsListening(true);

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setInvoer(transcript);
      };

      recognition.onerror = () => {
        setIsListening(false);
        setSttError('Kon je stem niet verstaan. Probeer het nog eens.');
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setSttError('Microfoon kon niet worden gestart.');
    }
  };

  const toonUserPil = (tekst: string) => {
    setLaatsteUserPil(tekst);
    if (userPilTimerRef.current) window.clearTimeout(userPilTimerRef.current);
    userPilTimerRef.current = window.setTimeout(() => {
      setLaatsteUserPil(null);
    }, 2500);
  };

  const beantwoord = async (tekst: string) => {
    const schoon = tekst.trim().toLowerCase();
    if (!schoon) return;

    stopAlleAudio();
    const origineleTekst = tekst.trim();
    setBerichten((prev) => [...prev, { van: 'jij', tekst: origineleTekst }]);
    toonUserPil(origineleTekst);
    setInvoer('');

    // Reageer direct al met Digi's gezicht & achtergrond op de emotie van het bericht van de gebruiker
    const voorlopigeMood = detecteerMood(origineleTekst);
    pasMoodAan(voorlopigeMood);

    if (schoon === 'toon hulplijnen') {
      window.setTimeout(() => gaNaar('hulp'), 400);
      digiZegt(['Ik open de hulppagina voor je. Daar vind je mensen die écht voor je klaarstaan.'], 'rustig');
      return;
    }
    if (
      schoon === 'laat maar zien' ||
      schoon === 'zoek iets om te doen' ||
      schoon === 'ja, pauze-idee' ||
      schoon === 'ik wil even iets leuks doen'
    ) {
      window.setTimeout(() => gaNaar('suggesties'), 500);
      digiZegt(['Leuk! Ik heb een paar offline ideeën voor je op een rij gezet.'], 'opgewonden');
      return;
    }
    if (schoon === 'gewoon even kletsen') {
      digiZegt(
        [
          'Gezellig! Vertel eens: wat was het leukste moment van je dag tot nu toe?',
          'En hoe klein ook — een lekker broodje telt ook.',
        ],
        'blij',
      );
      return;
    }
    if (schoon === 'ik zit ergens mee') {
      digiZegt(
        [
          'Fijn dat je het durft te zeggen. Dat is al een grote stap.',
          'Wil je vertellen waar het over gaat? Ik luister zonder oordeel — en alles blijft op jouw telefoon.',
        ],
        'rustig',
      );
      return;
    }
    if (schoon === 'ik weet het niet') {
      digiZegt(
        [
          'Helemaal prima. Soms weet je gewoon niet precies wat er is.',
          'We kunnen klein beginnen: hoe voelde je dag vandaag? Eén woord is genoeg.',
        ],
        'nieuwsgierig',
      );
      return;
    }
    if (schoon === 'gewoon luisteren' || schoon === 'ik wil praten' || schoon === 'ik wil erover vertellen') {
      digiZegt(['Natuurlijk. Vertel maar alles — ik luister.'], 'rustig');
      return;
    }
    if (schoon === 'samen kijken wat ik kan doen') {
      digiZegt(
        [
          'Goed plan. Eerst dit: je hoeft dit niet alleen op te lossen.',
          'Is er iemand in je omgeving die je vertrouwt? Een ouder, vriend, mentor of jongerenwerker?',
        ],
        'nieuwsgierig',
        ['Ja, er is iemand', 'Nee, niet echt'],
      );
      return;
    }
    if (schoon === 'ja, er is iemand') {
      digiZegt(
        [
          "Fijn om te horen. Zo'n gesprek kan spannend zijn, maar het is het waard.",
          'Wil je dat ik je help om het gesprek voor te bereiden? Dan oefenen we samen wat je kunt zeggen.',
        ],
        'blij',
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
        'rustig',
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
        'nieuwsgierig',
      );
      return;
    }
    if (schoon === 'vertel meer over hulp') {
      window.setTimeout(() => gaNaar('hulp'), 400);
      digiZegt(['Zeker. Ik laat je zien waar je terechtkunt — anoniem en gratis.'], 'rustig');
      return;
    }
    if (schoon === 'oké, even ademhalen') {
      digiZegt(
        [
          'Samen: in… 2… 3… 4… en uit… 2… 3… 4…',
          'Nog eens: in… en uit… Goed zo. Hoe voel je je nu?',
        ],
        'rustig',
      );
      return;
    }
    if (schoon === 'oké, ik probeer het' || schoon === 'dat lukt niet') {
      digiZegt(
        schoon === 'oké, ik probeer het'
          ? [
            'Top! Kleine stap, groot verschil. Succes vanavond — ik duim voor je.',
            'En morgen mag je me vertellen hoe het ging.',
          ]
          : [
            'Snap ik, verandering is lastig. Wat zou het makkelijker maken?',
            'Soms helpt het om heel klein te beginnen — bijvoorbeeld 10 minuten in plaats van een uur.',
          ],
        'blij',
      );
      return;
    }

    try {
      setIsThinking(true);
      setChips([]);

      const history = berichten
        .filter((m) => m.van !== 'systeem')
        .map((m) => ({
          role: m.van === 'jij' ? 'user' : 'assistant',
          content: m.tekst,
        }))
        .slice(-20);

      const opgeslagenGeminiKey =
        localStorage.getItem('gemini_api_key')?.trim() ||
        import.meta.env.VITE_GEMINI_API_KEY?.trim() ||
        '';
      const aiMode = localStorage.getItem('digi_ai_mode') || (opgeslagenGeminiKey ? 'gemini' : 'ollama');

      if (aiMode === 'gemini' || (opgeslagenGeminiKey && !API_URL)) {
        if (!opgeslagenGeminiKey) {
          throw new Error('Geen Google Gemini API-key gevonden. Vul deze eerst in bij Profiel.');
        }

        const data = await callGeminiApi(opgeslagenGeminiKey, origineleTekst, history);

        if (data.safety) {
          setCrisis(true);
          digiZegt([data.response], 'rustig');
        } else {
          // Kies mood op basis van combinatie van gebruikerstekst + Digi's antwoord
          const passendeMood = detecteerMood(origineleTekst, data.response);
          digiZegt([data.response], passendeMood);
        }
        return;
      }

      if (!API_URL) {
        throw new Error(
          'Geen lokale server verbonden. Zet bij Profiel je AI-modus op Google Gemini API en vul je key in.',
        );
      }

      const response = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: origineleTekst,
          history,
        }),
      });

      const data = await response.json();

      if (!response.ok || typeof data.response !== 'string') {
        throw new Error('Backend gaf geen geldig antwoord terug.');
      }
      if (data.safety === true) {
        setCrisis(true);
        digiZegt([data.response], 'rustig');
      } else {
        const passendeMood = detecteerMood(origineleTekst, data.response);
        digiZegt([data.response], passendeMood);
      }
    } catch (error: any) {
      console.error('Fout bij het ophalen van Digi-antwoord:', error);
      const foutmelding =
        error instanceof Error && error.message
          ? error.message
          : 'Oeps, ik kan op dit moment even geen antwoord ophalen. Wil je het zo nog eens proberen?';
      digiZegt([foutmelding], 'rustig');
    }
  };

  return (
    <div
      className="relative flex h-full min-h-0 flex-1 flex-col justify-between overflow-hidden"
      style={{ paddingBottom: 'calc(5.25rem + env(safe-area-inset-bottom))' }}
    >
      {/* Transparante header */}
      <header className="z-10 flex items-center justify-between px-4 pt-3 pb-1">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-display text-lg font-extrabold tracking-tight text-[#3B2A5C]">
              {DIGI_NAME}
            </span>
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white" />
          </div>
          <p className="text-[11px] font-semibold text-[#3B2A5C]/70">
            Digitaal hulpmiddel · geen echt persoon
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setToonInfo(true)}
            aria-label="Over privacy in deze chat"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/70 bg-white/70 text-[#3B2A5C] shadow-sm backdrop-blur-md transition-all hover:bg-white active:scale-95"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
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

          <button
            type="button"
            onClick={() => setToonGeschiedenis(true)}
            aria-label="Geschiedenis van het gesprek bekijken"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/70 bg-white/70 text-[#3B2A5C] shadow-sm backdrop-blur-md transition-all hover:bg-white active:scale-95"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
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

      {/* DEV-PANEEL: 8 mood-bolletjes */}
      <div className="z-10 flex items-center justify-center px-4 py-1">
        <div className="flex items-center gap-1.5 rounded-full border border-white/70 bg-white/65 px-3 py-1 shadow-sm backdrop-blur-md">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#3B2A5C]/65">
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
                  'rounded-full transition-transform duration-200 hover:scale-125 focus:outline-none',
                  currentMood === m
                    ? 'scale-115 ring-2 ring-white ring-offset-1 ring-offset-[#3B2A5C]/40 shadow-sm'
                    : 'opacity-75 hover:opacity-100',
                )}
                style={{ backgroundColor: MOOD_COLORS[m], width: '18px', height: '18px' }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Grote gecentreerde DigiSprite (verandert live mee met de gedetecteerde mood) */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4">
        <DigiSprite
          src={!heeftCustomMood ? digiSprite('pose_neutraal.png') : undefined}
          mood={heeftCustomMood ? currentMood : undefined}
          speaking={!crisis && (isTypewriting || isSpeakingSpeech)}
          bounce={!crisis && (isTypewriting || isSpeakingSpeech)}
          float={!crisis && !isTypewriting && !isSpeakingSpeech}
          className="h-full max-h-[46vh] w-full max-w-[300px] object-contain"
        />
      </div>

      {/* Onderste overlay */}
      <div className="z-10 flex flex-col gap-2 px-4 pt-1">
        {laatsteUserPil && (
          <div className="flex justify-end">
            <span className="max-w-[80%] rounded-full border border-white/70 bg-white/80 px-3.5 py-1.5 text-xs font-bold text-[#3B2A5C] shadow-sm backdrop-blur-md">
              {laatsteUserPil}
            </span>
          </div>
        )}

        {crisis && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/85 p-3.5 shadow-md backdrop-blur-md">
            <p className="text-xs font-bold leading-snug text-[#3B2A5C]">
              Je hoeft dit niet alleen te dragen. Praat erover met iemand die helpt.
            </p>
            <button
              type="button"
              onClick={() => gaNaar('hulp')}
              className="min-h-[44px] shrink-0 rounded-full bg-[#3B2A5C] px-4 py-2 text-xs font-bold text-white shadow-sm"
            >
              Praat met iemand
            </button>
          </div>
        )}

        {/* Glazen tekstkaart */}
        <div
          aria-live="polite"
          onClick={finishTypewriterEarly}
          className="relative cursor-pointer rounded-[28px] border border-white/80 bg-white/75 p-4 shadow-[0_8px_28px_rgba(59,42,92,0.10)] backdrop-blur-md transition-colors hover:bg-white/80"
        >
          <p className="min-h-[54px] text-[18px] font-semibold leading-[1.35] text-[#3B2A5C]">
            {isThinking ? (
              <span className="inline-flex items-center gap-1.5 py-2">
                <span className="h-2 w-2 animate-bounce rounded-full bg-[#3B2A5C]/60" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-[#3B2A5C]/60 [animation-delay:150ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-[#3B2A5C]/60 [animation-delay:300ms]" />
              </span>
            ) : (
              <>
                {displayedText}
                {isTypewriting && (
                  <span className="ml-1 inline-block h-4 w-1.5 animate-pulse rounded-full bg-[#3B2A5C]/60 align-middle" />
                )}
              </>
            )}
          </p>

          <div className="mt-2.5 flex items-center justify-between">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                luisterTekst();
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/80 bg-white/85 px-3.5 py-1.5 text-xs font-bold text-[#3B2A5C] shadow-sm transition-all hover:bg-white active:scale-95"
              title="Luister naar Digi (ElevenLabs Rachel of browser-stem)"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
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
              <span>
                {isLoadingAudio ? 'Laden…' : isSpeakingSpeech ? 'Stop' : 'Luister'}
              </span>
            </button>

            {isTypewriting && (
              <span className="text-[11px] font-semibold text-[#3B2A5C]/55">tik om door te gaan</span>
            )}
          </div>
        </div>

        {/* Zwevende glazen snelle antwoorden */}
        {chips.length > 0 && !isTypewriting && !isThinking && (
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {chips.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => beantwoord(c)}
                className="min-h-[44px] rounded-full border border-white/80 bg-white/75 px-4 py-2 text-xs font-bold text-[#3B2A5C] shadow-sm backdrop-blur-md transition-all hover:bg-white/95 active:scale-95"
              >
                {c}
              </button>
            ))}
          </div>
        )}

        {sttError && (
          <p className="text-center text-xs font-semibold text-[#3B2A5C]/80">{sttError}</p>
        )}

        {/* Slanke invoerbalk met microfoon en verzendknop */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            beantwoord(invoer);
          }}
          className="flex min-h-[52px] items-center gap-2 rounded-full border border-white/80 bg-white/80 px-3 py-1.5 shadow-[0_4px_20px_rgba(59,42,92,0.10)] backdrop-blur-md"
        >
          <button
            type="button"
            onClick={toggleSpraakInvoer}
            aria-label={isListening ? 'Stop met inspreken' : 'Spreek bericht in'}
            title={isListening ? 'Aan het luisteren… tik om te stoppen' : 'Spreek je bericht in'}
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all active:scale-90',
              isListening
                ? 'animate-pulse bg-rose-500 text-white shadow-sm'
                : 'bg-[#3B2A5C]/10 text-[#3B2A5C] hover:bg-[#3B2A5C]/15',
            )}
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4.5 w-4.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" y1="19" x2="12" y2="22" />
            </svg>
          </button>

          <label htmlFor="chat-invoer" className="sr-only">
            Typ een bericht
          </label>
          <input
            id="chat-invoer"
            type="text"
            value={invoer}
            onChange={(e) => setInvoer(e.target.value)}
            placeholder={isListening ? 'Aan het luisteren…' : 'Typ een bericht…'}
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent py-1.5 text-sm font-semibold text-[#3B2A5C] placeholder:text-[#3B2A5C]/45 focus:outline-none"
          />

          <button
            type="submit"
            disabled={!invoer.trim()}
            aria-label="Verstuur bericht"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white shadow-sm transition-all duration-150 hover:brightness-105 active:scale-90 disabled:opacity-30"
            style={{ backgroundColor: MOOD_COLORS[currentMood] }}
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
      </div>

      {/* Privacy-sheet */}
      {toonInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-[28px] border border-white/80 bg-white/95 p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#3B2A5C]/10 pb-3">
              <h3 className="font-display text-base font-bold text-[#3B2A5C]">Over je privacy</h3>
              <button
                type="button"
                onClick={() => setToonInfo(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#3B2A5C]/70 hover:bg-black/5"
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
              Deze chat slaat niets online op: sluit je het scherm, dan is het gesprek weg. Digi is
              een digitaal hulpmiddel (geen echt persoon) en verwijst je door naar echte hulp als dat
              nodig is. Alles blijft 100% op jouw eigen apparaat.
            </p>
          </div>
        </div>
      )}

      {/* Geschiedenis-sheet */}
      {toonGeschiedenis && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-0 sm:items-center sm:p-4 backdrop-blur-sm">
          <div className="flex max-h-[80vh] w-full max-w-md flex-col rounded-t-[28px] border border-white/80 bg-white/95 p-5 shadow-2xl sm:rounded-[28px]">
            <div className="flex items-center justify-between border-b border-[#3B2A5C]/10 pb-3">
              <h3 className="font-display text-base font-bold text-[#3B2A5C]">
                Gesprek van vandaag
              </h3>
              <button
                type="button"
                onClick={() => setToonGeschiedenis(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#3B2A5C]/70 hover:bg-black/5"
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
                      : 'ml-auto self-end text-white',
                  )}
                  style={m.van !== 'digi' ? { backgroundColor: MOOD_COLORS[currentMood] } : undefined}
                >
                  <div className="mb-0.5 flex items-center justify-between gap-2 text-[10px] font-bold opacity-70">
                    <span>{m.van === 'digi' ? DIGI_NAME : 'Jij'}</span>
                    {m.van === 'digi' && (
                      <button
                        type="button"
                        onClick={() => luisterTekst(m.tekst)}
                        className="underline hover:opacity-100"
                      >
                        Luister
                      </button>
                    )}
                  </div>
                  {m.tekst}
                </div>
              ))}
            </div>
            <p className="mt-3 text-center text-[11px] font-semibold text-[#3B2A5C]/55">
              Gesprekken blijven lokaal in je browser.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}