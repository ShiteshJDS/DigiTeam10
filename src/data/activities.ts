import type { MoodId } from './moodThemes';

export interface Activity {
  id: string;
  titel: string;
  beschrijving: string;
  minuten: number;
  moods: MoodId[];
  icoon: string;
}

// 2-3 concrete offline activiteiten per mood (placeholders om in interviews te toetsen)
export const ACTIVITIES: Activity[] = [
  { id: 'blij-1', titel: 'Dankbaarheidslijstje', beschrijving: 'Schrijf 3 kleine dingen op waar je vandaag blij van werd.', minuten: 5, moods: ['blij'], icoon: 'creatief' },
  { id: 'blij-2', titel: 'Dans op je favoriete track', beschrijving: 'Zet één vrolijk nummer keihard op en dans in je kamer.', minuten: 4, moods: ['blij'], icoon: 'muziek' },
  { id: 'blij-3', titel: 'Stuur een lief kaartje of briefje', beschrijving: 'Maak een klein kaartje voor iemand die je waardeert.', minuten: 10, moods: ['blij'], icoon: 'creatief' },
  { id: 'nieuw-1', titel: 'Vind 3 gekke dingen buiten', beschrijving: 'Loop een blokje om en zoek 3 dingen die je nog nooit zag.', minuten: 15, moods: ['nieuwsgierig'], icoon: 'wandelen' },
  { id: 'nieuw-2', titel: 'Origami vouwen', beschrijving: 'Pak een stuk papier en vouw een kraanvogel of bootje.', minuten: 10, moods: ['nieuwsgierig'], icoon: 'creatief' },
  { id: 'nieuw-3', titel: 'Mini-experiment met water & zeep', beschrijving: 'Kijk hoe waterdruppels bewegen op papier met een druppel zeep.', minuten: 8, moods: ['nieuwsgierig'], icoon: 'creatief' },
  { id: 'rust-1', titel: 'Rustig thee drinken', beschrijving: 'Drink een kop thee zonder afleiding of schermen.', minuten: 10, moods: ['rustig'], icoon: 'koken' },
  { id: 'rust-2', titel: 'Wolken of bomen kijken', beschrijving: 'Kijk 5 minuten uit het raam naar de lucht of bomen.', minuten: 5, moods: ['rustig'], icoon: 'wandelen' },
  { id: 'rust-3', titel: 'Tekenen zonder doel', beschrijving: 'Laat je pen krabbelen over papier zonder na te denken.', minuten: 12, moods: ['rustig'], icoon: 'creatief' },
  { id: 'opg-1', titel: 'Kort sprintje of springen', beschrijving: 'Spring 20 keer zo hoog als je kan om energie kwijt te raken.', minuten: 3, moods: ['opgewonden'], icoon: 'sport' },
  { id: 'opg-2', titel: 'Plannen maken in een schrift', beschrijving: 'Schrijf al je toffe ideeën en dromen op.', minuten: 15, moods: ['opgewonden'], icoon: 'creatief' },
  { id: 'opg-3', titel: 'Hut bouwen of kamer restylen', beschrijving: 'Verplaats even een paar kussens of spullen voor een nieuwe vibe.', minuten: 20, moods: ['opgewonden'], icoon: 'creatief' },
  { id: 'verd-1', titel: 'Onder een zachte deken liggen', beschrijving: 'Kruip lekker weg met een kussen of knuffel en rust even uit.', minuten: 15, moods: ['verdrietig'], icoon: 'pauze' },
  { id: 'verd-2', titel: 'Gevoelens van je afschrijven', beschrijving: 'Schrijf op wat je dwarszit en scheur het blaadje daarna eventueel doormidden.', minuten: 10, moods: ['verdrietig'], icoon: 'creatief' },
  { id: 'verd-3', titel: 'Warm water over je handen', beschrijving: 'Voel hoe het warme water stroomt. Dat brengt je direct tot rust.', minuten: 3, moods: ['verdrietig'], icoon: 'pauze' },
  { id: 'boos-1', titel: 'In een kussen knijpen of slaan', beschrijving: 'Laat de fysieke spanning er even helemaal uit in een kussen.', minuten: 3, moods: ['boos'], icoon: 'sport' },
  { id: 'boos-2', titel: 'Stevig buiten doorstappen', beschrijving: 'Loop 10 minuten stevig de straat uit tot je hartslag rustiger wordt.', minuten: 10, moods: ['boos'], icoon: 'wandelen' },
  { id: 'boos-3', titel: 'Spanning wegblazen', beschrijving: 'Adem diep in door je neus en blaas met kracht uit alsof je een kaars uitblaast.', minuten: 4, moods: ['boos'], icoon: 'pauze' },
  { id: 'bang-1', titel: '5-4-3-2-1 aardingstechniek', beschrijving: 'Benoem 5 dingen die je ziet, 4 die je voelt, 3 die je hoort, 2 die je ruikt en 1 fijne gedachte.', minuten: 6, moods: ['bang'], icoon: 'pauze' },
  { id: 'bang-2', titel: 'Iets zwaars of warms vasthouden', beschrijving: 'Houd een warme beker of zware deken vast voor een geborgen gevoel.', minuten: 10, moods: ['bang'], icoon: 'pauze' },
  { id: 'bang-3', titel: 'Veilig plekje maken', beschrijving: 'Ga in een rustige hoek zitten waar jij je helemaal veilig voelt.', minuten: 10, moods: ['bang'], icoon: 'pauze' },
  { id: 'slaap-1', titel: 'Ogen dicht en luisteren', beschrijving: 'Leg je hoofd neer en luister naar de geluiden in huis of buiten.', minuten: 8, moods: ['slaperig'], icoon: 'pauze' },
  { id: 'slaap-2', titel: 'Spieren van top tot teen ontspannen', beschrijving: 'Span je tenen aan en ontspan. Werk zo rustig omhoog naar je hoofd.', minuten: 7, moods: ['slaperig'], icoon: 'pauze' },
  { id: 'slaap-3', titel: 'Licht dimmen en scherm uit', beschrijving: 'Doe de grote lamp uit en leg je telefoon in een andere hoek.', minuten: 5, moods: ['slaperig'], icoon: 'pauze' },
];

export function getActivitiesForMood(mood: MoodId): Activity[] {
  return ACTIVITIES.filter(a => a.moods.includes(mood));
}
