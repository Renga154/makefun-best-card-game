import { TIMING } from './config.js';
import { createDuel, playCard, resolveClash, nextRound } from './duel.js';
import { createFX, updateFX, drawFX, burst, floatNumber, risingEmbers } from './fx.js';
import { drawTable, handPose, label } from './render.js';
import { drawTitle, drawEnd, drawPause } from './screens.js';
import { createSound } from './sound.js';
import { bindInput } from './input.js';
import { directShot } from './shots.js';
const canvas=document.querySelector('#table'),ctx=canvas.getContext('2d'),status=document.querySelector('#status');
const params=new URLSearchParams(location.search),seed=Number(params.get('seed')||7),sound=createSound();
const view={screen:'title',focus:2,hover:-1,time:0,phaseTime:0,dealTime:0,life:{player:24,knight:24}};
let duel=createDuel(seed),fx=createFX(seed),run=0,notice='',noticeTime=0;
const staged=directShot(params.get('shot'),seed,view,fx);if(staged)duel=staged;
function begin() { duel=createDuel(seed+run++);fx=createFX(seed+run);view.screen='table';view.focus=2;view.hover=-1;view.phaseTime=0;view.dealTime=0;view.life={player:24,knight:24};noticeTime=0;sound.play('click'); }
function play(index){
  const origin=handPose(index,view);
  if(view.screen==='table'&&playCard(duel,index)){view.playOrigin=origin;view.focus=index;view.phaseTime=0;sound.play('click');}
}
bindInput(canvas,view,{unlock:sound.unlock,play,mute(){sound.toggle();status.textContent=sound.muted?'Sound muted · M to restore':'Sound on · M to mute';},pause(){if(view.screen==='table')view.screen='paused';else if(view.screen==='paused')view.screen='table';},confirm(){if(view.screen==='paused')view.screen='table';else if(view.screen!=='table')begin();}});
function events() {
  for(const e of duel.events.splice(0)){
    sound.play(e.type);
    if(e.type==='hurt'){burst(fx,640,351);floatNumber(fx,`−${e.amount}`,e.who==='player'?444:836,298,'#ff9b70');sound.play('clash');}
    if(e.type==='heal'&&e.amount)floatNumber(fx,`+${e.amount} LIFE`,e.who==='player'?444:836,270,'#9fea9c');
    if(e.type==='rekindle'||e.type==='wind'||e.type==='dagger'){notice=e.type==='rekindle'?'THE ASHES REKINDLE':e.type==='wind'?'SECOND WIND':'DAGGER · A FINAL STRIKE';noticeTime=2;}
  }
}
function step(dt) {
  if(view.screen==='paused')return;
  view.time+=dt;updateFX(fx,dt,view.screen==='title'||view.screen==='win');
  if(view.screen!=='table')return;
  view.dealTime+=dt;view.phaseTime+=dt;noticeTime-=dt;
  for(const who of ['player','knight'])view.life[who]+=(duel[who].life-view.life[who])*(1-Math.exp(-dt*7));
  if(duel.phase==='reveal'&&view.phaseTime>=TIMING.impact){resolveClash(duel);view.phaseTime=0;}
  if(duel.phase==='result'&&view.phaseTime>TIMING.hold){if(duel.winner){view.screen=duel.winner==='player'?'win':'loss';if(duel.winner==='player')risingEmbers(fx);}else{nextRound(duel);view.phaseTime=0;view.dealTime=0;}}
  events();
  const message=noticeTime>0?notice:`Round ${duel.round} · You ${duel.player.life} life / ${duel.player.energy} energy · Knight ${duel.knight.life} life · ${duel.tell.text}`;
  if(status.textContent!==message)status.textContent=message;
}
function paint() {
  ctx.save();const shake=fx.shake;ctx.translate(Math.sin(view.time*83)*shake,Math.cos(view.time*71)*shake*.5);
  if(view.screen==='title')drawTitle(ctx,view.time);else{drawTable(ctx,duel,view);if(view.screen==='win'||view.screen==='loss')drawEnd(ctx,duel,view.screen==='win');if(view.screen==='paused')drawPause(ctx);}
  drawFX(ctx,fx);if(sound.muted)label(ctx,'MUTED',1185,112,12,'#d9bd77');ctx.restore();
}
if(staged){paint();requestAnimationFrame(()=>{paint();window.__shotReady=true;});}
else{
  let last=performance.now(),accumulator=0;
  function frame(now){accumulator+=Math.min(.1,(now-last)/1000);last=now;while(accumulator>=TIMING.step){step(TIMING.step);accumulator-=TIMING.step;}paint();requestAnimationFrame(frame);}
  requestAnimationFrame(frame);
}
