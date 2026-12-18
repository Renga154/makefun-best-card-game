import { seededRandom } from './random.js';
export function createFX(seed = 7) { return { rng: seededRandom(seed), particles: [], numbers: [], shake: 0 }; }
export function burst(fx, x, y, color = '#ffbc69', count = 42) {
  fx.shake = 11;
  for (let i=0;i<count;i++) {
    const angle=fx.rng()*Math.PI*2, speed=55+fx.rng()*260;
    fx.particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-40,life:0.7+fx.rng()*0.6,max:1.3,color,size:2+fx.rng()*4});
  }
}
export function floatNumber(fx,text,x,y,color) { fx.numbers.push({text,x,y,color,life:1.4}); }
export function risingEmbers(fx,count=100) {
  for(let i=0;i<count;i++)fx.particles.push({x:100+fx.rng()*1080,y:600+fx.rng()*130,vx:(fx.rng()-.5)*75,vy:-90-fx.rng()*260,life:1.5+fx.rng()*2,max:3.5,color:i%3?'#ffab55':'#ffe39c',size:2+fx.rng()*4});
}
export function updateFX(fx,dt,embers=false) {
  fx.shake *= Math.exp(-dt*12);
  if (embers && fx.rng()<dt*26) fx.particles.push({x:fx.rng()*1280,y:740,vx:(fx.rng()-.5)*30,vy:-50-fx.rng()*100,life:5,max:5,color:'#ff9d54',size:2+fx.rng()*3});
  for (const p of fx.particles) { p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt; }
  for (const n of fx.numbers) { n.y-=dt*35;n.life-=dt; }
  fx.particles=fx.particles.filter(p=>p.life>0);fx.numbers=fx.numbers.filter(n=>n.life>0);
}
export function drawFX(ctx,fx) {
  for (const p of fx.particles) { ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,p.size,p.size*2); }
  ctx.globalAlpha=1;
  for (const n of fx.numbers) { ctx.globalAlpha=Math.min(1,n.life);ctx.font='900 44px Georgia';ctx.textAlign='center';ctx.lineWidth=6;ctx.strokeStyle='#101a18';ctx.strokeText(n.text,n.x,n.y);ctx.fillStyle=n.color;ctx.fillText(n.text,n.x,n.y); }
  ctx.globalAlpha=1;
}
