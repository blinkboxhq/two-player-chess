// Opening names. The longest line that fits the game gives the name; moves on the way there count as book moves.
const OPENINGS=`King's Pawn|e4
Open Game|e4 e5
King's Knight|e4 e5 Nf3
Italian Game|e4 e5 Nf3 Nc6 Bc4
Giuoco Piano|e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3
Giuoco Piano, main line|e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+
Evans Gambit|e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5
Two Knights Defence|e4 e5 Nf3 Nc6 Bc4 Nf6 d3
Two Knights, Fried Liver Attack|e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7
Two Knights, main line|e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6
Ruy Lopez|e4 e5 Nf3 Nc6 Bb5
Ruy Lopez, Morphy Defence|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O
Ruy Lopez, Berlin Defence|e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5
Ruy Lopez, Exchange|e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 O-O f6
Ruy Lopez, Marshall Attack|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5
Scotch Game|e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6
Scotch Game, Classical|e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Qf6 c3 Nge7
Scotch Gambit|e4 e5 Nf3 Nc6 d4 exd4 Bc4
Three Knights|e4 e5 Nf3 Nc6 Nc3
Four Knights|e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4
Four Knights, Italian|e4 e5 Nf3 Nc6 Nc3 Nf6 Bc4
Ponziani Opening|e4 e5 Nf3 Nc6 c3
Petrov Defence|e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5
Philidor Defence|e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6 Nc3
Damiano Defence|e4 e5 Nf3 f6
Latvian Gambit|e4 e5 Nf3 f5
Elephant Gambit|e4 e5 Nf3 d5
Vienna Game|e4 e5 Nc3 Nf6 f4 d5
Vienna Game|e4 e5 Nc3 Nc6 Bc4
Bishop's Opening|e4 e5 Bc4 Nf6 d3
King's Gambit|e4 e5 f4
King's Gambit Accepted|e4 e5 f4 exf4 Nf3 g5
King's Gambit, Bishop's Gambit|e4 e5 f4 exf4 Bc4 Qh4+ Kf1
King's Gambit Declined|e4 e5 f4 Bc5 Nf3 d6
Falkbeer Counter-Gambit|e4 e5 f4 d5 exd5 e4
Centre Game|e4 e5 d4 exd4 Qxd4 Nc6
Danish Gambit|e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2
Wayward Queen Attack|e4 e5 Qh5
Scholar's Mate try|e4 e5 Bc4 Nc6 Qh5
Sicilian Defence|e4 c5
Sicilian, Open|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3
Sicilian, Najdorf|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6
Sicilian, Najdorf|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e6 f4 Be7
Sicilian, Dragon|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6
Sicilian, Classical|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Bg5 e6
Sicilian, Scheveningen|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6
Sicilian, Sveshnikov|e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6
Sicilian, Accelerated Dragon|e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6
Sicilian, Taimanov|e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6
Sicilian, Kan|e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6
Sicilian, Rossolimo Attack|e4 c5 Nf3 Nc6 Bb5 g6
Sicilian, Moscow|e4 c5 Nf3 d6 Bb5+ Bd7 Bxd7+ Qxd7
Sicilian, Alapin|e4 c5 c3 d5 exd5 Qxd5 d4 Nf6
Sicilian, Smith-Morra Gambit|e4 c5 d4 cxd4 c3 dxc3 Nxc3
Sicilian, Closed|e4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 d3 d6
Sicilian, Grand Prix Attack|e4 c5 Nc3 Nc6 f4 g6 Nf3 Bg7
Sicilian, Bowdler Attack|e4 c5 Bc4 e6
French Defence|e4 e6 d4 d5
French, Advance|e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6
French, Exchange|e4 e6 d4 d5 exd5 exd5 Nf3 Nf6
French, Winawer|e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7
French, Classical|e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7
French, Tarrasch|e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7
French, Rubinstein|e4 e6 d4 d5 Nc3 dxe4 Nxe4 Nd7
Caro-Kann Defence|e4 c6 d4 d5
Caro-Kann, Classical|e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6
Caro-Kann, Advance|e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2
Caro-Kann, Exchange|e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6
Caro-Kann, Panov Attack|e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 e6
Caro-Kann, Two Knights|e4 c6 Nc3 d5 Nf3 Bg4
Scandinavian Defence|e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6
Scandinavian, Modern|e4 d5 exd5 Nf6 d4 Nxd5
Pirc Defence|e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7
Modern Defence|e4 g6 d4 Bg7 Nc3 d6
Alekhine Defence|e4 Nf6 e5 Nd5 d4 d6 Nf3 Bg4
Nimzowitsch Defence|e4 Nc6 d4 d5
Owen Defence|e4 b6 d4 Bb7
Queen's Pawn|d4
Closed Game|d4 d5
Queen's Gambit|d4 d5 c4
Queen's Gambit Accepted|d4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5
Queen's Gambit Declined|d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6
Queen's Gambit Declined, Exchange|d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3
Queen's Gambit Declined, Tarrasch|d4 d5 c4 e6 Nc3 c5 cxd5 exd5
Slav Defence|d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5
Semi-Slav Defence|d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3 Nbd7
Albin Counter-Gambit|d4 d5 c4 e5 dxe5 d4
Chigorin Defence|d4 d5 c4 Nc6
Catalan Opening|d4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O
London System|d4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2
London System|d4 d5 Nf3 Nf6 Bf4 c5 e3 Nc6 c3
London System|d4 Nf6 Bf4 g6 Nc3 d5
Colle System|d4 d5 Nf3 Nf6 e3 e6 Bd3 c5 c3
Jobava London|d4 d5 Nc3 Nf6 Bf4
Blackmar-Diemer Gambit|d4 d5 e4 dxe4 Nc3 Nf6 f3
Indian Game|d4 Nf6
King's Indian Defence|d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6
King's Indian, Sämisch|d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O
Grünfeld Defence|d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7
Nimzo-Indian Defence|d4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5
Nimzo-Indian, Classical|d4 Nf6 c4 e6 Nc3 Bb4 Qc2 O-O a3 Bxc3+ Qxc3
Queen's Indian Defence|d4 Nf6 c4 e6 Nf3 b6 g3 Bb7 Bg2 Be7
Bogo-Indian Defence|d4 Nf6 c4 e6 Nf3 Bb4+ Bd2
Benoni Defence|d4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6
Benko Gambit|d4 Nf6 c4 c5 d5 b5 cxb5 a6
Budapest Gambit|d4 Nf6 c4 e5 dxe5 Ng4
Old Indian Defence|d4 Nf6 c4 d6 Nc3 e5
Trompowsky Attack|d4 Nf6 Bg5 Ne4 Bf4
Torre Attack|d4 Nf6 Nf3 e6 Bg5
Dutch Defence|d4 f5 g3 Nf6 Bg2 e6 Nf3 Be7
Dutch Defence|d4 f5 c4 Nf6 Nc3
Englund Gambit|d4 e5 dxe5 Nc6 Nf3 Qe7
English Opening|c4
English, Reversed Sicilian|c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5
English, Symmetrical|c4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7
Réti Opening|Nf3 d5 c4
King's Indian Attack|Nf3 d5 g3 Nf6 Bg2 e6 O-O Be7 d3
Zukertort Opening|Nf3
Bird's Opening|f4 d5 Nf3 Nf6 e3
From's Gambit|f4 e5 fxe5 d6 exd6 Bxd6
Larsen's Opening|b3 e5 Bb2 Nc6 e3
Polish Opening|b4 e5 Bb2
Grob's Attack|g4 d5
Benko's Opening|g3 d5 Bg2
Van't Kruijs Opening|e3
Van Geet Opening|Nc3`.split('\n').map(l=>{const[name,line]=l.split('|');let g=parse(START);return{name,line:line.split(' ').map(s=>{const m=bySan(g,s);if(!m)throw Error(name+': '+s);g=apply(g,m);return uci(m)})}});
// The name of the opening so far, and how many of the first moves are still book.
function openingOf(moves){
  let name='',ply=0,named=0;
  for(const o of OPENINGS){
    let k=0;while(k<o.line.length&&k<moves.length&&o.line[k]===moves[k])k++;
    if(k===o.line.length&&k>named){named=k;name=o.name}
    if(k>ply)ply=k;
  }
  return{name,ply};
}
// Games the board on the home screen plays through.
const SHOWS=[
  ['The Immortal Game','Anderssen v Kieseritzky, London 1851','e4 e5 f4 exf4 Bc4 Qh4+ Kf1 b5 Bxb5 Nf6 Nf3 Qh6 d3 Nh5 Nh4 Qg5 Nf5 c6 g4 Nf6 Rg1 cxb5 h4 Qg6 h5 Qg5 Qf3 Ng8 Bxf4 Qf6 Nc3 Bc5 Nd5 Qxb2 Bd6 Bxg1 e5 Qxa1+ Ke2 Na6 Nxg7+ Kd8 Qf6+ Nxf6 Be7#'],
  ['The Opera Game','Morphy v Duke Karl and Count Isouard, Paris 1858','e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#'],
  ['The Evergreen Game','Anderssen v Dufresne, Berlin 1852','e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O d3 Qb3 Qf6 e5 Qg6 Re1 Nge7 Ba3 b5 Qxb5 Rb8 Qa4 Bb6 Nbd2 Bb7 Ne4 Qf5 Bxd3 Qh5 Nf6+ gxf6 exf6 Rg8 Rad1 Qxf3 Rxe7+ Nxe7 Qxd7+ Kxd7 Bf5+ Ke8 Bd7+ Kf8 Bxe7#']];
