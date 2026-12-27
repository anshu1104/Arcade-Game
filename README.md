# Cloud Hop

[Play Cloud Hop](https://arcade-game-uni.vercel.app/) in a desktop or phone browser.

Run or ride across floating islands. Collect coins, jump over spikes and reach the checkered flag before you run out of hearts. Each attempt starts with three lives. After a fall or a collision, you restart from the last island with a brief shield.

## Controls

| Action | Phone | Keyboard |
| --- | --- | --- |
| Jump | Tap the game or Jump | Space, Up or W |
| Double jump | Tap again in midair | Press jump again |
| Pause or resume | Pause or Resume | P or Escape |
| Sound | Speaker | M |
| Switch between day and night | Sun or moon | Select the sun or moon button |

Move the Jump button to the left or right in Help or Pause. Select a male or female character in Rider.

## Challenges and rewards

Each course speeds up as you advance. Watch for spinning saws and pairs of spikes. At the **X2** sign, jump from the edge and tap again near the top of the arc. A blue shield absorbs one hit or saves a life on a fall.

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

Unlocking a level opens it in all your unlocked worlds. Coins, purchases, nickname, settings and best score stay in this browser on this device. Previous purchases remain unlocked. Clearing site data resets progress. A local laptop address and the hosted game have separate saves.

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
- `jump.wav` and `coin.wav` are the sound effects.

Run `npm test` with Node.js to check gameplay, unlock prices, room behavior and 3,675 simulated runs across all five finite levels, seven environments and seven travel options.
