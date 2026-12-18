import { drawFelt, drawCard, label, panel, suitIcon } from './render.js';
import { PALETTE as P } from './config.js';
export function drawTitle(ctx,time) {
  drawFelt(ctx,time);
  label(ctx,'A DUEL AT THE ASHEN PASS',640,82,19,P.gold);
  label(ctx,'EMBERDUEL',640,188,106,P.cream,'center','Georgia');
  label(ctx,'READ THE KNIGHT. BURN THE RIGHT CARD.',640,228,22,P.gold);
  ['EMBER','TIDE','THORN','STAR'].forEach((suit,i)=>drawCard(ctx,{suit,value:[8,6,1,9][i]},451+i*126,361+Math.abs(i-1.5)*11,{angle:(i-1.5)*.13,scale:1.04}));
  ['EMBER','THORN','TIDE','EMBER'].forEach((suit,i)=>{
    const x=484+i*46;
    suitIcon(ctx,suit,x,482,18);
    if(i<3)label(ctx,'>',x+23,487,15,P.muted);
  });
  label(ctx,'+3',654,487,15,P.gold);
  label(ctx,'|',680,487,14,P.muted);
  suitIcon(ctx,'STAR',706,482,18);
  label(ctx,'+1 NEUTRAL',725,487,14,P.gold,'left');
  label(ctx,'Out-read the Ashen Knight: play the element that devours his.',640,510,21,P.cream);
  label(ctx,'Every flame you burn is energy you cannot spend on the killing blow.',640,540,19,P.muted);
  panel(ctx,390,573,500,61,'#354731','#d5bd77');label(ctx,'CLICK OR PRESS ENTER TO DUEL',640,612,24,P.cream);
  label(ctx,'MOUSE / 1–5  PLAY     ← →  FOCUS     ENTER  COMMIT     P  PAUSE     M  MUTE',640,673,15,P.gold);
}
export function drawEnd(ctx,d,won) {
  ctx.fillStyle='#081310ed';ctx.fillRect(30,30,1220,660);
  label(ctx,'THE ASHEN PASS',640,114,19,P.gold);suitIcon(ctx,won?'EMBER':'THORN',640,178,47);
  label(ctx,won?'PASS RECLAIMED':'THE KNIGHT ENDURES',640,280,won?70:61,won?'#ffe3a4':'#c7d6c6','center','Georgia');
  label(ctx,won?'His banner falls. Your ember carries on.':'The Knight keeps the pass. Read him again.',640,330,24,P.cream);
  const stats=[['ROUNDS FOUGHT',d.round],['BIGGEST CLASH',d.stats.biggest],['CARDS BURNED',d.stats.burned]];
  stats.forEach(([title,value],i)=>{const x=350+i*290;panel(ctx,x-130,382,260,121,'#132820','#7c784c');label(ctx,String(value),x,443,49,P.gold,'center','Georgia');label(ctx,title,x,478,17,P.muted);});
  panel(ctx,402,549,476,68,'#33432e',P.gold);label(ctx,'R / ENTER / CLICK · DUEL AGAIN',640,591,23,P.cream);
  label(ctx,`YOU ${d.player.life}  /  KNIGHT ${d.knight.life}    ·    ONE PASS. ANOTHER CHANCE.`,640,657,16,P.gold);
}
export function drawPause(ctx) {
  ctx.fillStyle='#07110de8';ctx.fillRect(0,0,1280,720);panel(ctx,335,211,610,290,'#152a23',P.gold);
  label(ctx,'HOLD YOUR FIRE',640,306,49,P.cream,'center','Georgia');label(ctx,'The duel waits for you.',640,359,23,P.muted);label(ctx,'P / ESC · RESUME',640,435,24,P.gold);
}
