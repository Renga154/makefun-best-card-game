export const WIDTH = 1280, HEIGHT = 720;
export const SUITS = {
  EMBER: { color: '#ff8046', verb: 'SCORCHES', prey: 'THORN' },
  TIDE: { color: '#57b6ff', verb: 'DROWNS', prey: 'EMBER' },
  THORN: { color: '#6fe08a', verb: 'ENTANGLES', prey: 'TIDE' },
  STAR: { color: '#ffd94d', verb: 'SHINES', prey: null },
};
export const RULES = { life: 24, energy: 6, income: 3, cap: 10, hand: 5, advantage: 3, starlight: 1, heal: 2 };
export const COSTS = [0,1,1,1,2,2,2,3,3,3];
export const LAYOUT = { cardW: 126, cardH: 176, handX: 340, handY: 575, spacing: 147, playedY: 240, playerX: 444, knightX: 710 };
export const TIMING = { travel: 0.2, flip: 0.68, impact: 0.83, hold: 1.85, step: 1 / 60 };
export const PALETTE = { gold: '#d9bd77', ink: '#101e1d', cream: '#fff2cd', muted: '#a7b5a4' };
