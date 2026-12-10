// Popular friendly default voices in ElevenLabs:
// 'EXAVITQu4vr4xnSDxMaL' (Rachel - warm, friendly, clear young female voice)
// '21m00Tcm4TlvDq8ikWAM' (Rachel default) or 'AZnzlk1XvdvUeBnXmlld' (Domi) or 'MF3mGyEYCl7XYWbV9V6O' (Elli)
export const DEFAULT_ELEVENLABS_VOICE_ID = 'EXAVITQu4vr4xnSDxMaL';

export async function generateSpeech(text: string, apiKey?: string, voiceId: string = DEFAULT_ELEVENLABS_VOICE_ID): Promise<string> {
  const key = apiKey || localStorage.getItem('elevenlabs_api_key') || import.meta.env.VITE_ELEVENLABS_API_KEY;
  if (!key) {
    throw new Error('Geen ElevenLabs API-key gevonden. Stel deze in via het instellingenmenu of .env.');
  }

  const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: 'POST',
    headers: {
      'Accept': 'audio/mpeg',
      'Content-Type': 'application/json',
      'xi-api-key': key,
    },
    body: JSON.stringify({
      text,
      model_id: 'eleven_multilingual_v2',
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75,
      },
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    if (response.status === 401) {
      throw new Error('Ongeldige ElevenLabs API-key. Controleer je sleutel.');
    }
    if (response.status === 429) {
      throw new Error('ElevenLabs API-limiet bereikt (quota overschreden). Probeer het later opnieuw.');
    }
    throw new Error(errorData.detail?.message || `ElevenLabs fout (${response.status}): Kon geen audio genereren.`);
  }

  const blob = await response.blob();
  return URL.createObjectURL(blob);
}
