import { handPose } from './render.js';
import { LAYOUT as L } from './config.js';
export function bindInput(canvas,view,actions) {
  function hit(event) {
    const rect=canvas.getBoundingClientRect(),x=(event.clientX-rect.left)*1280/rect.width,y=(event.clientY-rect.top)*720/rect.height;
    for(let i=4;i>=0;i--){const p=handPose(i,view),dx=x-p.x,dy=y-p.y,c=Math.cos(-p.angle),s=Math.sin(-p.angle);if(Math.abs(dx*c-dy*s)<L.cardW/2 && Math.abs(dx*s+dy*c)<L.cardH/2)return i;}
    return -1;
  }
  canvas.addEventListener('pointermove',e=>{view.hover=hit(e);canvas.style.cursor=view.screen==='table'&&view.hover<0?'default':'pointer';});
  canvas.addEventListener('pointerleave',()=>{view.hover=-1;});
  canvas.addEventListener('pointerdown',e=>{canvas.focus();actions.unlock();if(view.screen==='table'){const i=hit(e);if(i>=0){view.focus=i;actions.play(i);}}else actions.confirm();});
  window.addEventListener('keydown',e=>{
    if(['ArrowLeft','ArrowRight','Enter',' ','Escape'].includes(e.key))e.preventDefault();if(e.repeat)return;actions.unlock();
    if(e.key.toLowerCase()==='m'){actions.mute();return;}
    if(e.key.toLowerCase()==='p'||e.key==='Escape'){actions.pause();return;}
    if(view.screen==='table'){
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){view.hover=-1;view.focus=(view.focus+(e.key==='ArrowLeft'?4:1))%5;}
      if(/^[1-5]$/.test(e.key))actions.play(Number(e.key)-1);
      if(e.key==='Enter'||e.key===' ')actions.play(view.focus);
    }else if(e.key==='Enter'||e.key===' '||e.key.toLowerCase()==='r')actions.confirm();
  });
}
