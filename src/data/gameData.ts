import type { DuelPrompt, TriviaQuestion, WheelSlice } from './types';
import { HOLIDAYS_AND_GEO_QUESTIONS } from './questionsHolidaysGeo';
import { CRICKET_AND_SONGS_QUESTIONS } from './questionsCricketSongs';
import { BRANDS_AND_DUBBED_QUESTIONS } from './questionsBrandsDubbed';
import { CARTOONS_AND_TELEDRAMA_QUESTIONS } from './questionsCartoonsTeledrama';
import { FILMS_AND_PEOPLE_QUESTIONS } from './questionsFilmsPeople';

export type {
  AvatarId,
} from '../components/CartoonAvatars';

export type {
  DuelPrompt,
  Player,
  TriviaCategory,
  TriviaQuestion,
  WheelSlice,
  WheelSliceType,
} from './types';

export const WHEEL_SLICES: WheelSlice[] = [
  {
    id: 'ශ්‍රී ලංකාවේ නිවාඩු සහ උත්සව',
    label: 'ශ්‍රී ලංකාවේ නිවාඩු සහ උත්සව',
    shortLabel: 'නිවාඩු සහ උත්සව',
    color: '#C85A32', // Terracotta
    textColor: '#FFF9EE',
    kind: 'trivia',
  },
  {
    id: 'ශ්‍රී ලංකාවේ භූගෝලය',
    label: 'ශ්‍රී ලංකාවේ භූගෝලය',
    shortLabel: 'ලංකාවේ භූගෝලය',
    color: '#E6B33D', // Mustard Gold
    textColor: '#3B261D',
    kind: 'trivia',
  },
  {
    id: 'වරෙන් වලියට',
    label: 'වරෙන් වලියට',
    shortLabel: 'වරෙන් වලියට',
    color: '#E07A5F', // Soft Coral
    textColor: '#3B261D',
    kind: 'duel',
  },
  {
    id: 'ක්‍රිකට්',
    label: 'ක්‍රිකට්',
    shortLabel: 'ක්‍රිකට්',
    color: '#3E8E8C', // Tropical Teal
    textColor: '#FFF9EE',
    kind: 'trivia',
  },
  {
    id: 'සිංහල ගීත',
    label: 'සිංහල ගීත',
    shortLabel: 'සිංහල ගීත',
    color: '#6B8E4E', // Olive Green
    textColor: '#FFF9EE',
    kind: 'trivia',
  },
  {
    id: 'ශ්‍රී ලාංකික වෙළෙඳ නාම',
    label: 'ශ්‍රී ලාංකික වෙළෙඳ නාම',
    shortLabel: 'වෙළෙඳ නාම',
    color: '#7A4E7D', // Retro Berry
    textColor: '#FFF9EE',
    kind: 'trivia',
  },
  {
    id: 'වැඩි අඩු',
    label: 'වැඩි අඩු',
    shortLabel: 'වැඩි අඩු',
    color: '#8C4256', // Vintage Burgundy
    textColor: '#FFF9EE',
    kind: 'dice',
  },
  {
    id: 'හඬකැවූ වැඩසටහන්',
    label: 'හඬකැවූ වැඩසටහන්',
    shortLabel: 'හඬකැවූ වැඩසටහන්',
    color: '#4A588A', // Warm Indigo
    textColor: '#FFF9EE',
    kind: 'trivia',
  },
  {
    id: 'රූපවාහිනී කාටූන්',
    label: 'රූපවාහිනී කාටූන්',
    shortLabel: 'රූපවාහිනී කාටූන්',
    color: '#D96B27', // Warm Tangerine
    textColor: '#FFF9EE',
    kind: 'trivia',
  },
  {
    id: 'සිංහල ටෙලිනාට්‍ය',
    label: 'සිංහල ටෙලිනාට්‍ය',
    shortLabel: 'සිංහල ටෙලිනාට්‍ය',
    color: '#D48C2A', // Retro Ochre
    textColor: '#3B261D',
    kind: 'trivia',
  },
  {
    id: 'ශ්‍රී ලාංකික චිත්‍රපට',
    label: 'ශ්‍රී ලාංකික චිත්‍රපට',
    shortLabel: 'සිංහල චිත්‍රපට',
    color: '#5B6C3E', // Vintage Moss
    textColor: '#FFF9EE',
    kind: 'trivia',
  },
  {
    id: 'අහපන් බලන්න',
    label: 'අහපන් බලන්න',
    shortLabel: 'අහපන් බලන්න',
    color: '#2E6F6D', // Deep Tropical Teal
    textColor: '#FFF9EE',
    kind: 'ask',
  },
  {
    id: 'ලංකාවේ ප්‍රසිද්ධ පුද්ගලයන්',
    label: 'ලංකාවේ ප්‍රසිද්ධ පුද්ගලයන්',
    shortLabel: 'ප්‍රසිද්ධ පුද්ගලයන්',
    color: '#A64B2A', // Burnt Sienna
    textColor: '#FFF9EE',
    kind: 'trivia',
  },
];

// Deterministically distribute correct option slots evenly across 0..3 using each question ID
function balanceOptionPositions(questions: TriviaQuestion[]): TriviaQuestion[] {
  return questions.map((q) => {
    let hash = 2166136261;
    for (let i = 0; i < q.id.length; i++) {
      hash ^= q.id.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const shift = Math.abs(hash) % 4;
    if (shift === 0) return q;

    const rotated: [string, string, string, string] = [
      q.options[(4 - shift) % 4],
      q.options[(5 - shift) % 4],
      q.options[(6 - shift) % 4],
      q.options[(7 - shift) % 4],
    ];
    return {
      ...q,
      options: rotated,
      correctIndex: (q.correctIndex + shift) % 4,
    };
  });
}

// 500 questions total: 50 questions per each of the 10 trivia categories
export const TRIVIA_BANK: TriviaQuestion[] = balanceOptionPositions([
  ...HOLIDAYS_AND_GEO_QUESTIONS,
  ...CRICKET_AND_SONGS_QUESTIONS,
  ...BRANDS_AND_DUBBED_QUESTIONS,
  ...CARTOONS_AND_TELEDRAMA_QUESTIONS,
  ...FILMS_AND_PEOPLE_QUESTIONS,
]);

// 50 fun category prompts for වරෙන් වලියට (bid how many examples you can name)
export const DUEL_PROMPTS: DuelPrompt[] = [
  { id: 'dp-1', text: 'බල්ලෙක් ප්‍රධාන චරිතය ලෙස ඉන්න චිත්‍රපට හෝ කාටූන්' },
  { id: 'dp-2', text: '‘එම්’ අකුරෙන් පටන් ගන්නා චිත්‍රපට' },
  { id: 'dp-3', text: '‘ස’ අකුරෙන් පටන් ගන්නා රටවල්' },
  { id: 'dp-4', text: 'අවුරුදු කෑම මේසයේ තියෙන රසකැවිලි' },
  { id: 'dp-5', text: 'ලංකාවේ පරිපාලන දිස්ත්‍රික්ක' },
  { id: 'dp-6', text: 'කහ පාට පළතුරු හෝ එළවළු' },
  { id: 'dp-7', text: 'ශ්‍රී ලංකා ක්‍රිකට් ක්‍රීඩකයන්ගේ නම්' },
  { id: 'dp-8', text: 'ජනප්‍රිය සිංහල ටෙලිනාට්‍ය' },
  { id: 'dp-9', text: 'සත්තු ප්‍රධාන චරිත ලෙස ඉන්න චිත්‍රපට හෝ කාටූන්' },
  { id: 'dp-10', text: '‘ක’ අකුරෙන් පටන් ගන්නා සිංහල චිත්‍රපට හෝ ගීත' },
  { id: 'dp-11', text: 'කඩෙන් ගන්න පුළුවන් කෙටි කෑම වර්ග (ෂෝට් ඊට්ස්)' },
  { id: 'dp-12', text: 'සිංහල සිනමාවේ ජනප්‍රිය නළු නිළියන්ගේ නම්' },
  { id: 'dp-13', text: 'කුස්සියේ උයන්න භාවිතා කරන උපකරණ හෝ බඩු' },
  { id: 'dp-14', text: 'වතුරේ ජීවත් වෙන සතුන්' },
  { id: 'dp-15', text: 'ලංකාවේ ප්‍රසිද්ධ දියඇලි හෝ ගංගා' },
  { id: 'dp-16', text: 'සිංහල අවුරුදු ජන ක්‍රීඩා' },
  { id: 'dp-17', text: '‘ක’ අකුරෙන් පටන් ගන්නා ලංකාවේ නගර හෝ ගම්' },
  { id: 'dp-18', text: 'සංගීත භාණ්ඩ වර්ග' },
  { id: 'dp-19', text: 'රතු පාට දේවල් (කෑම, වස්තු හෝ ස්වභාවික දේවල්)' },
  { id: 'dp-20', text: 'මංගල උත්සවයකදී අනිවාර්යයෙන්ම දකින්න ලැබෙන දේවල්' },
  { id: 'dp-21', text: 'සිංහල ගායක ගායිකාවන්ගේ නම්' },
  { id: 'dp-22', text: '‘ඒ’ අකුරෙන් පටන් ගන්නා ඉංග්‍රීසි චිත්‍රපට' },
  { id: 'dp-23', text: 'පොල් ගසෙන් අපට ලැබෙන ප්‍රයෝජන හෝ නිෂ්පාදන' },
  { id: 'dp-24', text: 'ශ්‍රී ලංකාවේ සාම්ප්‍රදායික කෑම වර්ග' },
  { id: 'dp-25', text: '‘ම’ අකුරෙන් පටන් ගන්නා සතුන්' },
  { id: 'dp-26', text: 'ගමේ පොළේදී විකුණන්න තියෙන දේවල්' },
  { id: 'dp-27', text: 'පන්සලකදී දකින්න ලැබෙන දේවල්' },
  { id: 'dp-28', text: 'වැසි දවසක අපි කරන හෝ භාවිතා කරන දේවල්' },
  { id: 'dp-29', text: 'ලෝකයේ ප්‍රසිද්ධ අගනගර' },
  { id: 'dp-30', text: 'බස් රථයක ගමන් කරන විට අපි දකින දේවල්' },
  { id: 'dp-31', text: 'රෝහලකදී හෝ වෛද්‍ය සායනයකදී දකින්න ලැබෙන දේවල්' },
  { id: 'dp-32', text: 'පාසල් බෑගය ඇතුළේ තියෙන දේවල්' },
  { id: 'dp-33', text: '‘ප’ අකුරෙන් පටන් ගන්නා පළතුරු හෝ එළවළු' },
  { id: 'dp-34', text: 'ශ්‍රී ලංකාවේ ජාතික වනෝද්‍යාන හෝ සංචාරක ස්ථාන' },
  { id: 'dp-35', text: 'රූපවාහිනියේ විකාශය වූ ජනප්‍රිය කාටූන් වැඩසටහන්' },
  { id: 'dp-36', text: 'ශ්‍රී ලාංකික වෙළෙඳ නාම (බීම, බිස්කට්, සබන් ආදිය)' },
  { id: 'dp-37', text: 'ක්‍රිකට් ක්‍රීඩාවට සම්බන්ධ වචන හෝ උපකරණ' },
  { id: 'dp-38', text: 'ප්‍රසිද්ධ සුපිරි වීර (Superhero) චරිත' },
  { id: 'dp-39', text: 'රාත්‍රී අහසේ දකින්න ලැබෙන දේවල්' },
  { id: 'dp-40', text: 'ගමේ ගෙදරක මිදුලේ වැවෙන ගස් හෝ මල් වර්ග' },
  { id: 'dp-41', text: 'ශ්‍රී ලංකාවේ රජයේ නිවාඩු දින හෝ පොහොය දින' },
  { id: 'dp-42', text: 'පියාඹන්න පුළුවන් කුරුල්ලන් හෝ කෘමීන්' },
  { id: 'dp-43', text: '‘බ’ අකුරෙන් පටන් ගන්නා රටවල් හෝ නගර' },
  { id: 'dp-44', text: 'මුහුදු වෙරළකට ගිය විට දකින්න ලැබෙන දේවල්' },
  { id: 'dp-45', text: 'සිංහල හඬකැවූ විදේශීය රූපවාහිනී කතා මාලා' },
  { id: 'dp-46', text: 'රසවත් කේක් හෝ අතුරුපස වර්ග' },
  { id: 'dp-47', text: 'රස්සාවල් හෝ වෘත්තීන් (ගුරු, වෛද්‍ය ආදිය)' },
  { id: 'dp-48', text: '‘අ’ අකුරෙන් පටන් ගන්නා සිංහල පිරිමි හෝ ගැහැනු නම්' },
  { id: 'dp-49', text: 'මෝටර් රථයක හෝ යතුරුපැදියක ඇති කොටස්' },
  { id: 'dp-50', text: 'සිංහල සිනමාවේ ජනප්‍රිය චිත්‍රපට' },
];
