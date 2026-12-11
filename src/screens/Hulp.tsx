import { useState } from 'react';
import { DigiSprite } from '@/components/DigiSprite';
import { HULP } from '@/data/content';
import { digiSprite } from '@/lib/assets';
import type { Screen } from '@/types';

interface Props {
  gaNaar: (s: Screen) => void;
}

interface NaasteContact {
  id: string;
  rol: string;
  naam: string;
  telefoon: string;
}

const DEFAULT_CONTACTEN: NaasteContact[] = [
  { id: 'vriend', rol: 'Vriend(in)', naam: '', telefoon: '' },
  { id: 'ouder', rol: 'Ouder / verzorger', naam: '', telefoon: '' },
  { id: 'mentor', rol: 'Mentor / docent', naam: '', telefoon: '' },
];

export function Hulp({ gaNaar }: Props) {
  const [contacten, setContacten] = useState<NaasteContact[]>(() => {
    try {
      const opgeslagen = localStorage.getItem('digi_naasten');
      return opgeslagen ? JSON.parse(opgeslagen) : DEFAULT_CONTACTEN;
    } catch {
      return DEFAULT_CONTACTEN;
    }
  });
  const [bewerkId, setBewerkId] = useState<string | null>(null);
  const [tempNaam, setTempNaam] = useState('');
  const [tempTel, setTempTel] = useState('');

  const startBewerken = (c: NaasteContact) => {
    setBewerkId(c.id);
    setTempNaam(c.naam);
    setTempTel(c.telefoon);
  };

  const slaContactOp = (id: string) => {
    const nieuw = contacten.map((c) =>
      c.id === id ? { ...c, naam: tempNaam.trim(), telefoon: tempTel.trim() } : c,
    );
    setContacten(nieuw);
    localStorage.setItem('digi_naasten', JSON.stringify(nieuw));
    setBewerkId(null);
  };

  const professioneleHulp = HULP.filter(
    (h) => h.actie.href !== '#chat' && !h.naam.toLowerCase().includes('113'),
  );

  return (
    <div
      className="flex h-full min-h-0 flex-1 flex-col justify-between overflow-y-auto px-5 pt-5"
      style={{ paddingBottom: 'calc(5.75rem + env(safe-area-inset-bottom))' }}
    >
      <div>
        {/* Rustige header zonder animatie */}
        <header className="flex items-center gap-3.5">
          <DigiSprite
            src={digiSprite('pose_buig.png')}
            className="h-16 w-16 shrink-0 object-contain"
          />
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#3B2A5C]">
              Hulp & steun
            </h1>
            <p className="mt-0.5 text-xs font-semibold text-[#3B2A5C]/75">
              Digi is een digitaal hulpmiddel · echte mensen staan voor je klaar
            </p>
          </div>
        </header>

        {/* (1) Iemand in je omgeving */}
        <section className="mt-5">
          <h2 className="font-display text-base font-extrabold text-[#3B2A5C]">
            1. Iemand in je omgeving
          </h2>
          <p className="mt-0.5 text-xs font-medium text-[#3B2A5C]/70">
            Zet hier iemand neer die je vertrouwt (blijft alleen op jouw telefoon).
          </p>

          <div className="mt-3 flex flex-col gap-3">
            {contacten.map((c) => {
              const isEditing = bewerkId === c.id;
              return (
                <article
                  key={c.id}
                  className="rounded-[28px] border border-white/80 bg-white/75 p-4 shadow-sm backdrop-blur-md"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#3B2A5C]/60">
                        {c.rol}
                      </span>
                      <h3 className="font-display text-base font-extrabold text-[#3B2A5C]">
                        {c.naam || 'Nog niet ingesteld'}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => (isEditing ? setBewerkId(null) : startBewerken(c))}
                      className="min-h-[40px] rounded-full border border-white/80 bg-white/80 px-3.5 py-1.5 text-xs font-bold text-[#3B2A5C] hover:bg-white"
                    >
                      {isEditing ? 'Sluiten' : c.naam ? 'Wijzig' : 'Instellen'}
                    </button>
                  </div>

                  {isEditing ? (
                    <div className="mt-3 flex flex-col gap-2">
                      <input
                        type="text"
                        value={tempNaam}
                        onChange={(e) => setTempNaam(e.target.value)}
                        placeholder={`Naam van ${c.rol.toLowerCase()}`}
                        className="min-h-[44px] rounded-2xl border border-white/90 bg-white/90 px-3.5 py-2 text-sm font-semibold text-[#3B2A5C] focus:outline-none"
                      />
                      <input
                        type="tel"
                        value={tempTel}
                        onChange={(e) => setTempTel(e.target.value)}
                        placeholder="Telefoonnummer (bijv. 0612345678)"
                        className="min-h-[44px] rounded-2xl border border-white/90 bg-white/90 px-3.5 py-2 text-sm font-semibold text-[#3B2A5C] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => slaContactOp(c.id)}
                        className="min-h-[44px] rounded-full bg-[#8B7CF6] py-2.5 text-xs font-extrabold text-white shadow-sm"
                      >
                        Opslaan op telefoon
                      </button>
                    </div>
                  ) : (
                    <div className="mt-3 flex gap-2">
                      <a
                        href={
                          c.telefoon
                            ? `sms:${c.telefoon}?body=${encodeURIComponent('Hoi, heb je heel even tijd om te kletsen?')}`
                            : undefined
                        }
                        onClick={(e) => {
                          if (!c.telefoon) {
                            e.preventDefault();
                            startBewerken(c);
                          }
                        }}
                        className="flex min-h-[44px] flex-1 items-center justify-center rounded-full border border-white/80 bg-white/85 px-4 py-2 text-xs font-extrabold text-[#3B2A5C] shadow-sm transition-colors hover:bg-white"
                      >
                        Stuur bericht
                      </a>
                      <a
                        href={c.telefoon ? `tel:${c.telefoon}` : undefined}
                        onClick={(e) => {
                          if (!c.telefoon) {
                            e.preventDefault();
                            startBewerken(c);
                          }
                        }}
                        className="flex min-h-[44px] flex-1 items-center justify-center rounded-full bg-[#8B7CF6] px-4 py-2 text-xs font-extrabold text-white shadow-sm transition-all hover:brightness-105"
                      >
                        Bel
                      </a>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* (2) Een gesprek oefenen */}
        <section className="mt-5 rounded-[28px] border border-white/80 bg-white/75 p-4 shadow-sm backdrop-blur-md">
          <h2 className="font-display text-base font-extrabold text-[#3B2A5C]">
            2. Een gesprek oefenen
          </h2>
          <p className="mt-1 text-xs font-medium leading-relaxed text-[#3B2A5C]/80">
            Vind je het spannend om te beginnen? Oefen samen met Digi wat je kunt zeggen.
          </p>
          <button
            type="button"
            onClick={() => gaNaar('chat')}
            className="mt-3 min-h-[44px] rounded-full bg-[#8B7CF6] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm transition-all hover:brightness-105 active:scale-95"
          >
            Oefen in Praat
          </button>
        </section>

        {/* (3) Professionele hulp */}
        <section className="mt-5">
          <h2 className="font-display text-base font-extrabold text-[#3B2A5C]">
            3. Professionele & anonieme hulp
          </h2>
          <div className="mt-2.5 flex flex-col gap-2.5">
            {professioneleHulp.map((h) => (
              <article
                key={h.naam}
                className="rounded-[28px] border border-white/80 bg-white/75 p-4 shadow-sm backdrop-blur-md"
              >
                <h3 className="font-display text-sm font-extrabold text-[#3B2A5C]">{h.naam}</h3>
                <p className="mt-1 text-xs font-medium leading-relaxed text-[#3B2A5C]/80">
                  {h.omschrijving}
                </p>
                <a
                  href={h.actie.href}
                  className="mt-2.5 inline-flex min-h-[44px] items-center rounded-full border border-white/80 bg-white/90 px-4 py-2 text-xs font-extrabold text-[#3B2A5C] shadow-sm hover:bg-white"
                >
                  {h.actie.label}
                </a>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* (4) Duidelijke, altijd zichtbare strook onderaan voor 112, 113 en Kindertelefoon */}
      <section
        aria-label="Directe hulplijnen"
        className="mt-6 rounded-[28px] border border-white/90 bg-white/85 p-3.5 shadow-sm backdrop-blur-md"
      >
        <p className="text-center text-[11px] font-extrabold uppercase tracking-wider text-[#3B2A5C]/70">
          Direct contact · gratis & vertrouwelijk
        </p>
        <div className="mt-2 grid grid-cols-3 gap-2">
          <a
            href="tel:08000432"
            className="flex min-h-[44px] flex-col items-center justify-center rounded-2xl bg-[#8B7CF6]/15 px-2 py-2 text-center text-[#3B2A5C] transition-colors hover:bg-[#8B7CF6]/25"
          >
            <span className="text-xs font-extrabold">Kindertelefoon</span>
            <span className="text-[11px] font-semibold">0800-0432</span>
          </a>
          <a
            href="tel:08000113"
            className="flex min-h-[44px] flex-col items-center justify-center rounded-2xl bg-[#8B7CF6]/15 px-2 py-2 text-center text-[#3B2A5C] transition-colors hover:bg-[#8B7CF6]/25"
          >
            <span className="text-xs font-extrabold">113 Zelfmoord</span>
            <span className="text-[11px] font-semibold">0800-0113</span>
          </a>
          <a
            href="tel:112"
            className="flex min-h-[44px] flex-col items-center justify-center rounded-2xl bg-[#8B7CF6]/15 px-2 py-2 text-center text-[#3B2A5C] transition-colors hover:bg-[#8B7CF6]/25"
          >
            <span className="text-xs font-extrabold">Noodgeval</span>
            <span className="text-[11px] font-semibold">Bel 112</span>
          </a>
        </div>
      </section>
    </div>
  );
}