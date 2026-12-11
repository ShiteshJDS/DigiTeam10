import { useState } from 'react';
import { DigiSprite } from '@/components/DigiSprite';
import { digiSprite } from '@/lib/assets';

interface Props {
    onDone: () => void;
}

export function ApiSetupModal({ onDone }: Props) {
    const [geminiKey, setGeminiKey] = useState(
        () => localStorage.getItem('gemini_api_key') || '',
    );
    const [elevenLabsKey, setElevenLabsKey] = useState(
        () => localStorage.getItem('elevenlabs_api_key') || '',
    );

    const handleOpslaan = (e: React.FormEvent) => {
        e.preventDefault();
        const g = geminiKey.trim();
        const el = elevenLabsKey.trim();

        if (g) {
            localStorage.setItem('gemini_api_key', g);
            localStorage.setItem('digi_ai_mode', 'gemini');
        }
        if (el) {
            localStorage.setItem('elevenlabs_api_key', el);
        }

        localStorage.setItem('digi_api_setup_done', 'true');
        onDone();
    };

    const handleOverslaan = () => {
        localStorage.setItem('digi_api_setup_done', 'true');
        onDone();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B2A5C]/30 p-4 backdrop-blur-md">
            <form
                onSubmit={handleOpslaan}
                className="w-full max-w-md rounded-[28px] border border-white/85 bg-white/90 p-6 shadow-[0_16px_48px_rgba(59,42,92,0.18)] backdrop-blur-lg"
            >
                <div className="flex flex-col items-center text-center">
                    <DigiSprite
                        src={digiSprite('nieuwsgierig.png')}
                        className="h-24 w-24 object-contain"
                        float
                    />
                    <span className="mt-2 rounded-full bg-[#8B7CF6]/15 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#3B2A5C]">
                        Optionele koppeling
                    </span>
                    <h2 className="mt-1.5 font-display text-2xl font-extrabold text-[#3B2A5C]">
                        AI & Stem instellen
                    </h2>
                    <p className="mt-1 text-xs font-medium leading-relaxed text-[#3B2A5C]/75">
                        Vul je API-keys in zodat Digi direct kan praten en voorlezen (stem: Rachel). Je kunt dit ook overslaan en later bij Profiel instellen.
                    </p>
                </div>

                <div className="mt-5 space-y-3.5">
                    <div>
                        <label
                            htmlFor="setup-gemini-key"
                            className="block text-xs font-extrabold text-[#3B2A5C]"
                        >
                            Google Gemini API-key
                        </label>
                        <input
                            id="setup-gemini-key"
                            type="password"
                            value={geminiKey}
                            onChange={(e) => setGeminiKey(e.target.value)}
                            placeholder="AIzaSy..."
                            autoComplete="off"
                            className="mt-1 min-h-[44px] w-full rounded-2xl border border-white bg-white px-3.5 py-2.5 text-sm font-semibold text-[#3B2A5C] shadow-xs placeholder:text-[#3B2A5C]/40 focus:outline-none focus:ring-2 focus:ring-[#8B7CF6]"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="setup-elevenlabs-key"
                            className="block text-xs font-extrabold text-[#3B2A5C]"
                        >
                            ElevenLabs API-key (stem: Rachel)
                        </label>
                        <input
                            id="setup-elevenlabs-key"
                            type="password"
                            value={elevenLabsKey}
                            onChange={(e) => setElevenLabsKey(e.target.value)}
                            placeholder="sk_..."
                            autoComplete="off"
                            className="mt-1 min-h-[44px] w-full rounded-2xl border border-white bg-white px-3.5 py-2.5 text-sm font-semibold text-[#3B2A5C] shadow-xs placeholder:text-[#3B2A5C]/40 focus:outline-none focus:ring-2 focus:ring-[#8B7CF6]"
                        />
                    </div>
                </div>

                <p className="mt-3 text-center text-[11px] font-semibold text-[#3B2A5C]/60">
                    Sleutels blijven 100% lokaal op jouw eigen apparaat opgeslagen.
                </p>

                <div className="mt-5 flex gap-2.5">
                    <button
                        type="button"
                        onClick={handleOverslaan}
                        className="min-h-[48px] flex-1 rounded-full border border-white bg-white/80 py-3 font-display text-sm font-extrabold text-[#3B2A5C]/80 shadow-xs hover:bg-white active:scale-95"
                    >
                        Overslaan
                    </button>
                    <button
                        type="submit"
                        className="min-h-[48px] flex-1 rounded-full bg-[#8B7CF6] py-3 font-display text-sm font-extrabold text-white shadow-md transition-all hover:brightness-105 active:scale-95"
                    >
                        Opslaan & verder
                    </button>
                </div>
            </form>
        </div>
    );
}