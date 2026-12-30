# Cloud Hop

[Play Cloud Hop](https://arcade-game-uni.vercel.app/) in a desktop or phone browser.

Run or ride across floating islands. Collect coins, jump over spikes and reach the checkered flag before you run out of hearts. Each attempt starts with three lives. After a fall or a collision, you restart from the last island with a brief shield.

## Controls

| Action | Phone | Keyboard |
| --- | --- | --- |
| Jump | Tap the game or Jump | Space, Up or W |
| Double jump | Tap again in midair | Press jump again |
| Slide or tuck on a bike | SLIDE | Down or S |
| Air stunt | STUNT | F |
| Pause or resume | Pause or Resume | P or Escape |
| Sound | Speaker | M |
| Switch between day and night | Sun or moon | Select the sun or moon button |

Move Jump to the left or right in Help or Pause; SLIDE switches to the opposite side. While airborne after jumping, perform one flip per jump (backflip when riding). A stunt is visual only and does not change jump physics or award coins. A missed landing plays a descending fall sound; an obstacle collision plays a separate crash sound. Both honor mute. Select a male or female character in Rider.

## Challenges and rewards

**Endless** speeds up with active play time. The display shows distance, seconds and speed relative to your starting speed. As the run progresses, obstacles appear on more islands. After 25 seconds, new islands can include two traps in sequence. After 90 seconds, you may see three. Pausing and respawning do not increase difficulty.

- Slide under cyan down arrows on drones, suspended lasers, crushers and twin rotors. Tap once as SLIDE lights up. The slide lasts 0.86 seconds. Jump to exit early.
- Jump over single or double spikes, moving saws, crates, rollers, bots and electric fences. Sliding into a ground obstacle still costs a hit.

Finite courses speed up as you advance. At the **X2** sign, jump from the edge and tap again near the top of the arc. A blue shield absorbs one hit or saves a life on a fall.

- Gold coins pay 5 each. Chain 5 pickups for 2× or 12 for 3×. A break of more than 3.2 seconds or an unprotected hit resets the multiplier.
- Pink gems pay 50 coins each. Every third gem in the same run pays 150 instead.
- The goal above the progress bar changes between runs. Collect 2 gems, chain 15 pickups, or clear 7 gaps without taking damage for 100 extra coins.
- Pickups count toward your best run. Challenge rewards and finish bonuses go directly to your bank.

## Garage and Worlds

| Ride | Coins | Perk |
| --- | ---: | --- |
| On foot | Free | Classic double jump |
| Street | Free | Faster start |
| Dirt bike | 1,500 | Higher jump |
| Hover | 3,300 | More speed and lift than Street |
| Volt | 4,800 | Starts at 2× coins |
| Phantom | 7,000 | Starts with a shield |
| Comet | 9,800 | Top speed and a coin magnet |

| World | Coins |
| --- | ---: |
| Sky Meadow | Free |
| Red Canyon | 1,200 |
| Frost Peaks | 2,300 |
| Neon City | 3,800 |
| Lava Rift | 5,000 |
| Jade Grove | 7,200 |
| Star Orbit | 9,800 |

| Level | Crossings | Coins to unlock | Finish bonus |
| --- | ---: | ---: | ---: |
| 1 | 12 | Free | 100 |
| 2 | 17 | 1,000 | 165 |
| 3 | 22 | 2,800 | 240 |
| 4 | 28 | 5,600 | 320 |
| 5 | 35 | 9,500 | 460 |
| Endless | Unlimited | Free | — |

Unlocking a level opens it in all your unlocked worlds. Guest coins, purchases, nickname, settings and best score stay in this browser. Sign in with the same Google account to restore your cloud progress on other devices. Previous purchases remain unlocked. Clearing site data resets guest progress. A local laptop address and the hosted game have separate guest saves.

## Google login and cloud save

Each time you open or reload Cloud Hop, choose **Play as Guest** or **Sign in with Google**. If Google remembers your session, choose **Continue with Google** to load it. You can switch later using **Account** in the top-right corner of the main menu. The game waits for your choice even if you signed in previously.

The Google sign-in button uses Firebase Authentication and Cloud Firestore. The game works as a guest even when Firebase is not configured or is unavailable. New accounts copy the existing device guest progress on first sign-in; existing accounts load their own coin balance, level selection, unlocked items, best score and settings. Account and guest caches remain separate. During play, changes are saved locally immediately and synced in batches. Do not clear browser data or close the tab before pending progress syncs. If concurrent devices change the same account, the Account panel shows both versions and lets the user explicitly choose one; the game never adds two wallets together. Sign-out restores guest data without overwriting the account.

The live game at `arcade-game-uni.vercel.app` uses the public Firebase web settings for Cloud Hop Web in `api/firebase-config.mjs`. Other hosts need their own configuration.

### Deploying your own copy (Firebase + Vercel)

1. In [Firebase Console](https://console.firebase.google.com/), create or select a project, and register a Web app in Project settings. Copy only the Firebase **web configuration object** (apiKey, authDomain, projectId, appId, etc.). Do not use service-account credentials.
2. Under Authentication, enable the Google provider and choose the project support email. Under Authentication settings, authorize the actual game domain `arcade-game-uni.vercel.app`. Authorize additional preview domains only if needed.
3. Create the default Cloud Firestore database and deploy the repository's **firestore.rules** (copy into Firestore → Rules and publish, or run `firebase deploy --only firestore:rules --project YOUR_PROJECT_ID` from this repository with Firebase CLI). Never use open test-mode rules. Each authenticated Google user may only access their own `players/{uid}` save.
4. In the Vercel project settings, add `FIREBASE_WEB_CONFIG` with the Web app configuration as a JSON object and redeploy. The endpoint returns only allowed public configuration fields. Never include OAuth secrets or private keys. No Firestore or Auth service-account secret belongs in the client.
5. Test by signing in, collecting coins, waiting for "Synced", signing out, and signing in on a second device. Verify balances and unlocked levels match. Try a separate account and confirm it cannot see another user's progress.

Firebase setup is required before cloud login works. Google sign-in requires internet. On the production site, blocked pop-ups trigger a same-tab sign-in. You can also select **Sign in here without a pop-up** in Account. If you use a different Firebase project, change the `/__/auth/` rewrite in `vercel.json` to point at that project's Firebase Hosting domain, authorize the exact `https://YOUR_DOMAIN/__/auth/handler` redirect URI in the Google OAuth web client, and set the matching auth domain. The same-tab flow in `cloud-save.js` is gated to the production hostname. LAN mode remains guest-only. The original arcade uses client-side gameplay and is not an anti-cheat system: user-owned progress is private, but a determined player can manipulate their own score. Cloud sync is not a server-authoritative leaderboard.

## Two-player races

1. Open [the same game URL](https://arcade-game-uni.vercel.app/) on both devices. Pick a ride and tap **2P Race**. Each player can enter a nickname.
2. One player taps **Create Room** and shares the six-character code privately.
3. The other enters the code and taps **Join Room** within five minutes.
4. Check both names and bikes in the lobby. The host taps **Start race**. Both players race on the host’s level and world. Endless defaults to Level 1. Joining a race does not unlock the course for solo play.

Keep the game open on both devices. The translucent rider is your opponent. The quickest finish wins. If both riders run out of lives, the farthest distance wins. Coins break ties. The player who paused can resume. The host can start a rematch after both finish.

Online rooms use an internet connection. The game sends the nickname, rider, bike and race updates to a Vercel function and shares them with the other player. Use a nickname you are comfortable sharing. Rooms use temporary cache storage and expire after about 20 minutes. If a room closes early, create another. Each browser simulates its own run, so the opponent's position may lag behind.

### Optional laptop room

To play on a private Wi-Fi network without internet, run the bundled server on a laptop with Node.js 20 or newer. From the downloaded project folder, run

```sh
node lan.mjs
```

Open the printed Wi-Fi address on both devices, such as `http://192.168.1.12:8080`. Use the actual address shown by the laptop. On each device select **2P Race**. One player hosts and the other enters the six-character room code. The server supports one pair at a time. Waiting rooms expire after five minutes. Keep the terminal running, then press Ctrl+C to stop it. Use only a trusted private network. This local mode uses HTTP and requires devices that can reach the laptop.

## Development

The hosted site is plain HTML, CSS and JavaScript. Deploy the repository root on Vercel with the Other preset and no build command. The hosted room endpoint needs Vercel Functions and Runtime Cache. A static-only server supports solo play. The optional LAN server runs separately on a laptop.

- `art.js` and `characters.js` draw the pixel scenery, riders and vehicles.
- `course.js` generates seeded courses and handles gameplay physics.
- `game.js` coordinates rendering, saved progress and race state.
- `ui.js` and `style.css` provide the controls and menus.
- `race.js` connects the two players through `api/room.mjs` and `room-service.mjs` on Vercel. `lan.mjs` provides the optional room server.
- `profile.js` normalizes old and new saves; `cloud-save.js` manages Google login, device cache, and Firestore sync.
- `api/firebase-config.mjs` exposes allowlisted public Firebase browser config; `firestore.rules` protects account data.
- `jump.wav`, `coin.wav`, `fall.wav`, `crash.wav`, and `stunt.wav` are the sound effects.

Run `npm test` with Node.js to check gameplay, unlock prices, room behavior and 3,675 simulated runs across all five finite levels, seven environments and seven travel options, plus 49 timed Endless runs and collision checks for all 11 obstacle patterns.
