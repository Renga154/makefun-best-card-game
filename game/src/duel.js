import { RULES } from './config.js';
import { buildDeck, shuffle, cost, power, advantageLine } from './cards.js';
import { seededRandom } from './random.js';
import { pickKnight, knightTell } from './opponent.js';
export function createDuel(seed = 7) {
  const rng = seededRandom(seed);
  const side = () => ({ life: RULES.life, energy: RULES.energy, hand: [] });
  const d = { rng, deck: shuffle(buildDeck(),rng), discard: [], player: side(), knight: side(), round: 0, phase: 'ready', events: [], history: {}, stats: { biggest: 0, burned: 0 }, winner: null, played: null };
  refill(d); startRound(d); return d;
}
export function refill(d) {
  for (const who of ['player','knight']) while (d[who].hand.length < RULES.hand) {
    if (!d.deck.length) {
      d.deck = shuffle(d.discard.splice(0),d.rng);
      d.events.push({ type: 'rekindle' });
    }
    if (!d.deck.length) break;
    d[who].hand.push(d.deck.pop());
  }
}
export function startRound(d) {
  if (d.winner) return;
  d.round++; d.phase = 'choose'; d.played = null; d.result = null;
  for (const who of ['player','knight']) {
    const side = d[who];
    // The opening hand starts at six; income arrives on subsequent rounds.
    side.energy = Math.min(RULES.cap, side.energy + (d.round > 1 ? RULES.income : 0));
    const cheapest = Math.min(...side.hand.map(cost));
    if (side.energy < cheapest) { side.energy = cheapest; d.events.push({ type: 'wind', who }); }
  }
  d.knightIndex = pickKnight(d.knight.hand,d.knight.energy,d.history,d.rng);
  d.tell = knightTell(d.knight.hand[d.knightIndex],d.rng);
}
export function playCard(d, index) {
  if (d.winner || d.phase !== 'choose' || !Number.isInteger(index) || !d.player.hand[index] || cost(d.player.hand[index]) > d.player.energy) return false;
  const a = d.player.hand.splice(index,1)[0], b = d.knight.hand.splice(d.knightIndex,1)[0];
  d.player.energy -= cost(a); d.knight.energy -= cost(b);
  d.played = { player: a, knight: b, powers: [power(a,b),power(b,a)], banner: advantageLine(a,b) };
  d.history[a.suit] = (d.history[a.suit] || 0) + 1;
  d.stats.burned++; d.phase = 'reveal';
  d.events.push({ type: 'flip' }); return true;
}
export function resolveClash(d) {
  if (d.phase !== 'reveal') return;
  const [a,b] = d.played.powers, difference = Math.abs(a-b);
  d.stats.biggest = Math.max(d.stats.biggest,difference);
  const damage = (who, amount) => { d[who].life = Math.max(0,d[who].life-amount); d.events.push({type:'hurt',who,amount}); };
  if (a === b) { damage('player',1); damage('knight',1); }
  else {
    const winner = a > b ? 'player' : 'knight', loser = a > b ? 'knight' : 'player';
    damage(loser,difference);
    if (d.played[loser].value === 1) { damage(winner,1); d.events.push({type:'dagger',who:loser}); }
    if (d.played[winner].value === 9 && d[winner].life > 0) {
      const restored = Math.min(RULES.heal, RULES.life - d[winner].life);
      d[winner].life += restored;
      d.events.push({type:'heal',who:winner,amount:restored});
    }
  }
  d.discard.push(d.played.player,d.played.knight);
  if (d.player.life === 0 || d.knight.life === 0) {
    d.winner = d.player.life === 0 && d.knight.life === 0 ? (a > b ? 'player' : 'knight') : d.knight.life === 0 ? 'player' : 'knight';
    d.events.push({type:d.winner === 'player' ? 'win' : 'loss'});
  }
  d.result = { difference, tie: a === b, winner: a === b ? null : a > b ? 'player' : 'knight' };
  refill(d); d.phase = 'result';
}
export function nextRound(d) { if (d.phase === 'result' && !d.winner) startRound(d); }
