const pickerRoot = document.querySelector("#gamePicker");
const vipDialog = document.querySelector("#vipDialog");
const vipContent = document.querySelector("#vipContent");

const vipAccounts = {
  daniel1989: "Daniel",
  max1989: "Max",
  leopold1989: "Leopold",
  mary1989: "Mary",
  leila1989: "Leila",
};
const vipMessageKey = "zapman-vip-messages";
const vipSessionKey = "zapman-vip-user";
const vipRoomKey = "zapman-vip-room";
const vipRooms = [
  { id: "lounge", name: "VIP Lounge", empty: "No messages yet. Say hello to the VIP team!" },
  { id: "games", name: "Game Chat", empty: "No game messages yet. What should everyone play?" },
  { id: "ideas", name: "Ideas Chat", empty: "No ideas yet. Start a new VIP plan!" },
];
const vipChannel = "BroadcastChannel" in window ? new BroadcastChannel("zapman-vip-chat") : null;
let vipUser = sessionStorage.getItem(vipSessionKey) || "";
let vipRoom = vipRooms.some((room) => room.id === sessionStorage.getItem(vipRoomKey))
  ? sessionStorage.getItem(vipRoomKey)
  : "lounge";

const gameLibrary = [
  {
    folder: "zapman",
    title: "Zapman",
    featured: true,
    preview: "games/zapman/preview.svg",
    theme: "#14243f",
    accent: "#f8d458",
    summary: "Join Sapphire's quest across sixteen levels. Find thought vials, return from Powerless to fix your watch, then enter Cries of the Parasings: a rainforest with fast eagles, shrinking and growing, but no lasers. Then enter Level 11, The Shadow Dimension: thick fog, your own chasing shadow and lights to guide your escape. Return to Sapphire for Level 12, The Last Stand: punching attackers and a machine with five-second control rays. Level 13, The Waistlanders, has cockroaches throwing TVs, books, toys, food and water bottles. Outrun the Empty People, escape a doomed shuttle and face NOVAPOCALYPSE in The Starving Darkness. Arrows/WASD move, C shrinks, J/Space fires in combat levels. Skip Level advances the story.",
  },
  {
    folder: "balloon-brigade",
    title: "Balloon Brigade",
    preview: "games/balloon-brigade/preview.svg",
    theme: "#16435a",
    accent: "#ffca49",
    summary: "Fly over the rooftops to the finish sign. Use left and right to change speed and up and down to adjust air pressure. Dodge birds and buildings, grab ! boxes for invincibility and paint a rainbow trail across the sky.",
  },
  {
    folder: "browny-city",
    title: "Browny City",
    preview: "games/browny-city/preview.svg",
    theme: "#376548",
    accent: "#f6cb69",
    summary: "Be Bob! Start at home with £500, visit shops, collect money at the bank, plant flowers and take jobs that repay your spending. Walk left into Section Two: choose tennis, running races or a football position at Spocco Square; bring a pet, see museum treasures, explore four castle rooms, and buy toys, books and food. Continue left to Section Three for Jump Trading, colourful watches, beach sunglasses and sea swimming. A car collision takes Bob to hospital. Meet chatting neighbours and wait for walking lights to cross safely. Move with arrows or WASD and press 0 near a building to talk.",
  },
  {
    folder: "bye-cycle",
    title: "Bye!cycle",
    preview: "games/bye-cycle/menu-cars.svg",
    theme: "#10272b",
    accent: "#d8ff3e",
    summary: "Race across six bicycle circuits, including three larger tracks with grids of 10, 12 and 16 riders. Use the arrow keys to ride, Space to boost, and A to switch between overhead and behind-the-bike views.",
  },
  {
    folder: "detective-mission",
    title: "Detective Mission",
    preview: "games/detective-mission/preview.png",
    theme: "#123a2b",
    accent: "#ffd071",
    summary: "Choose Daniel, Max, Mary, Leopold or Leila in a realistic third-person adventure. Fire lightning from your hands, dodge the big guards' purple zaps, and recover three case files. WASD or arrows move, hold Space or click to fire, Shift dashes, and P pauses. Includes touch controls.",
  },
  {
    folder: "dink",
    title: "Dink: The Legend of Gronda",
    preview: "games/dink/dink.svg",
    theme: "#12323d",
    accent: "#ffdc82",
    summary: "Explore Drydrel (Dr-oo-da-le) as Dink the archer. Choose your route, earn four seals and challenge the dragon at Gronda Keep. Move with arrows or WASD, hold Space to shoot the nearest monster, click to aim and press Shift to dodge.",
  },
  {
    folder: "fighters",
    title: "FIGHTERS!",
    preview: "assets/game-previews/fighters.png",
    theme: "#8c0018",
    accent: "#ffcc3d",
    summary: "Battlefield Run: play as a boy who throws grenades, shoots exploding fireballs, battles soldiers, dodges helicopter missiles, and races to the finish line.",
  },
  {
    folder: "8-bit-alley",
    title: "Imaginecraft",
    preview: "assets/game-previews/8-bit-alley.png",
    theme: "#151128",
    accent: "#66f6ff",
    summary: "Explore six imagined pixel worlds, pick a game, and press Play to hear its own soundtrack: space racing, peaceful gardens, cyber stealth, lava battles, floating islands or neon surfing.",
  },
  {
    folder: "parkourz",
    title: "PARKOURZ!",
    preview: "assets/game-previews/parkourz.png",
    theme: "#ff7a22",
    accent: "#fff000",
    summary: "A pixel parkour browser game with jumping, running, kicking, lucky blocks, tunnels, random powers, enemies, hearts, flags, lava, tanks, potions, bosses, and a rainy final challenge.",
  },
  {
    folder: "hide-n-seek",
    title: "Hide 'n' Seek!",
    preview: "assets/game-previews/hide-n-seek.png",
    theme: "#284421",
    accent: "#f7d66b",
    summary: "Play as Tim, choose sketch-map missions, find hidden people, survive dangers, unlock regions, enter the maze, visit Heaven, and travel to a different map.",
  },
  {
    folder: "bubble-blast",
    title: "Bubble Blast",
    preview: "assets/game-previews/bubble-blast.png",
    theme: "#13223f",
    accent: "#ff6ab7",
    summary: "Aim the loaded bubble at falling bubbles of the same color. Matching shots pop connected bubbles for points, while wrong hits can fall into the hole.",
  },
  {
    folder: "catboozle",
    title: "Catboozle!",
    url: "https://catboozle-arcade.cgesurrey.chatgpt.site/",
    preview: "assets/game-previews/catboozle.png",
    theme: "#753ab8",
    accent: "#ffd65c",
    summary: "A colourful mini arcade featuring Fish Fishing, Snake Eating, Chocolate Finder, and Bee Buzzer. Play Catboozle! online.",
  },
  {
    folder: "cat-rescue",
    title: "Cat Rescue",
    preview: "assets/game-previews/cat-rescue.png",
    versions: [
      { id: "three-level", label: "Three-Level", path: "games/cat-rescue/index.html" },
      { id: "character", label: "Character", path: "games/cat-rescue/versions/character/index.html" },
      { id: "classic", label: "Classic", path: "games/cat-rescue/versions/classic/index.html" },
    ],
    theme: "#633f82",
    accent: "#ffcf4a",
    summary: "Choose a rescue cat, fight the dog patrol, defeat the big dog, collect the key, and free the captured cats.",
  },
  {
    folder: "chis-on-the-loose",
    title: "Chi's on the Loose",
    preview: "assets/game-previews/chis-on-the-loose.png",
    theme: "#6347a8",
    accent: "#ffd84a",
    summary: "A local browser game from your collection.",
  },
  {
    folder: "dungeon-explorers",
    title: "DUNGEON EXPLORERS",
    preview: "assets/game-previews/dungeon-explorers.png",
    theme: "#1c1828",
    accent: "#d6a34a",
    summary: "Collect coins in a dungeon, survive Wave One, then battle missile-firing cars in Level Two.",
  },
  {
    folder: "forest-bear-runner",
    title: "Forest Bear Runner",
    preview: "assets/game-previews/forest-bear-runner.png",
    theme: "#183646",
    accent: "#f8ce64",
    summary: "Run through a pixel forest, defeat the bear by dodging logs and sticks, then survive desert bikers, bullets, grenades, and falling rocks.",
  },
  {
    folder: "flight-master",
    title: "Flight Master",
    preview: "assets/game-previews/flight-master.png",
    theme: "#153d63",
    accent: "#70c8ff",
    summary: "Fly a jet, fire blue lasers, shoot enemy planes, dodge helicopter bombs, and avoid buildings while damage rises.",
  },
  {
    folder: "jump-jump",
    title: "JUMP JUMP",
    preview: "assets/game-previews/jump-jump.png",
    theme: "#8f3333",
    accent: "#ffe05d",
    summary: "Launch a pixel jumper from a slingshot, smash towers, and knock out every angry enemy.",
  },
  {
    folder: "kiff-o-kart",
    title: "Kiff-o-Kart",
    preview: "assets/game-previews/kiff-o-kart.png",
    theme: "#2547a3",
    accent: "#ffcf3f",
    summary: "Choose a racer, click a place on the map, confirm the race, and drive in a local browser kart game.",
  },
  {
    folder: "manhunt",
    title: "Manhunt",
    preview: "assets/game-previews/manhunt.png",
    theme: "#1d3325",
    accent: "#e44d40",
    summary: "A local browser game from your collection.",
  },
  {
    folder: "math-game",
    title: "Math Game",
    preview: "assets/game-previews/math-game.png",
    theme: "#26345f",
    accent: "#9ee493",
    summary: "A local browser game from your collection.",
  },
  {
    folder: "math-jumper",
    title: "Math Jumper",
    preview: "assets/game-previews/math-jumper.png",
    theme: "#294d8f",
    accent: "#ff5a5a",
    summary: "Jump across red blocks, solve each maths question, and clear every level in this parkour challenge.",
  },
  {
    folder: "minedaft",
    title: "Minedaft",
    preview: "assets/game-previews/minedaft.png",
    theme: "#3b6130",
    accent: "#b68d66",
    summary: "A local browser game from your collection.",
  },
  {
    folder: "shardbreakers-echoes-of-the-fallen-realm",
    title: "Shardbreakers",
    preview: "assets/game-previews/shardbreakers.png",
    theme: "#2d1f42",
    accent: "#8ef0ff",
    summary: "An action RPG prototype set across shattered floating islands.",
  },
  {
    folder: "silly-billies",
    title: "Silly Billies",
    preview: "assets/game-previews/silly-billies.png",
    theme: "#5b39d1",
    accent: "#ffd84d",
    summary: "Run through Silly City, take on Robot Ruckus and escape Under the Drain. Carry the Super Silly Blaster into Level 4, Rosebomb Battlefield! Fight Pink Withers, dodge heart bombs and jump over thorny roses and spikes. Use arrows to move and jump. F or J fires lasers.",
  },
  {
    folder: "snake-clash",
    title: "Snake Clash",
    preview: "assets/game-previews/snake-clash.png",
    theme: "#0a6c4b",
    accent: "#b9f23c",
    summary: "Hunt colorful rival snakes, grow to 36 circles, transform into an armored dragon, and survive as every snake turns to hunt you.",
  },
  {
    folder: "smooth-rooftop-jumper",
    title: "Smooth Rooftop Jumper",
    preview: "assets/game-previews/smooth-rooftop-jumper.png",
    theme: "#222a38",
    accent: "#ff9d4d",
    summary: "A local browser game from your collection.",
  },
  {
    folder: "protocol",
    title: "Protocol",
    preview: "assets/game-previews/protocol.png",
    theme: "#111a2f",
    accent: "#68e3ff",
    summary: "Explore a self-contained pixel-art adventure with running, jumping, a star map, rowing, and combat.",
  },
  {
    folder: "speeding-planes",
    title: "SPEEDING PLANES!",
    preview: "assets/game-previews/speeding-planes.png",
    theme: "#0d2748",
    accent: "#ff4f48",
    summary: "Fly through three missions, lock targets, fire guns, launch missiles, and survive before damage reaches 100%.",
  },
  {
    folder: "subway-surfers",
    title: "Subway Surfers",
    preview: "assets/game-previews/subway-surfers.png",
    theme: "#f2b72f",
    accent: "#49d6ff",
    summary: "A canvas runner inspired by Subway Surfers. Switch lanes and jump over things.",
  },
  {
    folder: "super-detective-64",
    title: "Super Detective 64",
    preview: "assets/game-previews/super-detective-64.png",
    theme: "#38251c",
    accent: "#f2d17a",
    summary: "A mansion game starring Detective Daniel, Ninja Matisse, Pirate WJ, Rose, and Henry.",
  },
  {
    folder: "super-shuriken",
    title: "Super Shuriken",
    preview: "assets/game-previews/super-shuriken.png",
    theme: "#0b2e47",
    accent: "#ffd63d",
    summary: "Defend a bright meadow as a ninja, throw spinning shurikens at incoming robots, and survive increasingly dangerous waves of laser fire.",
  },
  {
    folder: "timmys-trek",
    title: "Timmy's Trek",
    preview: "assets/game-previews/timmys-trek.png",
    theme: "#236f68",
    accent: "#f7d66b",
    summary: "Choose a world, dash across three levels, grab coins, stomp enemies into smoke, and enter portals.",
  },
  {
    folder: "tnt-parkour",
    title: "TNT Parkour",
    preview: "assets/game-previews/tnt-parkour.png",
    theme: "#2f2f2f",
    accent: "#ff5a1f",
    summary: "Cross four parkour levels, from TNT hazards and a dungeon to Shark Bay and Cloud City. Bounce over bombers, dodge cloud clumps and move out of the missile sights. Light TNT to blow up launcher trucks, then sprint to safety. Reach the crossed flags to win.",
  },
  {
    folder: "turbo-lane",
    title: "Turbo Lane",
    preview: "assets/game-previews/turbo-lane.png",
    theme: "#1b3d4f",
    accent: "#ffcc4d",
    summary: "Dodge four levels of traffic: cars, missiles, fast brown cars and giant two-lane monster trucks teamed with green cars. Keep to the clear lane and reach every finish line.",
  },
];

gameLibrary.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || a.title.localeCompare(b.title, "en", { numeric: true, sensitivity: "base", ignorePunctuation: true }));
const displaySettings = window.ZapmanDisplay;
const phoneIcon = '<svg class="picker-phone-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="5.5" y="1.5" width="13" height="21" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><rect x="8" y="6" width="8" height="12" rx="1"/><path d="M10 4h4" stroke="currentColor" stroke-linecap="round"/><circle cx="12" cy="20" r="1"/></svg>';
const settingsDialog = document.createElement("dialog");
settingsDialog.id = "displaySettings";
settingsDialog.className = "display-settings-dialog";
settingsDialog.setAttribute("aria-labelledby", "displaySettingsTitle");
document.body.append(settingsDialog);
let paletteOpen = false;
const settingsSections = [["general", "General"], ["play", "Play Mode"], ["cheats", "Cheats"]];
let settingsSection = "general";
let tutorialFolder = "zapman";

function tutorialTranscript(folder) {
  return (window.ZapmanTutorials?.[folder] || []).map(([title, instruction]) =>
    `<li><strong>${escapeAttribute(title)}</strong> ${escapeAttribute(instruction)}</li>`).join("");
}

function renderTutorials() {
  const games = gameLibrary.filter(game => window.ZapmanTutorials?.[game.folder]);
  const current = games.find(game => game.folder === tutorialFolder);
  if (!current) return "";
  return `<section class="settings-tutorials" aria-labelledby="tutorialTitle">
    <h3 id="tutorialTitle" tabindex="-1">Tutorial videos</h3>
    <label for="settingsTutorialGame">Choose a game</label>
    <select id="settingsTutorialGame">${games.map(game => `<option value="${game.folder}"${game === current ? " selected" : ""}>${escapeAttribute(game.title)}</option>`).join("")}</select>
    <video id="settingsTutorialVideo" controls playsinline preload="none" poster="${current.preview}" src="assets/tutorials/${current.folder}.mp4" aria-label="${escapeAttribute(current.title)} tutorial"></video>
    <details><summary>Read the steps</summary><ol id="settingsTutorialSteps">${tutorialTranscript(current.folder)}</ol></details>
  </section>`;
}

function renderSettings(resetScroll = false) {
  const settings = displaySettings.get();
  const scroll = resetScroll ? 0 : settingsDialog.querySelector(".settings-main")?.scrollTop || 0;
  const row = (key, label) => `<button type="button" class="display-setting-row" data-display-toggle="${key}" aria-pressed="${settings[key]}"><span>${label}</span><span class="setting-state">${settings[key] ? "ON" : "OFF"}</span></button>`;
  const sections = {
    play: `
      <button type="button" class="display-setting-row" data-settings-mobile aria-pressed="${mobileModeEnabled}"><span class="settings-mode-label">${phoneIcon} Mobile Mode</span><span class="setting-state">${mobileModeEnabled ? "ON" : "OFF"}</span></button>
      <button type="button" class="display-setting-row" data-educational-mode>Educational mode</button>
      <details class="update-list">
        <summary class="display-setting-row">Update List</summary>
        <article>
          <h4>Rainbow Game Picker</h4>
          <p>Remember the colourful letter tiles? Pick any game marked Ready to play its current version. GO BACK returns you to the rainbow grid.</p>
          <a data-rainbow href="${escapeAttribute(gameUrl("index.html?menu=rainbow"))}">Open the rainbow picker</a>
        </article>
        <article>
          <h4>Hide ’n’ Seek! · One map</h4>
          <p>Go back to when Tim had the whole site to himself. Press Start and choose Snow. Walk up to everyone on your list with the arrow keys or WASD. Finish all seven regions and solve the maze in The Ruins to win.</p>
          <a href="${escapeAttribute(gameUrl("index.html?edition=original"))}">Play the one-map edition</a>
        </article>
        <p class="settings-row-note">These recreations keep your current settings. Close Settings to play today’s Zapman.</p>
      </details>`,
    general: `
      <button type="button" class="settings-tutorial-shortcut" data-settings-tutorials>Watch a tutorial</button>
      <button type="button" class="display-setting-row scheme-row" data-display-palette aria-expanded="${paletteOpen}" aria-controls="displayPalette"><span>Colour Scheme</span><span><span class="scheme-sample" aria-hidden="true"></span><span aria-hidden="true">${paletteOpen ? "▾" : "›"}</span></span></button>
      <fieldset id="displayPalette" class="display-palette" ${paletteOpen ? "" : "hidden"}><legend>${displaySettings.palettes[settings.scheme][0]} · choose a colour</legend>
        ${displaySettings.palettes.map(([name, color], index) => `<button type="button" class="palette-choice" data-display-scheme="${index}" style="--swatch:${color}" aria-label="${name}" title="${name}" aria-pressed="${index === settings.scheme}"></button>`).join("")}
      </fieldset>
      ${row("hugeFont", "Huge Font")}${row("lexieFont", "Lexie Font")}${row("colorBlind", "Colour blind theme")}${row("declutter", "Declutter")}
      ${row("plainBackground", "Plain Background")}${row("animatedCountdown", "Animated countdown")}
      ${renderTutorials()}`,
    cheats: `
      <p class="settings-panel-note">These cheats work in Zapman and Snake Clash.</p>
      ${row("targeting", "Targeting")}
      <p class="settings-row-note">Click or tap an enemy to attack it automatically.</p>
      ${row("invincibility", "Invincibility")}
      <p class="settings-row-note">Keep your hearts or dragon armour when enemies hit you.</p>
      ${row("oneHitKills", "One-Hit Kills")}
      <p class="settings-row-note">Defeat a rival with one watch zap or bite.</p>`,
  };
  settingsDialog.querySelector("video")?.pause();
  settingsDialog.innerHTML = `
    <header class="display-settings-header"><h2 id="displaySettingsTitle">Settings</h2><button type="button" data-display-close aria-label="Close settings">Close</button></header>
    <div class="settings-layout">
      <nav class="settings-sidebar" aria-label="Settings sections">
        ${settingsSections.map(([key, label]) => `<button type="button" data-settings-section="${key}" aria-pressed="${key === settingsSection}">${label}</button>`).join("")}
      </nav>
      <section class="settings-main" aria-labelledby="settingsSectionTitle">
        <div class="display-settings-body">
          <h3 id="settingsSectionTitle">${settingsSections.find(([key]) => key === settingsSection)[1]}</h3>
          ${sections[settingsSection]}
        </div>
      </section>
    </div>`;
  settingsDialog.querySelector(".settings-main").scrollTop = scroll;
  if (settingsSection === "play") window.ZapmanEducation?.bind();
}
function openSettings() { renderSettings(true); settingsDialog.showModal(); }
settingsDialog.addEventListener("close", () => {
  settingsDialog.querySelector("video")?.pause();
  if (!pickerRoot.classList.contains("is-hidden")) pickerRoot.querySelector("[data-picker-action='settings']")?.focus();
});
settingsDialog.addEventListener("change", event => {
  if (event.target.id !== "settingsTutorialGame") return;
  const game = gameLibrary.find(entry => entry.folder === event.target.value);
  if (!game || !window.ZapmanTutorials?.[game.folder]) return;
  tutorialFolder = game.folder;
  const video = settingsDialog.querySelector("#settingsTutorialVideo");
  video.pause();
  video.poster = game.preview;
  video.src = `assets/tutorials/${game.folder}.mp4`;
  video.setAttribute("aria-label", `${game.title} tutorial`);
  settingsDialog.querySelector("#settingsTutorialSteps").innerHTML = tutorialTranscript(game.folder);
});
settingsDialog.addEventListener("click", event => {
  if (event.target.closest("[data-rainbow]")) {
    event.preventDefault();
    settingsDialog.close();
    changeMenu("rainbow");
    return;
  }
  if (event.target.closest("[data-display-close]")) { settingsDialog.close(); return; }
  const section = event.target.closest("[data-settings-section]");
  if (section && section.dataset.settingsSection !== settingsSection) {
    settingsSection = section.dataset.settingsSection;
    renderSettings(true);
    settingsDialog.querySelector(`[data-settings-section="${settingsSection}"]`).focus();
    return;
  }
  if (event.target.closest("[data-settings-tutorials]")) {
    const title = settingsDialog.querySelector("#tutorialTitle");
    title?.scrollIntoView({ block: "start" });
    title?.focus({ preventScroll: true });
    return;
  }
  const toggle = event.target.closest("[data-display-toggle]");
  const scheme = event.target.closest("[data-display-scheme]");
  if (event.target.closest("[data-settings-mobile]")) {
    toggleMobileMode();
    renderSettings();
    settingsDialog.querySelector("[data-settings-mobile]")?.focus();
  } else if (toggle) {
    const key = toggle.dataset.displayToggle;
    displaySettings.set(key, !displaySettings.get()[key]);
    settingsDialog.querySelector(`[data-display-toggle="${key}"]`)?.focus();
  } else if (scheme) {
    displaySettings.set("scheme", Number(scheme.dataset.displayScheme));
    settingsDialog.querySelector(`[data-display-scheme="${scheme.dataset.displayScheme}"]`)?.focus();
  } else if (event.target.closest("[data-display-palette]")) {
    paletteOpen = !paletteOpen; renderSettings(); settingsDialog.querySelector("[data-display-palette]").focus();
  } else if (event.target === settingsDialog) {
    const bounds = settingsDialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) settingsDialog.close();
  }
});
window.addEventListener("zapman-display-change", () => {
  if (settingsDialog.open) renderSettings();
  if (!pickerRoot.classList.contains("is-hidden")) renderPicker();
});

let pickerState = screenFromUrl();
const frontBackgrounds = [
  { id: "coast", name: "Lightning Coast", image: "assets/zapman-front-menu.webp" },
  { id: "snow", name: "Snowy Peaks", image: "assets/zapman-menu-snowy-peaks.webp" },
  { id: "neon", name: "Neon City", image: "assets/zapman-menu-neon-city.webp" }
];
const frontBackgroundKey = "zapman-front-background";
const drawingKey = "zapman-menu-drawing";
const drawing = { id: "drawing", name: "My drawing", image: "" };
let frontBackground = readFrontBackground();
const frontBackgroundDialog = document.querySelector("#frontBackgroundDialog");
let selectedGame = gameLibrary.find((game) => game.folder === "parkourz");
let dinoAnimation = null;
let loadingTimer = null;
let countdownTicker = null;
let loadingDeadline = 0;
let loadingDuration = 0;
let loadingDino = false;
let searchQuery = "";
let selectedCatVersion = "three-level";
const mobileModeKey = "zapman-mobile-mode";
const pickerParams = new URLSearchParams(window.location.search);
let mobileModeEnabled = pickerParams.get("mobile") === "1" || readMobileMode();

function readMobileMode() {
  try {
    return localStorage.getItem(mobileModeKey) === "true";
  } catch {
    return false;
  }
}

function applyMobileMode() {
  document.body.classList.toggle("mobile-mode", mobileModeEnabled);
}

function toggleMobileMode() {
  mobileModeEnabled = !mobileModeEnabled;
  try {
    localStorage.setItem(mobileModeKey, String(mobileModeEnabled));
  } catch {
    // The mode still works for this visit when storage is unavailable.
  }
  const url = new URL(window.location.href);
  if (mobileModeEnabled) url.searchParams.set("mobile", "1");
  else url.searchParams.delete("mobile");
  window.history.replaceState({}, "", url.href);
  applyMobileMode();
}

function showRootMobileGame() {
  pickerRoot.classList.add("is-hidden");
  document.body.classList.add("mobile-game-active");

  const toolbar = document.createElement("div");
  toolbar.className = "root-mobile-toolbar";
  toolbar.innerHTML = `
    <button type="button" data-root-mobile-action="games">${pickerParams.get("edition") === "original" ? "Go back to the new version!" : "Games"}</button>
    <button type="button" data-root-mobile-action="off">Mobile Mode Off</button>
  `;
  toolbar.addEventListener("click", (event) => {
    const action = event.target.closest("[data-root-mobile-action]")?.dataset.rootMobileAction;
    if (action === "games") {
      if (archiveGame) {
        window.location.href = gameUrl(pickerParams.get("edition") === "rainbow" ? "index.html?menu=rainbow" : "index.html");
        return;
      }
      document.body.classList.remove("mobile-game-active");
      toolbar.remove();
      pickerState = "library";
      renderPicker();
    }
    if (action === "off") {
      mobileModeEnabled = false;
      try {
        localStorage.setItem(mobileModeKey, "false");
      } catch {
        // The current page can still leave Mobile Mode without storage.
      }
      document.body.classList.remove("mobile-mode", "mobile-game-active");
      toolbar.remove();
    }
  });
  document.body.append(toolbar);
}

function gameUrl(path) {
  const url = new URL(displaySettings.withSettings(path));
  if (mobileModeEnabled) url.searchParams.set("mobile", "1");
  return window.ZapmanChristmas ? window.ZapmanChristmas.withSettings(url.href) : url.href;
}

function cleanTitle(text) {
  return text.replace(/#/g, "").trim();
}

function escapeAttribute(text) {
  return text.replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function readVipMessages() {
  try {
    const messages = JSON.parse(localStorage.getItem(vipMessageKey) || "[]");
    return Array.isArray(messages)
      ? messages.slice(-300).map((message) => ({ ...message, room: message.room || "lounge" }))
      : [];
  } catch {
    return [];
  }
}

function currentVipRoom() {
  return vipRooms.find((room) => room.id === vipRoom) || vipRooms[0];
}

function renderVipLogin(errorMessage = "") {
  vipContent.innerHTML = `
    <form class="vip-panel vip-login" data-vip-form="login">
      <div class="vip-medallion" aria-hidden="true">VIP</div>
      <h2 id="vipTitle">VIP Members</h2>
      <p>Enter your VIP password to open the private chat.</p>
      <div class="vip-password-row">
        <label class="visually-hidden" for="vipPassword">VIP password</label>
        <input id="vipPassword" name="password" type="password" placeholder="VIP password" autocomplete="current-password" required>
        <button type="button" data-vip-action="show-password" aria-pressed="false">Show</button>
      </div>
      <p class="vip-error" role="alert">${escapeHtml(errorMessage)}</p>
      <button type="submit">Enter VIP Room</button>
      <button class="vip-close" type="button" data-vip-action="close">Close</button>
    </form>
  `;
  requestAnimationFrame(() => vipContent.querySelector("#vipPassword")?.focus());
}

function renderVipChat() {
  const room = currentVipRoom();
  const messages = readVipMessages().filter((message) => message.room === room.id).slice(-100);
  vipContent.innerHTML = `
    <section class="vip-panel vip-chat">
      <header class="vip-chat-header">
        <div>
          <p>${escapeHtml(room.name)}</p>
          <h2 id="vipTitle">Welcome, ${escapeHtml(vipUser)}</h2>
        </div>
        <div class="vip-chat-actions">
          <button class="vip-sign-out" type="button" data-vip-action="sign-out">Sign out</button>
          <button class="vip-close" type="button" data-vip-action="close" aria-label="Close VIP chat">Close</button>
        </div>
      </header>
      <nav class="vip-room-tabs" role="tablist" aria-label="VIP chats">
        ${vipRooms.map((chatRoom) => `
          <button type="button" role="tab" data-vip-room="${escapeAttribute(chatRoom.id)}" aria-selected="${chatRoom.id === room.id}">
            ${escapeHtml(chatRoom.name)}
          </button>
        `).join("")}
      </nav>
      <div id="vipMessages" class="vip-messages" role="log" aria-live="polite" aria-label="${escapeAttribute(room.name)} messages">
        ${messages.length ? messages.map((message) => `
          <article class="vip-message${message.author === vipUser ? " is-mine" : ""}" data-author="${escapeAttribute(message.author)}">
            <div class="vip-message-meta"><span>${escapeHtml(message.author)}</span><time>${escapeHtml(message.time)}</time></div>
            <div class="vip-message-body">${escapeHtml(message.text)}</div>
          </article>
        `).join("") : `<p class="vip-empty">${escapeHtml(room.empty)}</p>`}
      </div>
      <form class="vip-compose" data-vip-form="message">
        <label class="visually-hidden" for="vipMessage">Message</label>
        <input id="vipMessage" name="message" maxlength="240" placeholder="Message ${escapeAttribute(room.name)}..." autocomplete="off" required>
        <button type="submit">Send</button>
      </form>
    </section>
  `;
  const messageList = vipContent.querySelector("#vipMessages");
  messageList.scrollTop = messageList.scrollHeight;
  requestAnimationFrame(() => vipContent.querySelector("#vipMessage")?.focus());
}

function openVipRoom() {
  if (vipUser) {
    renderVipChat();
  } else {
    renderVipLogin();
  }
  vipDialog.showModal();
}

function saveVipMessage(text) {
  const messages = readVipMessages();
  messages.push({
    author: vipUser,
    room: vipRoom,
    text: text.trim(),
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  });
  localStorage.setItem(vipMessageKey, JSON.stringify(messages.slice(-300)));
  vipChannel?.postMessage({ type: "new-message", room: vipRoom });
  renderVipChat();
}

function renderPicker() {
  if (!pickerRoot) {
    return;
  }

  pickerRoot.classList.remove("is-hidden");
  pickerRoot.classList.toggle("is-front-menu", pickerState === "front");
  document.body.classList.add("picker-active");
  if (pickerState === "rainbow") {
    const host = document.createElement("div");
    const archive = host.attachShadow({mode:"open"});
    archive.append(document.querySelector("#rainbowPicker").content.cloneNode(true));
    archive.querySelector("header button").addEventListener("click", () => changeMenu("front"));
    for (const link of archive.querySelectorAll("nav a")) {
      link.href = gameUrl(link.getAttribute("href") + "?edition=rainbow");
    }
    archive.querySelector("footer a").addEventListener("click", event => {
      event.preventDefault();
      changeMenu("front");
      openUpdateList();
    });
    pickerRoot.replaceChildren(host);
    return;
  }
  if (pickerState === "front") renderFrontMenu();
  if (pickerState === "library") {
    renderLibrary();
  }
  if (pickerState === "detail") {
    renderDetail();
  }
  if (pickerState === "loading") {
    renderLoading(loadingDino);
  }
}

function screenFromUrl() {
  const menu = new URL(window.location.href).searchParams.get("menu");
  if (menu === "rainbow") return "rainbow";
  return menu === "games" ? "library" : "front";
}

function changeMenu(screen) {
  const url = new URL(window.location.href);
  if (screen === "library") url.searchParams.set("menu", "games");
  else if (screen === "rainbow") url.searchParams.set("menu", "rainbow");
  else url.searchParams.delete("menu");
  try { window.history.pushState({}, "", url.href); } catch { /* The menu still works if file history is restricted. */ }
  pickerState = screen;
  renderPicker();
  pickerRoot.scrollTop = 0;
  pickerRoot.querySelector(screen === "library" ? "#gameLibraryTitle" : "[data-picker-action='front-play']")?.focus({ preventScroll: true });
}

function readFrontBackground() {
  try {
    const png = localStorage.getItem(drawingKey);
    if (png && /^data:image\/png;base64,[A-Za-z0-9+/]+=*$/.test(png)) {
      drawing.image = png;
      frontBackgrounds.push(drawing);
    }
    const saved = localStorage.getItem(frontBackgroundKey);
    return frontBackgrounds.find((background) => background.id === saved) || frontBackgrounds[0];
  } catch {
    return frontBackgrounds[0];
  }
}

function frontGamePanel(folder) {
  const game = gameLibrary.find(game => game.folder === folder);
  const video = `assets/menu-clips/${folder}.mp4`;
  return `
    <div class="front-game">
      <video muted loop playsinline preload="none" poster="${game.preview}" src="${video}" disablepictureinpicture></video>
      <span>${game.title}</span>
    </div>`;
}

function updateFrontVideos() {
  const settings = displaySettings.get();
  const paused = displaySettings.texture || frontBackground === drawing || settings.declutter || settings.plainBackground || settings.colorBlind ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  for (const video of pickerRoot.querySelectorAll(".front-game video")) {
    if (paused) video.pause();
    else video.play().catch(() => { /* The poster stays visible if autoplay is blocked. */ });
  }
}

window.addEventListener("zapman-display-change", updateFrontVideos);

const weeklySplashes = [
  "🥔 Potatoes gonna potate!",
  "🐢 Rainbow turtle?",
  "🐝 Honey, I grew the bees!",
  "🐔 Chicken Jockey!",
  "📚 Have you finished your homework?",
  "🐷 Ride the pig!",
  "🤣 Look mum, I'm in a splash!",
  "🐛 Don't look directly at the bugs!",
  "🦙 Llama, llama, duck!",
  "💛 100% more yellow text!",
  "👀 So. You read splash text.",
  "🥜 May contain nuts!"
];

function weeklySplash(now = new Date()) {
  // Count local calendar days without daylight-saving offsets.
  const day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const week = Math.floor((day - Date.UTC(2026, 11, 21)) / 604800000);
  const n = weeklySplashes.length;
  return weeklySplashes[((week % n) + n) % n];
}

let splashTimer;
function refreshSplash() {
  clearTimeout(splashTimer);
  const splash = pickerRoot.querySelector(".picker-front-splash");
  if (!splash) return;
  const now = new Date();
  splash.textContent = weeklySplash(now);
  const monday = new Date(now);
  monday.setDate(now.getDate() + 7 - (now.getDay() + 6) % 7);
  monday.setHours(0, 0, 0, 0);
  splashTimer = setTimeout(refreshSplash, monday - now);
}

function renderFrontMenu() {
  pickerRoot.innerHTML = `
    <section class="front-board" data-scene="${frontBackground.id}" style="--front-menu-scene: url('${frontBackground.image}')" aria-labelledby="frontMenuTitle">
      <div class="front-footage" aria-hidden="true">
        <div class="front-row">
          ${frontGamePanel("zapman")}
          ${frontGamePanel("hide-n-seek")}
          ${frontGamePanel("smooth-rooftop-jumper")}
        </div>
        ${frontGamePanel("kiff-o-kart")}
        ${frontGamePanel("super-detective-64")}
      </div>
      <div class="picker-front">
      <header class="picker-front-heading">
        <h1 id="frontMenuTitle" class="picker-front-title">ZAPMAN.UK</h1>
        <p class="picker-front-splash"></p>
      </header>
      <nav class="picker-front-actions" aria-label="Main menu">
        <button class="front-play" type="button" data-picker-action="front-play">Play</button>
        <button class="front-settings" type="button" data-picker-action="settings" aria-haspopup="dialog" aria-controls="displaySettings">Settings</button>
        <button class="front-background-button" type="button" data-picker-action="market" aria-haspopup="dialog" aria-controls="marketplace">Marketplace</button>
      </nav>
      </div>
    </section>`;
  refreshSplash();
  updateFrontVideos();
}

function openFrontBackgrounds() {
  document.querySelector("#drawBackground").textContent = drawing.image ? "Edit my drawing" : "Draw your own";
  frontBackgroundDialog.querySelector(".front-background-options").innerHTML = frontBackgrounds.map((background) => `
    <button type="button" class="front-background-option" data-front-background="${background.id}" aria-pressed="${background === frontBackground}">
      <img src="${background.image}" alt="" decoding="async">
      <span>${background.name}</span>
    </button>`).join("");
  frontBackgroundDialog.querySelector(".front-background-accessibility").hidden =
    !document.documentElement.matches(".zapman-plain-background, .zapman-monochrome");
  frontBackgroundDialog.showModal();
  frontBackgroundDialog.querySelector('[aria-pressed="true"]').focus();
}

frontBackgroundDialog.addEventListener("click", (event) => {
  const option = event.target.closest("[data-front-background]");
  if (!option) return;
  selectFrontBackground(frontBackgrounds.find(background => background.id === option.dataset.frontBackground));
  frontBackgroundDialog.querySelector('[aria-pressed="true"]').setAttribute("aria-pressed", "false");
  option.setAttribute("aria-pressed", "true");
});

function selectFrontBackground(background) {
  frontBackground = background;
  const board = pickerRoot.querySelector(".front-board");
  board.dataset.scene = background.id;
  board.style.setProperty("--front-menu-scene", `url('${background.image}')`);
  updateFrontVideos();
  try {
    localStorage.setItem(frontBackgroundKey, frontBackground.id);
  } catch {
    // Keep the selection for this visit when browser storage is unavailable.
  }
}

function setupBackgroundPainter() {
  const dialog = document.querySelector("#paintDialog");
  const canvas = dialog.querySelector("canvas");
  const brush = canvas.getContext("2d");
  const colour = dialog.querySelector("#paintColour");
  const size = dialog.querySelector("#paintSize");
  const undo = dialog.querySelector("#paintUndo");
  const status = dialog.querySelector("#paintStatus");
  const history = [];
  let pointer = null;

  function remember() {
    if (history.length === 8) history.shift();
    history.push(brush.getImageData(0, 0, canvas.width, canvas.height));
    undo.disabled = false;
  }

  function fill(colour) {
    brush.fillStyle = colour;
    brush.fillRect(0, 0, canvas.width, canvas.height);
  }

  document.querySelector("#drawBackground").addEventListener("click", async () => {
    history.length = 0;
    undo.disabled = true;
    status.textContent = "";
    fill("#ffffff");
    if (drawing.image) {
      const saved = new Image();
      saved.src = drawing.image;
      try {
        await saved.decode();
        brush.drawImage(saved, 0, 0);
      } catch {
        status.textContent = "Your saved picture couldn't load. Saving will replace it.";
      }
    }
    if (frontBackgroundDialog.open && !dialog.open) dialog.showModal();
  });

  function point(event) {
    const rect = canvas.getBoundingClientRect();
    return [(event.clientX - rect.left) * canvas.width / rect.width,
      (event.clientY - rect.top) * canvas.height / rect.height];
  }

  canvas.addEventListener("pointerdown", event => {
    if (pointer !== null || event.button !== 0) return;
    pointer = event.pointerId;
    canvas.setPointerCapture(pointer);
    remember();
    brush.lineCap = "round";
    brush.lineWidth = size.valueAsNumber;
    brush.strokeStyle = colour.value;
    const [x, y] = point(event);
    brush.beginPath();
    brush.moveTo(x, y);
    brush.lineTo(x, y);
    brush.stroke();
  });
  canvas.addEventListener("pointermove", event => {
    if (event.pointerId !== pointer) return;
    const [x, y] = point(event);
    brush.lineTo(x, y);
    brush.stroke();
    brush.beginPath();
    brush.moveTo(x, y);
  });
  canvas.addEventListener("lostpointercapture", () => { pointer = null; });
  dialog.addEventListener("close", () => {
    pointer = null;
    history.length = 0;
  });
  dialog.querySelector("#paintFill").onclick = () => { remember(); fill(colour.value); };
  dialog.querySelector("#paintClear").onclick = () => { remember(); fill("#ffffff"); };
  undo.onclick = () => {
    brush.putImageData(history.pop(), 0, 0);
    undo.disabled = history.length === 0;
  };
  dialog.querySelector("#paintSave").onclick = () => {
    const png = canvas.toDataURL();
    try {
      localStorage.setItem(drawingKey, png);
    } catch {
      status.textContent = "Couldn't save. Allow browser storage or free up space and try again.";
      return;
    }
    if (!drawing.image) frontBackgrounds.push(drawing);
    drawing.image = png;
    selectFrontBackground(drawing);
    dialog.close();
    frontBackgroundDialog.close();
    document.querySelector("#marketplace").close();
  };
}

setupBackgroundPainter();

function renderLibrary() {
  pickerRoot.style.setProperty("--picker-bg", "#ffd817");
  pickerRoot.style.setProperty("--picker-accent", "#ff7a1a");
  pickerRoot.innerHTML = `
    <section class="picker-screen picker-library">
      <div class="picker-library-head">
        <div>
          <h2 id="gameLibraryTitle" tabindex="-1">${displaySettings.get().declutter ? "Games" : "Zapman Games!"}</h2>
          <p>Choose one of your games.</p>
        </div>
      </div>
      <nav class="picker-toolbar" aria-label="Games toolbar">
        <button class="picker-toolbar-button" type="button" data-picker-action="front">Main Menu</button>
        <label class="visually-hidden" for="gameSearch">Search your games</label>
        <div class="picker-search-box">
          <span class="picker-search-icon" aria-hidden="true"></span>
          <input id="gameSearch" type="search" value="${escapeAttribute(searchQuery)}" placeholder="Search games..." autocomplete="off" spellcheck="false">
          <button class="picker-search-clear" type="button" data-picker-action="clear-search" aria-label="Clear search">&times;</button>
        </div>
        <button class="picker-toolbar-button" type="button" data-advent-calendar hidden>Advent Calendar!</button>
      </nav>
      <p id="gameSearchStatus" class="picker-search-status" role="status" aria-live="polite"></p>
      <div class="picker-grid">
        ${gameLibrary.map((game, index) => `
          <button class="picker-card" type="button" data-game-index="${index}" data-game-folder="${game.folder}" data-search-text="${escapeAttribute(`${game.title} ${game.folder} ${game.summary}`.toLowerCase())}" aria-label="Open ${game.title}">
            ${displaySettings.get().declutter ? "" : `<span class="picker-card-art">${game.title.slice(0, 1)}</span>`}
            <strong>${game.title}</strong>
          </button>
        `).join("")}
        <p class="picker-no-results" hidden>No games found. Try another game name.</p>
      </div>
    </section>
  `;
  window.ZapmanAdvent?.mount(pickerRoot);
  applyGameSearch();
  applyMobileMode();
}

function applyGameSearch() {
  const input = pickerRoot.querySelector("#gameSearch");
  if (!input) {
    return;
  }

  searchQuery = input.value;
  const query = searchQuery.trim().toLowerCase();
  const cards = [...pickerRoot.querySelectorAll(".picker-card")];
  let matchCount = 0;

  for (const card of cards) {
    const matches = !query || card.dataset.searchText.includes(query);
    card.hidden = !matches;
    if (matches) {
      matchCount += 1;
    }
  }

  const status = pickerRoot.querySelector("#gameSearchStatus");
  const noResults = pickerRoot.querySelector(".picker-no-results");
  const clearButton = pickerRoot.querySelector(".picker-search-clear");
  status.textContent = query
    ? `${matchCount} ${matchCount === 1 ? "game" : "games"} found`
    : `${gameLibrary.length} games to choose from`;
  noResults.hidden = matchCount !== 0;
  clearButton.hidden = !query;
  window.ZapmanChristmas?.mount();
}

function renderDetail() {
  const lines = buildSummaryLines(selectedGame.summary);
  const versionButtons = selectedGame.versions?.map((version) => `
    <button class="picker-version-button" type="button" data-picker-version="${version.id}" aria-pressed="${version.id === selectedCatVersion}">
      ${version.label}
    </button>
  `).join("") || "";
  pickerRoot.style.setProperty("--picker-bg", "#ffd817");
  pickerRoot.style.setProperty("--picker-accent", "#ff7a1a");
  pickerRoot.innerHTML = `
    <section class="picker-screen picker-detail">
      <button class="picker-back" type="button" data-picker-action="back">BACK</button>
      <div class="picker-preview ${versionButtons ? "has-version-switcher" : ""}">
        ${selectedGame.preview && !displaySettings.get().declutter ? `<img class="picker-preview-image" src="${selectedGame.preview}" alt="${selectedGame.title} gameplay preview">` : ""}
        <button class="picker-play" type="button" data-picker-action="play" ${selectedGame.missing ? "disabled" : ""} aria-label="Play ${selectedGame.title}">
          ${displaySettings.get().declutter ? "Play game" : "<span></span>"}
        </button>
        ${versionButtons ? `
          <div class="picker-version-switcher" role="group" aria-label="Cat Rescue version">
            ${versionButtons}
          </div>
        ` : ""}
      </div>
      <button class="picker-down" type="button" data-picker-action="scroll" aria-label="Read more">↓</button>
      <h2>${cleanTitle(selectedGame.title)}</h2>
      ${selectedGame.missing ? `<p class="picker-missing">This folder needs an index.html before it can be played.</p>` : ""}
      <section class="picker-readme" aria-label="README">
        <h3>README</h3>
        <div class="picker-readme-copy">
          ${lines.map((line) => `<p>${line}</p>`).join("")}
        </div>
      </section>
    </section>
  `;
}

function buildSummaryLines(summary) {
  const words = summary.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const word of words) {
    if ((line + " " + word).trim().length > 74) {
      lines.push(line.trim());
      line = word;
    } else {
      line = `${line} ${word}`.trim();
    }
  }
  if (line) {
    lines.push(line);
  }
  return lines.slice(0, 5);
}

function renderLoading(showDino) {
  stopDinoGame();
  pickerRoot.style.setProperty("--picker-bg", "#ffca16");
  pickerRoot.style.setProperty("--picker-accent", "#ff7a22");
  pickerRoot.innerHTML = `
    <section class="picker-screen picker-loading">
      ${displaySettings.get().animatedCountdown ? `<div class="picker-countdown"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle class="countdown-progress" cx="50" cy="50" r="46"/></svg><span id="loadingCountdown" role="timer" aria-live="polite"></span></div><h2>GET READY!</h2>` : '<div class="picker-spinner" aria-hidden="true"></div><h2>LOADING...</h2>'}
      <button class="picker-bored" type="button" data-picker-action="bored">Bored? Play a game!</button>
      ${showDino ? `
        <div class="dino-wrap">
          <canvas id="dinoGame" width="760" height="210"></canvas>
          <p>Press Space, W, Up, or tap to jump.</p>
        </div>
      ` : ""}
    </section>
  `;
  updateCountdown();

  if (showDino) {
    startDinoGame();
  }
}

function startLoading() {
  if (selectedGame.missing) {
    return;
  }
  pickerState = "loading";
  scheduleLoading(displaySettings.get().animatedCountdown ? 3000 : 1200, false);
}

function updateCountdown() {
  const timer = pickerRoot.querySelector("#loadingCountdown");
  if (!timer) return;
  const remaining = Math.max(0, loadingDeadline - performance.now());
  const seconds = Math.ceil(remaining / 1000);
  if (timer.textContent !== String(seconds)) {
    timer.textContent = String(seconds);
    timer.setAttribute("aria-label", `Game starts in ${seconds} ${seconds === 1 ? "second" : "seconds"}`);
  }
  pickerRoot.querySelector(".picker-countdown").style.setProperty("--countdown-progress", String(remaining / loadingDuration));
}

function scheduleLoading(duration, showDino) {
  clearTimeout(loadingTimer);
  clearInterval(countdownTicker);
  loadingDuration = duration; loadingDeadline = performance.now() + duration; loadingDino = showDino;
  renderLoading(showDino);
  countdownTicker = setInterval(updateCountdown, 100);
  loadingTimer = setTimeout(openSelectedGame, duration);
}

function openSelectedGame(educated = false) {
  if (selectedGame.folder === "hide-n-seek" && !educated && window.ZapmanEducation?.enabled) {
    window.ZapmanEducation.start(() => openSelectedGame(true)); return;
  }
  stopDinoGame();
  clearTimeout(loadingTimer);
  clearInterval(countdownTicker);
  settingsDialog.close();
  if (selectedGame.folder === "hide-n-seek") {
    document.body.classList.remove("picker-active");
    if (mobileModeEnabled) {
      showRootMobileGame();
    } else {
      pickerRoot.classList.add("is-hidden");
    }
    return;
  }
  const selectedVersion = selectedGame.versions?.find((version) => version.id === selectedCatVersion);
  window.location.href = selectedGame.url ? gameUrl("games/online-arcade/index.html") : gameUrl(selectedVersion?.path || `games/${selectedGame.folder}/index.html`);
}

function startDinoGame() {
  const dinoCanvas = document.querySelector("#dinoGame");
  if (!dinoCanvas) {
    return;
  }
  const dinoCtx = dinoCanvas.getContext("2d");
  const dino = { x: 90, y: 152, vy: 0, grounded: true };
  const cactus = { x: dinoCanvas.width + 60, y: 158 };
  let score = 0;
  let alive = true;

  function jump() {
    if (!alive) {
      alive = true;
      cactus.x = dinoCanvas.width + 60;
      score = 0;
    }
    if (dino.grounded) {
      dino.vy = -13;
      dino.grounded = false;
    }
  }

  function drawDinoGame() {
    dinoCtx.clearRect(0, 0, dinoCanvas.width, dinoCanvas.height);
    dinoCtx.fillStyle = "#fff7a6";
    dinoCtx.fillRect(0, 0, dinoCanvas.width, dinoCanvas.height);
    dinoCtx.fillStyle = "#111";
    dinoCtx.fillRect(0, 180, dinoCanvas.width, 6);

    if (alive) {
      dino.vy += 0.7;
      dino.y += dino.vy;
      if (dino.y >= 152) {
        dino.y = 152;
        dino.vy = 0;
        dino.grounded = true;
      }
      cactus.x -= 7;
      if (cactus.x < -30) {
        cactus.x = dinoCanvas.width + 80;
        score += 1;
      }
    }

    dinoCtx.fillStyle = "#2e9c4d";
    dinoCtx.fillRect(dino.x, dino.y - 42, 42, 42);
    dinoCtx.fillRect(dino.x + 31, dino.y - 62, 30, 25);
    dinoCtx.fillRect(dino.x + 5, dino.y, 10, 24);
    dinoCtx.fillRect(dino.x + 28, dino.y, 10, 24);
    dinoCtx.fillStyle = "#111";
    dinoCtx.fillRect(dino.x + 50, dino.y - 54, 5, 5);

    dinoCtx.fillStyle = "#207d3e";
    dinoCtx.fillRect(cactus.x, cactus.y - 54, 18, 54);
    dinoCtx.fillRect(cactus.x - 16, cactus.y - 36, 16, 10);
    dinoCtx.fillRect(cactus.x + 18, cactus.y - 28, 14, 10);

    dinoCtx.fillStyle = "#111";
    dinoCtx.font = "800 24px Courier New, monospace";
    dinoCtx.fillText(`Score ${score}`, 20, 36);

    const hit = dino.x + 55 > cactus.x && dino.x < cactus.x + 32 && dino.y > cactus.y - 48;
    if (hit) {
      alive = false;
      window.ZapmanEducation?.recover(() => { alive = true; cactus.x = dinoCanvas.width + 60; dino.y = 152; dino.vy = 0; dino.grounded = true; score = 0; });
      dinoCtx.fillText("BUMP! Jump again to retry.", 230, 108);
    }

    dinoAnimation = requestAnimationFrame(drawDinoGame);
  }

  dinoCanvas.addEventListener("pointerdown", jump);
  window.addEventListener("keydown", (event) => {
    if (pickerState === "loading" && [" ", "ArrowUp", "w", "W"].includes(event.key)) {
      event.preventDefault();
      jump();
    }
  });
  drawDinoGame();
}

function stopDinoGame() {
  if (dinoAnimation) {
    cancelAnimationFrame(dinoAnimation);
    dinoAnimation = null;
  }
}

pickerRoot.addEventListener("click", (event) => {
  const card = event.target.closest("[data-game-index]");
  if (card) {
    selectedGame = gameLibrary[Number(card.dataset.gameIndex)];
    pickerState = "detail";
    renderPicker();
    return;
  }

  const versionButton = event.target.closest("[data-picker-version]");
  if (versionButton && selectedGame.versions) {
    selectedCatVersion = versionButton.dataset.pickerVersion;
    renderDetail();
    return;
  }

  const action = event.target.closest("[data-picker-action]")?.dataset.pickerAction;
  if (action === "settings") { openSettings(); return; }
  if (action === "market") { openMarketplace(); return; }
  if (action === "vip") { openVipRoom(); return; }
  if (action === "front-play") { changeMenu("library"); return; }
  if (action === "front") { changeMenu("front"); return; }
  if (action === "back") {
    pickerState = "library";
    renderPicker();
  }
  if (action === "play") {
    startLoading();
  }
  if (action === "scroll") {
    pickerRoot.querySelector(".picker-readme")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  if (action === "bored") {
    if (window.ZapmanEducation?.enabled) window.ZapmanEducation.start(() => scheduleLoading(6500, true));
    else scheduleLoading(6500, true);
  }
  if (action === "clear-search") {
    const input = pickerRoot.querySelector("#gameSearch");
    if (input) {
      input.value = "";
      applyGameSearch();
      input.focus();
    }
  }
});

pickerRoot.addEventListener("input", (event) => {
  if (event.target.matches("#gameSearch")) {
    applyGameSearch();
  }
});

vipDialog.addEventListener("click", (event) => {
  const action = event.target.closest("[data-vip-action]")?.dataset.vipAction;
  const requestedRoom = event.target.closest("[data-vip-room]")?.dataset.vipRoom;
  if (requestedRoom && vipRooms.some((room) => room.id === requestedRoom)) {
    vipRoom = requestedRoom;
    sessionStorage.setItem(vipRoomKey, vipRoom);
    renderVipChat();
    return;
  }
  if (action === "close") {
    vipDialog.close();
  }
  if (action === "show-password") {
    const passwordInput = vipContent.querySelector("#vipPassword");
    const shouldShow = passwordInput.type === "password";
    passwordInput.type = shouldShow ? "text" : "password";
    event.target.textContent = shouldShow ? "Hide" : "Show";
    event.target.setAttribute("aria-pressed", String(shouldShow));
    passwordInput.focus();
  }
  if (action === "sign-out") {
    vipUser = "";
    sessionStorage.removeItem(vipSessionKey);
    renderVipLogin();
  }
});

vipDialog.addEventListener("submit", (event) => {
  event.preventDefault();
  const formType = event.target.dataset.vipForm;
  if (formType === "login") {
    const password = new FormData(event.target).get("password").trim().toLowerCase();
    const accountName = vipAccounts[password];
    if (!accountName) {
      renderVipLogin("That password is not a VIP password. Please try again.");
      return;
    }
    vipUser = accountName;
    sessionStorage.setItem(vipSessionKey, vipUser);
    renderVipChat();
  }
  if (formType === "message") {
    const message = new FormData(event.target).get("message");
    if (message.trim()) {
      saveVipMessage(message);
    }
  }
});

window.addEventListener("storage", (event) => {
  if (event.key === vipMessageKey && vipDialog.open && vipUser) {
    const newestMessage = readVipMessages().at(-1);
    if (!newestMessage || newestMessage.room === vipRoom) renderVipChat();
  }
});

vipChannel?.addEventListener("message", (event) => {
  if (vipDialog.open && vipUser && (!event.data?.room || event.data.room === vipRoom)) {
    renderVipChat();
  }
});

function restoreMenu() {
  clearTimeout(loadingTimer);
  clearInterval(countdownTicker);
  stopDinoGame();
  document.querySelector("#paintDialog").close();
  document.querySelector("#marketplace").close();
  if (frontBackgroundDialog.open) frontBackgroundDialog.close();
  document.body.classList.remove("mobile-game-active");
  document.querySelector(".root-mobile-toolbar")?.remove();
  pickerState = screenFromUrl();
  renderPicker();
  pickerRoot.scrollTop = 0;
}
window.addEventListener("popstate", restoreMenu);
window.addEventListener("pageshow", event => { if (event.persisted && pickerState === "loading") restoreMenu(); });

function openUpdateList() {
  settingsSection = "play";
  openSettings();
  settingsDialog.querySelector(".update-list").open = true;
}

applyMobileMode();
const archiveGame = ["original", "rainbow"].includes(pickerParams.get("edition"));
if (archiveGame) {
  document.title = "Hide 'n' Seek!";
  selectedGame = gameLibrary.find(game => game.folder === "hide-n-seek");
  openSelectedGame(true);
} else {
  renderPicker();
  if (pickerParams.get("menu") === "updates") {
    openUpdateList();
    const url = new URL(window.location.href);
    url.searchParams.delete("menu");
    try { history.replaceState({}, "", url); } catch { /* Local file history can be restricted. */ }
  }
}
