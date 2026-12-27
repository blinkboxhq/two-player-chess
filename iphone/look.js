// Board, piece and colour choices, and the drawings of the pieces.
const $=i=>document.getElementById(i),WORD={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'},WORTH={p:1,n:3,b:3,r:5,q:9,k:0};
let S={}; // the settings in use, filled in app.js
// light square, dark square, highlight, check ring
const BOARD={Red:['#f5e6d6','#c65a4c','#6fdcec','#ffd447'],Green:['#eeeed2','#739552','#f5e642','#e5342b'],Blue:['#e6edf3','#5b8db8','#ffd84d','#e5342b'],Walnut:['#f0d9b5','#a87650','#dbe05a','#e5342b'],Purple:['#ece6f5','#8b6fb8','#ffd84d','#e5342b'],Grey:['#dcdcda','#7f8488','#7fd0ff','#e5342b'],Teal:['#e4f1ee','#4f9a94','#ffdf5a','#e5342b'],Pink:['#fde9ec','#d97f98','#8fe3ff','#b3122a']};
// white: face, shade, line; black: face, shade, detail, outline
const PAINT={Ivory:['#fffaf2','#e3cdb9','#22080d','#4a3a42','#2a1d24','#f3d9c8','#12070b'],Wood:['#f6d9a6','#dbae6c','#3a1f0c','#6b3d22','#4a2613','#f0cfa0','#1e0d04'],'Gold and steel':['#f7e08f','#d3a83d','#3d2b05','#4d5966','#323b45','#dfe7ee','#11161b'],'Sky and navy':['#eaf5ff','#b4d3ee','#0f2740','#24456e','#162e4d','#cfe6ff','#071526'],'Rose and plum':['#ffe6ec','#f2b3c3','#4a1026','#7a2a4d','#541a34','#ffd0de','#26081a'],Plain:['#ffffff','#ffffff','#111111','#2b2b2b','#2b2b2b','#ffffff','#000000']};
const GROUND={'Dark grey':['#302e2b','#3d3a37','#4d4945','#262421','#1f1d1b','#f4f2ef','#bab6b0'],Black:['#0d0d0d','#2a2a2a','#3c3c3c','#181818','#0a0a0a','#f5f5f5','#b0b0b0'],Navy:['#1b2536','#2f3d56','#405271','#141c2a','#0e1520','#eef3fb','#a9b7cd'],Light:['#e4e1dc','#e6e2dc','#d0cac2','#fbfaf8','#efece7','#262421','#5f5a53']};
const SPEED={Off:0,Fast:120,Normal:220,Slow:450};
const CLOCK={Off:null,'1 min':[60,0],'3 + 2':[180,2],'5 min':[300,0],'10 min':[600,0],'15 + 10':[900,10],'30 min':[1800,0],'60 min':[3600,0]};
const FOOT='<path d="M22 91v-6q0-7 8-7h40q8 0 8 7v6z"/>',NECK='<path d="M44 50C44 62 40 71 31 78h38C60 71 56 62 56 50z"/><rect x="34" y="47" width="32" height="7" rx="3.5"/>';
const STAUNTON={
p:NECK+'<circle cx="50" cy="34" r="14"/>',
r:'<path d="M35 42h30l4 36H31z"/><path d="M27 16h11v8h7v-8h10v8h7v-8h11v21l-8 7H35l-8-7z"/>',
b:NECK+'<path d="M50 15C62 24 68 33 66 41 65 47 59 49 50 49S35 47 34 41C32 33 38 24 50 15z"/><circle cx="50" cy="12" r="5"/><path d="M57 25 48 37" class="ln"/>',
n:'<path d="M33 78C34 66 48 61 50 49 44 53 38 52 34 57 30 61 24 60 22 55 20 50 24 44 28 38 31 30 36 24 43 21L44 10 53 19C70 23 78 42 71 78z"/><path d="M56 27C66 34 68 50 64 66" class="ln"/><circle cx="41" cy="34" r="2" class="eye"/>',
q:'<path d="M34 58C39 67 36 73 29 78h42C64 73 61 67 66 58z"/><path d="M21 31 35 43 36 23 45 41 50 18 55 41 64 23 65 43 79 31 69 60H31z"/>'+[[21,29],[36,21],[50,15],[64,21],[79,29]].map(c=>`<circle cx="${c[0]}" cy="${c[1]}" r="4.5"/>`).join(''),
k:'<path d="M34 60C39 68 36 73 29 78h42C64 73 61 68 66 60z"/><path d="M46 7h8v6h6v7h-6v10h-8V20h-6v-7h6z"/><path d="M50 32C58 24 79 26 79 41 79 51 69 55 68 62H32C31 55 21 51 21 41 21 26 42 24 50 32z"/><path d="M50 33v28" class="ln"/>'};
const SLAB='<rect x="22" y="79" width="56" height="12" rx="3"/>',STEM='<path d="M35 63h30l5 16H30z"/>';
const MODERN={
p:'<path d="M40 53h20l8 26H32z"/><circle cx="50" cy="42" r="15"/>',
r:'<path d="M34 47h32v32H34z"/><path d="M27 21h12v9h6v-9h10v9h6v-9h12v26H27z"/>',
b:'<path d="M41 57h18l9 22H32z"/><path d="M50 11 69 42Q69 59 50 59T31 42z"/><path d="M50 27v17M42 36h16" class="ln"/>',
n:'<path d="M32 79 45 53 27 60 18 47 38 24 42 11 54 20Q77 32 72 79z"/><circle cx="43" cy="34" r="3" class="eye"/>',
q:STEM+'<path d="M19 27 37 41 50 17 63 41 81 27 70 63H30z"/><circle cx="50" cy="15" r="6"/>',
k:STEM+'<path d="M45 7h10v8h9v10h-9v10H45V25h-9V15h9z"/><path d="M24 35h52l-8 28H32z"/>'};
const MASK={
p:'............... ............... ............... ............... ......###...... .....#####..... .....#####..... .....#####..... ......###...... ....#######.... ......###...... ......###...... .....#####..... ....#######.... ...#########... ...#########...',
r:'............... ............... ............... ..##..###..##.. ..##..###..##.. ..###########.. ..###########.. ...#########... ....#######.... ....#######.... ....#######.... ....#######.... ....#######.... ...#########... ..###########.. ..###########..',
b:'.......#....... ......###...... .......#....... ......###...... .....#####..... .....###.##.... ....###.###.... ....##.####.... ....#######.... .....#####..... ...#########... ......###...... .....#####..... ....#######.... ..###########.. ..###########..',
n:'............... ......#..#..... ......####..... .....#######... ....#########.. ...##.#######.. ..###########.. .#############. .######.######. .###....######. .......#######. ......#######.. .....########.. ....#########.. ...###########. ...###########.',
q:'.......#....... ......###...... .#.....#.....#. ###...###...### .#....###....#. .##...###...##. .##..#####..##. .###.#####.###. .#############. ..###########.. ..###########.. ...#########... ....#######.... ...#########... ..###########.. ..###########..',
k:'.......#....... .......#....... .....#####..... .......#....... .......#....... ..####...####.. .######.######. .######.######. .######.######. .######.######. ..#####.#####.. ...#########... ....#######.... ...#########... ..###########.. ..###########..'};
// Pixel pieces: fill the mask, shade its right side, then outline whatever touches it.
const PIXEL=Object.fromEntries(Object.entries(MASK).map(([k,m])=>{
  const g=m.split(' '),on=(x,y)=>g[y]?.[x]==='#',d={o:'',f:'',s:''};
  for(let y=-1;y<17;y++)for(let x=-1;x<16;x++){
    const q=on(x,y)?(!on(x+1,y)||!on(x+2,y)&&x>7?'s':'f'):on(x+1,y)||on(x-1,y)||on(x,y+1)||on(x,y-1)?'o':'';
    if(q)d[q]+=`M${x+1} ${y+1}h1.02v1.02h-1.02z`;
  }
  return[k,Object.entries(d).map(([c,p])=>`<path class="${c}" d="${p}"/>`).join('')];
}));
const PIECES={Staunton:k=>STAUNTON[k]+FOOT,Modern:k=>MODERN[k]+SLAB,Pixel:k=>PIXEL[k],Letters:k=>`<circle cx="50" cy="50" r="39"/><circle cx="50" cy="50" r="31.5" class="ln" stroke-width="2"/><text x="50" y="66" class="eye">${k.toUpperCase()}</text>`};
const draw=(p,set=S.pieces)=>set==='Pixel'
  ?`<svg class="pc px" viewBox="-1.5 -1 20 20" shape-rendering="crispEdges" aria-hidden="true"><g class="${side(p)}">${PIXEL[p.toLowerCase()]}</g></svg>`
  :`<svg class="pc" viewBox="0 0 100 100" aria-hidden="true"><g class="${side(p)}" stroke-width="${set==='Modern'?4:3}" stroke-linejoin="round" stroke-linecap="round">${PIECES[set](p.toLowerCase())}</g></svg>`;
const NETCLOCK={'3 + 2':[180,2],'5 min':[300,0],'10 min':[600,0],'15 + 10':[900,10]};
// Your rank grows with your rating.
const RANKS=[[0,'p','Pawn'],[600,'n','Knight'],[900,'b','Bishop'],[1200,'r','Rook'],[1600,'q','Queen'],[2000,'k','King']];
const rankOf=r=>RANKS.filter(x=>r>=x[0]).pop();
