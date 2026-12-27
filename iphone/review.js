// The Stockfish link, and the game review built on it.
const Engine={
  jobs:[],now:null,set:{},up:false,fails:0,
  send(l){Native.post({type:'engine',line:l})},
  // Ask for a search. Resolves to {best, lines:[{move,pv,cp,mate,depth}]}, or null if it was cancelled or the engine died.
  ask(job){return new Promise(done=>{this.jobs.push({...job,done,lines:[]});this.next()})},
  next(){
    if(this.now||!this.jobs.length)return;
    const j=this.now=this.jobs.shift();
    if(!this.up){this.up=true;this.set={};this.send('uci');this.send(`setoption name Hash value ${PHONE?32:128}`)}
    const o={UCI_LimitStrength:'false',MultiPV:1,Threads:1,...j.options};
    for(const k in o)if(String(this.set[k])!==String(o[k])){this.send(`setoption name ${k} value ${o[k]}`);this.set[k]=o[k]}
    if(j.fresh)this.send('ucinewgame');
    this.send('position startpos'+(j.moves.length?' moves '+j.moves.join(' '):''));this.send(j.go);
  },
  read(l){
    const j=this.now;if(!j)return;
    if(l.startsWith('info ')&&l.includes(' pv ')&&!/ (lower|upper)bound /.test(l)){
      const n=+(/ multipv (\d+)/.exec(l)?.[1]||1),cp=/ score cp (-?\d+)/.exec(l),mate=/ score mate (-?\d+)/.exec(l),pv=l.split(' pv ')[1].trim().split(' ');
      j.lines[n-1]={move:pv[0],pv,cp:cp?+cp[1]:null,mate:mate?+mate[1]:null,depth:+(/ depth (\d+)/.exec(l)?.[1]||0)};
    }else if(l.startsWith('bestmove')){
      this.now=null;this.fails=0;const had=new Set(),lines=j.lines.filter(x=>x&&!had.has(x.move)&&had.add(x.move));
      j.done(j.off?null:{best:l.split(' ')[1],lines});this.next();
    }
  },
  clear(){for(const j of this.jobs.splice(0))j.done(null);if(this.now&&!this.now.off){this.now.off=true;this.send('stop')}},
  down(){const j=this.now;this.now=null;this.up=false;this.fails++;j?.done(null);if(this.fails<4)setTimeout(()=>this.next(),400);else for(const x of this.jobs.splice(0))x.done(null)}
};

const GRADE={brilliant:['Brilliant','!!','#1baca6'],great:['Great','!','#5b8bb0'],best:['Best','★','#81b64c'],excellent:['Excellent','✓','#96bc4b'],good:['Good','✓','#95a77a'],book:['Book','B','#b08d6e'],
  inaccuracy:['Inaccuracy','?!','#f0c15c'],mistake:['Mistake','?','#e58f2a'],miss:['Missed chance','✕','#ff7769'],blunder:['Blunder','??','#ea4a3a']};
// Chance to win, 0 to 100, for the side the score belongs to (the curve Lichess fitted to real games).
const chance=s=>s.mate!=null?(s.mate>0?100:0):50+50*(2/(1+Math.exp(-.00368208*Math.max(-1500,Math.min(1500,s.cp))))-1);
const turned=s=>s.mate!=null?{cp:null,mate:-s.mate}:{cp:-s.cp,mate:null};
const scoreText=s=>s.mate!=null?(s.mate===0?'#':(s.mate>0?'+':'−')+'M'+Math.abs(s.mate)):(s.cp>=0?'+':'−')+(Math.abs(s.cp)/100).toFixed(1);

// What the side to move wins by taking on square s and trading there.
function trade(g,s){
  const hits=legal(g).filter(m=>m.t===s&&g.b[s]).sort((a,b)=>WORTH[g.b[a.f].toLowerCase()]-WORTH[g.b[b.f].toLowerCase()]);
  if(!hits.length)return 0;
  return Math.max(0,(WORTH[g.b[s].toLowerCase()]||0)-trade(apply(g,hits[0]),s));
}
const gives=(g,m)=>{ // does this move leave a piece to be taken for less?
  const next=apply(g,m),won=next.cap?WORTH[next.cap.toLowerCase()]:0;let most=0;
  next.b.forEach((p,s)=>{if(p&&side(p)===g.t&&!/[pk]/i.test(p))most=Math.max(most,trade(next,s))});
  return most-won>=2;
};

// states and moves of a finished game in; one verdict per move and a summary out.
async function analyse(states,moves,over,tell=()=>{},alive=()=>true){
  const line=moves.map(uci),n=moves.length,at=[],cores=Math.max(1,Math.min(PHONE?3:6,(navigator.hardwareConcurrency||4)-2));
  const ms=Math.round(Math.max(160,Math.min(700,28000/(n+1)))); // half a minute at most, however long the game
  for(let i=0;i<=n;i++){
    const g=states[i],l=legal(g);
    if(!l.length)at.push({score:inCheck(g)?{cp:null,mate:0}:{cp:0,mate:null},lines:[]});
    else{
      const r=await Engine.ask({moves:line.slice(0,i),options:{MultiPV:Math.min(2,l.length),Threads:cores},go:`go depth ${PHONE?13:16} movetime ${ms}`,fresh:!i});
      if(!alive()||!r?.lines.length)return null;
      at.push({score:r.lines[0],lines:r.lines});
    }
    tell((i+1)/(n+1));
  }
  // Win chance for White at every position. A mate score of 0 means the side to move has been mated.
  const white=at.map((a,i)=>{const c=a.score.mate===0?0:chance(a.score);return states[i].t==='w'?c:100-c});
  const opening=openingOf(line),notes=[];
  for(let i=0;i<n;i++){
    const g=states[i],w=g.t==='w',m=moves[i],a=at[i],best=a.lines[0],was=w?white[i]:100-white[i],now=w?white[i+1]:100-white[i+1];
    const isBest=best?.move===line[i],loss=isBest?0:Math.max(0,was-now)/100,next=a.lines[1]?chance(a.lines[1]):null,only=legal(g).length===1;
    const again=i&&moves[i-1].t===m.t&&states[i].cap; // simply taking back
    let grade;
    if(i<opening.ply)grade='book';
    else if(loss<=.02&&!only&&was<97&&now>=45&&gives(g,m))grade='brilliant';
    else if(isBest&&!only&&!again&&next!==null&&was-next>=15&&was>8&&was<99.5)grade='great';
    else if(isBest||only)grade='best';
    else if(loss<=.02)grade='excellent';else if(loss<=.05)grade='good';else if(loss<=.1)grade='inaccuracy';
    else if(i&&['mistake','blunder','miss'].includes(notes[i-1].grade)&&was>=60&&now>=35)grade='miss';
    else grade=loss<=.2?'mistake':'blunder';
    const before=best?(w?best:turned(best)):null,b=best&&byUci(g,best.move);
    notes.push({grade,loss,best:b?{f:b.f,t:b.t,p:b.p,san:san(g,b),uci:best.move}:null,isBest,score:before,
      hit:Math.max(0,Math.min(100,103.1668*Math.exp(-.04354*Math.max(0,isBest?0:was-now))-3.1669)),
      cpl:isBest||!best?0:Math.max(0,Math.min(1000,cpOf(best)-cpOf(turned(at[i+1].score.mate===0?{cp:null,mate:-1}:at[i+1].score))))});
  }
  const scores=at.map((a,i)=>{const s=a.score.mate===0?{cp:null,mate:-1}:a.score;return states[i].t==='w'?s:turned(s)});
  const sum=c=>{ // accuracy as Lichess counts it: tense moments weigh more, and one bad move is felt
    const mine=notes.map((x,i)=>i).filter(i=>states[i].t===c);if(!mine.length)return{accuracy:null,level:null,count:{}};
    const win=Math.max(2,Math.min(8,Math.floor(n/10))),weight=i=>{const v=white.slice(Math.max(0,i+1-win),i+2),avg=v.reduce((a,b)=>a+b,0)/v.length;return Math.max(.5,Math.min(12,Math.sqrt(v.reduce((a,b)=>a+(b-avg)**2,0)/v.length)))};
    const W=mine.map(weight),mean=mine.reduce((a,i,k)=>a+notes[i].hit*W[k],0)/W.reduce((a,b)=>a+b,0),harm=mine.length/mine.reduce((a,i)=>a+1/Math.max(1,notes[i].hit),0);
    const count={};for(const i of mine)count[notes[i].grade]=(count[notes[i].grade]||0)+1;
    const acpl=mine.reduce((a,i)=>a+notes[i].cpl,0)/mine.length;
    return{accuracy:(mean+harm)/2,level:mine.length<8?null:Math.max(100,Math.round(3100*Math.exp(-.01*acpl)/50)*50),count};
  };
  return{white,scores,notes,opening,w:sum('w'),b:sum('b')};
}
const cpOf=s=>s.mate!=null?(s.mate>0?1000:-1000):Math.max(-1000,Math.min(1000,s.cp));
