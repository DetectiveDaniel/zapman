const market = document.querySelector("#marketplace");
const wallet = window.ZapmanWallet;
function showBalance() {
  market.querySelector("#marketCoins").textContent = `🪙 ${wallet.coins} coin${wallet.coins === 1 ? "" : "s"}`;
}
window.addEventListener("zapman-wallet", showBalance);
const marketContent = market.querySelector("#marketContent");
const addOns = [
  {
    key: "speedyKart", folder: "kiff-o-kart", title: "Speedy Kiff-o-Kart",
    about: "A cyan Speedy Bolt almost doubles your top speed for seven seconds.",
    how: "Start a regular race with a bolt ready. Press Space and hold W or ↑ to accelerate. Lucky blocks can give you another bolt."
  },
  {
    key: "extraHearts", folder: "chis-on-the-loose", title: "Lucky Paws",
    about: "Chi starts each level with five hearts.",
    how: "Start or retry a level. Check your two extra hearts on the top bar."
  },
  {
    key: "moonJump", folder: "smooth-rooftop-jumper", title: "Moon Boots",
    about: "Jump higher across rooftop gaps.",
    how: "Jump as usual. Take off a little earlier to allow for the extra air time."
  },
  {
    key: "endlessHeroes", folder: "jump-jump", title: "Endless Heroes",
    about: "Get unlimited launches on every level.",
    how: "Launch a hero from the sling. The same hero is ready again immediately, or you can choose another."
  },
  {
    key: "slowTraffic", folder: "turbo-lane", title: "Sunday Drive",
    about: "Traffic and missiles move 25% slower.",
    how: "Use the extra time to change lanes. Your steering stays at full speed."
  }
];

let marketFilter = "all";

function selectMarketTab(filter) {
  marketFilter = filter;
  for (const button of market.querySelectorAll("nav [data-market]")) {
    button.setAttribute("aria-pressed", String(button.dataset.market === filter));
  }
}

const texturePacks = [
  {key:"grunge", name:"Grunge", description:"Weathered timber, rusty metal and scuffed paint."},
  {key:"skybolt", name:"Skybolt", description:"A flying hero, lightning badges and comic-book colours."}
];

function showTexturePacks(focusKey) {
  selectMarketTab("textures");
  marketContent.innerHTML = `
    <div class="texture-heading"><h3>Texture packs</h3>
      <button data-pack="" ${wallet.texture ? "" : "disabled"}>Restore original look</button>
    </div>
    <p>Buy once and switch whenever you like. Your saved backgrounds stay free and unchanged.</p>
    <div class="texture-grid">${texturePacks.map(({key,name,description})=>{
      const equipped = wallet.texture === key, owned = wallet.owns(key), price = wallet.prices[key];
      const short = !owned && wallet.coins < price;
      return `<article>
        <img src="assets/textures/${key}.svg" alt="${name} texture preview">
        <h4>${name}</h4><p>${description}</p>
        <button data-pack="${key}" aria-pressed="${equipped}" ${short ? "disabled" : ""}>
          ${equipped ? "✓ Equipped · Remove" : owned ? "Equip" : "Buy & equip · 🪙 " + price}
        </button>
        ${short ? `<small>Earn ${price-wallet.coins} more to unlock</small>` : ""}
      </article>`;
    }).join("")}</div>
    <p role="status">${wallet.texture && !displaySettings.texture ? "Plain background, monochrome or declutter mode is hiding your pack." : "Packs change the menu, library and local games. Turn a pack off to see your usual background."}</p>`;
  if (focusKey) marketContent.querySelector(`[data-pack="${focusKey}"]`).focus();
  else marketContent.scrollTop = 0;
}

function showAddOns(filter, focusKey) {
  selectMarketTab(filter);
  const settings = displaySettings.get();
  const visible = addOns.filter(item => filter === "all" || settings[item.key]);
  const active = filter === "enabled" && texturePacks.find(pack=>pack.key===wallet.texture);
  marketContent.innerHTML = visible.length ? `
    <div class="market-grid">
      ${visible.map(item => {
        const game = gameLibrary.find(game => game.folder === item.folder);
        return `<button class="market-card" data-addon="${item.key}">
          <img src="${game.preview}" alt="">
          <span class="market-state">${settings[item.key] ? "✓ Enabled" : wallet.owns(item.key) ? "Owned" : "🪙 " + wallet.prices[item.key]}</span>
          <span class="market-caption"><small>${game.title}</small><strong>${item.title}</strong></span>
        </button>`;
      }).join("")}
    </div>` : '<p>Choose an add-on and turn it on to see it here.</p>';
  marketContent.scrollTop = 0;
  if (active) {
    if (!visible.length) marketContent.replaceChildren();
    const manage = document.createElement("button");
    manage.textContent = "✓ " + active.name + " · Manage texture packs";
    manage.onclick = () => showTexturePacks(active.key);
    marketContent.prepend(manage);
  }
  const target = marketContent.querySelector(`[data-addon="${focusKey}"]`) || market.querySelector('[aria-pressed="true"]');
  target.focus();
}

function openMarketplace() {
  showBalance();
  market.showModal();
  showAddOns("all");
}

function showAddOn(item) {
  const game = gameLibrary.find(game => game.folder === item.folder);
  marketContent.innerHTML = `
    <button data-market="back">← Back</button>
    <article class="market-detail">
      <img src="${game.preview}" alt="">
      <div>
        <small>${game.title}</small>
        <h3 tabindex="-1">${item.title}</h3>
        <p>${item.about}</p>
        <h4>How to play</h4>
        <p>${item.how}</p>
        <p role="status" class="purchase-info"></p>
        <button data-market="toggle"></button>
        <button data-market="play">Play ${game.title}</button>
      </div>
    </article>`;
  const toggle = marketContent.querySelector('[data-market="toggle"]');
  function updateToggle() {
    const price = wallet.prices[item.key];
    const owned = wallet.owns(item.key);
    const enabled = displaySettings.get()[item.key];
    toggle.disabled = !owned && wallet.coins < price;
    marketContent.querySelector(".purchase-info").textContent = owned ? "Owned" :
      `Complete a level to earn 1 or 2 coins. ${toggle.disabled ? (price - wallet.coins) + " more needed." : "Buy once and keep it."}`;
    toggle.setAttribute("aria-pressed", String(enabled));
    toggle.textContent = !owned ? `Buy for ${price} coins` : enabled ? "✓ Enabled · Turn off" : "Enable";
  }
  updateToggle();
  toggle.onclick = () => {
    if (!wallet.owns(item.key) && !wallet.buy(item.key)) return updateToggle();
    displaySettings.set(item.key, !displaySettings.get()[item.key]);
    updateToggle();
  };
  marketContent.querySelector('[data-market="back"]').onclick = () => showAddOns(marketFilter, item.key);
  marketContent.querySelector('[data-market="play"]').onclick = () => {
    market.close();
    selectedGame = game;
    startLoading();
  };
  marketContent.scrollTop = 0;
  marketContent.querySelector("h3").focus({ preventScroll: true });
}

market.querySelector("nav").addEventListener("click", event => {
  const filter = event.target.closest("button")?.dataset.market;
  if (!filter) return;
  if (filter === "textures") {
    showTexturePacks();
  } else if (filter === "backgrounds") {
    market.close();
    openFrontBackgrounds();
  } else {
    showAddOns(filter);
  }
});

marketContent.addEventListener("click", event => {
  const pack = event.target.closest("[data-pack]");
  if (pack) {
    const key = pack.dataset.pack;
    if (key && !wallet.owns(key) && !wallet.buy(key)) return showTexturePacks();
    wallet.equip(wallet.texture === key ? "" : key);
    showTexturePacks(key);
    return;
  }
  const card = event.target.closest("[data-addon]");
  if (card) showAddOn(addOns.find(item => item.key === card.dataset.addon));
});
