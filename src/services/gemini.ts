import { DIGI_SYSTEM_PROMPT } from '@/lib/prompt';

interface GeminiMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export async function callGeminiApi(
  apiKey: string,
  message: string,
  history: { role: string; content: string }[]
): Promise<{ response: string; safety: boolean }> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

  // Map history to Gemini contents format
  const contents: GeminiMessage[] = history.map((h) => ({
    role: h.role === 'user' ? 'user' : 'model',
    parts: [{ text: h.content }],
  }));

  // Add current user message
  contents.push({
    role: 'user',
    parts: [{ text: message }],
  });

  const payload = {
    system_instruction: {
      parts: [{ text: DIGI_SYSTEM_PROMPT }],
    },
    contents,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 800,
    },
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Gemini API fout: ${res.status} ${res.statusText}`);
  }

  const data = await res.json();
  const candidate = data.candidates?.[0];
  const responseText = candidate?.content?.parts?.[0]?.text;

  if (!responseText) {
    throw new Error('Geen geldig antwoord ontvangen van de Gemini API.');
  }

  // Basic crisis / safety detection
  const lowerText = responseText.toLowerCase();
  const safety =
    lowerText.includes('113') ||
    lowerText.includes('zelfmoordpreventie') ||
    lowerText.includes('kindertelefoon') ||
    lowerText.includes('acuut gevaar');

  return {
    response: responseText,
    safety,
  };
}
