// Live stream between players. Everyone listens on one shared channel to see who is online; every pair of
// players talks over private messages that only the two of them can read (ECDH + AES). No email ever goes out here.
// Two public relays are used at once, so one of them can be down.
const Net=(()=>{
  const HOSTS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'],ROOT='two-player-chess/2/',ALL=ROOT+'all';
  const ID={test:s=>typeof s==='string'&&/^[a-z2-7]{12}$/.test(s)}; // what a device id looks like
  const enc=new TextEncoder(),dec=new TextDecoder(),people=new Map(),shared=new Map(),seen=new Set();
  const un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),b64=u=>{let s='';for(const x of u)s+=String.fromCharCode(x);return btoa(s)};
  const rid=(n=12)=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>'abcdefghijklmnopqrstuvwxyz234567'[x&31]).join('');
  let who=null,dev='',pair,pub='',room,links=[],running=false,beat,extra={busy:false,seek:''},answered=0;
  const api={onchange(){},onmessage(){},rid,
    get dev(){return dev},get up(){return links.some(l=>l.up)},
    list:()=>[...people.values()].sort((a,b)=>a.busy-b.busy||a.name.localeCompare(b.name)),
    find:d=>people.get(d)};

  // ---- secrets ----
  const seal=async(key,o)=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(o)))),u=new Uint8Array(12+c.length);u.set(iv);u.set(c,12);return b64(u)};
  const open=async(key,s)=>{const u=un64(s);return JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12)},key,u.subarray(12))))};
  const ours=async p=>{ // the key only this device and the owner of p can work out
    if(!shared.has(p))shared.set(p,crypto.subtle.importKey('raw',un64(p),{name:'ECDH',namedCurve:'P-256'},false,[]).then(k=>crypto.subtle.deriveKey({name:'ECDH',public:k},pair,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])));
    return shared.get(p);
  };
  async function identity(){ // one per install, kept, so a game survives a restart
    let k;try{k=JSON.parse(localStorage.getItem('chess-device'))}catch{}
    if(!k?.key){
      const p=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveKey']);
      k={dev:rid(),key:await crypto.subtle.exportKey('jwk',p.privateKey),pub:b64(new Uint8Array(await crypto.subtle.exportKey('raw',p.publicKey)))};
      try{localStorage.setItem('chess-device',JSON.stringify(k))}catch{}
    }
    dev=k.dev;pub=k.pub;pair=await crypto.subtle.importKey('jwk',k.key,{name:'ECDH',namedCurve:'P-256'},false,['deriveKey']);
    room=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',enc.encode('two-player chess, room 2')),'AES-GCM',false,['encrypt','decrypt']);
  }

  // ---- a small MQTT 3.1.1 client ----
  const str=s=>{const b=enc.encode(s);return[b.length>>8,b.length&255,...b]};
  const packet=(head,body)=>{const h=[head];let n=body.length;do{const d=n&127;n>>=7;h.push(n?d|128:d)}while(n);const u=new Uint8Array(h.length+body.length);u.set(h);u.set(body,h.length);return u};
  function link(host){
    const L={host,up:false,ws:null,tries:0};let buf,heard,ping,again;
    L.open=async()=>{
      clearTimeout(again);if(L.ws||!running)return;
      const will=enc.encode(await seal(room,{t:'bye',dev,mid:rid()})),ws=L.ws=new WebSocket(host,'mqtt');
      buf=new Uint8Array(0);heard=Date.now();ws.binaryType='arraybuffer';
      const drop=()=>{if(L.ws!==ws)return;L.ws=null;const was=L.up;L.up=false;clearInterval(ping);try{ws.close()}catch{}if(was)api.onchange();if(running)again=setTimeout(L.open,Math.min(15000,700*2**L.tries++)*(.7+Math.random()*.6))};
      ping=setInterval(()=>{if(Date.now()-heard>(L.up?40000:9000))drop();else if(L.up)try{ws.send(new Uint8Array([0xC0,0]))}catch{drop()}},L.up?12000:3000);
      ws.onopen=()=>ws.send(packet(0x10,[...str('MQTT'),4,6,0,30,...str('tpc-'+rid(16)),...str(ALL),will.length>>8,will.length&255,...will]));
      ws.onclose=ws.onerror=drop;
      ws.onmessage=e=>{
        heard=Date.now();const add=new Uint8Array(e.data),b=new Uint8Array(buf.length+add.length);b.set(buf);b.set(add,buf.length);buf=b;
        for(;;){
          let n=0,i=1,shift=0;if(buf.length<2)return;
          for(;;i++){if(i>=buf.length)return;n|=(buf[i]&127)<<shift;shift+=7;if(!(buf[i]&128))break}
          i++;if(buf.length<i+n)return;
          const type=buf[0]>>4,body=buf.slice(i,i+n);buf=buf.slice(i+n);
          if(type===2)body[1]?drop():ws.send(packet(0x82,[0,1,...str(ALL),0,...str(ROOT+'to/'+dev),0]));
          else if(type===9){L.up=true;L.tries=0;api.onchange();say('hello',[L])}
          else if(type===3){const k=body[0]<<8|body[1];take(dec.decode(body.subarray(2,2+k)),dec.decode(body.subarray(2+k)))}
        }
      };
    };
    L.pub=(topic,text)=>{if(L.up)try{L.ws.send(packet(0x30,[...str(topic),...enc.encode(text)]))}catch{}};
    L.close=()=>{clearTimeout(again);clearInterval(ping);const w=L.ws;L.ws=null;L.up=false;try{w?.send(new Uint8Array([0xE0,0]));w?.close()}catch{}};
    return L;
  }

  // ---- who is here ----
  const card=()=>({dev,pid:who.id,name:who.name,rating:who.rating,os:who.os,pub,...extra});
  async function say(t,to=links){if(!who)return;const text=await seal(room,{t,mid:rid(),...(t==='bye'?{dev}:card())});for(const l of to)l.pub(ALL,text)}
  const fresh=m=>{if(typeof m?.mid!=='string'||seen.has(m.mid))return false;seen.add(m.mid);if(seen.size>800)for(const x of[...seen].slice(0,300))seen.delete(x);return true};
  async function take(topic,text){
    try{
      if(topic===ALL){
        const m=await open(room,text);if(!fresh(m)||m.dev===dev||!ID.test(m.dev))return;
        if(m.t==='bye'){const p=people.get(m.dev);if(p)setTimeout(()=>{if(people.get(m.dev)===p){people.delete(m.dev);api.onchange()}},2500);return} // one relay lost them; the other may still have them
        if(typeof m.name!=='string'||!/^[A-Za-z0-9_-]{2,16}$/.test(m.name)||typeof m.pub!=='string')return;
        const p={dev:m.dev,pid:String(m.pid),name:m.name,rating:Math.max(100,Math.min(3500,Math.round(+m.rating)||800)),os:m.os==='phone'?'phone':'Mac',pub:m.pub,busy:!!m.busy,seek:String(m.seek||''),at:Date.now()};
        const old=people.get(p.dev);people.set(p.dev,p);
        if(!old||['name','rating','busy','seek','os','pid'].some(k=>old[k]!==p[k]))api.onchange();
        if(m.t==='hello'&&Date.now()-answered>400){answered=Date.now();setTimeout(()=>say('here'),80+Math.random()*500)}
      }else{
        const[from,p,box]=text.split('.');if(!ID.test(from))return;const m=await open(await ours(p),box);
        if(fresh(m))api.onmessage({dev:from,pub:p},m);
      }
    }catch{} // not for us, or damaged
  }
  api.send=async(to,m)=>{const text=`${dev}.${pub}.${await seal(await ours(to.pub),{mid:rid(),...m})}`;for(const l of links)l.pub(ROOT+'to/'+to.dev,text)};
  api.update=x=>{Object.assign(extra,x);if(running)say('here')};
  api.start=async w=>{
    who=w;if(running)return say('here');running=true;
    try{await identity()}catch{running=false;return}
    links=HOSTS.map(link);links.forEach(l=>l.open());
    clearInterval(beat);beat=setInterval(()=>{const old=Date.now()-55000;let gone=false;for(const[k,p]of people)if(p.at<old){people.delete(k);gone=true}if(gone)api.onchange();say('here')},18000);
  };
  api.stop=async()=>{if(!running)return;await say('bye').catch(()=>{});running=false;clearInterval(beat);links.forEach(l=>l.close());links=[];people.clear();api.onchange()};
  api.wake=()=>links.forEach(l=>{l.tries=0;l.open()}); // back from sleep or background: do not wait for the next try
  return api;
})();
