// The iPhone version's shell: does in the browser what the Mac and Android apps do around the page (the contract is in SPEC.md).
// It loads before bridge.js, which then finds window.AndroidNative. It ends up in web/iphone/ through build.py.
{
const tell=m=>window.onNative?.(m),root=document.documentElement;
const APPLE=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const INSTALLED=navigator.standalone===true||matchMedia('(display-mode:standalone)').matches; // opened from the Home Screen

// ---------- Stockfish, in a worker ----------
const FISH='engine/stockfish-19-lite-single';let fish=null;
function start(){
  const f=fish={wait:[],lines:[]};
  const flush=()=>{clearTimeout(f.timer);f.timer=0;if(f.lines.length)tell({type:'engine',lines:f.lines.splice(0)})};
  const down=reason=>{if(fish!==f)return;flush();fish=null;clearTimeout(f.guard);f.worker?.terminate();tell({type:'engineDown',reason})};
  // Loaded here first, because a worker that cannot get its wasm file never says so.
  fetch(FISH+'.wasm',{signal:AbortSignal.timeout(60000)}).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(()=>{
    const w=f.worker=new Worker(FISH+'.js');
    w.onerror=()=>down('The engine stopped');
    w.onmessage=({data})=>{
      for(const l of String(data).split('\n'))if(l)f.lines.push(l);
      if(data==='uciok')clearTimeout(f.guard);
      if(/^(uciok|readyok|bestmove)/.test(data))flush();else f.timer||=setTimeout(flush,30);
    };
    f.guard=setTimeout(()=>down('The engine did not start'),20000);
    for(const l of f.wait.splice(0))w.postMessage(l);
  }).catch(()=>down('The engine could not be loaded'));
}
function engine({line}){if(!fish)start();fish.worker?fish.worker.postMessage(line):fish.wait.push(line)}

// ---------- The account service ----------
// Plain text, so the browser asks no permission first (Apps Script cannot answer that question). Always exactly one answer.
async function http({id,url,body}){
  let status=0,text='';
  try{const r=await fetch(url,{method:'POST',body,headers:{'content-type':'text/plain;charset=utf-8'},credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(30000)});text=await r.text();status=r.status}catch{}
  tell({type:'http',id,status,body:text});
}

// ---------- Keep the screen on during a match ----------
let playing=false,lock=null,asking=false;
async function hold(){ // refused without a tap just before, so the next tap asks again
  if(!playing||lock||asking||document.hidden)return;asking=true;
  try{const l=await navigator.wakeLock.request('screen');if(playing){lock=l;l.addEventListener('release',()=>{if(lock===l)lock=null})}else l.release()}catch{}
  asking=false;
}
function busy({on}){playing=on;if(on)hold();else{lock?.release().catch(()=>{});lock=null}}

// ---------- Sound after a call, an alarm or a locked screen ----------
// iOS then says the sound is running, but nothing plays. Off and on again at the next tap brings it back.
let sound=null,ran=false,cut=false,fixing=false,clock=-1;const Sound=window.AudioContext;
if(Sound)window.AudioContext=class extends Sound{constructor(...a){super(...a);sound=this;this.addEventListener('statechange',()=>{if(this.state==='running')ran=true;else if(ran&&!fixing)cut=true})}};
setInterval(()=>{const now=sound?.state==='running'?sound.currentTime:-1;if(now>=0&&now===clock)cut=true;clock=now},1500); // running, but its clock stands still
function revive(){
  if(!sound||!cut||fixing)return;cut=false;fixing=true;clock=-1;setTimeout(()=>{fixing=false},1500);
  Promise.race([sound.suspend(),new Promise(ok=>setTimeout(ok,400))]).catch(()=>{}).then(()=>sound.resume()).catch(()=>{});
}

addEventListener('pointerup',()=>{hold();revive()},true);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&ran)cut=true;
  tell({type:'active',on:!document.hidden});hold();
});

// ---------- Screen edges: iphone.css knows the bars, only the keyboard has to be measured ----------
const view=window.visualViewport;
function keyboard(){const h=innerHeight-view.height-view.offsetTop;root.style.setProperty('--keys',(view.scale<1.05&&h>80?Math.round(h):0)+'px')}
view?.addEventListener('resize',keyboard);view?.addEventListener('scroll',keyboard);

const DO={engine,http,busy,
  copy:({text})=>navigator.clipboard?.writeText(text).catch(()=>{}),
  look:({color})=>{document.querySelector('meta[name=theme-color]').content=color},
  buzz:({ms})=>navigator.vibrate?.(ms)}; // iPhones have no such call
window.AndroidNative={post(json){const m=JSON.parse(json);DO[m.type]?.(m)}};

// ---------- Before the game starts, and once it is there ----------
try{if(matchMedia('(prefers-reduced-motion:reduce)').matches&&!localStorage.getItem('chess-settings'))localStorage.setItem('chess-settings','{"speed":"Off"}')}catch{}
if(INSTALLED)navigator.storage?.persist?.().catch(()=>{});
document.addEventListener('DOMContentLoaded',()=>{
  // The licence link leads outside the game on purpose: a page of our own would open in here, with no way back.
  const by=[...document.querySelectorAll('#settings h3')].find(h=>h.textContent==='Credits')?.nextElementSibling;
  by?.insertAdjacentHTML('beforeend',' This version uses Stockfish.js 19.0.1, source at github.com/nmrugg/stockfish.js. <a href="https://github.com/nmrugg/stockfish.js/blob/v19.0.1/Copying.txt" target="_blank" rel="noopener">Licence</a>');
  document.querySelector('#mailform .small')?.insertAdjacentHTML('beforeend',' <a href="../#data" target="_blank" rel="noopener">Your data</a>');
  const card=document.getElementById(APPLE?'addhome':'elsewhere'),again=document.getElementById('addagain');
  if(INSTALLED||!card)return;
  const v=/Version\/(\d+)\.(\d+)/.exec(navigator.userAgent)||/ OS (\d+)_(\d+)/.exec(navigator.userAgent);
  document.getElementById('dims').hidden=!v||v[1]*100+ +v[2]>=1804; // before iOS 18.4, games on the Home Screen cannot keep the screen on
  again.hidden=!APPLE;const show=again.onclick=()=>{card.showModal();card.scrollTop=0};
  let seen=false;try{seen=!!localStorage.getItem('chess-card');localStorage.setItem('chess-card','1')}catch{}
  if(!seen)show();
});
addEventListener('load',()=>navigator.serviceWorker?.register('sw.js').catch(()=>{}));
}
