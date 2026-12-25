(() => {
  "use strict";
  if (window.ZapmanDisplay) return;
  const scriptUrl = document.currentScript.src;
  const storageKey = "zapman-display-settings";
  const palettes = [
    ["Classic", "#ffd817"], ["Neon rose", "#ff0054"], ["Hot pink", "#ff00ad"], ["Electric pink", "#f965ff"],
    ["Violet", "#9600ff"], ["Electric blue", "#4000ff"], ["Ice", "#aaf3f2"], ["Periwinkle", "#b4c5f2"],
    ["Lilac", "#b75af1"], ["Deep purple", "#421b70"], ["Plum", "#8c087c"], ["Neon green", "#09ec00"],
    ["Lemon", "#e9f800"], ["Orange", "#fb8900"], ["Red", "#ff0800"], ["Magenta", "#f80084"],
    ["Mint", "#39eb62"], ["Lime", "#c5ff00"], ["Cobalt", "#005eff"], ["Cyan", "#00b8c9"],
    ["Acid green", "#b2ef00"], ["Berry", "#e84283"], ["Coral", "#eb7790"], ["Peach", "#f5a39a"],
    ["Cream", "#f0d2b4"], ["Pale yellow", "#edf68b"], ["Apple", "#90f45d"], ["Leaf", "#39b754"],
    ["Teal", "#177d89"], ["Midnight blue", "#294888"], ["Ultraviolet", "#a400f0"],
  ];
  const namedFlags = ["targeting", "invincibility", "oneHitKills", "speedyKart", "extraHearts", "moonJump", "endlessHeroes", "slowTraffic"];
  const defaults = { scheme: 0, hugeFont: false, lexieFont: false, colorBlind: false, declutter: false, plainBackground: false, animatedCountdown: true, targeting: false, invincibility: false, oneHitKills: false };
  const toggles = Object.keys(defaults).filter(key => key !== "scheme" && !namedFlags.includes(key));
  function normalize(value) {
    const result = { ...defaults };
    if (!value || typeof value !== "object") return result;
    if (Number.isInteger(value.scheme) && value.scheme >= 0 && value.scheme < palettes.length) result.scheme = value.scheme;
    toggles.forEach(key => { if (typeof value[key] === "boolean") result[key] = value[key]; });
    namedFlags.forEach(key => { result[key] = value[key] === true; });
    return result;
  }
  function decode(value) {
    if (!/^\d{1,2}\.[01]{6}$/.test(value || "")) return null;
    const [scheme, flags] = value.split(".");
    return normalize(Object.fromEntries([["scheme", Number(scheme)], ...toggles.map((key, i) => [key, flags[i] === "1"])]));
  }
  let saved;
  try { saved = JSON.parse(localStorage.getItem(storageKey)); } catch { /* Defaults work without storage. */ }
  const params = new URL(location.href).searchParams;
  const packs = ["grunge", "skybolt"];
  const prices = { slowTraffic: 2, moonJump: 3, extraHearts: 4, speedyKart: 6, endlessHeroes: 10, grunge: 3, skybolt: 3 };
  const walletKey = "zapman-wallet-v1";
  const localFile = new URL(location.href).protocol === "file:";
  let wallet = { coins: 0, owned: [], revision: 0, texture: "" };
  function readWallet(raw) {
    try {
      const data = JSON.parse(raw);
      if (Number.isSafeInteger(data?.coins) && data.coins >= 0 && Number.isSafeInteger(data.revision) &&
          data.revision >= wallet.revision && Array.isArray(data.owned)) {
        const owned = Object.keys(prices).filter(id => data.owned.includes(id));
        const texture = packs.includes(data.texture) && owned.includes(data.texture) ? data.texture : "";
        wallet = { coins: data.coins, owned, revision: data.revision, texture };
      }
    } catch { /* Ignore malformed saves. */ }
  }
  function refreshWallet() {
    try { readWallet(localStorage.getItem(walletKey)); } catch { /* Use session balance. */ }
  }
  refreshWallet();
  if (localFile) readWallet(params.get("wallet"));
  function saveWallet() {
    wallet.revision++;
    try { localStorage.setItem(walletKey, JSON.stringify(wallet)); } catch { /* Keep the session balance. */ }
    updateUrl();
    window.dispatchEvent(new CustomEvent("zapman-wallet"));
  }
  window.ZapmanWallet = {
    prices,
    get coins() { return wallet.coins; },
    get texture() { return wallet.texture; },
    equip(key) {
      refreshWallet();
      if (key !== "" && !(packs.includes(key) && wallet.owned.includes(key))) return false;
      wallet.texture = key;
      saveWallet();
      notify();
      return true;
    },
    owns: key => wallet.owned.includes(key),
    buy(key) {
      refreshWallet();
      if (!Object.hasOwn(prices, key) || wallet.owned.includes(key) || wallet.coins < prices[key]) return false;
      wallet.coins -= prices[key];
      wallet.owned.push(key);
      saveWallet();
      return true;
    },
    award() {
      refreshWallet();
      const amount = Math.random() < .5 ? 1 : 2;
      wallet.coins += amount;
      saveWallet();
      const toast = document.createElement("output");
      toast.style.cssText = "position:fixed;top:12%;left:50%;transform:translateX(-50%);padding:10px 18px;border:2px solid #ffce51;border-radius:24px;background:#11223b;color:#ffdf76;font:bold 18px sans-serif;z-index:2147483647;pointer-events:none;white-space:nowrap";
      toast.textContent = `+${amount} coin${amount === 1 ? "" : "s"} · ${wallet.coins} total`;
      (document.fullscreenElement || document.body).append(toast);
      setTimeout(() => toast.remove(), 2400);
    }
  };
  let settings = decode(params.get("display")) || normalize(saved);
  namedFlags.forEach(key => { settings[key] = params.has(key) ? params.get(key) === "1" : saved?.[key] === true; });
  function checkOwnership() {
    for (const key of namedFlags) if (prices[key] && !wallet.owned.includes(key)) settings[key] = false;
  }
  checkOwnership();
  try { localStorage.setItem(storageKey, JSON.stringify(settings)); } catch { /* File URLs still carry the settings. */ }
  const stylesheet = document.createElement("link");
  stylesheet.rel = "stylesheet"; stylesheet.href = new URL("display-settings.css?v=textures", scriptUrl).href; document.head.append(stylesheet);
  let filterReady = false;
  function installMonochromeFilter() {
    if (filterReady) return;
    // Keep the filter in this document: local-file browsers can reject external SVG filters.
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.id = "zapman-display-filters";
    svg.setAttribute("aria-hidden", "true"); svg.setAttribute("focusable", "false");
    svg.setAttribute("width", "0"); svg.setAttribute("height", "0");
    svg.style.cssText = "position:fixed;width:0;height:0;overflow:hidden;pointer-events:none";
    svg.innerHTML = `<defs><filter id="zapman-black-white" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer><feFuncR type="discrete" tableValues="0 1"/><feFuncG type="discrete" tableValues="0 1"/><feFuncB type="discrete" tableValues="0 1"/></feComponentTransfer>
    </filter></defs>`;
    document.body.append(svg);
    filterReady = true; document.documentElement.classList.add("zapman-filter-ready");
  }
  let activePack = "", textureImage;
  function apply() {
    const root = document.documentElement;
    const pack = settings.plainBackground || settings.colorBlind || settings.declutter ? "" : wallet.texture;
    for (const id of packs) root.classList.toggle("pack-" + id, pack === id);
    if (activePack !== pack) {
      activePack = pack;
      textureImage = null;
      if (pack) {
        textureImage = document.createElement("img");
        textureImage.src = new URL("assets/textures/" + pack + ".svg", scriptUrl).href;
      }
    }
    const classNames = { hugeFont: "zapman-huge-font", lexieFont: "zapman-lexie-font", colorBlind: "zapman-monochrome", declutter: "zapman-declutter", plainBackground: "zapman-plain-background" };
    Object.entries(classNames).forEach(([key, name]) => root.classList.toggle(name, settings[key]));
    const color = palettes[settings.scheme][1];
    const rgb = color.slice(1).match(/../g).map(channel => parseInt(channel, 16));
    const dark = rgb[0] * .299 + rgb[1] * .587 + rgb[2] * .114 < 135;
    const tint = rgb.map(channel => Math.round(channel + (255 - channel) * (dark ? .65 : .3))).map(channel => channel.toString(16).padStart(2, "0")).join("");
    root.style.setProperty("--zapman-picker-bg", color);
    root.style.setProperty("--zapman-picker-ink", "#000000");
    root.style.setProperty("--zapman-picker-accent", settings.scheme === 0 ? "#ff7a1a" : `#${tint}`);
    root.style.setProperty("--zapman-picker-accent-ink", "#000000");
    // An absolute same-document reference works even though the CSS lives in another file.
    root.style.setProperty("--zapman-monochrome-filter", `url("${new URL("#zapman-black-white", location.href).href}")`);
  }
  function encode() { return `${settings.scheme}.${toggles.map(key => Number(settings[key])).join("")}`; }
  function putSettings(url) {
    if (localFile) url.searchParams.set("wallet", JSON.stringify(wallet));
    url.searchParams.set("display", encode());
    namedFlags.forEach(key => url.searchParams.set(key, settings[key] ? "1" : "0"));
    return url;
  }
  function updateUrl() {
    const url = putSettings(new URL(location.href));
    try { history.replaceState({}, "", url.href); } catch { /* Some local-file browsers restrict history. */ }
  }
  function withSettings(href) {
    const url = putSettings(new URL(href, location.href)); return window.ZapmanEducation ? window.ZapmanEducation.withSettings(url.href) : url.href;
  }
  function notify() { apply(); window.dispatchEvent(new CustomEvent("zapman-display-change", { detail: { ...settings } })); }
  window.ZapmanDisplay = {
    palettes, get: () => ({ ...settings }),
    get texture() { return activePack; },
    paintTexture(ctx, x, y, width, height, opacity = .3) {
      if (!textureImage?.naturalWidth) return;
      ctx.save();
      ctx.globalAlpha *= opacity;
      ctx.fillStyle = ctx.createPattern(textureImage, "repeat");
      ctx.fillRect(x, y, width, height);
      ctx.restore();
    },
    set(key, value) {
      settings = normalize({ ...settings, [key]: value });
      checkOwnership();
      try { localStorage.setItem(storageKey, JSON.stringify(settings)); } catch { /* URL propagation still preserves settings across games. */ }
      updateUrl();
      notify();
    },
    withSettings,
  };
  window.addEventListener("storage", event => {
    if (event.key === walletKey) {
      const previous = wallet.texture;
      refreshWallet();
      if (wallet.texture !== previous) notify();
      window.dispatchEvent(new CustomEvent("zapman-wallet"));
      return;
    }
    if (event.key !== storageKey) return;
    try { settings = normalize(JSON.parse(event.newValue)); } catch { settings = { ...defaults }; }
    checkOwnership();
    updateUrl();
    notify();
  });
  // Preserve settings through existing in-game navigation and Cat Rescue version links.
  document.addEventListener("click", event => {
    const link = event.target.closest?.("a[href]");
    if (!link) return;
    const url = new URL(link.href, location.href);
    if (url.protocol === location.protocol && url.host === location.host && url.pathname.endsWith(".html")) link.href = withSettings(url.href);
  }, true);
  apply();
  if (document.body) installMonochromeFilter();
  else document.addEventListener("DOMContentLoaded", installMonochromeFilter, { once: true });
})();
