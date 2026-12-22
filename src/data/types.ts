import type { AvatarId } from '../components/CartoonAvatars';

export interface Player {
  id: string;
  name: string;
  avatarId: AvatarId;
  score: number;
}

export type WheelSliceType =
  | 'ශ්‍රී ලංකාවේ නිවාඩු සහ උත්සව'
  | 'ශ්‍රී ලංකාවේ භූගෝලය'
  | 'ක්‍රිකට්'
  | 'සිංහල ගීත'
  | 'ශ්‍රී ලාංකික වෙළෙඳ නාම'
  | 'හඬකැවූ වැඩසටහන්'
  | 'රූපවාහිනී කාටූන්'
  | 'සිංහල ටෙලිනාට්‍ය'
  | 'ශ්‍රී ලාංකික චිත්‍රපට'
  | 'ලංකාවේ ප්‍රසිද්ධ පුද්ගලයන්'
  | 'වරෙන් වලියට'
  | 'වැඩි අඩු'
  | 'අහපන් බලන්න';

export interface WheelSlice {
  id: WheelSliceType;
  label: WheelSliceType;
  shortLabel: string;
  color: string;
  textColor: string;
  kind: 'trivia' | 'duel' | 'dice' | 'ask';
}

export type TriviaCategory =
  | 'ශ්‍රී ලංකාවේ නිවාඩු සහ උත්සව'
  | 'ශ්‍රී ලංකාවේ භූගෝලය'
  | 'ක්‍රිකට්'
  | 'සිංහල ගීත'
  | 'ශ්‍රී ලාංකික වෙළෙඳ නාම'
  | 'හඬකැවූ වැඩසටහන්'
  | 'රූපවාහිනී කාටූන්'
  | 'සිංහල ටෙලිනාට්‍ය'
  | 'ශ්‍රී ලාංකික චිත්‍රපට'
  | 'ලංකාවේ ප්‍රසිද්ධ පුද්ගලයන්';

export interface TriviaQuestion {
  id: string;
  category: TriviaCategory;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
}

export interface DuelPrompt {
  id: string;
  text: string;
}
