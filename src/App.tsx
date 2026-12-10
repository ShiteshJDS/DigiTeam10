import { useCallback, useState } from 'react';
import { BottomNav } from '@/components/BottomNav';
import { AgeGate } from '@/components/AgeGate';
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
  const [screen, setScreen] = useState<Screen>('chat');
  const [onboarded, setOnboarded] = useState(true);
  const [actiefId, setActiefId] = useState<string | null>(null);
  const [verified, setVerified] = useState(true);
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
      setOnboarded(true);
      setScreen('home');
    },
    [opslaan],
  );

  const toonNav = onboarded && screen !== 'onboarding';

  return (
    <div className="relative min-h-[100dvh] h-[100dvh] w-full overflow-hidden sm:flex sm:items-center sm:justify-center">
      <MoodBackground mood={mood} />
      {!verified && <AgeGate onVerified={() => setVerified(true)} />}
      {/* Telefoon-frame op desktop, fullscreen op mobiel */}
      <div className="relative mx-auto flex h-[100dvh] w-full max-w-md flex-col overflow-hidden font-sans text-digi-ink sm:h-[min(860px,94dvh)] sm:rounded-[2.5rem] sm:shadow-2xl sm:ring-8 sm:ring-digi-ink/80 sm:backdrop-blur-sm">
        <main className="relative flex-1 flex flex-col min-h-0 overflow-hidden">
          {screen === 'onboarding' && <Onboarding klaar={onboardingKlaar} />}
          {screen === 'home' && (
            <Home profile={profile} gaNaar={gaNaar} startSuggestie={startSuggestie} />
          )}
          {screen === 'mood' && (
            <Mood profile={profile} gaNaar={gaNaar} startSuggestie={startSuggestie} />
          )}
          {screen === 'suggesties' && (
            <Suggesties profile={profile} actiefId={actiefId} setActiefId={setActiefId} />
          )}
          {screen === 'chat' && <Chat gaNaar={gaNaar} mood={mood} onMoodChange={setMood} />}
          {screen === 'hulp' && <Hulp gaNaar={gaNaar} />}
          {screen === 'profiel' && <Profiel profile={profile} opslaan={opslaan} wissen={wissen} />}
        </main>
        {toonNav && <BottomNav actief={screen} gaNaar={gaNaar} />}
      </div>
    </div>
  );
}


