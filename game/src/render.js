import { SUITS, LAYOUT as L, PALETTE as P, RULES, TIMING } from './config.js';
import { cost } from './cards.js';
export function label(ctx,text,x,y,size=20,color=P.cream,align='center',font='sans-serif') {
  ctx.fillStyle=color;ctx.font=`700 ${size}px ${font}`;ctx.textAlign=align;ctx.fillText(text,x,y);
}
export function panel(ctx,x,y,w,h,fill='#102421',stroke=P.gold,r=12) {
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=1.5;ctx.stroke();
}
export function suitIcon(ctx,suit,x,y,size) {
  ctx.save();ctx.translate(x,y);ctx.scale(size/40,size/40);ctx.fillStyle=SUITS[suit].color;ctx.beginPath();
  if(suit==='EMBER') { ctx.moveTo(0,-23);ctx.bezierCurveTo(0,-6,23,-7,17,13);ctx.bezierCurveTo(10,30,-20,23,-17,7);ctx.bezierCurveTo(-16,-2,-5,-7,0,-23); }
  if(suit==='TIDE') { ctx.moveTo(-23,14);ctx.bezierCurveTo(-7,13,-13,-17,9,-18);ctx.bezierCurveTo(25,-19,24,1,10,0);ctx.bezierCurveTo(14,-10,1,-9,2,1);ctx.bezierCurveTo(3,9,15,13,24,9);ctx.lineTo(21,20);ctx.lineTo(-23,20); }
  if(suit==='THORN') { ctx.moveTo(-18,19);ctx.bezierCurveTo(-27,-10,-6,-23,22,-22);ctx.bezierCurveTo(22,7,10,24,-18,19); }
  if(suit==='STAR') for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?10:24;const x=Math.cos(a)*r,y=Math.sin(a)*r;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}
  ctx.closePath();ctx.fill();
  if(suit==='THORN'){ctx.strokeStyle='#163b27';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-16,18);ctx.lineTo(13,-12);ctx.stroke();}
  ctx.restore();
}
export function drawCard(ctx,card,x,y,{angle=0,scale=1,flip=1,back=false,focus=false,dim=false}={}) {
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale*Math.max(.025,Math.abs(flip)),scale);
  ctx.shadowColor='#000a';ctx.shadowBlur=16;ctx.shadowOffsetY=8;
  panel(ctx,-L.cardW/2,-L.cardH/2,L.cardW,L.cardH,back?'#173a35':'#142b29',focus?'#fff1a9':back?P.gold:SUITS[card.suit].color,10);
  ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  if(back){
    ctx.strokeStyle='#b3975b';ctx.lineWidth=1;ctx.strokeRect(-53,-77,106,154);
    ctx.rotate(Math.PI/4);ctx.strokeRect(-28,-28,56,56);ctx.rotate(-Math.PI/4);suitIcon(ctx,'EMBER',0,0,36);
  } else {
    const color=SUITS[card.suit].color;
    ctx.fillStyle=color;ctx.globalAlpha=.1;ctx.fillRect(-52,-75,104,150);ctx.globalAlpha=1;
    label(ctx,String(card.value),-48,-37,43,P.cream,'left','Georgia');suitIcon(ctx,card.suit,38,-55,19);
    suitIcon(ctx,card.suit,0,-9,48);
    label(ctx,card.suit,0,37,16,color);
    for(let i=0;i<cost(card);i++){ctx.beginPath();ctx.arc((i-(cost(card)-1)/2)*13,51,3.5,0,Math.PI*2);ctx.fillStyle=P.gold;ctx.fill();}
    if(card.value===9 || card.value===1){label(ctx,card.value===9?'BANNERLORD':'DAGGER',0,67,11,P.cream);label(ctx,card.value===9?'WIN: HEAL 2':'LOSE: STRIKE 1',0,80,9,P.gold);suitIcon(ctx,card.suit,45,66,10);}
    else {suitIcon(ctx,card.suit,-43,68,12);label(ctx,String(card.value),44,73,16,color);}
    if(dim){ctx.fillStyle='#081210a0';ctx.fillRect(-60,-85,120,170);}
  }
  if(focus){ctx.strokeStyle='#fff4bf';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(-67,-92,134,184,12);ctx.stroke();}
  ctx.restore();
}
export function drawFelt(ctx,time=0) {
  const glow=ctx.createRadialGradient(640,320,30,640,360,760);glow.addColorStop(0,'#284b3c');glow.addColorStop(.55,'#142d28');glow.addColorStop(1,'#080f10');ctx.fillStyle=glow;ctx.fillRect(0,0,1280,720);
  ctx.fillStyle='#ffffff03';for(let y=0;y<720;y+=6)for(let x=(y%12);x<1280;x+=12)ctx.fillRect(x,y,1,1);
  ctx.strokeStyle='#9a8348';ctx.lineWidth=2;ctx.strokeRect(18,18,1244,684);ctx.strokeStyle='#9a83483b';ctx.strokeRect(26,26,1228,668);
  for(const x of [35,1245])for(const y of [35,685]){ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);ctx.strokeStyle=P.gold;ctx.strokeRect(-6,-6,12,12);ctx.restore();}
  ctx.beginPath();ctx.arc(640,340,146,0,Math.PI*2);ctx.strokeStyle='#c5ab5a38';ctx.stroke();
  ctx.beginPath();ctx.arc(640,340,132,0,Math.PI*2);ctx.strokeStyle='#c5ab5a18';ctx.stroke();
}
function resources(ctx,side,x,y,name,shownLife) {
  label(ctx,name,x,y,18,P.cream,'left');label(ctx,`${side.life}`,x+205,y+1,32,P.cream,'right','Georgia');
  panel(ctx,x,y+13,205,12,'#090f10','#6e7754',4);
  ctx.fillStyle='#94c68c';ctx.fillRect(x+2,y+15,201*Math.max(0,shownLife)/RULES.life,8);
  label(ctx,'LIFE',x,y+45,11,P.muted,'left');label(ctx,`${side.energy} / 10 ENERGY`,x+205,y+45,13,P.gold,'right');
  for(let i=0;i<10;i++){ctx.beginPath();ctx.arc(x+8+i*21,y+63,5,0,Math.PI*2);ctx.fillStyle=i<side.energy?'#e4c779':'#34463c';ctx.fill();}
}
export function handPose(index,view) {
  const focus=view.hover>=0?view.hover:view.focus;
  return {x:L.handX+index*L.spacing,y:L.handY+Math.abs(index-2)*7-(focus===index?23:0),angle:(index-2)*.035};
}
function drawClashLog(ctx,log) {
  panel(ctx,1005,374,210,94,P.ink,P.gold,8);
  label(ctx,'CLASH LOG',1110,388,12,P.gold);
  log.slice(-6).forEach(({round,player,knight,winner,difference,tie},i)=>{
    const y=401+i*12;
    label(ctx,String(round),1029,y,11,P.muted,'right');
    suitIcon(ctx,player,1058,y-4,9);
    suitIcon(ctx,knight,1088,y-4,9);
    const result=tie?'TIE':winner==='player'?`YOU +${difference}`:`KNIGHT +${difference}`;
    const color=tie?P.cream:winner==='player'?SUITS.THORN.color:SUITS.EMBER.color;
    label(ctx,result,1115,y,11,color,'left');
  });
}
export function drawTable(ctx,d,view) {
  drawFelt(ctx,view.time);
  label(ctx,'THE ASHEN PASS',56,58,13,P.gold,'left');label(ctx,'EMBERDUEL',56,88,25,P.cream,'left','Georgia');
  panel(ctx,1010,41,208,48,'#10201e','#75693e');label(ctx,`ROUND ${String(d.round).padStart(2,'0')}`,1114,73,25,P.gold);
  resources(ctx,d.knight,58,158,'ASHEN KNIGHT',view.life.knight);
  resources(ctx,d.player,58,535,'YOU · WAYFARER',view.life.player);
  panel(ctx,398,35,484,46,'#12241f','#786c42');label(ctx,'◆  A S H E N   K N I G H T  ◆',640,65,22,P.gold,'center','Georgia');
  for(let i=0;i<d.knight.hand.length;i++)drawCard(ctx,null,520+i*60,133,{back:true,scale:.48,angle:(i-2)*.06});
  ctx.font='italic 20px Georgia';ctx.fillStyle='#e2d5b6';ctx.textAlign='center';ctx.fillText(d.tell.text,640,213);
  label(ctx,'HIS TELL · 65% TRUE · COUNTER THE CLUE',640,235,12,P.gold);
  if(d.played){
    const t=view.phaseTime, progress=Math.max(0,Math.min(1,(t-TIMING.travel)/(TIMING.flip-TIMING.travel)));
    const reveal=d.phase==='result'||progress>.5;
    const flip=d.phase==='result'?1:Math.cos(progress*Math.PI);
    const travel=d.phase==='result'?1:1-Math.pow(1-Math.min(1,t/TIMING.travel),3);
    const origin=view.playOrigin||{x:L.playerX,y:L.playedY+88};
    drawCard(ctx,d.played.player,origin.x+(L.playerX-origin.x)*travel,origin.y+(L.playedY+88-origin.y)*travel,{flip,back:!reveal});
    drawCard(ctx,d.played.knight,L.knightX+126,L.playedY+88,{flip,back:!reveal});
    label(ctx,'VS',640,332,26,P.gold,'center','Georgia');
    if(reveal){label(ctx,`${d.played.powers[0]} : ${d.played.powers[1]}`,640,378,38,P.cream,'center','Georgia');panel(ctx,373,425,534,36,'#382f1d','#d8a45d');label(ctx,d.played.banner,640,450,22,'#ffe2a0');}
    label(ctx,'YOU',329,329,15,P.gold);label(ctx,'KNIGHT',945,329,15,P.gold);
  }else{
    label(ctx,'READ. COUNTER. COMMIT.',640,335,26,P.gold,'center','Georgia');label(ctx,'Choose one card to clash',640,373,21,P.cream);
    label(ctx,'A tell is a clue. Even steel can bluff.',640,411,15,P.muted);
  }
  for(let i=0;i<d.player.hand.length;i++){
    const p=handPose(i,view),deal=Math.max(0,1-view.dealTime*3+i*.08);
    drawCard(ctx,d.player.hand[i],p.x,p.y+deal*180,{angle:p.angle,focus:(view.hover>=0?view.hover:view.focus)===i,dim:cost(d.player.hand[i])>d.player.energy});
    label(ctx,String(i+1),p.x,692,15,P.gold);
  }
  label(ctx,d.phase==='choose'?'CHOOSE YOUR CARD':d.result?.tie?'A CLASH OF SPARKS':'CARDS REVEALED',58,464,15,P.cream,'left');
  if(d.result){
    const summary=d.result.tie?'BOTH SIDES TAKE 1':d.result.winner==='player'?`THE KNIGHT TAKES ${d.result.difference}`:d.result.winner==='knight'?`YOU TAKE ${d.result.difference}`:null;
    if(summary)label(ctx,summary,58,492,14,P.gold,'left');
  }
  label(ctx,'EMBER › THORN › TIDE › EMBER   ·   +3 ADVANTAGE   /   STAR +1',640,716,11,P.muted);
  label(ctx,'P  PAUSE     M  SOUND',1105,675,12,P.gold);
  label(ctx,`${d.deck.length} DRAW / ${d.discard.length} ASH`,1110,211,12,P.muted);
  label(ctx,'9  WIN: HEAL 2',1110,320,15,P.gold);label(ctx,'1  LOSE: STRIKE 1',1110,349,15,P.gold);
  if(d.clashLog?.length)drawClashLog(ctx,d.clashLog);
  const focused=d.player.hand[view.hover>=0?view.hover:view.focus];
  if(focused){suitIcon(ctx,focused.suit,1110,492,27);label(ctx,`${focused.suit} ${focused.value}`,1110,535,18,SUITS[focused.suit].color);label(ctx,`${cost(focused)} ENERGY`,1110,563,14,P.gold);label(ctx,'1–5 / CLICK TO PLAY',1110,600,13,P.muted);}
}
