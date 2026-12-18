import { SUITS } from './config.js';
import { cost } from './cards.js';
export const TELLS = {
  EMBER: 'Smoke curls from the Knight’s gauntlet…',
  TIDE: 'A silver drop runs along his blade…',
  THORN: 'His fingers tighten around a living vine…',
  STAR: 'A golden glint escapes beneath his visor…',
};
export function pickKnight(hand, energy, history, rng) {
  const options = hand.map((card,index) => ({card,index})).filter(x => cost(x.card) <= energy);
  const habit = Object.keys(SUITS).sort((a,b) => (history[b] || 0) - (history[a] || 0))[0];
  const bluff = rng() < 0.22;
  return options.map(x => ({ ...x, score: (bluff ? 10 - x.card.value : x.card.value) + (SUITS[x.card.suit].prey === habit ? 4 : 0) + rng() * 5 }))
    .sort((a,b) => b.score - a.score)[0].index;
}
export function knightTell(card, rng) {
  const others = Object.keys(SUITS).filter(s => s !== card.suit);
  const suit = rng() < 0.65 ? card.suit : others[Math.floor(rng() * others.length)];
  return { suit, text: TELLS[suit] };
}
