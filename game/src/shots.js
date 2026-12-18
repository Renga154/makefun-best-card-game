import { createDuel, playCard, resolveClash, nextRound } from './duel.js';
import { burst, floatNumber, updateFX, risingEmbers } from './fx.js';
// Move a real, unique card into the next scripted draw slot; conserve the deck.
function scriptCard(d,who,suit,value) {
  const pools=[d.player.hand,d.knight.hand,d.deck,d.discard],hand=d[who].hand;
  for(const pool of pools){const index=pool.findIndex(c=>c.suit===suit&&c.value===value);if(index<0)continue;
    if(pool===hand){[hand[0],hand[index]]=[hand[index],hand[0]];}else{[hand[0],pool[index]]=[pool[index],hand[0]];}return;
  }
  throw new Error('Scripted card missing');
}
export function scriptedClash(d,a,b) {
  scriptCard(d,'player',...a);scriptCard(d,'knight',...b);d.knightIndex=0;
  playCard(d,0);resolveClash(d);
}
function scriptOpening(d) {
  d.clashLog=[];
  for(let i=0;i<6;i++){
    const pair=i<4?[['STAR',3],['THORN',4]]:i===4?[['THORN',2],['EMBER',3]]:[['EMBER',3],['THORN',2]];
    scriptedClash(d,...pair);
    d.clashLog.push({
      round:d.round,player:d.played.player.suit,knight:d.played.knight.suit,
      winner:d.result.winner,difference:d.result.difference,tie:d.result.tie
    });
    nextRound(d);
  }
  return d.clashLog;
}
export function directShot(name,seed,view,fx) {
  if(!['cover','title','win','loss'].includes(name))return null;
  const d=createDuel(seed);view.screen=name==='cover'?'table':name;view.phaseTime=1.2;view.dealTime=2;view.time=5;
  if(name==='title'){
    // Keep the title's opening hand and round intact.
    d.clashLog=scriptOpening(createDuel(seed));
    for(let i=0;i<300;i++)updateFX(fx,1/60,true);
  }else{
    scriptOpening(d);
    if(name==='cover'){
      // The cover is a resource fixture: nine energy before the three-pip burn.
      d.player.energy=9;
      scriptedClash(d,['EMBER',8],['THORN',6]);
      d.tell={suit:'THORN',text:'His fingers tighten around a living vine…'};
      burst(fx,640,260);updateFX(fx,.9);floatNumber(fx,'−5',865,289,'#ff9b70');
    }else{
      while(!d.winner){scriptedClash(d,name==='win'?['EMBER',8]:['THORN',2],name==='win'?['THORN',6]:['EMBER',8]);if(!d.winner)nextRound(d);}
      if(name==='win'){risingEmbers(fx);updateFX(fx,.65);}
    }
  }
  view.life={player:d.player.life,knight:d.knight.life};d.events=[];
  return d;
}
