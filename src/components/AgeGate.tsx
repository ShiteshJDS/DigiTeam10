import { useState, useEffect } from 'react';
import { DigiSprite } from '@/components/DigiSprite';
import { digiSprite } from '@/lib/assets';

interface AgeGateProps {
  onVerified: () => void;
}

export function AgeGate({ onVerified }: AgeGateProps) {
  const [fout, setFout] = useState(false);

  const handleBevestig = (leeftijdGenoeg: boolean) => {
    if (leeftijdGenoeg) {
      localStorage.setItem('digi_age_verified', 'true');
      onVerified();
    } else {
      setFout(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-digi-deep/60 backdrop-blur-md p-4 animate-fadeIn">
      <div className="w-full max-w-sm rounded-[32px] bg-white p-6 text-center shadow-2xl ring-1 ring-digi-lavdark">
        <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-digi-lavdark/40">
          <DigiSprite src={digiSprite('pose_blij2.png')} className="h-20 w-20" bounce />
        </div>
        
        <div className="inline-flex items-center gap-1.5 rounded-full bg-digi-purple/10 px-3 py-1 text-xs font-extrabold text-digi-purple mb-2">
          <span>👶</span> Leeftijdscheck (3+)
        </div>

        <h2 className="font-display text-2xl text-digi-deep">Welkom bij Digi!</h2>
        
        <p className="mt-2 text-sm font-semibold leading-relaxed text-digi-ink/75">
          Digi is er voor iedereen vanaf 3 jaar oud om te helpen praten over je gevoelens en leuke offline activiteiten te ontdekken.
        </p>

        {fout && (
          <div className="mt-3 rounded-2xl bg-amber-50 p-3 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
            Digi is speciaal gemaakt voor kinderen vanaf 3 jaar en ouder! Vraag eventueel een ouder of begeleider om samen te kijken.
          </div>
        )}

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            onClick={() => handleBevestig(true)}
            className="w-full rounded-2xl bg-digi-purple py-3 text-base font-extrabold text-white shadow-md shadow-digi-purple/20 transition-all hover:brightness-105 active:scale-95"
          >
            Ik ben 3 jaar of ouder 👍
          </button>
          
          <button
            onClick={() => handleBevestig(false)}
            className="w-full rounded-2xl bg-digi-lavdark/50 py-2.5 text-sm font-extrabold text-digi-ink/70 transition-all hover:bg-digi-lavdark"
          >
            Ik ben jonger dan 3
          </button>
        </div>
      </div>
    </div>
  );
}
