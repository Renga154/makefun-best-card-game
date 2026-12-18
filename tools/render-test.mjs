import assert from 'node:assert/strict';
// Exercise the actual boot and input flow with a recording Canvas API, without a browser.
let text=[],frames=[],handlers={},pointer={},status={textContent:''};
const gradient={addColorStop(){}};
const ctx=new Proxy({}, {get(target,key){if(key==='createRadialGradient')return ()=>gradient;if(key==='fillText')return value=>text.push(String(value));if(key==='fillRect')return (x,y,w,h)=>{if(x===0&&y===0&&w===1280&&h===720)text=[];};return target[key]||(()=>{});},set(target,key,value){target[key]=value;return true;}});
const canvas={style:{},getContext:()=>ctx,focus(){},getBoundingClientRect:()=>({left:0,top:0,width:1280,height:720}),addEventListener:(name,fn)=>pointer[name]=fn};
globalThis.document={querySelector:selector=>selector==='#table'?canvas:status};
globalThis.window={addEventListener:(name,fn)=>handlers[name]=fn};
globalThis.requestAnimationFrame=fn=>frames.push(fn);
const param=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(){}});
globalThis.AudioContext=class {currentTime=0;state='running';destination={};createGain(){return {gain:param(),connect(){}};}createOscillator(){return {frequency:param(),connect(){},start(){},stop(){}};}};
for(const shot of ['cover','title','win','loss']){
  frames=[];window.__shotReady=false;globalThis.location={search:'?shot='+shot+'&seed=7'};
  await import('../game/src/main.js?recording='+shot);assert.equal(frames.length,1);frames.shift()(0);assert.equal(window.__shotReady,true);
  if(shot==='cover'){assert.ok(text.includes('EMBER SCORCHES THORN +3'));assert.ok(text.includes('11 : 6'));assert.ok(text.includes('ROUND 07'));assert.ok(text.includes('−5'));}
  if(shot==='title')assert.ok(text.includes('CLICK OR PRESS ENTER TO DUEL'));
  if(shot==='win')assert.ok(text.includes('PASS RECLAIMED'));
  if(shot==='loss')assert.ok(text.includes('THE KNIGHT ENDURES'));
}
frames=[];globalThis.location={search:'?seed=7'};await import('../game/src/main.js?recording=live');
let time=performance.now();const advance=count=>{for(let i=0;i<count;i++){time+=1000/60;const fn=frames.shift();assert.ok(fn);fn(time);}};
const key=value=>handlers.keydown({key:value,repeat:false,preventDefault(){}});
key('Enter');advance(40);assert.match(status.textContent,/Round 1.*6 energy/);
key('p');advance(1);assert.ok(text.includes('HOLD YOUR FIRE'));const paused=status.textContent;advance(10);assert.equal(status.textContent,paused);key('Escape');
pointer.pointermove({clientX:340,clientY:575});pointer.pointerdown({clientX:340,clientY:575});advance(180);assert.ok(text.includes('ROUND 02'));
key('ArrowRight');key(' ');advance(180);assert.ok(text.includes('ROUND 03'));
key('m');advance(1);assert.ok(text.includes('MUTED'));
let ended=false;for(let i=0;i<60;i++){key('1');advance(170);if(text.includes('THE KNIGHT ENDURES')||text.includes('PASS RECLAIMED')){ended=true;break;}}
assert.ok(ended,'live input reaches an ending');key('r');advance(40);assert.match(status.textContent,/Round 1/);
console.log('Recording Canvas integration: four staged scenes, double paint, keyboard, pointer, pause, mute, full live duel and restart passed.');
