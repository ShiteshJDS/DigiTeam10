import { useCallback, useState } from 'react';
import { BottomNav } from '@/components/BottomNav';
import { AgeGate } from '@/components/AgeGate';
import { ApiSetupModal } from '@/components/ApiSetupModal';
import { MoodBackground } from '@/components/MoodBackground';
import type { MoodId } from '@/data/moodThemes';
import { useProfile } from '@/hooks/useProfile';
import { Chat } from '@/screens/Chat';
import { Home } from '@/screens/Home';
import { Hulp } from '@/screens/Hulp';
import { Mood } from '@/screens/Mood';
import { Onboarding } from '@/screens/Onboarding';
import { Profiel } from '@/screens/Profiel';
import { Suggesties } from '@/screens/Suggesties';
import type { Screen } from '@/types';

export default function App() {
  const [verified, setVerified] = useState(
    () => localStorage.getItem('digi_age_verified') === 'true',
  );
  const [apiSetupDone, setApiSetupDone] = useState(
    () => localStorage.getItem('digi_api_setup_done') === 'true',
  );
  const [onboarded, setOnboarded] = useState(
    () => localStorage.getItem('digi_onboarded') === 'true',
  );
  const [screen, setScreen] = useState<Screen>('home');
  const [actiefId, setActiefId] = useState<string | null>(null);
  const [mood, setMood] = useState<MoodId>('rustig');
  const { profile, opslaan, wissen } = useProfile();

  const gaNaar = useCallback((s: Screen) => setScreen(s), []);

  const startSuggestie = useCallback((id: string) => {
    setActiefId(id);
    setScreen('suggesties');
  }, []);

  const onboardingKlaar = useCallback(
    (naam: string, hobbies: string[], metAccount: boolean) => {
      if (metAccount) opslaan(naam, hobbies);
      localStorage.setItem('digi_onboarded', 'true');
      setOnboarded(true);
      setScreen('home');
    },
    [opslaan],
  );

  const klaarMetIntro = verified && apiSetupDone;
  const toonNav = klaarMetIntro && onboarded && screen !== 'onboarding';

  return (
    <div className="relative h-[100dvh] min-h-[100dvh] w-full overflow-hidden sm:flex sm:items-center sm:justify-center">
      <MoodBackground
        mood={screen === 'hulp' ? 'rustig' : mood}
        disableParticles={screen === 'hulp'}
      />

      {/* 1. Leeftijdsverificatie 13+ eerst */}
      {!verified && <AgeGate onVerified={() => setVerified(true)} />}

      {/* 2. API-keys instellen (Gemini & ElevenLabs Rachel) direct na AgeGate */}
      {verified && !apiSetupDone && (
        <ApiSetupModal onDone={() => setApiSetupDone(true)} />
      )}

      {/* Telefoon-frame op desktop, fullscreen op mobiel */}
      <div className="relative mx-auto flex h-[100dvh] w-full max-w-md flex-col overflow-hidden font-sans text-digi-ink sm:h-[min(860px,94dvh)] sm:rounded-[2.5rem] sm:shadow-2xl sm:ring-8 sm:ring-digi-ink/80">
        <main className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
          {!klaarMetIntro ? null : !onboarded || screen === 'onboarding' ? (
            <Onboarding klaar={onboardingKlaar} />
          ) : (
            <>
              {screen === 'home' && (
                <Home
                  profile={profile}
                  gaNaar={gaNaar}
                  startSuggestie={startSuggestie}
                  mood={mood}
                />
              )}
              {screen === 'mood' && (
                <Mood
                  profile={profile}
                  gaNaar={gaNaar}
                  startSuggestie={startSuggestie}
                  mood={mood}
                  onMoodChange={setMood}
                />
              )}
              {screen === 'suggesties' && (
                <Suggesties
                  profile={profile}
                  actiefId={actiefId}
                  setActiefId={setActiefId}
                  mood={mood}
                />
              )}
              {screen === 'chat' && (
                <Chat gaNaar={gaNaar} mood={mood} onMoodChange={setMood} />
              )}
              {screen === 'hulp' && <Hulp gaNaar={gaNaar} />}
              {screen === 'profiel' && (
                <Profiel profile={profile} opslaan={opslaan} wissen={wissen} />
              )}
            </>
          )}
        </main>
        {toonNav && <BottomNav actief={screen} gaNaar={gaNaar} />}
      </div>
    </div>
  );
}