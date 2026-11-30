# Zapman

The complete static Zapman game collection, packaged as one repository for deployment to the S3 bucket behind `zapman.uk`.

Open `index.html` to use the game picker. Hide 'n' Seek runs on the root page; other local games live under `games/<game-name>/`. Catboozle! opens its hosted online arcade.

Every game has the same yellow **GO BACK** button in the top-left corner. It preserves display settings and Mobile Mode when returning to the picker, including from nested Cat Rescue versions. In Browny City's embedded car race, it returns to the garage.

## Advent Calendar and Christmas Pack

The picker’s Advent Calendar opens dated doors from 1–24 December. Door 1 unlocks a Christmas website theme and eight presents across the picker and selected games. Presents have large glowing **Collect!** buttons and the pack settings give location clues. Door 2 adds trees; Door 3 unlocks five selectable calendar makeovers. Later doors add snow, lights, decorations, website colours, a wish list, celebrations and a personal greeting. The **Christmas Pack** button manages unlocked extras and shows present-hunt clues and progress.

Before December, **Try Advent Calendar!** previews Day 1 only. All other doors stay locked until their December dates: only Day 1 on 1 December, Days 1–2 on 2 December, and so on. Earlier days remain available. Open calendars update automatically as the date changes, and previously saved future rewards stay inactive until their dates. Preview features and collected presents use separate session progress; **End Christmas preview** restores the regular website. Live rewards and presents save on the device for the current year. Seasonal effects end automatically at midnight on 1 January, including pages left open overnight. Display preferences are preserved.

A **Christmas is here!** welcome appears once each December in the picker. The preview has its own greeting and does not dismiss December’s welcome. The welcome waits for other dialogs to close.

Collect all eight presents to earn **Golden Christmas**: an exclusive golden website/calendar theme and a **Present Champion** badge. The last present triggers a celebration; the reward dialog appears on the picker so it cannot interrupt an active game. Turn the golden theme on or off in Christmas Pack settings. It saves for the current season, expires on 1 January and uses separate preview progress.

## Games

- Zapman (featured first: the robot city in Dimension 0012, The Rip in the Wardrobe on Earth in Dimension 0001, Rise of the Practiri in Dimension 3604, the thought machine in Dimension 0984, The Contestants in Dimension 3564, Out of the Flames in Dimension 6493, The Hysterics in a Roman colosseum, The Sea of Memories with slower movement and octopuses, Powerless with a jammed watch, invisible barriers and hostile Betterworlders, Cries of the Parasings with rainforest eagles after Sapphire repairs the watch, The Shadow Dimension with thick fog and chasing shadows, The Last Stand with punching attackers and five-second control rays after returning to Sapphire, and Level 13 The Waistlanders with cockroaches throwing TVs, books, toys, food and water bottles; includes friendly followers, Roman soldiers, watch combat and Skip Level)
- Browny City
- Bubble Blast
- Bye!cycle
- [Catboozle!](https://catboozle-arcade.cgesurrey.chatgpt.site/) (online arcade)
- Cat Rescue
- Chis on the Loose
- Dungeon Explorers
- Fighters!
- Flight Master
- Forest Bear Runner
- Hide 'n' Seek
- Imaginecraft
- Jump Jump
- Kiff-o-Kart
- Manhunt
- Math Game
- Math Jumper
- Minedaft
- Parkourz
- Protocol
- Shardbreakers: Echoes of the Fallen Realm
- Silly Billies
- Snake Clash
- Smooth Rooftop Jumper
- Speeding Planes
- Subway Surfers
- Super Detective 64
- Super Shuriken
- Timmy's Trek
- TNT Parkour
- Turbo Lane

## Display settings

All nine Browny City buildings now have walkable furnished interiors, including Bob's home. Press **0** near a door to enter, then at the indoor counter/person to do the activity. Leave through the bottom exit or **Go outside**; paid entry covers one completed activity per visit, and car racing returns Bob to the garage.

Browny City has original looping music for the town, interiors and race, plus gameplay sound effects. Audio begins after your first interaction. **Sound: On/Off** mutes everything and remembers the choice; hidden tabs are silent.

Browny City follows the supplied town map: Bob starts at home with £500, talks using **0**, visits buildings through YES/NO prompts, shops, learns, plays an arcade game and plants flowers. The bank gives £20 with a 30-second town-time cooldown; the greenhouse pays £5 after planting, with a 20-second cooldown. Paid visits are tracked as receipts. A £15 Jobs visit lets Bob complete a shift at a chosen building to recover its unreimbursed spending once (including the Jobs office's own receipts). Cars stop at traffic lights; being hit sends Bob to the free hospital in Section Three. Cash, bag, pets and receipts save locally. Walk left from Section One to visit Section Two: Spocco Square has playable tennis, chosen-opponent running races and football as goalie, defender or striker; Pets at Home has following companions; the museum has six exhibits; the castle has four walkable rooms; and the shop sells toys, books and food. Friendly residents wander and chat in the first two sections. Continue left from Section Two to Section Three: JUMP TRADING pays for a search on its town computer, the watch shop offers four colours, and the beach stall has sunglasses. Bob can swim in the sea and return to shore. Watches and sunglasses save with his other belongings. Race Cars costs £10 and embeds the Bye!cycle engine in car mode, with both perspectives and all three tracks; the first finish per visit pays £25 for winning or £5 otherwise. **M** shows one island with connected roads, Section Three on the left, Spocco Square in the middle and Section One on the right. Only left/right map edges change sections. The main menu uses the supplied town picture with wooden sign buttons and pauses the town until Bob continues.

Imaginecraft (at the existing `games/8-bit-alley/` address) contains six imagined game choices. Press **Play** to hear an original looping soundtrack matching the selected world. **Music: On/Off** controls sound; picking another game or leaving the page stops the old track. The music is generated locally without downloads and pauses while the tab is hidden.

The picker keeps **Zapman** at the top, then lists the other games alphabetically. Use **Settings** beside the search bar to choose one of the neon colours, enlarge text, or enable smooth Lexie lettering based on the supplied chart.

Use the profile button in the top bar to set your name and choose one of the supplied avatars, or draw your own with a mouse or touch. The drawing tools include colour, brush size, fill, undo and clear. Choose **Fill**, select a colour, then tap an area to colour it in; choose **Draw** to return to the brush. **Save profile** keeps the name and avatar on this device; closing the editor without saving leaves the existing profile in place.

- **Colour blind theme:** renders the picker and every game in black and white.
- **Declutter:** removes picker artwork and gameplay previews and changes the heading to **Games**.
- **Plain Background:** changes the picker background to white.
- **Animated countdown:** shows a three-second timer before opening a game. Turn it off to use the loading spinner.

Settings persist in browser storage and travel in navigation URLs, including between Cat Rescue versions. Mobile Mode and VIP remain available in the top bar.

## Deploy

Upload the contents of this repository to the website root in S3. Keep the folder structure intact so the picker routes and the shared **Go back** button continue to work.

The `mythical-animals` and `solar-system` work folders are not included because they do not currently contain a playable `index.html`.

## Hide 'n' Seek Multiplayer

Use **MULTIPLAYER** to type how many players are joining, up to 30. Click a player card to type that player's name and choose their shirt color.

During multiplayer, press **F3** to switch which player is playable. Unplayable players follow and cannot be hurt.

## Educational mode

Use **Educational mode** in the picker toolbar or the corner of a game. Turn it on and choose **Year 1–12**. The chosen year is saved on this device and carried in local game links, including when local-file storage is unavailable. The year never changes at random. Higher years use harder questions; subjects vary randomly between **Mathematics, English, Science and History**. Questions are original practice material and run offline.

Answer **three questions correctly** before playing. A wrong answer shows the correct answer, keeps your progress and costs no lives. Game frames, timed transitions and controls are held while the quiz is open. After losing all lives or a run, another three correct answers use the game's own recovery: for example Zapman retries the current level, Timmy's Trek restores its current level's hearts, and Browny City returns Bob home with his cash, bag and receipts intact. Racing and creation/puzzle games without finite lives have entry questions only. Turning the mode off restores normal access.

Catboozle! is hosted separately: in Educational mode it opens in an arcade frame after questions. Its **Questions to play again** button restarts that online game after another quiz; the hosted game's lives cannot be detected automatically from another website. Its full-screen link remains available if the hosted site cannot be framed.

Run the offline education checks with `node tests/educational-mode.test.cjs`. The shared question bank is `educational-questions.js`, the mode and pause gate are `educational-mode.js`, and local life-recovery bindings are `educational-adapters.js` plus the scoped game registrations.

Turbo Lane has four levels: regular traffic, missile cars, fast brown cars, then 18 teams of two-lane monster trucks and green cars. Each team leaves one lane clear, with time to change sides between teams. The normal Go Back button returns to the picker. Run `node tests/turbo-lane.test.cjs` to check the open route, full Level 4 completion and progression.

## Super Shuriken powers

Meadow energy at every 1,500-point milestone restores 20 health and unlocks all four powers for the current run. Press **F** or tap the coloured power button to cycle between steel, orange fire, purple wild, blue fog and green nuclear shurikens. Fire burns up to two nearby robots; wild has an equal chance of sweeping the horizontal lane or flying harmlessly into the sky; fog blinds a robot for five seconds, stopping its tracking and shooting. Nuclear clears the current wave, including its remaining spawns, and leaves a green fallout boundary for 12 seconds. Crossing into its shaded side rapidly drains health, even during normal hit protection. Restarting resets powers and fallout.

Run `node tests/super-shuriken.test.cjs` to check unlocking, switching, combat effects, both wild outcomes, nuclear wave clearing, fallout and restart.

## Detective Mission

Choose Daniel, Max, Mary, Leopold or Leila in `games/detective-mission/index.html`. The offline third-person game uses realistic photographic character cutouts, a meadow background and perspective rendering. All five detectives keep their orange/yellow costumes in both the picker and gameplay, with standing and hand-casting poses. WASD/arrows move, holding Space or clicking fires lightning, Shift dashes and P/Escape pauses. Touch movement, lightning and dash controls are included.

Recover three case files by defeating three groups of large guards. Purple hands warn of incoming zaps; the travelling attacks can be dodged and repeated hits end the mission. Each recovered file restores 20 health. Restart and character selection reset combat, health and progress. Shared Go Back, educational recovery, music and sound controls remain available. Generated artwork, source prompts and provenance are recorded in `games/detective-mission/assets/artwork.json`; all required images are saved alongside the game.

Run `node tests/detective-mission.test.cjs` for movement, dash, targeting, enemy warnings, projectile damage and evasion, all three files, the final heavy guard, pause/restart and a full winning combat simulation.

The meadow picture stays fixed while the detective moves, without background panning, zooming or camera bob. The rear camera still tracks characters and effects. All five detectives use eight realistic stride poses with continuous blending driven by distance travelled. Movement eases into starts, stops and direction changes; firing blends smoothly into the lightning pose. The simulation uses small time steps for consistent control at different screen refresh rates. Stopping or reaching a map boundary restores the standing pose. Case-file pickups are realistic manila dossiers with papers and an evidence photograph. Pausing freezes the walk and camera, and restarting resets both. Run `node tests/detective-motion.test.cjs` for fixed scenery, camera coverage, gait, idle and boundary behaviour, and the walking artwork.

## Collection audio

All local game pages load `arcade-audio.js`. Existing native soundtracks/effects and recordings remain in charge where provided (including Hide 'n' Seek, Browny City, Imaginecraft, Bubble Blast and the original Cat Rescue). Other games receive original offline Web Audio melodies and bass patterns chosen for their genre: energetic racing beats, light puzzle music, stealth pulses, fantasy themes, ninja melodies and platform rhythms. Global-state games use read-only `arcade-audio-adapters.js` snapshots for jumps, item/score gains, damage, shots, level changes, victories and losses. Zapman, Bye!cycle and Super Shuriken register their own snapshots inside their game scope. Zapman's title recording remains separate; the adventure score changes for stealth, combat and underwater scenes. Browny City's embedded race adds effects without a second music track.

The added audio begins after a click/key, stays quiet in the picker and during Educational mode questions, pauses with the game's state and hidden tabs, and stops on page exit. New players use a saved **Sound: On/Off** button; native players retain their original controls. Browsers without Web Audio can still play the games. Audio has bounded voices and throttled effects.

Catboozle opens through the local online-arcade wrapper in either educational setting, with a light arcade theme and sound toggle. Its cross-origin iframe controls its own in-game sound effects; the wrapper cannot observe its internal collisions or scores. **Open full screen** remains available.

Run `node tests/arcade-audio.test.cjs` for the 34 audio profiles/entry points, sound events, native-audio preservation, gesture start, pause/mute, quiz/tab/page handling and win fanfares.

Detective Mission guards now approach and circle the detective with eased velocity and turns. Their realistic opposite footsteps blend with a passing pose, and charging eases into a planted casting stance before a travelling zap. Contact uses a separating impulse instead of a backward teleport. Death and pause freeze their gait. Run `node tests/detective-guards.test.cjs` for enemy movement, frame-rate agreement, charge braking, collisions and pause/restart.

## Mobile arrow controls and Under the Drain

The picker's **Mobile Mode** supplies the same four touch arrows to every game through `game-picker-back.js` and `mobile-controls.js`. The pad supports held directions, diagonal two-finger input, automatic key repeat and cancellation on tab changes, quizzes or loss of focus. Existing jump/fire buttons remain available. Arrows stay inside open sports dialogs; the root Hide ’n’ Seek pad stays hidden in the picker. Menu-based games use the arrows to choose controls. Bubble Blast and Jump Jump aim their slingshots with the arrows and launch on release.

Catboozle's hosted arcade accepts only four validated arrow keys from its own embedding parent; the wrapper forwards to its exact site origin. Version 6 contains the bridge maintained in `games/online-arcade/mobile-bridge.js`. Its normal controls still work when opened directly.

Silly Billies now has three levels. After Robot Ruckus, **Under the Drain** adds flooded brick tunnels, bubble warnings and monsters rising/sinking in holes, swooping bats and laser-firing robots. The Level 2 blaster carries forward if collected. Run `node tests/mobile-controls.test.cjs` and `node tests/silly-billies.test.cjs` for the shared inputs, Catboozle message checks, all three level transitions and a complete winning drain run.
