// Computer opponent: how to ask Stockfish for a move at a given Elo, and which move to play.
// From 1320 up Stockfish limits itself (UCI_Elo). Below that it scores every legal move with a
// short search and botPick makes the human mistakes.

// [Elo, weakness]: measured by playing the bot against itself and against Stockfish at 1320.
const BOT_CURVE=[[100,.957],[200,.887],[400,.737],[600,.58],[800,.44],[1000,.31],[1200,.19],[1320,.105]];

function botWeakness(elo){
  const c=BOT_CURVE,e=Math.max(100,Math.min(1320,elo));
  let i=1;while(c[i][0]<e)i++;
  const [a,b]=[c[i-1],c[i]];
  return a[1]+(b[1]-a[1])*(e-a[0])/(b[0]-a[0]);
}

function botPlan(elo){
  // Stockfish at UCI_Elo picks its move at a fixed depth (its Skill code): stop there. Going on
  // deeper plays stronger, through the hash table. The node limit bounds the wait on a slow phone.
  if(elo<1320)return{options:{UCI_LimitStrength:'false',MultiPV:256},go:'depth 3'};
  if(elo>3190)return{options:{UCI_LimitStrength:'false',MultiPV:1},go:'nodes 400000'};
  const e=(elo-1320)/1870,level=Math.max(0,((37.2473*e-40.8525)*e+22.2943)*e-.311438);
  return{options:{UCI_LimitStrength:'true',UCI_Elo:Math.round(elo),MultiPV:1},go:`depth ${1+Math.floor(level)} nodes 400000`};
}

// Most moves are sensible with small inaccuracies; now and then comes a careless one, where the
// bot can hang a piece or miss a capture or a mate. Weaker bots are careless more often.
function botPick(elo,lines,rnd=Math.random){
  if(!lines.length)return null;
  if(elo>=1320||lines.length===1)return lines[0].move;
  const value=l=>l.mate==null?l.cp:l.mate>0?40000-20*Math.min(l.mate,20):-40000+20*Math.min(-l.mate,20);
  const v=lines.map(value),top=Math.max(...v),x=botWeakness(elo);
  let careless=Math.min(.95,.05+.85*x),small=50+130*x,big=250+900*x;
  // Completely winning whatever it plays: be tidier, so that the game gets finished.
  if([...v].sort((a,b)=>a-b)[v.length>>1]>=700){careless*=.3;small*=.2}
  const spread=rnd()<careless?big:small;
  const w=v.map(a=>Math.exp(-Math.min(top-a,900)/spread));
  let r=rnd()*w.reduce((a,b)=>a+b,0);
  for(let i=0;i<w.length;i++)if((r-=w[i])<0)return lines[i].move;
  return lines[0].move;
}
