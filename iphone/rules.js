// Rules engine. Squares run 0 (a8) to 63 (h1); capitals are White.
const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const side=p=>!p?'':p<'a'?'w':'b', other=c=>c==='w'?'b':'w';
const sq=i=>'abcdefgh'[i&7]+(8-(i>>3)), at=s=>s.charCodeAt(0)-97+(8-s[1])*8;
const HOPS={n:[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],b:[[1,1],[1,-1],[-1,1],[-1,-1]],r:[[1,0],[-1,0],[0,1],[0,-1]]};
HOPS.q=HOPS.k=[...HOPS.b,...HOPS.r];
function parse(fen){
  const [rows,t,c,e,h,n]=fen.split(' ');
  return {b:[...rows.replace(/\//g,'').replace(/\d/g,d=>' '.repeat(d))].map(x=>x===' '?'':x),t,c:c==='-'?'':c,e:e==='-'?-1:at(e),h:+h||0,n:+n||1};
}
const step=(i,dx,dy)=>{const x=(i&7)+dx,y=(i>>3)+dy;return x<0||x>7||y<0||y>7?-1:y*8+x};
function attacked(b,s,by){
  const my=k=>by==='w'?k.toUpperCase():k, dy=by==='w'?1:-1;
  for(const dx of[-1,1]){const j=step(s,dx,dy);if(j>=0&&b[j]===my('p'))return true}
  for(const k of['n','k'])for(const [dx,y] of HOPS[k]){const j=step(s,dx,y);if(j>=0&&b[j]===my(k))return true}
  for(const k of['b','r'])for(const [dx,y] of HOPS[k])
    for(let j=step(s,dx,y);j>=0;j=step(j,dx,y))if(b[j]){if(b[j]===my(k)||b[j]===my('q'))return true;break}
  return false;
}
const inCheck=(g,c=g.t)=>attacked(g.b,g.b.indexOf(c==='w'?'K':'k'),other(c));
function apply(g,m){
  const b=g.b.slice(),p=b[m.f],k=p.toLowerCase(),up=g.t==='w'?-8:8;
  let cap=b[m.t],e=-1,c=g.c;
  b[m.t]=m.p?(g.t==='w'?m.p.toUpperCase():m.p):p;b[m.f]='';
  if(k==='p'){
    if(m.t===g.e){cap=b[m.t-up];b[m.t-up]=''}
    if(Math.abs(m.t-m.f)===16)e=m.f+up;
  }
  if(k==='k'&&Math.abs(m.t-m.f)===2){const r=m.t>m.f?[m.f+3,m.f+1]:[m.f-4,m.f-1];b[r[1]]=b[r[0]];b[r[0]]=''}
  for(const [s,x] of[[60,'KQ'],[4,'kq'],[63,'K'],[56,'Q'],[7,'k'],[0,'q']])if(m.f===s||m.t===s)c=[...c].filter(y=>!x.includes(y)).join('');
  return {b,t:other(g.t),c,e,h:k==='p'||cap?0:g.h+1,n:g.n+(g.t==='b'),cap};
}
function legal(g){
  const out=[],{b,t}=g,foe=other(t);
  const add=(f,to)=>{if(b[f].toLowerCase()==='p'&&(to<8||to>55))for(const p of'qrbn')out.push({f,t:to,p});else out.push({f,t:to})};
  for(let f=0;f<64;f++){
    if(side(b[f])!==t)continue;
    const k=b[f].toLowerCase();
    if(k==='p'){
      const dy=t==='w'?-1:1,one=step(f,0,dy);
      if(!b[one]){add(f,one);if(f>>3===(t==='w'?6:1)&&!b[one+8*dy])add(f,one+8*dy)}
      for(const dx of[-1,1]){const j=step(f,dx,dy);if(j>=0&&(side(b[j])===foe||j===g.e))add(f,j)}
      continue;
    }
    for(const [dx,dy] of HOPS[k])for(let j=step(f,dx,dy);j>=0;j=step(j,dx,dy)){
      if(side(b[j])!==t)add(f,j);
      if(b[j]||k==='n'||k==='k')break;
    }
    if(k==='k'&&!attacked(b,f,foe)){
      const K=t==='w'?'K':'k',Q=t==='w'?'Q':'q';
      if(g.c.includes(K)&&!b[f+1]&&!b[f+2]&&!attacked(b,f+1,foe))add(f,f+2);
      if(g.c.includes(Q)&&!b[f-1]&&!b[f-2]&&!b[f-3]&&!attacked(b,f-1,foe))add(f,f-2);
    }
  }
  return out.filter(m=>!inCheck(apply(g,m),t));
}
function san(g,m){
  const p=g.b[m.f],k=p.toLowerCase(),next=apply(g,m);let s;
  if(k==='k'&&Math.abs(m.t-m.f)===2)s=m.t>m.f?'O-O':'O-O-O';
  else if(k==='p')s=(next.cap?sq(m.f)[0]+'x':'')+sq(m.t)+(m.p?'='+m.p.toUpperCase():'');
  else{
    const twins=legal(g).filter(x=>x.t===m.t&&x.f!==m.f&&g.b[x.f]===p);let d='';
    if(twins.length)d=!twins.some(x=>(x.f&7)===(m.f&7))?sq(m.f)[0]:!twins.some(x=>x.f>>3===m.f>>3)?sq(m.f)[1]:sq(m.f);
    s=k.toUpperCase()+d+(next.cap?'x':'')+sq(m.t);
  }
  return s+(inCheck(next)?legal(next).length?'+':'#':'');
}
const key=g=>g.b.map(x=>x||'.').join('')+g.t+g.c+(g.e>=0&&legal(g).some(m=>m.t===g.e&&g.b[m.f].toLowerCase()==='p')?g.e:'');
function thin(b){
  const m=[];b.forEach((p,i)=>{if(p&&!/k/i.test(p))m.push([p.toLowerCase(),(i+(i>>3))&1])});
  return !m.length||m.length===1&&/[bn]/.test(m[0][0])||m.every(x=>x[0]==='b'&&x[1]===m[0][1]);
}
// Result of the last position in a list: null while the game goes on.
function verdict(states){
  const g=states[states.length-1];
  if(!legal(g).length)return inCheck(g)?{win:other(g.t),why:'Checkmate'}:{win:'',why:'Stalemate'};
  if(thin(g.b))return{win:'',why:'Not enough pieces left to checkmate'};
  if(g.h>=100)return{win:'',why:'Fifty moves without a capture or pawn move'};
  const k=key(g);if(states.filter(s=>s.t===g.t&&s.h<=g.h&&key(s)===k).length>=3)return{win:'',why:'Same position three times'};
  return null;
}
const fen=g=>{let s='';for(let y=0;y<8;y++){let n=0;for(let x=0;x<8;x++){const p=g.b[y*8+x];if(p){s+=(n||'')+p;n=0}else n++}s+=(n||'')+(y<7?'/':'')}return `${s} ${g.t} ${g.c||'-'} ${g.e<0?'-':sq(g.e)} ${g.h} ${g.n}`};
const uci=m=>sq(m.f)+sq(m.t)+(m.p||'');
const byUci=(g,u)=>legal(g).find(m=>uci(m)===u);
const bySan=(g,s)=>legal(g).find(m=>san(g,m).replace(/[+#]/,'')===s.replace(/[+#!?]/g,''));
