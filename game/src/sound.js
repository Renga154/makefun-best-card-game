export function createSound() {
  let ctx, master, muted=false;
  function tone(frequency,duration=.12,type='sine',volume=.1,delay=0,end=frequency) {
    if(!ctx)return;
    const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(frequency,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+duration);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);g.connect(master);o.start(t);o.stop(t+duration+.02);
  }
  function unlock() {
    if(!ctx){ctx=new AudioContext();master=ctx.createGain();master.gain.value=muted?0:.7;master.connect(ctx.destination);
      for(const f of [55,82.41,110.2]){const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=f;g.gain.value=.006;o.connect(g);g.connect(master);o.start();}
    }
    if(ctx.state==='suspended')ctx.resume();
  }
  function play(name) {
    if(name==='click')tone(600,.07,'triangle',.07,0,420);
    if(name==='flip')tone(1400,.22,'triangle',.06,0,120);
    if(name==='clash'){tone(180,.4,'sawtooth',.09,0,48);tone(1277,.3,'triangle',.09);tone(833,.25,'square',.035);}
    if(name==='hurt')tone(95,.3,'sine',.2,0,30);
    if(name==='heal')[523,659,784].forEach((f,i)=>tone(f,.3,'sine',.07,i*.09));
    if(name==='win')[261,330,392,523,659,784].forEach((f,i)=>tone(f,.5,'triangle',.08,i*.13));
    if(name==='loss')[330,294,233,165].forEach((f,i)=>tone(f,.6,'triangle',.08,i*.19));
  }
  return {unlock,play,toggle(){muted=!muted;if(master)master.gain.setTargetAtTime(muted?0:.7,ctx.currentTime,.03);return muted;},get muted(){return muted;}};
}
