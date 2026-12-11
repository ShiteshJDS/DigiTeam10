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
  accent: string;
  badgeBg: string;
}

const DEFAULT_CONTACTEN: NaasteContact[] = [
  { id: 'vriend', rol: 'Vriend(in)', naam: '', telefoon: '', accent: '#FF6FA5', badgeBg: 'bg-pink-100 text-pink-700' },
  { id: 'ouder', rol: 'Ouder / verzorger', naam: '', telefoon: '', accent: '#40916C', badgeBg: 'bg-emerald-100 text-emerald-800' },
  { id: 'mentor', rol: 'Mentor / docent', naam: '', telefoon: '', accent: '#5B8CFF', badgeBg: 'bg-blue-100 text-blue-700' },
];

export function Hulp({ gaNaar }: Props) {
  const [contacten, setContacten] = useState<NaasteContact[]>(() => {
    try {
      const opgeslagen = localStorage.getItem('digi_naasten');
      if (!opgeslagen) return DEFAULT_CONTACTEN;
      const parsed = JSON.parse(opgeslagen);
      return DEFAULT_CONTACTEN.map((def) => {
        const match = parsed.find((p: any) => p.id === def.id);
        return match ? { ...def, naam: match.naam || '', telefoon: match.telefoon || '' } : def;
      });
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
        {/* Vriendelijke header met Digi-plaatje */}
        <header className="flex items-center gap-3.5 rounded-[28px] border border-white/80 bg-white/75 p-4 shadow-sm backdrop-blur-md">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-100/80 p-1">
            <DigiSprite
              src={digiSprite('pose_buig.png')}
              className="h-14 w-14 object-contain"
            />
          </div>
          <div>
            <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
              Altijd dichtbij
            </span>
            <h1 className="mt-0.5 font-display text-xl font-extrabold text-[#3B2A5C]">
              Hulp & steun
            </h1>
            <p className="mt-0.5 text-xs font-semibold text-[#3B2A5C]/75">
              Digi is een digitaal hulpmiddel · echte mensen staan voor je klaar
            </p>
          </div>
        </header>

        {/* (1) Iemand in je omgeving */}
        <section className="mt-5">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-pink-500 text-xs font-extrabold text-white">
              1
            </span>
            <h2 className="font-display text-base font-extrabold text-[#3B2A5C]">
              Iemand in je omgeving
            </h2>
          </div>
          <p className="mt-1 text-xs font-medium text-[#3B2A5C]/75">
            Zet hier iemand neer die je vertrouwt (blijft alleen op jouw telefoon).
          </p>

          <div className="mt-3 flex flex-col gap-3">
            {contacten.map((c) => {
              const isEditing = bewerkId === c.id;
              return (
                <article
                  key={c.id}
                  className="rounded-[28px] border border-white/85 bg-white/80 p-4 shadow-sm backdrop-blur-md"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
                        style={{ backgroundColor: c.accent }}
                      >
                        {c.id === 'vriend' && (
                          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                          </svg>
                        )}
                        {c.id === 'ouder' && (
                          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                            <polyline points="9 22 9 12 15 12 15 22" />
                          </svg>
                        )}
                        {c.id === 'mentor' && (
                          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                            <path d="M6 12v5c3 3 9 3 12 0v-5" />
                          </svg>
                        )}
                      </div>
                      <div>
                        <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${c.badgeBg}`}>
                          {c.rol}
                        </span>
                        <h3 className="mt-0.5 font-display text-base font-extrabold text-[#3B2A5C]">
                          {c.naam || 'Nog niet ingesteld'}
                        </h3>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => (isEditing ? setBewerkId(null) : startBewerken(c))}
                      className="min-h-[40px] rounded-full border border-white/80 bg-white/90 px-3.5 py-1.5 text-xs font-bold text-[#3B2A5C] shadow-xs hover:bg-white"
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
                        className="min-h-[44px] rounded-2xl border border-white/90 bg-white px-3.5 py-2 text-sm font-semibold text-[#3B2A5C] focus:outline-none"
                      />
                      <input
                        type="tel"
                        value={tempTel}
                        onChange={(e) => setTempTel(e.target.value)}
                        placeholder="Telefoonnummer (bijv. 0612345678)"
                        className="min-h-[44px] rounded-2xl border border-white/90 bg-white px-3.5 py-2 text-sm font-semibold text-[#3B2A5C] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => slaContactOp(c.id)}
                        className="min-h-[44px] rounded-full py-2.5 text-xs font-extrabold text-white shadow-sm"
                        style={{ backgroundColor: c.accent }}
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
                        className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full border border-white/80 bg-white/90 px-4 py-2 text-xs font-extrabold text-[#3B2A5C] shadow-xs transition-colors hover:bg-white"
                      >
                        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                        </svg>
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
                        className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold text-white shadow-sm transition-all hover:brightness-105"
                        style={{ backgroundColor: c.accent }}
                      >
                        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                        </svg>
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
        <section className="mt-5 rounded-[28px] border border-white/85 bg-gradient-to-br from-purple-100/85 to-white/80 p-4 shadow-sm backdrop-blur-md">
          <div className="flex items-center gap-3.5">
            <img
              src={digiSprite('nieuwsgierig.png')}
              alt=""
              className="h-16 w-16 shrink-0 object-contain"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#8B7CF6] text-[11px] font-extrabold text-white">
                  2
                </span>
                <h2 className="font-display text-base font-extrabold text-[#3B2A5C]">
                  Een gesprek oefenen
                </h2>
              </div>
              <p className="mt-1 text-xs font-medium leading-relaxed text-[#3B2A5C]/80">
                Vind je het spannend om te beginnen? Oefen samen met Digi wat je kunt zeggen.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => gaNaar('chat')}
            className="mt-3 min-h-[44px] w-full rounded-full bg-[#8B7CF6] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm transition-all hover:brightness-105 active:scale-95"
          >
            Oefen samen in Praat
          </button>
        </section>

        {/* (3) Professionele hulp */}
        <section className="mt-5">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#40916C] text-xs font-extrabold text-white">
              3
            </span>
            <h2 className="font-display text-base font-extrabold text-[#3B2A5C]">
              Professionele & anonieme hulp
            </h2>
          </div>
          <div className="mt-2.5 flex flex-col gap-2.5">
            {professioneleHulp.map((h) => (
              <article
                key={h.naam}
                className="rounded-[28px] border border-white/85 bg-white/80 p-4 shadow-sm backdrop-blur-md"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-3.5 w-3.5 shrink-0 rounded-full ring-2 ring-white"
                    style={{ backgroundColor: h.kleur || '#40916C' }}
                  />
                  <h3 className="font-display text-sm font-extrabold text-[#3B2A5C]">{h.naam}</h3>
                </div>
                <p className="mt-1.5 text-xs font-medium leading-relaxed text-[#3B2A5C]/80">
                  {h.omschrijving}
                </p>
                <a
                  href={h.actie.href}
                  className="mt-3 inline-flex min-h-[44px] items-center rounded-full px-4 py-2 text-xs font-extrabold text-white shadow-sm transition-all hover:brightness-105"
                  style={{ backgroundColor: h.kleur === '#f5c26b' ? '#d99b38' : h.kleur || '#40916C' }}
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
        className="mt-6 rounded-[28px] border border-white/90 bg-white/90 p-3.5 shadow-md backdrop-blur-md"
      >
        <p className="text-center text-[11px] font-extrabold uppercase tracking-wider text-[#3B2A5C]/75">
          Direct contact · gratis & vertrouwelijk
        </p>
        <div className="mt-2 grid grid-cols-3 gap-2">
          <a
            href="tel:08000432"
            className="flex min-h-[48px] flex-col items-center justify-center rounded-2xl bg-amber-100/90 px-2 py-2 text-center text-amber-950 transition-colors hover:bg-amber-200/80"
          >
            <span className="text-xs font-extrabold">Kindertelefoon</span>
            <span className="text-[11px] font-bold">0800-0432</span>
          </a>
          <a
            href="tel:08000113"
            className="flex min-h-[48px] flex-col items-center justify-center rounded-2xl bg-emerald-100/90 px-2 py-2 text-center text-emerald-950 transition-colors hover:bg-emerald-200/80"
          >
            <span className="text-xs font-extrabold">113 Zelfmoord</span>
            <span className="text-[11px] font-bold">0800-0113</span>
          </a>
          <a
            href="tel:112"
            className="flex min-h-[48px] flex-col items-center justify-center rounded-2xl bg-rose-100/90 px-2 py-2 text-center text-rose-950 transition-colors hover:bg-rose-200/80"
          >
            <span className="text-xs font-extrabold">Noodgeval</span>
            <span className="text-[11px] font-bold">Bel 112</span>
          </a>
        </div>
      </section>
    </div>
  );
}