import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
const root=new URL('../',import.meta.url).pathname;
const profile=root+'tools/.browser-profile';
const server=spawn(process.execPath,['serve.ts','--port','8089'],{cwd:root,stdio:'ignore'});
const policy=root+'tools/browser-domains.txt',digest=createHash('sha256').update(readFileSync(policy)).digest('hex');
const chrome=spawn('/opt/meta-chromium/chrome',['--headless','--no-sandbox','--single-process','--disable-gpu','--disable-dev-shm-usage','--disable-crashpad-for-testing','--no-zygote','--hatch-webgl-allowed-domains-file='+policy,'--hatch-webgl-allowed-domains-sha256='+digest,'--remote-debugging-port=9239','--remote-allow-origins=*','--user-data-dir='+profile,'about:blank'],{stdio:['ignore','ignore','pipe']});
chrome.stderr.on('data',chunk=>process.stderr.write(chunk));
let ws;
try {
  let pages;
  for(let i=0;i<100;i++){try{pages=await(await fetch('http://127.0.0.1:9239/json/list')).json();break;}catch{await delay(100);}}
  assert.ok(pages?.length,'Chrome started');
  ws=new WebSocket(pages[0].webSocketDebuggerUrl);await new Promise(resolve=>ws.addEventListener('open',resolve,{once:true}));
  let serial=0;const pending=new Map(),errors=[],requests=[];
  ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);if(m.method==='Network.requestWillBeSent')requests.push(m.params.request.url);});
  const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++serial;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
  const evaluate=async expression=>(await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result.value;
  await call('Runtime.enable');await call('Network.enable');await call('Page.enable');
  await call('Emulation.setDeviceMetricsOverride',{width:1280,height:760,deviceScaleFactor:1,mobile:false});
  mkdirSync(root+'tools/previews',{recursive:true});
  for(const shot of ['cover','title','win','loss']){
    await call('Page.navigate',{url:'http://127.0.0.1:8089/?shot='+shot+'&seed=7'});
    let ready=false;for(let i=0;i<100;i++){if(await evaluate('window.__shotReady===true')){ready=true;break;}await delay(50);}assert.ok(ready,shot+' ready');
    const data=await call('Page.captureScreenshot',{format:'png',clip:{x:0,y:4,width:1280,height:720,scale:1}});writeFileSync(root+'tools/previews/'+shot+'.png',Buffer.from(data.data,'base64'));
    const before=await evaluate('document.querySelector("canvas").toDataURL()');await delay(100);assert.equal(await evaluate('document.querySelector("canvas").toDataURL()'),before,'shot freezes');
  }
  await call('Page.navigate',{url:'http://127.0.0.1:8089/?seed=7'});await delay(300);
  const key=async key=>{await call('Input.dispatchKeyEvent',{type:'keyDown',key});await call('Input.dispatchKeyEvent',{type:'keyUp',key});};
  await key('Enter');await delay(650);assert.match(await evaluate('document.querySelector("#status").textContent'),/Round 1/);
  await key('p');const paused=await evaluate('document.querySelector("canvas").toDataURL()');await delay(150);assert.equal(await evaluate('document.querySelector("canvas").toDataURL()'),paused);
  await key('Escape');await key('ArrowRight');await key(' ');await delay(3000);assert.match(await evaluate('document.querySelector("#status").textContent'),/Round 2/);
  await key('m');assert.equal(await evaluate('document.querySelector("canvas") instanceof HTMLCanvasElement'),true);
  // Run a full human-input route to an ending, then restart.
  for(let i=0;i<40;i++){await key('1');await delay(2850);const done=await evaluate('document.querySelector("canvas").toDataURL()');await delay(90);if(done===await evaluate('document.querySelector("canvas").toDataURL()'))break;}
  await key('r');await delay(400);assert.match(await evaluate('document.querySelector("#status").textContent'),/Round 1/);
  assert.deepEqual(errors,[]);assert.ok(requests.every(url=>url.startsWith('http://127.0.0.1:8089/')),'all requests local');
  console.log(JSON.stringify({screens:4,shotFreeze:true,keyboardStart:true,pause:true,play:true,restart:true,exceptions:errors.length,requestsLocal:true}));
} finally {ws?.close();chrome.kill();server.kill();await delay(300);rmSync(profile,{recursive:true,force:true});}
