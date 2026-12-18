import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createDuel, playCard, resolveClash, nextRound, startRound } from '../game/src/duel.js';
import { buildDeck, cost, power } from '../game/src/cards.js';
import { pickKnight } from '../game/src/opponent.js';
import { directShot, scriptedClash } from '../game/src/shots.js';
import { createFX } from '../game/src/fx.js';
assert.equal(buildDeck().length,36);
assert.equal(power({suit:'EMBER',value:8},{suit:'THORN',value:6}),11);
const opening=createDuel(3);assert.equal(opening.player.energy,6);assert.equal(opening.knight.energy,6);
assert.equal(playCard(opening,-1),false);assert.equal(playCard(opening,1.5),false);
opening.player.energy=0;assert.equal(playCard(opening,0),false);
// Income happens before second wind, so an artificial negative bank exercises the safeguard.
opening.player.energy=-3;startRound(opening);assert.equal(opening.player.energy,Math.min(...opening.player.hand.map(cost)));assert.ok(opening.events.some(e=>e.type==='wind'));
let rounds=0,min=Infinity,max=0,heals=0,daggers=0,rekindles=0;
for(let seed=1;seed<=200;seed++){
  const d=createDuel(seed),history={};
  while(!d.winner && d.round<500){
    const index=pickKnight(d.player.hand,d.player.energy,history,d.rng);
    history[d.knight.hand[d.knightIndex].suit]=(history[d.knight.hand[d.knightIndex].suit]||0)+1;
    assert.ok(playCard(d,index));resolveClash(d);
    for(const who of ['player','knight']){assert.ok(d[who].life>=0&&d[who].life<=24);assert.ok(d[who].energy>=0&&d[who].energy<=10);assert.equal(d[who].hand.length,5);}
    const pool=[...d.deck,...d.discard,...d.player.hand,...d.knight.hand];assert.equal(pool.length,36);assert.equal(new Set(pool.map(c=>c.id)).size,36);
    heals+=d.events.filter(e=>e.type==='heal').length;daggers+=d.events.filter(e=>e.type==='dagger').length;rekindles+=d.events.filter(e=>e.type==='rekindle').length;d.events=[];
    if(!d.winner)nextRound(d);
  }
  assert.ok(['player','knight'].includes(d.winner));rounds+=d.round;min=Math.min(min,d.round);max=Math.max(max,d.round);
}
assert.ok(heals>0&&daggers>0&&rekindles>0);
const fixture=createDuel(42);fixture.player.life=20;scriptedClash(fixture,['EMBER',9],['THORN',1]);assert.equal(fixture.player.life,21);assert.equal(fixture.knight.life,13);
const double=createDuel(9);double.player.life=1;double.knight.life=1;scriptedClash(double,['EMBER',2],['THORN',1]);assert.equal(double.winner,'player');
const tie=createDuel(9);tie.player.life=1;tie.knight.life=1;scriptedClash(tie,['STAR',3],['THORN',4]);assert.equal(tie.winner,'knight');
for(const shot of ['cover','title','win','loss']){
  const view={},d=directShot(shot,7,view,createFX());assert.ok(d);
  if(shot==='cover'){assert.equal(d.round,7);assert.equal(d.player.life,16);assert.equal(d.knight.life,11);assert.equal(d.player.energy,6);assert.equal(d.player.hand.length,5);assert.deepEqual(d.played.powers,[11,6]);}
  if(shot==='win')assert.equal(d.winner,'player');if(shot==='loss')assert.equal(d.winner,'knight');
}
let parsed=0;
for(const file of readdirSync(new URL('../game/src/',import.meta.url)).filter(f=>f.endsWith('.js'))){const path=new URL('../game/src/'+file,import.meta.url);const result=spawnSync(process.execPath,['--input-type=module','--check'],{input:readFileSync(path),encoding:'utf8'});assert.equal(result.status,0,result.stderr);parsed++;}
console.log(JSON.stringify({duels:200,averageRounds:rounds/200,minRounds:min,maxRounds:max,heals,daggers,rekindles,parsedModules:parsed,fixtures:'specials, simultaneous falls, four shots passed'}));
