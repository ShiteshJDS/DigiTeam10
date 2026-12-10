export const DIGI_NAME = 'Digi';
export const TAGLINE = 'Jouw digitale maatje';

export type MoodId =
  | 'blij'
  | 'nieuwsgierig'
  | 'rustig'
  | 'opgewonden'
  | 'verdrietig'
  | 'boos'
  | 'bang'
  | 'slaperig';

export interface MoodTheme {
  id: MoodId;
  label: string;
  bg1: string;
  bg2: string;
  bg3: string;
  accent: string;
  glow: string;
  deeltjesType: 'glitter' | 'lichtpunt' | 'bubbel' | 'sterren' | 'druppel' | 'warmtegolf' | 'fonkel' | 'maan';
  reactie: string;
  vervolg: string;
}

export const MOOD_THEMES: Record<MoodId, MoodTheme> = {
  blij: {
    id: 'blij',
    label: 'Blij',
    bg1: '#FFE7A3',
    bg2: '#FFB6A0',
    bg3: '#FF8FBF',
    accent: '#FF6FA5',
    glow: 'rgba(255, 111, 165, 0.35)',
    deeltjesType: 'glitter',
    reactie: 'Yes, dat is fijn om te horen! Laten we die energie goed gebruiken.',
    vervolg: 'Zin om die goede bui offline te vieren? Ik heb wat ideeën voor je.',
  },
  nieuwsgierig: {
    id: 'nieuwsgierig',
    label: 'Nieuwsgierig',
    bg1: '#C8F3EA',
    bg2: '#8ED3E6',
    bg3: '#B5A5FF',
    accent: '#5B8CFF',
    glow: 'rgba(91, 140, 255, 0.35)',
    deeltjesType: 'lichtpunt',
    reactie: 'Oeh, nieuwsgierig! Daar word ik zelf ook vrolijk van.',
    vervolg: 'Wil je iets nieuws ontdekken — weg van je scherm? Kijk maar mee.',
  },
  rustig: {
    id: 'rustig',
    label: 'Rustig',
    bg1: '#DDE9FF',
    bg2: '#D5E0F7',
    bg3: '#E6D9F7',
    accent: '#8B7CF6',
    glow: 'rgba(139, 124, 246, 0.3)',
    deeltjesType: 'bubbel',
    reactie: 'Rustig is helemaal oké. Fijn dat je even de tijd neemt.',
    vervolg: 'Wil je die rust vasthouden? Dit past misschien bij je.',
  },
  opgewonden: {
    id: 'opgewonden',
    label: 'Opgewonden',
    bg1: '#FF9BCB',
    bg2: '#FFB26B',
    bg3: '#FFE27A',
    accent: '#FF4D8D',
    glow: 'rgba(255, 77, 141, 0.4)',
    deeltjesType: 'sterren',
    reactie: 'Wat een energie! Lekker bezig.',
    vervolg: 'Zullen we die energie ergens in stoppen? Ik denk mee.',
  },
  verdrietig: {
    id: 'verdrietig',
    label: 'Verdrietig',
    bg1: '#BCC8E6',
    bg2: '#A3B2D6',
    bg3: '#CBC3E4',
    accent: '#6C7FB8',
    glow: 'rgba(108, 127, 184, 0.3)',
    deeltjesType: 'druppel',
    reactie: 'Balen dat je je zo voelt. Je hoeft het niet alleen te dragen, hoor.',
    vervolg: 'Wil je erover praten met mij, of eerst iets doen dat je afleiding geeft?',
  },
  boos: {
    id: 'boos',
    label: 'Boos',
    bg1: '#FFB5A8',
    bg2: '#F5827F',
    bg3: '#C66BA3',
    accent: '#D84B5F',
    glow: 'rgba(216, 75, 95, 0.35)',
    deeltjesType: 'warmtegolf',
    reactie: 'Boos zijn mag. Ergens boos over zijn betekent dat het je raakt.',
    vervolg: 'Wil je het kwijt in een gesprek, of de spanning eruit bewegen?',
  },
  bang: {
    id: 'bang',
    label: 'Bang',
    bg1: '#5A4B9C',
    bg2: '#7B6BC2',
    bg3: '#A89BE3',
    accent: '#C7B8FF',
    glow: 'rgba(199, 184, 255, 0.35)',
    deeltjesType: 'fonkel',
    reactie: 'Dapper dat je dit zegt. Bang voelen is niet gek — het is een signaal.',
    vervolg: 'Laten we samen kijken wat jou nu kan helpen. Je bent niet alleen.',
  },
  slaperig: {
    id: 'slaperig',
    label: 'Slaperig',
    bg1: '#2D2A5C',
    bg2: '#4B3F80',
    bg3: '#8E7CC3',
    accent: '#B9A7FF',
    glow: 'rgba(185, 167, 255, 0.3)',
    deeltjesType: 'maan',
    reactie: 'Moe? Dan is je telefoon vast ook al een tijdje aan, hè.',
    vervolg: 'Rust is belangrijk. Dit kan je helpen om echt tot rust te komen.',
  },
};
