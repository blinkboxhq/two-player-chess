// Dialogs and layers that both layouts share. Each page styles them its own way.
document.body.insertAdjacentHTML('beforeend',`
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="gw" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="8"><stop offset=".57" style="stop-color:var(--w1)"/><stop offset=".57" style="stop-color:var(--w2)"/></linearGradient>
<linearGradient id="gb" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="8"><stop offset=".57" style="stop-color:var(--b1)"/><stop offset=".57" style="stop-color:var(--b2)"/></linearGradient>
</defs></svg>
<div id="calls" popover="manual" aria-live="polite"></div><div id="ghost"></div><canvas id="fx" aria-hidden="true"></canvas>

<dialog id="signin" class="card" aria-label="Sign in">
<form id="mailform" novalidate><h2>Sign in to play</h2><p>Type your email. If you are new, you pick a username next.</p>
<input type="email" id="mail" placeholder="Email" aria-label="Email" autocomplete="email" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="80">
<p class="err" role="alert"></p><button class="btn main">Continue</button><button type="button" class="btn" data-close>Not now</button>
<p class="small">Your email is only used to find your account. Other players see your username and rating.</p></form>
<form id="nameform" novalidate hidden><h2>Pick a username</h2><p><b id="newmail"></b> has no account yet. Pick a name with 3 to 16 letters or numbers. Other players see it.</p>
<input type="text" id="uname" placeholder="Username" aria-label="Username" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="16">
<div id="levels"><h3>How well do you play?</h3><div class="grid two text"><button type="button" class="btn" data-l="400">New to chess<span>starts at 400</span></button><button type="button" class="btn" data-l="800">I know the rules<span>starts at 800</span></button><button type="button" class="btn" data-l="1200">I play often<span>starts at 1200</span></button><button type="button" class="btn" data-l="1600">I am strong<span>starts at 1600</span></button></div></div>
<p class="err" role="alert"></p><button class="btn main">Start playing</button><button type="button" class="btn" id="othermail">Use another email</button></form></dialog>

<dialog id="setup" class="card" aria-labelledby="settitle"><div class="cardtop"><h2 id="settitle"></h2><button class="btn round" data-close aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>
<p id="setsub"></p><h3>Timer for each player</h3><div id="timers" class="grid text"></div><p id="setnote"></p>
<button class="btn main" id="setgo"></button></dialog>

<dialog id="lobby" class="card" aria-label="Play online"><div class="cardtop"><h2>Play online</h2><button class="btn round" data-close aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>
<button class="btn main" id="quick">Find me a match</button><h3>Online now</h3><div class="people"></div></dialog>

<dialog id="settings" aria-label="Settings">
<div class="top"><h2>Settings</h2><button class="btn round" id="close" aria-label="Close settings"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>
<section style="--i:0"><h3>Account</h3><div id="account"></div></section>
<section style="--i:1"><h3>Narration</h3><label>Read the game out loud<input type="checkbox" id="voice"></label><label>Voice volume<input type="range" id="voicevol" min="0" max="100" step="5"></label><p>Says every move, check and result, and talks you through a game review.</p></section>
<section style="--i:2"><h3>Music and sound</h3><label>Music on the home screen<input type="checkbox" id="music"></label><label>Music volume<input type="range" id="musicvol" min="0" max="100" step="5"></label>
<label>Play sounds<input type="checkbox" id="sound"></label><label>Sound volume<input type="range" id="vol" min="0" max="100" step="5"></label></section>
<section style="--i:3"><h3>Board</h3><div class="grid" data-pick="board"></div><label>Show coordinates<input type="checkbox" id="coords"></label></section>
<section style="--i:4"><h3>Piece set</h3><div class="grid" data-pick="pieces"></div><h3>Piece colours</h3><div class="grid three" data-pick="paint"></div></section>
<section style="--i:5"><h3>Background</h3><div class="grid" data-pick="bg"></div></section>
<section style="--i:6"><h3>Animation speed</h3><div class="grid text" data-pick="speed"></div><label>Bursts and confetti<input type="checkbox" id="fancy"></label></section>
<section style="--i:7"><h3>Playing</h3><label>Show where a piece can go<input type="checkbox" id="dots"></label><label>Highlight the last move<input type="checkbox" id="last"></label>
<label>Always promote to a queen<input type="checkbox" id="queen"></label><label>Ask before ending a game<input type="checkbox" id="ask"></label>
<label>Computer matches change my rating<input type="checkbox" id="rated"></label><p>Switch this off to practise: your rating stays the same and you can take moves back.</p></section>
<section style="--i:8"><h3>Two players on one screen</h3><label>White<input type="text" id="white" maxlength="18" placeholder="White" autocomplete="off"></label><label>Black<input type="text" id="black" maxlength="18" placeholder="Black" autocomplete="off"></label>
<label>Turn the board after every move<input type="checkbox" id="turn"></label></section>
<section style="--i:9"><h3>Credits</h3><p>The computer and the review run on Stockfish 19, free software under the GNU GPL v3. Its source is at github.com/official-stockfish/Stockfish. The voice is Kokoro.</p></section>
<section class="foot" style="--i:10"><button class="btn" id="reset">Put all settings back</button></section></dialog>`);
