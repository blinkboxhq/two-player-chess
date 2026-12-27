// The game itself: screens, accounts, the three ways to play, and the review. index.html (Mac) and phone.html (Android) both run this.
{
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const kept=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};

// ---------- Settings ----------
const LISTS={board:BOARD,pieces:PIECES,paint:PAINT,bg:GROUND,speed:SPEED,clock:CLOCK,netclock:NETCLOCK,botclock:CLOCK};
const BASE={board:'Red',pieces:'Staunton',paint:'Ivory',bg:'Dark grey',speed:matchMedia('(prefers-reduced-motion:reduce)').matches&&!Native.has?'Off':'Normal',clock:'Off',
  coords:true,fancy:true,sound:true,vol:60,music:true,musicvol:45,voice:false,voicevol:90,dots:true,last:true,turn:false,queen:false,ask:true,white:'',black:'',
  netclock:'10 min',botclock:'Off',rated:true};
S={...BASE};
const take=d=>{for(const k in BASE)if(d&&typeof d[k]===typeof BASE[k]&&(!LISTS[k]||Object.hasOwn(LISTS[k],d[k])))S[k]=d[k]};
const D=()=>SPEED[S.speed];
const set=(names,v)=>names.split(' ').forEach((n,i)=>document.documentElement.style.setProperty('--'+n,v[i]));
const vars=(names,v)=>names.split(' ').map((n,i)=>`--${n}:${v[i]}`).join(';');
const FACE={
  board:n=>`<span class="board" style="${vars('lite dark',BOARD[n])}"></span>${n}`,
  pieces:n=>`<span class="pair">${draw('N',n)}${draw('q',n)}</span>${n}`,
  paint:n=>{const c=PAINT[n];return`<span class="dots"><i style="border-color:${c[2]};background:linear-gradient(95deg,${c[0]} 57%,${c[1]} 57%)"></i><i style="border-color:${c[6]};background:linear-gradient(95deg,${c[3]} 57%,${c[4]} 57%)"></i></span>${n}`},
  bg:n=>`<span class="ground" style="background:${GROUND[n][0]}"></span>${n}`};
const picks=[...document.querySelectorAll('[data-pick]')],inputs=[...document.querySelectorAll('#settings input')];
for(const g of picks){
  const k=g.dataset.pick;
  g.innerHTML=Object.keys(LISTS[k]).map(n=>`<button type="button" class="btn" id="${k}-${n.toLowerCase().replace(/\W+/g,'-')}" data-v="${n}">${FACE[k]?.(n)??n}</button>`).join('');
  g.onclick=e=>{const b=e.target.closest('button');if(!b||S[k]===b.dataset.v)return;S[k]=b.dataset.v;changed(k)};
}
for(const i of inputs)i.oninput=()=>{S[i.id]=i.type==='checkbox'?i.checked:i.type==='range'?+i.value:i.value;changed(i.id)};
let calm;
function dress(){
  set('lite dark hi ck',BOARD[S.board]);set('w1 w2 wl b1 b2 bl bo',PAINT[S.paint]);set('bg deep over card well ink soft',GROUND[S.bg]);
  document.documentElement.style.colorScheme=S.bg==='Light'?'light':'dark';
  document.documentElement.style.setProperty('--t',{Off:1,Fast:.6,Normal:1,Slow:1.9}[S.speed]);
  document.documentElement.classList.toggle('still',!D());
  $('board').classList.toggle('nocoords',!S.coords);$('board').classList.toggle('nodots',!S.dots);
  for(const g of picks)for(const b of g.children)b.setAttribute('aria-pressed',b.dataset.v===S[g.dataset.pick]);
  for(const i of inputs)if(i.type==='checkbox')i.checked=S[i.id];else if(i.value!==String(S[i.id]))i.value=S[i.id];
  $('vol').disabled=!S.sound;$('musicvol').disabled=!S.music;$('voicevol').disabled=!S.voice;
  for(const b of document.querySelectorAll('.tune')){b.setAttribute('aria-pressed',S.music);b.setAttribute('aria-label',S.music?'Turn the music off':'Turn the music on');b.classList.toggle('off',!S.music)}
  Native.post({type:'look',color:GROUND[S.bg][0],light:S.bg==='Light'});
}
function changed(k){
  if(k==='voice'&&S.voice&&!S.voicevol)S.voicevol=90; // switched on, so it should be heard
  if(k==='board'){$('board').classList.add('ripple');clearTimeout(calm);calm=setTimeout(()=>$('board').classList.remove('ripple'),1900)}
  dress();keep();
  if(k==='turn'&&!match)return face();
  render();
  if(k==='pieces'&&D())cells.forEach((c,v)=>pieceIn(c)?.animate([{transform:'rotateY(90deg)'},{transform:'none'}],{duration:D()*1.4,delay:(v>>3)*D()/8,fill:'backwards',easing:'ease-out'}));
  if(['pieces','board','paint'].includes(k)){home();Stage.deal()}
  if(k==='music')Music.go();if(k==='musicvol')Music.level();
  if(k==='voice'&&S.voice)Voice.say('voice-on');if(k==='voicevol')Voice.later();
  if(k==='sound'||k==='vol')snd('move');else if(!['white','black','music','musicvol','voice','voicevol'].includes(k))snd('tap');
}
const face=()=>{const f=S.turn&&cur().t==='b';flip===f?render():change(()=>flip=f);snd('tap')};
const keep=()=>put('chess-settings',S);
function openSettings(){if($('settings').open)return;pick(-1);dress();account();$('settings').showModal();$('settings').scrollTop=0}
async function closeSettings(){
  const d=$('settings');if(!d.open||d.dataset.off)return;
  if(D()){d.dataset.off=1;await d.animate([{transform:'none'},{transform:PHONE?'translateY(100%)':'translateX(100%)'}],{duration:D(),easing:'ease-in'}).finished.catch(()=>{});delete d.dataset.off}
  d.close();if(!match)seen=Date.now();
}
for(const b of document.querySelectorAll('.gear'))b.onclick=()=>$('settings').open?closeSettings():openSettings();
for(const b of document.querySelectorAll('.tune'))b.onclick=()=>{S.music=!S.music;changed('music')};
$('close').onclick=closeSettings;
$('settings').addEventListener('cancel',e=>{if(e.target===$('settings')){e.preventDefault();closeSettings()}});
for(const d of document.querySelectorAll('dialog'))d.addEventListener('pointerdown',e=>{const r=d.getBoundingClientRect();if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.id==='settings'?closeSettings():d.close()});
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>b.closest('dialog').close();
$('reset').onclick=()=>{const names={white:S.white,black:S.black},was=S.turn;S={...BASE,...names};dress();keep();Music.go();home();Stage.deal();was&&!match?face():(render(),snd('tap'))};

// ---------- Sound, made on the spot ----------
let ac,hiss;
function wake(){
  try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();ac.onstatechange=()=>Music.go()}if(ac.state!=='running')ac.resume().catch(()=>{});else Music.go()}catch{}
}
for(const x of['pointerdown','pointerup','keydown'])addEventListener(x,wake,true);
function env(t,v,d){const g=ac.createGain();g.gain.setValueAtTime(v*S.vol/100,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(ac.destination);return g}
function knock(at,f,v){
  if(!hiss){hiss=ac.createBuffer(1,ac.sampleRate*.08,ac.sampleRate);const a=hiss.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
  const t=ac.currentTime+at,n=ac.createBufferSource(),b=ac.createBiquadFilter(),o=ac.createOscillator();
  n.buffer=hiss;b.type='bandpass';b.frequency.value=f;b.Q.value=1.3;n.connect(b).connect(env(t,v,.055));n.start(t);
  o.frequency.setValueAtTime(f/5,t);o.frequency.exponentialRampToValueAtTime(f/9,t+.07);o.connect(env(t,v*.6,.09));o.start(t);o.stop(t+.1);
}
function tone(at,f,d,v){const t=ac.currentTime+at,o=ac.createOscillator();o.type='triangle';o.frequency.value=f;o.connect(env(t,v,d));o.start(t);o.stop(t+d)}
function snd(kind,at=0){
  if(!S.sound||!S.vol||!ac||ac.state!=='running')return;
  try{({
    move:()=>knock(at,1300,.9),
    take:()=>{knock(at,1800,1);knock(at+.05,850,1)},
    castle:()=>{knock(at,1300,.9);knock(at+.12,1100,.8)},
    check:()=>{knock(at,1300,.9);tone(at+.04,740,.18,.3);tone(at+.13,988,.25,.3)},
    promote:()=>{knock(at,1300,.9);[523,659,880].forEach((f,i)=>tone(at+i*.08,f,.25,.25))},
    win:()=>[523,659,784,1047].forEach((f,i)=>tone(at+.15+i*.12,f,.5,.3)),
    lose:()=>[392,349,294].forEach((f,i)=>tone(at+.15+i*.18,f,.45,.25)),
    draw:()=>[440,392,330].forEach((f,i)=>tone(at+.15+i*.16,f,.4,.25)),
    deal:()=>[0,.07,.14,.21].forEach((x,i)=>knock(at+x,900+i*150,.35)),
    call:()=>[659,880,659,880].forEach((f,i)=>tone(at+i*.14,f,.2,.3)),
    tick:()=>tone(at,1200,.04,.18),
    tap:()=>knock(at,2300,.3)
  })[kind]()}catch{}
}
const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)});
const decode=b=>ac.decodeAudioData(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer);

// Home screen music. The dancing pieces and the board on the home screen follow its beat.
const Music={buf:null,src:null,gain:null,t0:0,from:0,
  want(){return S.music&&screen==='home'&&!away},
  async go(){
    if(!this.want())return this.stop();
    if(!ac||ac.state!=='running'||this.src)return;
    try{this.buf??=await(this.loading??=script('audio/music.js').then(()=>decode(MUSIC.data)))}catch{this.loading=null;return}
    if(this.src||!this.want())return;
    const s=this.src=ac.createBufferSource(),g=this.gain=ac.createGain();
    s.buffer=this.buf;s.loop=true;s.loopStart=MUSIC.start;s.loopEnd=MUSIC.end;
    g.gain.setValueAtTime(.0001,ac.currentTime);g.gain.linearRampToValueAtTime(this.loud(),ac.currentTime+1.5);
    s.connect(g).connect(ac.destination);this.t0=ac.currentTime-this.from;s.start(0,this.from);
  },
  loud(){return Math.max(.0001,(S.musicvol/100)**1.6)},
  level(){if(this.src){const g=this.gain.gain;g.cancelScheduledValues(ac.currentTime);g.setTargetAtTime(this.loud(),ac.currentTime,.05)}else this.go()},
  at(){let p=ac.currentTime-this.t0;const n=MUSIC.end-MUSIC.start;return p<MUSIC.end?p:MUSIC.start+(p-MUSIC.start)%n},
  stop(){if(!this.src)return;this.from=this.at();const s=this.src,t=ac.currentTime;this.src=null;this.gain.gain.cancelScheduledValues(t);this.gain.gain.setTargetAtTime(.0001,t,.22);s.stop(t+1.2)},
  beat(){ // which beat we are on, and the time in ms until the next one
    const bpm=window.MUSIC?.bpm||112,b=this.src?(this.at()-MUSIC.start-.25)*bpm/60:performance.now()*bpm/60000;
    return[Math.floor(b),(1-(b-Math.floor(b)))*60000/bpm];
  }
};
// Spoken moves and results, in the voice from the Rex app.
const Voice={run:0,on:[],
  async say(...keys){
    if(!S.voice||!ac||!keys.length)return;
    const run=++this.run;try{await(this.loading??=script('audio/voice.js'))}catch{this.loading=null;return}
    const clips=await Promise.all(keys.map(k=>window.VOICE?.[k]?decode(VOICE[k]).catch(()=>null):null));
    if(run!==this.run)return;this.hush();let t=ac.currentTime+.05;
    for(const b of clips)if(b){const s=ac.createBufferSource(),g=ac.createGain();g.gain.value=S.voicevol/100*1.2;s.buffer=b;s.connect(g).connect(ac.destination);s.start(t);t+=b.duration+.04;this.on.push(s)}
  },
  hush(){for(const s of this.on)try{s.stop()}catch{}this.on=[]},
  later(){clearTimeout(this.t);this.t=setTimeout(()=>this.say('voice-on'),300)}
};

// ---------- Sparks and confetti ----------
let bits=[],raf=0,then=0;
const ctx=$('fx').getContext('2d');
function spray(list){
  if(!S.fancy||!D())return;
  bits.push(...list);if(raf)return;
  const r=Math.min(devicePixelRatio||1,2);$('fx').width=innerWidth*r;$('fx').height=innerHeight*r;ctx.setTransform(r,0,0,r,0,0);
  then=performance.now();raf=requestAnimationFrame(fall);
}
function fall(now){
  const dt=Math.min(.04,(now-then)/1000);then=now;ctx.clearRect(0,0,innerWidth,innerHeight);
  bits=bits.filter(b=>(b.life-=dt)>0&&b.y<innerHeight+40);
  for(const b of bits){
    b.vy+=b.g*dt;b.vx*=1-b.drag*dt;b.vy*=1-b.drag*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.va*dt;
    ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.a);ctx.globalAlpha=Math.min(1,b.life*2.5);ctx.fillStyle=b.c;ctx.fillRect(-b.w/2,-b.h/2*Math.abs(Math.cos(b.a*b.flat)),b.w,b.h*Math.abs(Math.cos(b.a*b.flat)));ctx.restore();
  }
  raf=bits.length?requestAnimationFrame(fall):0;if(!raf)ctx.clearRect(0,0,innerWidth,innerHeight);
}
const rnd=(a,b)=>a+Math.random()*(b-a);
function burst(s,p){
  const r=cellOf(s).getBoundingClientRect(),c=PAINT[S.paint],u=r.width,mix=side(p)==='w'?[c[0],c[1],BOARD[S.board][2]]:[c[3],c[4],BOARD[S.board][2]];
  spray(Array.from({length:22},(_,i)=>{const a=rnd(0,7),v=rnd(1.5,5)*u;return{x:r.x+u/2,y:r.y+u/2,vx:Math.cos(a)*v,vy:Math.sin(a)*v-u,g:u*9,drag:2.5,a,va:rnd(-9,9),w:rnd(.05,.13)*u,h:rnd(.05,.13)*u,c:mix[i%3],life:rnd(.35,.75),flat:0}}));
}
function confetti(){
  const c=[...BOARD[S.board].slice(0,3),'#ffd447','#ffffff','#e5553f'],u=innerHeight/100;
  spray(Array.from({length:150},(_,i)=>{const L=i%2;return{x:L?-10:innerWidth+10,y:innerHeight*rnd(.55,.8),vx:(L?1:-1)*rnd(40,190)*u,vy:-rnd(70,190)*u,g:130*u,drag:1.1,a:rnd(0,6),va:rnd(-7,7),w:rnd(1,1.9)*u,h:rnd(.8,1.5)*u,c:c[i%6],life:rnd(2,3.6),flat:1}}));
}

// ---------- Your account and rating ----------
const NOBODY={id:'',name:'You',email:'',rating:800,games:0,won:0,drawn:0,lost:0,best:800,synced:false};
let me={...NOBODY,...kept('chess-me',{})},queue=kept('chess-queue',[]),sending=false,checked=0; // checked: when the sheet last gave this account's numbers
const saveMe=()=>{put('chess-me',me);put('chess-queue',queue);if(me.email){const all=kept('chess-accounts',{});all[me.email]={...me,queue};put('chess-accounts',all)}if($('settings').open)account()};
// The same sum as in sheet/Code.gs. The first games move the rating faster, so it finds your level quickly.
function elo(mine,theirs,score,games){
  const k=games<10?60:games<30?32:20;let d=Math.round(k*(score-1/(1+10**((theirs-mine)/400))));
  if(score===1)d=Math.max(1,d);if(score===0)d=Math.min(-1,d);return Math.max(100,mine+d)-mine;
}
function rate(score,opp,ai,game){
  const d=elo(me.rating,ai?Math.min(opp,me.rating):opp,score,me.games);
  me.rating+=d;me.games++;me[score===1?'won':score===0?'lost':'drawn']++;me.best=Math.max(me.best,me.rating);
  if(SHEET_URL&&me.id)queue.push({do:'result',email:me.email,id:me.id,game,opp,score,ai});
  saveMe();online();sync();return d;
}
async function server(body){
  if(!SHEET_URL)return null;
  const r=await Native.ask(SHEET_URL,body);if(r.status!==200)return{ok:false,error:'offline'};
  try{const o=JSON.parse(r.body);if(o.player)checked=Date.now();return o}catch{return{ok:false,error:'offline'}}
}
const startOf=m=>({start:m.rating,won:m.won,drawn:m.drawn,lost:m.lost,best:m.best}); // what an account brings when it joins the sheet
async function sync(){ // bring the sheet up to date, one result at a time and in order
  if(!SHEET_URL||!me.id||sending)return;sending=true;let who=me.id;
  const ask=async b=>{const r=await server(b);if(me.id===who)return r;setTimeout(sync);return null}; // someone else signed in meanwhile: not their answer
  try{
    if(!me.synced){
      if(!me.base){me.base=startOf(me);queue=[];saveMe()} // every result after this goes through the queue
      const r=await ask({do:'join',email:me.email,name:me.name,id:me.id,...me.base});if(!r)return;
      if(r.ok){
        who=r.player.id;for(const q of queue)q.id=who;const{base,...mine}=me;
        me={...mine,...(queue.length?{id:who,name:r.player.name}:r.player),synced:true};saveMe();home();online();
      }else if(r.error==='taken'){me.name=me.name.slice(0,14)+Math.floor(Math.random()*90+10);saveMe();setTimeout(sync,300)}
    }
    while(me.synced&&queue.length){
      const r=await ask(queue[0]);if(!r||r.error==='offline'||r.error==='server')break;
      if(r.error==='account'){me.synced=false;delete me.base;saveMe();setTimeout(sync,3000);break} // no longer in the sheet: sign up again
      queue.shift();if(r.ok&&!queue.length){me={...me,...r.player};online()}saveMe();home();
    }
    if(me.synced&&!queue.length&&!playing()&&Date.now()-checked>300000){ // this account may have played on another device
      const r=await ask({do:'hello',email:me.email});if(!r?.ok){if(queue.length)setTimeout(sync);return}checked=Date.now();
      if(!r.known){me.synced=false;delete me.base}else if(!queue.length){me={...me,...r.player};home();online()}
      saveMe();if(!me.synced||queue.length)setTimeout(sync); // sign up again, or send the match that ended meanwhile
    }
  }finally{sending=false}
}
setInterval(sync,45000);addEventListener('online',()=>{Net.wake();sync()});
const online=()=>me.id?Net.start({id:me.id,name:me.name,rating:me.rating,os:PHONE?'phone':'Mac'}):Net.stop();
let level=800,after=null,turn=0;
// While the sheet answers, the field is fixed. An answer that comes after the window was closed, or after going back, is not used.
const hold=(f,i)=>{const b=$(f).querySelector('.main');b.disabled=true;b.textContent='One moment';$(i).readOnly=true;return++turn};
function letgo(){turn++;for(const[f,i,t]of[['mailform','mail','Continue'],['nameform','uname','Start playing']]){const b=$(f).querySelector('.main');b.disabled=false;b.textContent=t;$(i).readOnly=false}}
$('signin').addEventListener('close',letgo);
function signIn(then){letgo();after=then||null;$('mailform').hidden=false;$('nameform').hidden=true;$('mail').value='';for(const e of $('signin').querySelectorAll('.err'))e.textContent='';$('signin').showModal();$('mail').focus()}
function signedIn(fresh){
  $('signin').close();adopt();saveMe();online();home();Voice.say(fresh?'welcome':'welcome-back');sync();const f=after;after=null;f?.();
}
const WRONG={email:'That does not look like an email address.',name:'Use 3 to 16 letters, numbers, - or _.',taken:'That username is taken. Try another one.',offline:'Could not connect. Check your internet and try again.'};
const wrong=(f,e)=>{const p=$(f).querySelector('.err');p.textContent=WRONG[e]||'That did not work. Try again.'};
$('mailform').onsubmit=async e=>{
  e.preventDefault();const email=$('mail').value.trim().toLowerCase();if($('mail').readOnly)return;$('mailform').querySelector('.err').textContent='';
  if(!/^[a-z0-9._%][a-z0-9._%+-]*@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(email))return wrong('mailform','email');
  const old=kept('chess-accounts',{})[email],n=hold('mailform','mail'),r=await server({do:'hello',email});if(n!==turn)return;letgo();
  if(r&&!r.ok&&!(r.error==='offline'&&old))return wrong('mailform',r.error);
  const{queue:left=[],...mine}=old||{}; // left: results that never reached the sheet
  if(r?.known){queue=left.map(q=>({...q,id:r.player.id}));me={...NOBODY,...r.player,email,synced:true};return signedIn()}
  queue=left;
  if(old){me={...mine,synced:mine.synced&&!r?.ok};return signedIn()} // the sheet answered and does not know them: sign up again
  $('nameform').dataset.email=$('newmail').textContent=email;$('mailform').hidden=true;$('nameform').hidden=false;
  const played=!me.id&&me.games>0;$('levels').hidden=played;levels(played?me.rating:800);$('uname').value='';$('uname').focus();
};
const levels=n=>{level=n;for(const b of $('levels').querySelectorAll('button'))b.setAttribute('aria-pressed',+b.dataset.l===n)};
$('levels').onclick=e=>{const b=e.target.closest('button');if(b)levels(+b.dataset.l)};
$('othermail').onclick=()=>{letgo();$('nameform').hidden=true;$('mailform').hidden=false;$('mail').focus()};
$('nameform').onsubmit=async e=>{
  e.preventDefault();const name=$('uname').value.trim(),email=$('nameform').dataset.email;if($('uname').readOnly)return;$('nameform').querySelector('.err').textContent='';
  if(!/^[A-Za-z0-9_][A-Za-z0-9_-]{2,15}$/.test(name))return wrong('nameform','name');
  if(['stockfish','computer','white','black','admin','guest','you'].includes(name.toLowerCase()))return wrong('nameform','taken');
  const base=!me.id&&me.games>0?me:{...NOBODY,rating:level,best:level},mine={...base,id:'p'+Net.rid(11),name,email,synced:false};
  const n=hold('nameform','uname'),r=await server({do:'join',email,name,id:mine.id,...startOf(mine)});if(n!==turn)return;letgo();
  if(r&&!r.ok&&r.error!=='offline')return wrong('nameform',r.error);
  queue=[];me=r?.ok?{...mine,...r.player,synced:true}:{...mine,base:startOf(mine)};signedIn(true);
};
function account(){
  const h=me.id?`<label>Signed in as ${esc(me.name)}<button type="button" class="btn" id="signout">Sign out</button></label><p>${esc(me.email)}. ${me.synced&&!queue.length?'Rating saved online.':SHEET_URL?'Rating will be saved online when you are connected.':'Rating saved on this '+(PHONE?'phone':'Mac')+'.'}</p>`:`<label>Not signed in<button type="button" class="btn" id="signnow">Sign in</button></label><p>Sign in to play online and keep your rating.</p>`;
  if($('account').dataset.h===h)return;$('account').dataset.h=h;$('account').innerHTML=h;
  if($('signout'))$('signout').onclick=()=>{if(playing())return toast('Finish your online match first.');if(match){store();Engine.clear();if(screen==='game')show('home');load(kept('chess-game',{}))}saveMe();me={...NOBODY};queue=[];saveMe();online();account();home()};
  if($('signnow'))$('signnow').onclick=()=>{$('settings').close();signIn()};
}

// ---------- Home screen ----------
let screen='home',away=false;
const phrase=()=>me.games?`Won ${me.won}, drew ${me.drawn}, lost ${me.lost}. Best ${me.best}.`:'No rated matches yet.';
function home(){
  const r=rankOf(me.rating),next=RANKS[RANKS.indexOf(r)+1],part=next?(me.rating-r[0])/(next[0]-r[0])*100:100;
  $('me').innerHTML=`${draw(r[1].toUpperCase())}<b>${esc(me.id?me.name:'Not signed in')}</b><span>${r[2]}</span><strong>${me.rating}</strong><div class="bar" role="img" aria-label="${next?next[0]-me.rating+' points to '+next[2]:'Highest rank'}"><i style="width:${part}%"></i></div><p>${next?`${next[0]-me.rating} points to ${next[2]}. `:''}${phrase()}</p>${me.id?'':'<button class="btn" id="meSign">Sign in</button>'}`;
  if($('meSign'))$('meSign').onclick=()=>signIn();
  for(const h of document.querySelectorAll('.hop[data-p]'))h.innerHTML=draw(h.dataset.p);
  $('botsub').textContent=`Stockfish 19 at your level, ${me.rating}`;
  ongoing();people();
}
const ours=m=>(m.by||'')===me.email; // an open match belongs to the account that started it
const botSlot=(by=me.email)=>by?'chess-bot '+by:'chess-bot',isOpen=g=>g?.match&&!g.match.done&&g.moves?.length; // and every account keeps its own against the computer
function adopt(){ // a match started before signing in goes to the account that signs in, unless that one has an open match itself
  if(!me.email)return;const room=!isOpen(kept(botSlot())),g=kept('chess-bot');
  if(match&&!match.by&&!match.done&&(match.kind==='net'||room)){match.by=me.email;if(match.kind==='bot')put('chess-bot',null);store()}
  else if(room&&isOpen(g)&&!g.match.by){g.match.by=me.email;put(botSlot(),g);put('chess-bot',null)}
}
function ongoing(){ // the way back to an open match. An online one is there from the start and says when it is your move
  const g=match&&!match.done&&ours(match)&&(moves.length||match.kind==='net')?{match}:[kept('chess-net'),kept(botSlot())].find(g=>isOpen(g)&&ours(g.match)),b=$('resume');
  b.hidden=!g;if(!g)return;const bot=g.match.kind==='bot';
  b.textContent=`${playing()&&live().t===match.me?'Your move':'Continue'} against ${bot?'Stockfish':g.match.opp.name}`;b.onclick=()=>resume(bot?botSlot():'chess-net');
}
function people(){
  const list=Net.list(),n=list.filter(p=>!isMe(p)).length;
  $('netsub').textContent=!me.id?'Sign in with your email':!Net.up?'Connecting':n?`${n} ${n===1?'player':'players'} here now`:'Nobody else here yet';
  const html=!me.id?'<p>Sign in to see who is online.</p>':!Net.up?'<p>Connecting. This needs the internet.</p>':!list.length?'<p>Nobody else has the app open right now. They show up here as soon as they do.</p>'
    :list.map(p=>`<div class="person">${draw(rankOf(p.rating)[1].toUpperCase())}<div><b>${esc(p.name)}</b><span>${isMe(p)?'You':p.rating}, on ${p.os==='phone'?'a phone':'a Mac'}</span></div><button type="button" class="btn" data-ask="${esc(p.dev)}" ${p.busy||asking?'disabled':''}>${p.busy?'In a match':asking?.to.dev===p.dev?'Waiting':'Request'}</button></div>`).join('');
  for(const b of document.querySelectorAll('.people'))if(b.dataset.h!==html){b.dataset.h=html;b.innerHTML=html}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ask]');if(b){const p=Net.find(b.dataset.ask);if(p)askNet(p)}});
function show(s){
  screen=s;document.body.dataset.screen=s;scrollTo(0,0);$('result').classList.remove('show');
  if(s==='home'){if(rev)closeReview(true);home();Voice.hush()}
  Music.go();Stage.go(s==='home');render();
}
// A tilted board that plays through famous games, one move every two beats.
const Stage={line:[],k:0,n:Math.floor(Math.random()*SHOWS.length),rest:0,at:[],
  build(){$('stage').innerHTML=`<div class="tilt">${Array.from({length:64},(_,i)=>`<i class="${(i+(i>>3))&1?'d':''}"></i>`).join('')}</div>`;this.box=$('stage').firstElementChild;this.deal()},
  put(s,p){const e=document.createElement('div');e.className='man';e.innerHTML=`<span>${draw(p)}</span>`;this.set(e,s);this.box.append(e);return this.at[s]=e},
  set(e,s){e.style.left=(s&7)*12.5+'%';e.style.top=(s>>3)*12.5+'%';e.style.zIndex=40+(s>>3)*9-(s&7)*4},
  deal(){
    if(!this.box)return;const[title,who,text]=SHOWS[this.n%SHOWS.length];let g=parse(START);
    this.line=text.split(' ').map(s=>{const m=bySan(g,s),x={m,p:g.b[m.f],t:g.t};g=apply(g,m);return x});this.k=this.rest=0;
    for(const e of this.box.querySelectorAll('.man'))e.remove();for(const e of this.box.querySelectorAll('.hot'))e.classList.remove('hot');
    this.at=[];parse(START).b.forEach((p,s)=>p&&this.put(s,p));$('showname').innerHTML=`<b>${title}</b> ${who}`;
  },
  step(){
    const x=this.line[this.k++];if(!x){if(++this.rest>4){this.n++;this.deal()}return}
    const{m,p}=x,e=this.at[m.f],hit=this.at[m.t];if(!e)return;
    if(hit){hit.classList.add('dead');setTimeout(()=>hit.remove(),500)}
    const go=(f,t)=>{const q=this.at[f];this.at[t]=q;this.at[f]=null;this.set(q,t);if(D())q.firstElementChild.animate([{},{translate:'1.6rem -3.6rem',offset:.45},{}],{duration:500,easing:'ease-in-out'})};
    go(m.f,m.t);if(p.toLowerCase()==='k'&&Math.abs(m.t-m.f)===2)go(m.t>m.f?m.f+3:m.f-4,m.t>m.f?m.f+1:m.f-1);
    [...this.box.querySelectorAll('.hot')].forEach(c=>c.classList.remove('hot'));const c=this.box.querySelectorAll(':scope>i');c[m.f].classList.add('hot');c[m.t].classList.add('hot');
  },
  go(on){clearTimeout(this.timer);this.on=on;if(on){if(!this.box)this.build();this.tick()}},
  tick(){
    if(!this.on)return;const[n,wait]=Music.beat();
    if(n!==this.last){
      this.last=n;
      if(!away&&!document.hidden){
        if(D()&&S.music)for(const h of document.querySelectorAll('.hop'))if(+h.dataset.h===(n&1))h.animate([{transform:'none'},{transform:'translateY(-11%) scaleY(1.05)',offset:.35,easing:'ease-in'},{transform:'translateY(0) scale(1.05,.94)',offset:.75},{transform:'none'}],{duration:380,easing:'ease-out'});
        if(n%2===0)this.step();
      }
    }
    this.timer=setTimeout(()=>this.tick(),Math.max(20,Math.min(1200,wait+4)));
  }
};

// ---------- Game ----------
// match is null for two players on one screen, or {id,kind:'bot'|'net',me:'w'|'b',opp:{name,rating,..},rated,clock,done}
let states,moves,ply,flip=false,over=null,fin=null,sel=-1,opts=[],pend=null,drag=null,focus=60,tc=null,clock={w:0,b:0},times=[],seen=Date.now(),turner,ender,beep=0,match=null,thinking=false,rev=null;
const cur=()=>states[ply],live=()=>states[states.length-1],end=()=>over&&ply===moves.length?over:verdict(states.slice(0,ply+1));
const free=()=>!rev&&(!match||!match.done&&ply===moves.length&&cur().t===match.me);
const playing=()=>match?.kind==='net'&&!match.done;
const name=c=>match?c===match.me?me.name:match.opp.name:(c==='w'?S.white:S.black).trim()||(c==='w'?'White':'Black');
const sqAt=v=>flip?63-v:v;
$('board').innerHTML=Array.from({length:64},(_,v)=>`<button data-v="${v}" tabindex="-1" style="--n:${(v&7)+(v>>3)}"></button>`).join('');
const cells=[...$('board').children],cellOf=s=>cells[sqAt(s)],pieceIn=c=>c.querySelector(':scope>svg:not(.out)');

const wanted=()=>(match?(NETCLOCK[match.clock]||CLOCK[match.clock]):CLOCK[S.clock])?.map(x=>x*1000)||null;
function resetClock(){tc=wanted();clock={w:tc?tc[0]:0,b:tc?tc[0]:0};times=[{...clock}]}
function fresh(){states=[parse(START)];moves=[];ply=0;over=null;sel=-1;opts=[];resetClock()}
function push(m){const g=states[moves.length];moves.push({...m,san:san(g,m)});states.push(apply(g,m))}
function load(d={}){
  match=d.match||null;thinking=false;fresh();
  for(const u of Array.isArray(d.moves)?d.moves:[]){const m=byUci(states[moves.length],u);if(!m)break;push(m)}
  ply=match?moves.length:Math.max(0,Math.min(d.ply??moves.length,moves.length));flip=!!d.flip;if(d.over?.why)over=d.over;
  const ok=c=>c&&Number.isFinite(c.w)&&Number.isFinite(c.b);
  if(moves.length||match){
    tc=Array.isArray(d.tc)&&d.tc.length===2&&d.tc.every(Number.isFinite)&&ok(d.clock)?d.tc:null;
    if(tc){clock={w:d.clock.w,b:d.clock.b};times=states.map((_,i)=>ok(d.times?.[i])?d.times[i]:{...clock})}
  }
  if(playing()&&tc&&moves.length&&d.at)clock[live().t]-=Math.max(0,Date.now()-d.at);
  seen=Date.now();dress();render();
}
const save=()=>({v:5,moves:moves.map(uci),ply:rev?moves.length:ply,flip,over,tc,clock,times,match,at:Date.now()});
const slot=()=>!match?'chess-game':match.kind==='bot'?botSlot(match.by||''):'chess-net',store=()=>{if(states)put(slot(),save())};
function pick(s){sel=s;opts=s<0||!free()?[]:legal(cur()).filter(m=>m.f===s);render()}

// Every change of position goes through here, so every change can be animated.
function change(fn,{hint={},skip=-1,deal=false}={}){
  clearTimeout(turner);clearTimeout(ender);$('result').classList.remove('show');
  const ob=cur().b,of=flip;fn();sel=-1;opts=[];render();
  if(!D()||screen!=='game')return;
  if(deal)return dealOut(0);
  const nb=cur().b,gone=[],came=[],used=new Set();
  for(let s=0;s<64;s++)if(ob[s]===nb[s]){if(nb[s]&&of!==flip)fly(s,s,of)}else{if(ob[s])gone.push(s);if(nb[s])came.push(s)}
  came.sort((a,b)=>(b in hint)-(a in hint));
  const far=(a,b)=>Math.hypot((a&7)-(b&7),(a>>3)-(b>>3));
  for(const t of came){
    const f=hint[t]??gone.filter(g=>ob[g]===nb[t]&&!used.has(g)).sort((a,b)=>far(a,t)-far(b,t))[0];
    if(f===undefined)pieceIn(cellOf(t))?.animate([{transform:'scale(.2)',opacity:0},{transform:'none',opacity:1}],{duration:D(),easing:'ease-out'});
    else{used.add(f);if(t===skip)pieceIn(cellOf(t))?.animate([{transform:'scale(1.14)'},{transform:'scale(.95)',offset:.6},{transform:'none'}],{duration:D()*.8});else fly(f,t,of)}
  }
  for(const g of gone)if(!used.has(g)){
    const c=cellOf(g);c.insertAdjacentHTML('afterbegin',draw(ob[g]));const x=c.firstElementChild;x.classList.add('out');
    x.animate([{transform:'none',opacity:1},{transform:'none',opacity:1,offset:skip>=0?0:.5},{transform:'scale(.2) rotate(35deg)',opacity:0}],{duration:D()*1.5,fill:'forwards'}).finished.catch(()=>{}).then(()=>x.remove());
  }
}
const dealOut=wait=>D()&&cells.forEach((c,v)=>pieceIn(c)?.animate([{transform:'translateY(-70%) scale(1.25)',opacity:0},{transform:'none',opacity:1}],{duration:D()*1.6,delay:wait+((v&7)+(v>>3))*D()/7,fill:'backwards',easing:'cubic-bezier(.3,1.4,.5,1)'}));
function fly(f,t,of){
  const w=cells[0].offsetWidth,a=of?63-f:f,b=sqAt(t),c=cells[b],dx=((a&7)-(b&7))*w,dy=((a>>3)-(b>>3))*w,turn=of!==flip,p=pieceIn(c);
  if(!p)return;p.style.zIndex=5; // on the piece, not the square, so it passes over every square
  p.animate(turn?[{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}]
    :[{transform:`translate(${dx}px,${dy}px)`,easing:'ease-in'},{transform:`translate(${dx/2}px,${dy/2}px) scale(1.16)`,easing:'ease-out'},{transform:'none'}],
    {duration:turn?D()*2.4:D()*1.15,easing:turn?'cubic-bezier(.5,0,.2,1)':'linear'}).finished.catch(()=>{}).then(()=>p.style.zIndex='');
}

// The words for a move: p is the piece, g the position after it.
function words(p,m,g,ep){
  const k=p.toLowerCase(),out=k==='k'&&Math.abs(m.f-m.t)===2?[m.t>m.f?'castle-k':'castle-q']:[`${k}${g.cap?'x':'-'}${sq(m.t)}`];
  if(m.p)out.push('promo-'+m.p);if(ep)out.push('ep');if(inCheck(g)&&legal(g).length)out.push('check');return out;
}
function play(f,t,p,dragged,far){
  const hits=opts.filter(m=>m.f===f&&m.t===t);if(!hits.length)return false;
  if(hits.length>1&&!p){
    if(S.queen)p='q';
    else{
      pend={f,t,dragged};
      $('promo').children[1].innerHTML=hits.map((m,i)=>`<button class="btn" style="--i:${i}" data-p="${m.p}" aria-label="${WORD[m.p]}">${draw(cur().t==='w'?m.p.toUpperCase():m.p)}</button>`).join('');
      $('promo').classList.add('show');$('promo').querySelector('button').focus();return true;
    }
  }
  const m=hits.find(m=>m.p===p)||hits[0],was=cur(),who=was.t,castle=was.b[f].toLowerCase()==='k'&&Math.abs(f-t)===2;
  change(()=>{
    moves.length=ply;states.length=ply+1;times.length=ply+1;over=null;
    push(m);ply++;if(tc)clock[who]+=tc[1];times.push({...clock});
  },{hint:{[t]:f},skip:dragged?t:-1});
  const g=cur(),land=dragged?0:D(),chk=inCheck(g),say=words(was.b[f],m,g,was.b[f].toLowerCase()==='p'&&t===was.e);
  if(screen==='game'){
    snd(chk&&!fin?'check':m.p?'promote':g.cap?'take':castle?'castle':'move',land/1000);if(PHONE)Native.post({type:'buzz',ms:g.cap||chk?28:12});
    if(g.cap)setTimeout(()=>burst(t,g.cap),land);
    if(chk&&D())pieceIn(cellOf(g.b.indexOf(g.t==='w'?'K':'k')))?.animate([0,-7,7,-5,5,0].map(x=>({transform:`translateX(${x}%)`})),{duration:D()*1.8,delay:land});
  }
  if(fin)finish(land,say);
  else{
    if(screen==='game')Voice.say(...say);
    if(match){if(!far)$('calls').querySelector('[data-key="draw"]')?.remove();match.kind==='bot'?botMove():far||tell()}
    else if(S.turn)turner=setTimeout(()=>{if(flip!==(cur().t==='b'))change(()=>flip=cur().t==='b')},D()?land+D()*.7:0);
  }
  return true;
}
// A move that came from the computer or from the other player.
function enact(u){
  if(ply!==moves.length)go(moves.length);
  const m=byUci(cur(),u);if(!m)return false;
  closePromo();cancelDrag();sel=m.f;opts=[m];return play(m.f,m.t,m.p,false,true);
}

const WHY={resign:n=>n+' resigned',time:n=>n+' ran out of time',left:n=>n+' left the game',agree:()=>'Both players agreed',bare:()=>'Time ran out, but there is too little left to checkmate',void:()=>'The match was called off'};
const ended=(code,win='')=>({code,win,why:WHY[code](win?name(other(win)):'')});
const stop=o=>{if(match?.done)return;closePromo();cancelDrag();change(()=>{ply=moves.length;over=o});finish()};
const alone=c=>live().b.filter(p=>side(p)===c).length===1;
function closing(r){ // what the narrator says about a result
  if(r.code==='void')return[];const won=match&&r.win===match.me,out=[];
  if(/Checkmate/.test(r.why))out.push('mate');
  else if(match&&r.code==='resign'&&won)out.push('resign-opp');else if(match&&r.code==='time')out.push(won?'time-opp':'time-you');else if(match&&r.code==='left'&&won)out.push('left-opp');
  out.push(r.why==='Stalemate'?'stalemate':!r.win?'draw':match?won?'you-win':'you-lose':r.win==='w'?'white-wins':'black-wins');
  if(match?.delta!=null)out.push(match.delta>0?'rating-up':match.delta<0?'rating-down':'rating-same');
  return out;
}
function finish(wait=0,say=[]){
  const r=fin;if(!r)return;clearTimeout(ender);const was=me.rating;
  if(match){
    if(match.done)return;if(tc)times[moves.length]={...clock};match.done=true;thinking=false;Engine.clear();
    if(match.rated&&ours(match)&&moves.length>1&&r.code!=='void')match.delta=rate(!r.win?.5:r.win===match.me?1:0,match.opp.rating,match.kind==='bot',match.id);
    if(match.kind==='net'){past.set(match.id,{win:r.win,code:r.code||''});put('chess-past',[...past].slice(-60));tell();Net.update({busy:false})}
    Native.post({type:'busy',on:false});
  }
  const won=!match?!!r.win:r.win===match.me;snd(!r.win?'draw':won?'win':'lose',wait/1000);if(screen==='game')Voice.say(...say,...closing(r));
  render();home();store();
  ender=setTimeout(()=>{
    const[icon,big,small]=$('result').children,d=match?.delta;
    icon.innerHTML=draw(r.win==='b'?'k':'K');big.textContent=!r.win?r.code==='void'?'No result':'Draw':match&&won?'You won':name(r.win)+' wins';small.textContent=r.why+'.';
    $('gain').innerHTML=d==null?'':`<span>${was}</span><em class="${d<0?'down':''}">${d<0?'−':'+'}${Math.abs(d)}</em>`;
    if(d)setTimeout(()=>count($('gain').firstElementChild,was,was+d),D()?600:0);
    if(screen==='game'){$('result').classList.add('show');if(won)confetti()}
    else if(match)toast(`<b>${big.textContent}</b>${esc(r.why)}.${d==null?'':` ${d<0?'−':'+'}${Math.abs(d)}`}`,[['See the board',()=>show('game'),true]]);
  },wait+(D()?D()*4:150));
}
function count(e,a,b){if(!e)return;if(!D())return e.textContent=b;const t0=performance.now(),f=()=>{const x=Math.min(1,(performance.now()-t0)/900);e.textContent=Math.round(a+(b-a)*(1-(1-x)**3));if(x<1&&e.isConnected)requestAnimationFrame(f)};f()}
function go(n,look=match||rev){
  closePromo();n=Math.max(0,Math.min(moves.length,n));if(n===ply)return;
  const back=moves[ply-1],on=moves[ply],hint=n===ply-1?{[back.f]:back.t}:n===ply+1?{[on.t]:on.f}:{};
  change(()=>{ply=n;if(look)return;over=null;if(tc)clock={...times[n]};if(S.turn)flip=cur().t==='b'},{hint});snd('move',D()/1000);
}
function closePromo(){pend=null;$('promo').classList.remove('show')}
function newGame(){if(rev)closeReview(true);closePromo();change(()=>{const f=flip;fresh();flip=S.turn?false:f},{deal:true});snd('deal',D()/1000)}

// ---------- The three ways to play ----------
function two(){if(playing())return busyNow();if(match){store();Engine.clear();load(kept('chess-game',{}))}if(!moves.length||over||verdict(states))return askTwo();show('game');dealOut(0)}
const askTwo=()=>setup({title:'Two players',sub:'You share one screen and take turns.',key:'clock',button:'Start game',warn:!match&&moves.length&&!over&&!verdict(states)?'This ends the game on the board.':'',go:()=>{if(match){store();load({})}if(screen!=='game')show('game');newGame()}});
const busyNow=()=>toast('You are in an online match.',[['Go to it',()=>show('game'),true]]);
function begin(m){
  if(states)store();closePromo();cancelDrag();Engine.clear();if(rev)closeReview(true);for(const d of document.querySelectorAll('dialog[open]'))d.close();for(const c of $('calls').querySelectorAll('.call'))c.remove();
  match={rated:true,by:me.email,...m,done:false,delta:null};thinking=false;fresh();flip=m.me==='b';seen=Date.now();show('game');dealOut(0);snd('deal',.1);Voice.say(m.me==='w'?'start-w':'start-b');
  Native.post({type:'busy',on:true});store();
}
function resume(k){
  if(playing()&&k!=='chess-net')return busyNow();
  if(!match||slot()!==k||match.done){store();load(kept(k,{}))}
  show('game');dealOut(0);seen=Date.now();if(match&&!match.done){Native.post({type:'busy',on:true});if(match.kind==='bot')botMove()}
}
// The one question before a match: the timer.
const TIMED=n=>n==='Off'?'No time limit.':n.includes('+')?`${n.split(' + ')[0]} minutes each, plus ${n.split(' + ')[1]} seconds for every move.`:`${n.replace(' min','')} minutes each. Run out and you lose.`.replace(/^1 minutes/,'1 minute');
function setup({title,sub='',key,button,warn='',go}){
  const list=Object.keys(LISTS[key]),show=()=>{for(const b of $('timers').children)b.setAttribute('aria-pressed',b.dataset.v===S[key]);$('setnote').textContent=TIMED(S[key])+(warn?' '+warn:'')};
  $('settitle').textContent=title;$('setsub').textContent=sub;$('setgo').textContent=button;
  $('timers').innerHTML=list.map(n=>`<button type="button" class="btn" data-v="${n}">${n==='Off'?'No timer':n}</button>`).join('');
  $('timers').onclick=e=>{const b=e.target.closest('button');if(!b)return;S[key]=b.dataset.v;keep();snd('tap');show()};
  $('setgo').onclick=()=>{$('setup').close();go()};show();$('lobby').close();$('setup').showModal();$('setgo').focus({preventScroll:true});
}
// The computer. It always plays at your rating, so it never gets above you and it climbs as you climb.
const openMatch=()=>{const g=match?.kind==='bot'&&ours(match)?save():kept(botSlot());return g?.match&&!g.match.done&&g.match.rated&&ours(g.match)&&g.moves.length>1?g:null};
function openBot(){
  if(playing())return busyNow();const g=openMatch();
  setup({title:'Play the computer',sub:`Stockfish 19 plays at your level, ${me.rating}. As you climb, it climbs.`,key:'botclock',button:g?'Give up the open match and start':'Start match',warn:g?'Your open match against Stockfish will count as a loss.':'',go:startBot});
}
function startBot(){
  const g=openMatch();
  if(g){rate(0,g.match.opp.rating,true,g.match.id);g.match.done=true;g.over={win:other(g.match.me),code:'resign',why:me.name+' resigned'};if(match?.kind==='bot'&&ours(match)){match.done=true;over=g.over}put(botSlot(),g)}
  const mine=kept('chess-colour','b')==='w'?'b':'w';put('chess-colour',mine); // take turns with the colours
  begin({id:Net.rid(),kind:'bot',me:mine,opp:{name:'Stockfish',rating:me.rating},level:me.rating,clock:S.botclock,rated:S.rated});botMove();
}
async function botMove(again=0){
  const m=match,n=moves.length,last=moves[n-1];if(m?.kind!=='bot'||m.done||live().t===m.me||thinking&&!again)return;
  thinking=true;render();const t0=Date.now(),plan=botPlan(m.level);
  const r=await Engine.ask({moves:moves.map(uci),options:plan.options,go:'go '+plan.go,fresh:n<2});
  if(match!==m||m.done||moves.length!==n||moves[n-1]!==last)return;
  const u=r&&(botPick(m.level,r.lines)||r.best);
  if(!u){if(again<3)return setTimeout(()=>{if(match===m)botMove(again+1)},600);thinking=false;toast('Stockfish could not start, so this match does not count.');return stop(ended('void'))}
  const pause=(n<8?500:700)+Math.random()*900-(Date.now()-t0);if(pause>0)await new Promise(ok=>setTimeout(ok,D()?pause:80));
  if(match!==m||m.done||moves.length!==n||moves[n-1]!==last)return;
  thinking=false;enact(u);
}

// Online matches. Both sides send the whole game with every move and every few seconds, so a lost message never matters.
let asking=null;const past=new Map(kept('chess-past',[])),accepted=new Map();
function toast(text,buttons=[],{icon='',time=buttons.length?30000:4500,key=''}={}){
  if(key)$('calls').querySelector(`[data-key="${key}"]`)?.remove();
  const e=document.createElement('div');e.className='call';e.dataset.key=key;e.innerHTML=`${icon}<div>${text}</div>`;
  const close=()=>{clearTimeout(end);e.remove()},end=setTimeout(close,time);
  for(const[label,fn,main]of buttons){const b=document.createElement('button');b.className='btn'+(main?' main':'');b.textContent=label;b.onclick=()=>{close();fn()};e.append(b)}
  if(buttons.length&&time===30000)e.insertAdjacentHTML('beforeend','<u></u>');$('calls').append(e);lift();return close;
}
function lift(){ // the cards move into the open window, because nothing outside it can be pressed
  const c=$('calls'),to=[...document.querySelectorAll('dialog[open]')].pop()||document.body;if(c.parentNode!==to)to.append(c);
  if(c.showPopover&&!c.matches(':popover-open'))try{c.showPopover()}catch{}
}
for(const d of document.querySelectorAll('dialog')){const open=d.showModal.bind(d);d.showModal=()=>{open();lift()};d.addEventListener('close',lift)}
const askNet=p=>me.id?playing()?busyNow():setup({title:'Play '+p.name,sub:isMe(p)?`This is your own account on ${p.os==='phone'?'a phone':'a Mac'}, so the match does not change your rating.`:`${p.rating}, on ${p.os==='phone'?'a phone':'a Mac'}. They see the timer before they accept.`,key:'netclock',button:'Send request',go:()=>{const now=Net.find(p.dev);now?request(now):toast(`${esc(p.name)} is not online any more.`)}}):signIn();
function openLobby(){if(!me.id)return signIn(openLobby);if(playing())return show('game');people();$('lobby').showModal()}
const card=()=>({name:me.name,rating:me.rating,pid:me.id}),isMe=p=>!!me.id&&p.pid===me.id; // isMe: this account on another device
function request(p,{re=false,auto=false}={}){
  if(!me.id)return signIn();if(playing())return busyNow();if(asking)withdraw();
  const again=re&&match?.kind==='net',mine=again?other(match.me):Math.random()<.5?'w':'b',a=asking={id:Net.rid(),to:p,mine,clock:again?match.clock:S.netclock,at:Date.now(),re,auto};
  const send=()=>{if(asking!==a)return;if(Date.now()-a.at>30000){withdraw();toast(`No answer from ${esc(p.name)}.`);return}Net.send(p,{t:'ask',id:a.id,clock:a.clock,you:other(a.mine),re,auto,...card()});a.timer=setTimeout(send,3000)};
  a.close=toast(`<b>Waiting for ${esc(p.name)}</b>${re?'Rematch':'Match'} request sent`,[['Cancel',withdraw]],{icon:draw(rankOf(p.rating)[1].toUpperCase()),key:'wait'});send();people();render();
}
function withdraw(){const a=asking;if(!a)return;asking=null;clearTimeout(a.timer);a.close();Net.send(a.to,{t:'cancel',id:a.id});people();render()}
function meet(id,p,mine,clock,m){
  if(asking){const a=asking;asking=null;clearTimeout(a.timer);a.close();if(a.id!==id)Net.send(a.to,{t:'cancel',id:a.id})}
  seek(false);begin({id,kind:'net',rated:!isMe(m),me:mine,clock,opp:{dev:p.dev,pub:p.pub,name:m.name,rating:m.rating,pid:m.pid}});match.heard=Date.now();Net.update({busy:true});tell();
}
let seeking=false;const tried=new Map();
function seek(on){seeking=on;$('quick').textContent=on?'Looking for a player. Stop':'Find me a match';$('quick').classList.toggle('sure',on);Net.update({seek:on?S.netclock:''});if(on)pair()}
function pair(){ // two people looking at the same time meet each other; the one with the lower name asks
  if(!seeking||asking||playing())return;const now=Date.now(),same=p=>p.seek===S.netclock,all=Net.list().filter(p=>p.seek&&!p.busy&&!isMe(p)&&Net.dev<p.dev&&!(now-tried.get(p.dev)<(same(p)?8000:1e9))),p=all.find(same)||all[0];
  if(p){tried.set(p.dev,now);request(p,{auto:same(p)})}
}
function tell(){
  if(match?.kind!=='net')return;
  Net.send(match.opp,{t:'game',g:match.id,moves:moves.map(uci),clock,over:match.done?past.get(match.id):null});
}
let wasUp=false;
Net.onchange=()=>{people();pair();if(Net.up!==wasUp){wasUp=Net.up;if(playing())render()}if(asking&&!Net.find(asking.to.dev)&&Net.up&&Date.now()-asking.at>4000){const n=asking.to.name;withdraw();toast(`${esc(n)} is not online any more.`)}};
Net.onmessage=(from,m)=>{
  const mineNow=match?.kind==='net'&&match.opp.dev===from.dev;
  if(m.t==='ask'){
    if(typeof m.name!=='string'||typeof m.id!=='string'||!/^[A-Za-z0-9_-]{2,16}$/.test(m.name)||!Object.hasOwn(NETCLOCK,m.clock)||!['w','b'].includes(m.you))return;
    m.rating=Math.max(100,Math.min(3500,Math.round(+m.rating)||800));
    if(accepted.has(m.id))return Net.send(from,{t:'yes',id:m.id,...card()});
    if(playing()||!me.id)return Net.send(from,{t:'no',id:m.id,busy:true});
    const yes=()=>{if(playing())return;accepted.set(m.id,1);Net.send(from,{t:'yes',id:m.id,...card()});meet(m.id,from,m.you,m.clock,m)};
    if(asking?.to.dev===from.dev){if(Net.dev>from.dev)yes();return} // both asked at once
    if($('calls').querySelector(`[data-key="${CSS.escape(String(m.id))}"]`))return;
    if(m.auto&&seeking&&m.clock===S.netclock)return yes();
    const said=accepted.get('no'+m.id);if(said)return;
    toast(`<b>${esc(m.name)} (${m.rating})</b>${m.re?'wants a rematch':'wants to play'}, ${TIMED(m.clock).replace(/\.( Run.*)?$/,'')}`,[['Accept',yes,true],['Decline',()=>{accepted.set('no'+m.id,1);Net.send(from,{t:'no',id:m.id});Voice.say('declined')}]],{icon:draw(rankOf(m.rating)[1].toUpperCase()),key:m.id});
    snd('call');Voice.say(m.re?'rematch':'request');if(PHONE)Native.post({type:'buzz',ms:60});
  }
  else if(m.t==='cancel')$('calls').querySelector(`[data-key="${CSS.escape(String(m.id))}"]`)?.remove();
  else if(m.t==='yes'){if(asking?.id===m.id&&asking.to.dev===from.dev){const a=asking;meet(a.id,a.to,a.mine,a.clock,{name:a.to.name,rating:Math.max(100,Math.min(3500,Math.round(+m.rating)||a.to.rating)),pid:a.to.pid})}}
  else if(m.t==='no'){if(asking?.id===m.id){const n=asking.to.name;withdraw();toast(m.busy?`${esc(n)} is in a match right now.`:`${esc(n)} said no this time.`);Voice.say('declined')}}
  else if(m.t==='game'){
    if(!mineNow||match.id!==m.g){if(asking?.id===m.g)return;const o=past.get(m.g);if(!m.over)Net.send(from,{t:'gone',g:m.g,over:o||null});return}
    match.heard=Date.now();match.away=false;if(match.lost){match.lost=false;render()}if(match.done){if(!m.over)tell();return} // they missed the end
    if(!Array.isArray(m.moves))return;
    const mine=moves.map(uci);if(!mine.every((u,i)=>i>=m.moves.length||u===m.moves[i]))return;
    const foe=other(match.me);
    for(const u of m.moves.slice(mine.length)){if(!enact(u)||match.done)break}
    if(tc&&Number.isFinite(m.clock?.[foe])){clock[foe]=Math.min(m.clock[foe],tc[0]+tc[1]*moves.length);times[times.length-1]={...clock}}
    if(match.slept){match.slept=false;if(tc&&Number.isFinite(m.clock?.[match.me])&&live().t===match.me)clock[match.me]=Math.min(clock[match.me],m.clock[match.me])}
    if(m.over&&!match.done&&m.over.code)stop(ended(m.over.code,m.over.win==='w'||m.over.win==='b'?m.over.win:''));
    else if(m.moves.length<mine.length&&Date.now()-(match.again||0)>1500){match.again=Date.now();tell()}
  }
  else if(m.t==='gone'){if(mineNow&&match.id===m.g&&!match.done)stop(m.over?.code?ended(m.over.code,m.over.win):moves.length>1?ended('left',match.me):ended('void'))}
  else if(mineNow&&match.id===m.g&&!match.done){
    if(m.t==='draw')toast(`<b>${esc(match.opp.name)} offers a draw</b>`,[['Agree',()=>stop(ended('agree')),true],['Play on',()=>Net.send(match.opp,{t:'nodraw',g:match.id})]],{key:'draw'}),Voice.say('draw-offer');
    if(m.t==='nodraw')toast(`${esc(match.opp.name)} wants to play on.`),Voice.say('draw-no');
  }
};
let here=Date.now(); // when this app was last awake and connected
setInterval(()=>{ // keep the two sides in step, and notice when the other one is gone
  const now=Date.now(),gap=now-here;if(Net.up||!playing())here=now;if(!playing())return pair();
  if(!Net.up){match.lost=false;match.heard=Math.max(match.heard||0,now-8000);return render()}
  if(gap>12000){match.lost=false;match.heard=Math.max(match.heard||0,now-8000);match.slept=true;if(gap>70000)match.away=true} // it was us who were gone
  tell();const quiet=now-(match.heard||0);
  if(quiet>14000){match.lost=true;render();if(quiet>75000)stop(moves.length>1?ended('left',match.away?other(match.me):match.me):ended('void'))}
  else if(tc&&moves.length&&!match.done&&live().t!==match.me&&clock[live().t]<-6000)stop(alone(match.me)?ended('bare'):ended('time',match.me));
},4000);

const had={w:0,b:0};let listed='';
const fit=e=>{e.style.fontSize='';const k=e.clientWidth/e.scrollWidth;if(k<1)e.style.fontSize=parseFloat(getComputedStyle(e).fontSize)*k*.98+'px'};
function render(){
  if(!states)return;
  const g=cur(),r=fin=end(),last=moves[ply-1],chk=inCheck(g)?g.b.indexOf(g.t==='w'?'K':'k'):-1,lost=r?.win?g.b.indexOf(r.win==='w'?'k':'K'):-1,own=free(),now=ply===moves.length;
  const B=document.body.dataset;B.mode=match?.kind||'two';B.live=match?+!match.done:+!fin;B.undo=+(!match||match.kind==='bot'&&!match.rated&&!match.done);B.rev=rev?1:0;
  if(screen==='home'){ongoing();return store()}
  cells.forEach((c,v)=>{
    const s=sqAt(v),p=g.b[s],hit=opts.some(m=>m.t===s),x=v&7,y=v>>3,id=S.pieces+p+s;
    c.className=[((x+y)&1)&&'d',S.last&&last&&(last.f===s||last.t===s)&&'last',!r&&own&&side(p)===g.t&&'mine',s===sel&&'sel',s===chk&&'check',s===lost&&'fell',hit&&'go',hit&&(p||s===g.e&&g.b[sel].toLowerCase()==='p')&&'hit'].filter(Boolean).join(' ');
    if(c.dataset.p!==id){c.dataset.p=id;c.innerHTML=(p?draw(p):'')+(x?'':`<small class="rank">${sq(s)[1]}</small>`)+(y<7?'':`<small class="file">${sq(s)[0]}</small>`)}
    c.setAttribute('aria-label',sq(s)+(p?`, ${side(p)==='w'?'White':'Black'} ${WORD[p.toLowerCase()]}`:', empty')+(hit?', can move here':''));
    c.tabIndex=v===focus?0:-1;
  });
  const sum=c=>g.b.reduce((a,p)=>a+(side(p)===c?WORTH[p.toLowerCase()]:0),0),lead=sum('w')-sum('b'),turn=match?live().t:g.t;
  for(const[id,c]of[['top',flip?'w':'b'],['bottom',flip?'b':'w']]){
    const row=$(id),who=row.querySelector('b'),tray=row.querySelector('.took'),plus=c==='w'?lead:-lead;
    const took=states.slice(1,ply+1).map(s=>s.cap).filter(p=>p&&side(p)!==c).sort((a,b)=>WORTH[a.toLowerCase()]-WORTH[b.toLowerCase()]);
    row.className='player'+(!(match?match.done:r)&&turn===c?' on':'');row.dataset.c=c;who.textContent=name(c);
    row.querySelector('em').textContent=match?c===match.me?me.rating:match.opp.rating:'';
    const key=S.pieces+c+took.join('')+plus;
    if(tray.dataset.k!==key){
      tray.dataset.k=key;tray.setAttribute('aria-label',`Captured ${took.length} pieces`);
      tray.innerHTML=took.map(p=>draw(p)).join('')+(plus>0?`<span>+${plus}</span>`:'');
      if(took.length>had[c])tray.querySelectorAll('svg')[took.lastIndexOf(cur().cap)]?.classList.add('in');
    }
    had[c]=took.length;
  }
  const o=match?.opp.name,say=rev?'Game review':r?!r.win?r.code==='void'?'No result':'Draw':match&&r.win===match.me?'You won':name(r.win)+' wins':!match?name(g.t)+' to move':match.done?'Looking back':turn===match.me?'Your move':match.kind==='bot'?'Stockfish thinks':o+' to move';
  if($('status').textContent!==say){$('status').textContent=say;$('status').classList.toggle('long',say.length>21);if(PHONE)fit($('status'));if(D())$('status').animate([{opacity:0,transform:'translateY(.4em)'},{opacity:1,transform:'none'}],{duration:D()*1.4,easing:'ease-out'})}
  $('note').textContent=rev?'':match&&!match.done&&match.kind==='net'&&!Net.up?'You are offline. Connecting again.':match?.lost&&!match.done?`${o} lost the connection. ${Math.max(0,Math.ceil((75000-(Date.now()-match.heard))/1000))} seconds to come back.`
    :r?r.why+'.':!now?match?`Move ${Math.ceil(ply/2)} of ${Math.ceil(moves.length/2)}. ${match.done?'':'Press the last move to play on.'}`:'Looking back. A new move here replaces the later ones.':chk>=0?(match&&g.t===match.me?'You are':name(g.t)+' is')+' in check.':ply||!own?'':PHONE?'Tap a piece, then a marked square.':'Drag a piece, or tap it and then a marked square.';
  const list=moves.map(m=>m.san).join()+ply+!!rev?.data;
  if(list!==listed||!moves.length){
    const grew=list.length>listed.length&&now;listed=list;let h='';
    for(let i=0;i<moves.length;i+=2)h+=`<li><span>${i/2+1}.</span>${[i,i+1].map(j=>moves[j]?`<button data-n="${j+1}" class="btn${j+1===ply?' now':''}${grew&&j===ply-1?' in':''}">${moves[j].san}${rev?.data?mark(rev.data.notes[j].grade):''}</button>`:'').join('')}</li>`;
    $('moves').innerHTML=h||'<p>Moves will be listed here.</p>';
  }
  const at=$('moves').querySelector('.now'),box=$('moves');if(at){box.scrollTop=at.offsetTop-box.offsetTop-box.clientHeight/2;box.scrollLeft=at.offsetLeft-box.offsetLeft-box.clientWidth/2}
  $('undo').disabled=!ply;$('redo').disabled=now;$('copy').disabled=!moves.length;$('prev').disabled=!ply;$('next').disabled=now;
  $('draw').disabled=$('resign').disabled=match?match.done:!!r||!ply||!now;$('offer').disabled=!!match?.offered&&moves.length-match.offered<6;
  for(const id of['rematch','again'])if(match?.kind==='net'){$(id).textContent=asking?.re?'Waiting':'Rematch';$(id).disabled=!!asking}else{$(id).textContent=match?'Rematch':'Play again';$(id).disabled=false}
  for(const id of['review1','review2'])$(id).hidden=moves.length<2;
  showClock();if(rev)drawReview();store();
}

// ---------- Review ----------
const mark=g=>`<i class="grade" style="background:${GRADE[g][2]};font-style:normal" title="${GRADE[g][0]}">${GRADE[g][1]}</i>`;
async function review(){
  if(rev||moves.length<2||match&&!match.done)return;
  $('result').classList.remove('show');closePromo();pick(-1);const mine=rev={data:null},line=moves.map(uci).join();
  $('revwait').hidden=false;$('revbody').hidden=true;$('revwait').querySelector('i').style.width='0';$('revwait').querySelector('p').textContent='Stockfish 19 is going through your game.';render();
  const old=kept('chess-review');let data=old?.line===line?old.data:null;
  if(!data){
    data=await analyse(states,moves,over,x=>{if(rev===mine){$('revwait').querySelector('i').style.width=x*100+'%'}},()=>rev===mine);
    if(rev!==mine)return;if(!data){$('revwait').querySelector('p').textContent='Stockfish stopped, so the review could not finish. Close it and try again.';return}
    put('chess-review',{line,data});
  }
  rev.data=data;$('revwait').hidden=true;$('revbody').hidden=false;listed='';summary();render();Voice.say('review-ready');
}
function closeReview(quiet){rev=null;Engine.clear();listed='';$('marks').innerHTML='';document.body.dataset.rev=0;if(quiet)ply=moves.length;else ply!==moves.length?go(moves.length,true):render()}
function summary(){
  const d=rev.data,acc=s=>s.accuracy==null?'–':s.accuracy.toFixed(1),kinds=Object.keys(GRADE).filter(k=>d.w.count[k]||d.b.count[k]);
  $('score').innerHTML=`<thead><tr><th></th><td>${esc(name('w'))}</td><td>${esc(name('b'))}</td></tr></thead><tr class="acc"><th>Accuracy</th><td>${acc(d.w)}</td><td>${acc(d.b)}</td></tr>${d.w.level&&d.b.level?`<tr><th>Played like</th><td>${d.w.level}</td><td>${d.b.level}</td></tr>`:''}`
    +kinds.map(k=>`<tr><th>${mark(k)}${GRADE[k][0]}</th>${['w','b'].map(c=>`<td class="${d[c].count[k]?'':'none'}">${d[c].count[k]||0}</td>`).join('')}</tr>`).join('');
  const n=d.white.length-1,X=i=>i/n*100,pts=d.white.map((v,i)=>`${X(i).toFixed(2)},${(100-v).toFixed(2)}`);
  $('graph').innerHTML=`<svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%"><polygon points="0,100 ${pts.join(' ')} 100,100" fill="#f4f2ef"/><line x1="0" x2="100" y1="50" y2="50" stroke="#8a857e" stroke-width="1" vector-effect="non-scaling-stroke"/>${d.notes.map((x,i)=>['blunder','mistake','miss','brilliant','great'].includes(x.grade)?`<line x1="${X(i+1)}" x2="${X(i+1)}" y1="0" y2="100" stroke="${GRADE[x.grade][2]}" stroke-width="3" vector-effect="non-scaling-stroke"/>`:'').join('')}<line id="here" y1="0" y2="100" stroke="#6fdcec" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`;
}
const LINES={brilliant:'A sacrifice that works.',great:'The one move that holds it together.',best:'The strongest move here.',excellent:'As good as the best move.',good:'A solid move.',book:'A known opening move.',inaccuracy:'There was something a little better.',mistake:'This gives up part of your chances.',miss:'There was a chance to punish the last move.',blunder:'This changes the game.'};
function drawReview(){
  const d=rev.data;if(!d)return;const i=ply-1,x=d.notes[i],m=moves[i],s=d.scores[ply],w=d.white[ply];
  const e=$('eval');e.dataset.flip=+flip;e.firstElementChild.style[PHONE?'width':'height']=w+'%';const num=fin&&ply===moves.length&&fin.win?fin.win==='w'?'1-0':'0-1':scoreText(s);
  $('here')?.setAttribute('x1',ply/(d.white.length-1)*100);$('here')?.setAttribute('x2',ply/(d.white.length-1)*100);
  const better=x&&!x.isBest&&x.best&&!['book','excellent','best','great','brilliant'].includes(x.grade);
  $('say').innerHTML=!x?`<div><b>${d.opening.name?esc(d.opening.name):'Starting position'}</b><span>Step through the moves to see what Stockfish thinks.</span></div><em>${num}</em>`
    :`${mark(x.grade)}<div><b>${m.san}: ${GRADE[x.grade][0]}</b><span>${x.grade==='book'&&d.opening.name?esc(d.opening.name)+'.':LINES[x.grade]}${better?` Best was ${x.best.san}.`:''}</span></div><em>${num}</em>`;
  const P=s=>{const v=sqAt(s);return[(v&7)*12.5+6.25,(v>>3)*12.5+6.25]};let h='';
  if(x){
    if(better){const[a,b]=P(x.best.f),[c,f]=P(x.best.t),L=Math.hypot(c-a,f-b),ux=(c-a)/L,uy=(f-b)/L,X=c-ux*4.6,Y=f-uy*4.6;h+=`<g fill="#81b64c" stroke="#81b64c" opacity=".88"><line x1="${a+ux*3}" y1="${b+uy*3}" x2="${X}" y2="${Y}" stroke-width="2.1"/><polygon stroke="none" points="${c},${f} ${X-uy*2.9},${Y+ux*2.9} ${X+uy*2.9},${Y-ux*2.9}"/></g>`}
    const[a,b]=P(m.t),cx=Math.min(97,a+5),cy=Math.max(3,b-5);h+=`<circle cx="${cx}" cy="${cy}" r="2.9" fill="${GRADE[x.grade][2]}" stroke="#fff" stroke-width=".4"/><text x="${cx}" y="${cy+1.15}" text-anchor="middle" font-size="3.3" font-weight="600" fill="#fff" font-family="Figtree,sans-serif">${GRADE[x.grade][1]}</text>`;
  }
  $('marks').innerHTML=h;
}
function walk(n){if(!rev?.data)return go(n);const was=ply;go(n);if(ply!==was&&ply){const x=rev.data.notes[ply-1],m=moves[ply-1];Voice.say(...words(states[ply-1].b[m.f],m,cur()),'r-'+x.grade)}}
$('graph').onpointerdown=e=>{const f=e=>{const r=$('graph').getBoundingClientRect();if(rev?.data){const n=Math.round((e.clientX-r.left)/r.width*moves.length);if(n!==ply)go(n)}};f(e);const m=x=>f(x);addEventListener('pointermove',m);addEventListener('pointerup',()=>removeEventListener('pointermove',m),{once:true})};
$('review1').onclick=$('review2').onclick=review;$('revclose').onclick=()=>closeReview();
$('w0').onclick=()=>walk(0);$('w1').onclick=()=>walk(ply-1);$('w2').onclick=()=>walk(ply+1);$('w3').onclick=()=>walk(moves.length);

// ---------- Clock ----------
const clockText=ms=>{ms=Math.max(0,ms);if(ms<10000)return'0:0'+(Math.floor(ms/100)/10).toFixed(1);const s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function showClock(){
  const c0=match?.done&&times[ply]||clock;
  for(const id of['top','bottom']){const t=$(id).querySelector('time'),c=$(id).dataset.c;t.textContent=tc?clockText(c0[c]):'';t.className=tc&&c0[c]<Math.min(20000,tc[0]/4)?'low':''}
}
setInterval(()=>{
  const n=Date.now(),d=Math.max(0,n-seen);seen=n;
  if(!tc||!moves.length||rev||(match?match.done||match.kind==='bot'&&(screen!=='game'||away||document.hidden):ply<moves.length||fin||document.hidden||$('settings').open||screen!=='game'))return;
  const c=live().t;clock[c]-=d;
  if(clock[c]<=0&&(!match||c===match.me||match.kind==='bot')){
    clock[c]=0;const o=alone(other(c))?{...ended('bare'),why:name(c)+' ran out of time, but '+name(other(c))+' has only a king'}:ended('time',other(c));
    if(match)return stop(o);
    closePromo();cancelDrag();change(()=>over=o);finish();return;
  }
  const s=Math.ceil(clock[c]/1000);if(s<=10&&s>=0&&s!==beep&&(!match||c===match.me))snd('tick');beep=s;
  if(screen==='game')showClock();
},100);
function awake(on){away=!on;if(on){if(match?.kind!=='net')seen=Date.now();Net.wake();checked=0;sync();home()}Music.go();store()}
document.addEventListener('visibilitychange',()=>{if(match?.kind!=='net')seen=Date.now();store()});addEventListener('pagehide',store);setInterval(()=>tc&&!fin&&store(),2000);

// ---------- Pointer and keyboard ----------
$('board').addEventListener('pointerdown',e=>{
  const c=e.target.closest('button');if(!c||e.button||pend||drag)return;
  const s=sqAt(+c.dataset.v);focus=+c.dataset.v;
  if(sel>=0&&play(sel,s))return;
  if(!c.classList.contains('mine'))return pick(-1);
  const again=s===sel;pick(s);
  drag={s,again,c,id:e.pointerId,x:e.clientX,y:e.clientY,on:false};
});
addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  if(!drag.on&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
  const G=$('ghost'),w=drag.c.offsetWidth,up=PHONE?w*.7:0; // above the finger on a phone
  if(!drag.on){drag.on=true;drag.c.classList.add('lift');G.innerHTML=draw(cur().b[drag.s]);G.style.cssText=`display:block;width:${w}px;height:${w}px`}
  G.style.transform=drag.at=`translate(${e.clientX-w/2}px,${e.clientY-w/2-up}px)`;
});
function cancelDrag(){if(!drag)return;drag.c.classList.remove('lift');drag=null;$('ghost').style.display='none'}
async function drop(e,ok){
  if(!drag||e.pointerId!==drag.id)return;
  const d=drag,G=$('ghost');
  if(!d.on){drag=null;if(d.again)pick(-1);return}
  const c=ok&&document.elementFromPoint(e.clientX,e.clientY-(PHONE?d.c.offsetWidth*.35:0))?.closest('#board button');
  cancelDrag();
  if(c&&play(d.s,sqAt(+c.dataset.v),undefined,true))return;
  if(c!==d.c)pick(-1);
  if(D()){ // glide home
    const r=d.c.getBoundingClientRect(),p=pieceIn(d.c);G.style.display='block';if(p)p.style.opacity=0;
    await G.animate([{transform:d.at},{transform:`translate(${r.x}px,${r.y}px)`}],{duration:D(),easing:'cubic-bezier(.2,1,.3,1)'}).finished.catch(()=>{});
    if(p)p.style.opacity='';if(!drag?.on)G.style.display='none';
  }
}
let cut=0; // when Android last took a drag away for its Back swipe
addEventListener('pointerup',e=>{cut=0;drop(e,true)});addEventListener('pointercancel',e=>{if(drag)cut=Date.now();drop(e,false)});
$('board').addEventListener('click',e=>{ // keyboard and screen readers
  const c=e.target.closest('button');if(!c||e.detail||pend)return;
  const s=sqAt(+c.dataset.v);if(sel>=0&&play(sel,s))return;
  pick(c.classList.contains('mine')&&s!==sel?s:-1);
});
$('board').addEventListener('keydown',e=>{
  const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(e.key==='Escape')pick(-1);
  if(!d||rev)return;e.preventDefault();e.stopPropagation();const v=step(+e.target.closest('button').dataset.v,...d);
  if(v>=0){cells[focus].tabIndex=-1;focus=v;cells[v].tabIndex=0;cells[v].focus()}
});
addEventListener('keydown',e=>{if(screen==='game'&&!e.metaKey&&!e.target.closest?.('input,dialog')&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();walk(ply+(e.key==='ArrowLeft'?-1:1))}});
$('promo').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!pend)return;
  const{f,t,dragged}=pend;closePromo();if(b.dataset.p)play(f,t,b.dataset.p,dragged);else pick(-1);
});
$('moves').addEventListener('click',e=>{const b=e.target.closest('button');if(b)walk(+b.dataset.n)});

// Buttons that end a game ask for a second press, unless that is switched off.
function twice(id,need,fn,ask='Press again'){
  const b=$(id),text=b.textContent;let timer;
  const off=()=>{clearTimeout(timer);b.classList.remove('sure');b.textContent=text};
  b.onclick=()=>{if(b.classList.contains('sure')||!S.ask||!need()){off();fn()}else{b.classList.add('sure');b.textContent=ask;timer=setTimeout(off,4000)}};
}
$('new').onclick=askTwo;
twice('resign',()=>true,()=>{if(match)return stop(moves.length>1?ended('resign',other(match.me)):ended('void'));const t=cur().t;closePromo();change(()=>over=ended('resign',other(t)));finish()});
twice('draw',()=>true,()=>{closePromo();change(()=>over=ended('agree'));finish()});
$('offer').onclick=()=>{if(!Net.up)return toast('You are offline. Offer the draw again in a moment.');match.offered=moves.length;Net.send(match.opp,{t:'draw',g:match.id});toast('Draw offered.');render()};
$('rematch').onclick=$('again').onclick=()=>{
  if(!match)return newGame();
  if(match.kind==='bot')return startBot();
  const p=Net.find(match.opp.dev);if(!p)return toast(`${esc(match.opp.name)} is not online any more.`);request(p,{re:true});
};
$('look').onclick=()=>$('result').classList.remove('show');
$('undo').onclick=()=>{
  if(!match)return go(ply-1);
  const n=thinking?moves.length-1:moves.length-2;if(n<0)return;Engine.clear();thinking=false;change(()=>{moves.length=n;states.length=n+1;times.length=n+1;ply=n;clock={...times[n]}});snd('move');botMove();
};
$('redo').onclick=()=>go(ply+1);$('prev').onclick=()=>go(ply-1);$('next').onclick=()=>go(ply+1);
$('flip').onclick=()=>{change(()=>flip=!flip);snd('castle')};
$('home1').onclick=()=>PHONE&&rev?closeReview():show('home');
$('goNet').onclick=openLobby;$('goBot').onclick=openBot;$('goTwo').onclick=two;$('quick').onclick=()=>seeking?seek(false):setup({title:'Find a match',sub:'You play the first person who is looking too.',key:'netclock',button:'Find a player',go:()=>{tried.clear();$('lobby').showModal();seek(true)}});
$('lobby').addEventListener('close',()=>{if(seeking&&!$('lobby').open&&!playing())seek(false)});
addEventListener('resize',()=>render());
$('copy').onclick=async()=>{
  const r=end(),text=moves.slice(0,ply).map((m,i)=>(i%2?'':i/2+1+'. ')+m.san).join(' ')+' '+(r?r.win?r.win==='w'?'1-0':'0-1':'1/2-1/2':'*');
  if(Native.has)Native.post({type:'copy',text});else await navigator.clipboard.writeText(text).catch(()=>{});
  toast('Moves copied.');
};

// ---------- Calls from the app around the page ----------
window.onNative=m=>{
  if(m.type==='engine')for(const l of m.lines)Engine.read(l);
  else if(m.type==='engineDown')Engine.down();
  else if(m.type==='http')Native.wait.get(m.id)?.(m);
  else if(m.type==='active')awake(m.on);
  else if(m.type==='insets')for(const k of['top','bottom','left','right'])document.documentElement.style.setProperty('--i'+k,(+m[k]||0)+'px');
};
window.menu=k=>{
  if(k==='settings')openSettings();else if(k==='home')show('home');else if(k==='music'){S.music=!S.music;changed('music')}
  else if(screen==='game'){if(k==='new')match?(match.done?$('rematch').click():toast('Finish or resign this match first.')):$('new').click();else if(k==='undo')document.body.dataset.undo==='1'?$('undo').click():walk(ply-1);else if(k==='redo')walk(ply+1);else $(k)?.click()}
};
window.onBack=()=>{
  if($('settings').open){closeSettings();return true}const d=document.querySelector('dialog[open]');if(d){d.close();return true}
  if(pend){closePromo();pick(-1);return true}if($('result').classList.contains('show')){$('result').classList.remove('show');return true}
  if(rev){closeReview();return true}if(screen==='game'){if(Date.now()-cut<2000)cut=0;else show('home');return true}return false;
};

// ---------- Start ----------
take(kept('chess-settings'));
{const d=kept('chess-game',{});if(d.v<4)d.flip=false;load(d)}
const open=kept('chess-net');if(open?.match&&!open.match.done){open.match.by??=me.email;load(open);match.lost=false;match.heard=Date.now()-8000;here=open.at;if(Date.now()-open.at>70000)match.away=true;if(Date.now()-open.at<3600000)Net.update({busy:true});else stop(ended(moves.length>1?'left':'void',moves.length>1?other(match.me):''))}
adopt();show('home');wake();online();sync();if(!me.id&&!kept('chess-met')){put('chess-met',1);setTimeout(()=>{if(!me.id&&screen==='home'&&!document.querySelector('dialog[open]'))signIn()},1200)}
window.chess={get state(){return{screen,match,moves:moves.map(uci),ply,over,fin,clock,thinking,me,rev:!!rev?.data,asking:!!asking}},enact,Music,Stage}; // for tests
}
