# Two-Player Chess

Play a friend online, play the computer at your own level, or share one screen. Mac, Android and iPhone players meet in the same list.

**Get it here: https://blinkboxhq.github.io/two-player-chess/**

| Device | How |
| --- | --- |
| Mac (Apple chip, macOS 12 or newer) | [Download the app](https://github.com/blinkboxhq/two-player-chess/releases/latest/download/Two-Player-Chess-Mac.zip) |
| Android 8 or newer (playing the computer needs a 64-bit phone) | [Download the app](https://github.com/blinkboxhq/two-player-chess/releases/latest/download/Two-Player-Chess-Android.apk) |
| iPhone and iPad (iOS 16.4 or newer) | [Open the game in Safari](https://blinkboxhq.github.io/two-player-chess/iphone/), then Share, Add to Home Screen |

This repository holds the download page (`index.html`) and the iPhone version (`iphone/`). The Mac and Android apps are attached to the [latest release](https://github.com/blinkboxhq/two-player-chess/releases/latest).

## Stockfish

The computer opponent and the game review are [Stockfish 19](https://stockfishchess.org), free software under the GNU General Public License v3 ([licence text](iphone/engine/Copying.txt)). It is included unchanged and runs as a separate program.

- Mac and Android: Stockfish 19, source code at https://github.com/official-stockfish/Stockfish/tree/sf_19
- iPhone: Stockfish.js 19.0.1 by Nathan Rugg, source code at https://github.com/nmrugg/stockfish.js/tree/v19.0.1

## Your data

The game is run by blinkboxhq. Signing in takes an email and a username. Your email, username, rating, results and last visit are kept in a private Google Sheet, only to run your account. Other players see your username and rating. Online games pass through two public relays, EMQX and HiveMQ, without your email. The fonts come from Google. To have your account deleted, [open an issue](https://github.com/blinkboxhq/two-player-chess/issues) with your username, never your email.
