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

## Garage and worlds

| Ride | Price | Handling |
| --- | ---: | --- |
| On foot | Free | Classic double jump |
| Street | Free | Faster start |
| Dirt bike | 18 coins | Higher jumps |
| Hover | 45 coins | Highest speed |

Sky Meadow is free. Red Canyon costs 12 coins, Frost Peaks costs 30, and Neon City costs 60. Level 1 and Endless are included with every world. Level 2 costs 5 coins and Level 3 costs 10. Buying a level once opens it in all your unlocked worlds. The three finish bonuses are 5, 8 and 11 coins. Coins, purchases, selections and the best single-run coin count are saved in this browser on this device. Clearing site data resets progress. A local laptop address and the hosted game have separate saves.

## Race on the same Wi-Fi

1. Open the game on both devices and select a rider and ride on each. The host chooses the world and level. Endless defaults to level 1 for races.
2. The host selects **2P Race** and **Host race**, then privately shares the invite link. Keep the host tab open.
3. The guest opens the link or pastes it into **2P Race**, taps **Join race** and sends the reply code back. Keep the guest tab open too.
4. The host pastes the reply into the original tab and selects **Connect**, then **Start race**.

The translucent rider is your opponent. The quickest finish wins. If both riders run out of lives, the farthest distance wins. Coins break ties. The player who paused can resume. The host can start a rematch after both finish.

Pairing uses WebRTC data channels with local candidates only. No external signaling or relay service is required. Use a trusted network and share invites only with the other player. Pairing details may contain local network addresses. Some browsers restrict local networking. Guest Wi-Fi and campus networks can isolate devices.

### Optional laptop room

If direct pairing fails, run the bundled server on a laptop with Node.js 20 or newer. From the downloaded project folder, run

```sh
node lan.mjs
```

Open the printed Wi-Fi address on both devices, such as `http://192.168.1.12:8080`. Use the actual address shown by the laptop. On each device select **2P Race**. One player hosts and the other enters the eight-character room code. The server supports one pair at a time. Waiting rooms expire after five minutes. Keep the terminal running, then press Ctrl+C to stop it. Use only a trusted private network. This local mode uses HTTP and requires devices that can reach the laptop.

## Development

The hosted site is plain HTML, CSS and JavaScript. Serve the repository root as static files with no build step. The optional LAN server runs separately on a laptop.

- `art.js` and `characters.js` draw the pixel scenery, riders and vehicles.
- `course.js` generates seeded courses and handles gameplay physics.
- `game.js` coordinates rendering, saved progress and race state.
- `ui.js` and `style.css` provide the controls and menus.
- `race.js` connects the two players. `lan.mjs` provides the optional room server.
- `jump.wav` and `coin.wav` are the sound effects.

Run `node test.cjs` to check life loss, double jumping and 720 combinations of tracks, vehicles and seeds.
