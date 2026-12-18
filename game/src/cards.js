import { SUITS, COSTS, RULES } from './config.js';
export const cost = card => COSTS[card.value];
export const cardName = card => `${card.suit} ${card.value}`;
export const specialText = card => card.value === 9 ? 'BANNERLORD · win: heal 2' : card.value === 1 ? 'DAGGER · lose: strike 1' : '';
export function buildDeck() {
  return Object.keys(SUITS).flatMap(suit => Array.from({ length: 9 }, (_, n) => ({ suit, value: n + 1, id: `${suit}-${n+1}` })));
}
export function shuffle(cards, rng) {
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}
export const advantaged = (card, other) => SUITS[card.suit].prey === other.suit;
export const power = (card, other) => card.value + (card.suit === 'STAR' ? RULES.starlight : advantaged(card, other) ? RULES.advantage : 0);
export function advantageLine(a, b) {
  const c = advantaged(a,b) ? a : advantaged(b,a) ? b : null;
  return c ? `${c.suit} ${SUITS[c.suit].verb} ${SUITS[c.suit].prey} +3` : a.suit === 'STAR' || b.suit === 'STAR' ? 'STARLIGHT · +1 POWER' : 'STEEL MEETS STEEL';
}
