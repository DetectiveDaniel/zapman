/* Shared seasonal extras. Game rules and display/accessibility preferences stay separate. */
(function (host) {
  'use strict';
  const features = [
    ['🎁', 'Christmas Pack', 'A festive website theme and eight presents to find. Look for the big, glowing gift buttons marked Collect!'],
    ['🎄', 'Christmas trees', 'Christmas trees now decorate the website. Your winter forest has arrived!'],
    ['🎨', 'Calendar makeovers', 'Choose Classic, Frost, Candy Cane, Gingerbread or Midnight in Christmas Pack settings.'],
    ['❄', 'Falling snow', 'Gentle snowflakes drift across the website. You can switch them off in Christmas Pack settings.'],
    ['💡', 'Fairy lights', 'A string of colourful Christmas lights brightens the top of the website.'],
    ['☃', 'Snowman friends', 'Friendly snowmen have arrived to keep you company.'],
    ['🎀', 'Gift-wrapped games', 'Your game cards now have festive ribbons, like little presents.'],
    ['⭐', 'Festive pointer', 'Your mouse pointer gets a Christmas star makeover.'],
    ['🍪', 'Christmas cookies', 'Chocolate chip cookies join your Christmas decorations. A sweet festive treat!'],
    ['🏔', 'Snowy rooftops', 'Soft snow settles on top of the game cards.'],
    ['🌌', 'Northern lights', 'An aurora colours the game picker’s winter sky.'],
    ['🎅', 'Santa hats', 'Santa hats appear on the game cards. Ho ho ho!'],
    ['🔮', 'Shake a snow globe', 'A snow globe appears beside Christmas Pack settings. Tap it to make it snow!'],
    ['🖌', 'Website colour packs', 'Pick Evergreen, Frost Blue or Candy Pink for your Christmas website theme.'],
    ['✨', 'Twinkling stars', 'Little stars sparkle in your festive sky.'],
    ['🍬', 'Candy cane frames', 'Red and white candy cane stripes frame your game cards.'],
    ['🐦', 'Winter robins', 'Red-breasted robins perch among the Christmas decorations.'],
    ['🦌', 'Reindeer friends', 'A small reindeer herd joins your winter scene.'],
    ['📝', 'Christmas wish list', 'Write your own Christmas wish list in Christmas Pack settings. It saves on this device.'],
    ['🛷', 'Santa’s sleigh', 'Watch for a sleigh gliding across the website’s winter sky.'],
    ['🔥', 'Cosy campfire', 'A glowing pixel-art campfire with logs, embers and bright flames warms up your winter scene.'],
    ['🎉', 'Present celebrations', 'Find a present or tap Celebrate in Christmas Pack settings for a burst of festive confetti.'],
    ['🌟', 'Golden game stars', 'Golden stars brighten the game cards for the last days before Christmas.'],
    ['💌', 'Your Christmas greeting', 'Write a greeting in Christmas Pack settings and put it above your game collection. Merry Christmas!']
  ].map(([icon, title, description], i) => ({ day: i + 1, icon, title, description }));
  const pictures = {
    2: ['christmas-tree-pixel.png', 'A snowy pixel-art Christmas tree with lights'],
    6: ['snowman-pixel.png', 'A smiling pixel-art snowman'],
    9: ['cookie-pixel.png', 'A pixel-art chocolate chip cookie'],
    18: ['reindeer-pixel.png', 'A pixel-art reindeer'],
    21: ['campfire-pixel.png', 'A pixel-art campfire with logs and glowing embers']
  };
  features.forEach(feature => {
    const picture = pictures[feature.day];
    if (picture) { feature.image = 'assets/christmas/' + picture[0]; feature.imageAlt = picture[1]; }
  });
  const gifts = [
    ['picker-city', 'browny-city', 'picker'], ['picker-cycle', 'bye-cycle', 'picker'], ['picker-tnt', 'tnt-parkour', 'picker'],
    ['game-zapman', 'zapman', 'game'], ['game-city', 'browny-city', 'game'], ['game-cycle', 'bye-cycle', 'game'],
    ['game-tnt', 'tnt-parkour', 'game'], ['game-billies', 'silly-billies', 'game']
  ];
  const makeovers = ['classic', 'frost', 'candy', 'gingerbread', 'midnight'];
  const palettes = ['evergreen', 'frost', 'candy'];
  const fresh = year => ({ year, unlocked: [], disabled: [], found: [], makeover: 'classic', palette: 'evergreen', wishes: '', greeting: '', goldenEnabled: true, rewardCelebrated: false });
  const days = values => [...new Set(Array.isArray(values) ? values.filter(n => Number.isInteger(n) && n >= 1 && n <= 24) : [])];
  function sanitize(value, year) {
    const data = value && value.year === year ? value : fresh(year);
    return {
      year, unlocked: days(data.unlocked), disabled: days(data.disabled),
      found: [...new Set(Array.isArray(data.found) ? data.found.filter(id => gifts.some(g => g[0] === id)) : [])],
      makeover: makeovers.includes(data.makeover) ? data.makeover : 'classic',
      palette: palettes.includes(data.palette) ? data.palette : 'evergreen',
      wishes: typeof data.wishes === 'string' ? data.wishes.slice(0, 500) : '',
      greeting: typeof data.greeting === 'string' ? data.greeting.slice(0, 100) : '',
      goldenEnabled: data.goldenEnabled !== false,
      rewardCelebrated: data.rewardCelebrated === true
    };
  }
  function activeDays(state, date, previewYear) {
    const live = date.getMonth() === 11 && date.getFullYear() === state.year;
    const trial = date.getMonth() < 11 && date.getFullYear() === previewYear && state.year === previewYear;
    if ((!live && !trial) || !state.unlocked.includes(1) || state.disabled.includes(1)) return [];
    return state.unlocked.filter(day => day <= (trial ? 1 : date.getDate()) && !state.disabled.includes(day));
  }
  function grant(state, day) {
    if (!Number.isInteger(day) || day < 1 || day > 24) return false;
    // Later doors include the base pack so an unlocked decoration is always usable.
    state.unlocked = [...new Set([...state.unlocked, 1, day])];
    return true;
  }
  function collect(state, id) {
    if (!gifts.some(g => g[0] === id) || state.found.includes(id)) return false;
    state.found.push(id); return true;
  }
  function hasReward(state) {
    return Array.isArray(state.found) && gifts.every(([id]) => state.found.includes(id));
  }
  // These same state rules are exercised by the offline date-boundary tests.
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { features, gifts, fresh, sanitize, activeDays, grant, collect, hasReward }; return;
  }
  if (host.ZapmanChristmas) return;
  const scriptUrl = document.currentScript.src;
  const sheet = document.createElement('link'); sheet.rel = 'stylesheet'; sheet.href = new URL('christmas-pack.css?v=golden-reward-7', scriptUrl).href; document.head.append(sheet);
  function picture(day) {
    const feature = features[day - 1];
    return feature?.image ? new URL(feature.image, scriptUrl).href : null;
  }
  function featureArt(feature) {
    return feature.image ? `<img class="christmas-feature-picture" src="${picture(feature.day)}" alt="">` : feature.icon;
  }
  const page = new URL(location.href), rootPage = new URL('.', scriptUrl).pathname === new URL('.', location.href).pathname;
  let state, previewYear = null, panel, layer, badge, toast, globe, greeting, welcome, rewardDialog, active = [], drawing = '', expiryTimer, toastTimer;
  const welcomeSeen = new Set();
  const now = () => new Date();
  function read(storage, key) { try { return JSON.parse(host[storage].getItem(key)); } catch { return null; } }
  function load() {
    const date = now(), year = date.getFullYear();
    previewYear = date.getMonth() < 11 && Number(new URL(location.href).searchParams.get('christmasPreview')) === year ? year : null;
    state = sanitize(read(previewYear ? 'sessionStorage' : 'localStorage', previewYear ? `zapman-christmas-preview-${year}` : `zapman-christmas-${year}`), year);
    if (previewYear && !state.unlocked.length) grant(state, 1);
    // Day 1 opened before this update also grants its new reward.
    const advent = read('localStorage', `zapman-advent-${year}`);
    if (!previewYear && date.getMonth() === 11 && Array.isArray(advent) && advent.includes(1)) grant(state, 1);
  }
  function save() {
    try { (previewYear ? sessionStorage : localStorage).setItem(previewYear ? `zapman-christmas-preview-${state.year}` : `zapman-christmas-${state.year}`, JSON.stringify(state)); }
    catch { /* In-memory progress still works for this visit. */ }
  }
  function withSettings(href) {
    const url = new URL(href, location.href);
    if (previewYear === now().getFullYear() && now().getMonth() < 11) url.searchParams.set('christmasPreview', String(previewYear));
    else url.searchParams.delete('christmasPreview');
    return url.href;
  }
  function showWelcome() {
    if (!rootPage) return;
    const date = now(), year = date.getFullYear();
    const live = date.getMonth() === 11;
    if (!live && !(previewYear === year && state.unlocked.includes(1))) return;
    const key = `zapman-christmas-welcome-${live ? 'live' : 'preview'}-${year}`;
    const storage = live ? 'localStorage' : 'sessionStorage';
    if (welcomeSeen.has(key) || read(storage, key) === true || document.querySelector('dialog[open]')) return;
    welcomeSeen.add(key);
    try { host[storage].setItem(key, 'true'); } catch { /* Once per visit when storage is blocked. */ }
    if (!welcome) {
      welcome = document.createElement('dialog'); welcome.id = 'christmas-welcome';
      welcome.setAttribute('aria-labelledby', 'christmas-welcome-title');
      welcome.innerHTML = `<img src="${picture(2)}" alt="" class="christmas-welcome-tree"><h1 id="christmas-welcome-title">Christmas is here!</h1><p>Open the Advent Calendar for festive extras and presents to find.</p><button type="button" autofocus>Let’s play!</button>`;
      welcome.addEventListener('click', event => { if (event.target.closest('button')) welcome.close(); });
      document.body.append(welcome);
    }
    welcome.showModal();
  }
  function showReward() {
    // Celebrate immediately with confetti in games; show this dialog on the picker
    // so an unpaused game cannot hurt the player behind a modal.
    if (!rootPage || !active.includes(1) || !hasReward(state) || state.rewardCelebrated || document.querySelector('dialog[open]')) return;
    state.rewardCelebrated = true; save();
    if (!rewardDialog) {
      rewardDialog = document.createElement('dialog'); rewardDialog.id = 'christmas-reward';
      rewardDialog.setAttribute('aria-labelledby', 'christmas-reward-title');
      rewardDialog.innerHTML = '<span class="christmas-reward-trophy" aria-hidden="true">🏆</span><p class="christmas-reward-eyebrow">8 OUT OF 8 PRESENTS FOUND</p><h1 id="christmas-reward-title">Golden Christmas unlocked!</h1><p>You found every present! Your special reward is an exclusive golden website and calendar theme, plus the <strong>Present Champion</strong> badge.</p><p>Choose your golden theme in Christmas Pack settings. Enjoy it until 1 January!</p><button type="button" autofocus>Brilliant!</button>';
      rewardDialog.addEventListener('click', event => { if (event.target.closest('button')) rewardDialog.close(); });
      rewardDialog.addEventListener('close', () => badge.focus());
      document.body.append(rewardDialog);
    }
    rewardDialog.showModal(); burst(true);
  }
  function showPendingMessages() { showReward(); showWelcome(); }
  function announce(message) {
    toast.textContent = message; toast.hidden = false; clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 5000);
  }
  function burst(reward = false) {
    if ((!reward && !active.includes(22)) || host.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const confetti = document.createElement('div'); confetti.className = 'christmas-confetti'; confetti.setAttribute('aria-hidden', 'true');
    confetti.innerHTML = Array.from({ length: 24 }, (_, i) => `<i style="--i:${i}"></i>`).join(''); document.body.append(confetti);
    setTimeout(() => confetti.remove(), 1800);
  }
  function removeGifts() { document.querySelectorAll('[data-christmas-gift]').forEach(node => node.remove()); }
  function mount() {
    if (!state) return;
    removeGifts();
    if (!active.includes(1)) return;
    const heading = rootPage && document.querySelector('.picker-library-head');
    if (heading) heading.parentElement.insertBefore(greeting, heading);
    for (const [id, folder, type] of gifts) {
      if (state.found.includes(id)) continue;
      let hostNode, card;
      if (type === 'picker' && rootPage) {
        card = document.querySelector(`.picker-card[data-game-folder="${folder}"]`);
        if (!card || card.hidden) continue;
        hostNode = card.parentElement;
      } else if (type === 'game' && !rootPage && location.pathname.includes(`/games/${folder}/`)) hostNode = document.body;
      if (!hostNode) continue;
      const present = document.createElement('button'); present.type = 'button'; present.className = 'christmas-hidden-gift'; present.dataset.christmasGift = id;
      present.setAttribute('aria-label', 'Collect Christmas present'); present.title = 'You found a present! Tap to collect it.';
      present.innerHTML = '<span class="christmas-gift-icon" aria-hidden="true">🎁</span><span class="christmas-gift-label">Collect!</span>';
      if (card) {
        present.classList.add('is-picker-gift');
        const box = card.getBoundingClientRect(), parent = hostNode.getBoundingClientRect();
        present.style.left = `${box.right - parent.left - 72}px`; present.style.top = `${box.top - parent.top + 7}px`;
      } else present.style.setProperty('--present-top', `${150 + gifts.findIndex(g => g[0] === id) * 18}px`);
      for (const event of ['pointerdown', 'pointerup']) present.addEventListener(event, e => e.stopPropagation());
      present.addEventListener('click', event => {
        event.preventDefault(); event.stopPropagation();
        if (!activeDays(state, now(), previewYear).includes(1)) { refresh(); return; }
        if (!collect(state, id)) return;
        save(); refresh();
        if (hasReward(state)) {
          announce('All 8 presents found! Golden Christmas and your Present Champion badge are unlocked!'); burst(true);
        } else { announce(`You found a present! ${state.found.length} of ${gifts.length}${previewYear ? ' in preview' : ''}.`); burst(); }
      });
      hostNode.append(present);
    }
  }
  function badgeLabel() {
    const champion = hasReward(state);
    badge.textContent = `🎄 ${previewYear ? 'Preview · ' : ''}${champion ? '🏆 Present Champion' : 'Christmas Pack'} · 🎁 ${state.found.length}/${gifts.length}`;
    badge.classList.toggle('is-champion', champion);
    badge.setAttribute('aria-label', `Open Christmas Pack settings. ${champion ? 'Present Champion. ' : ''}${state.found.length} of ${gifts.length} presents found.`);
  }
  function drawDecorations() {
    const signature = active.join(',');
    if (drawing === signature) return;
    drawing = signature;
    const ornaments = [[2, 'trees', '🎄 🎄'], [6, 'snowmen', '☃'], [9, 'cookies', '🍪'], [17, 'robins', '🐦'], [18, 'reindeer', '🦌 🦌'], [20, 'sleigh', '🦌 🛷'], [21, 'fireplace', '🔥']];
    layer.innerHTML = ornaments.filter(([day]) => active.includes(day)).map(([day, name, symbol]) => {
      const content = picture(day) ? `<img src="${picture(day)}" alt="">`.repeat(day === 2 || day === 18 ? 2 : 1) : symbol;
      return `<span class="christmas-${name}">${content}</span>`;
    }).join('')
      + (active.includes(4) ? Array.from({ length: 18 }, (_, i) => `<i class="christmas-snow" style="--i:${i}">❄</i>`).join('') : '')
      + (active.includes(5) ? '<div class="christmas-lights">' + Array.from({ length: 18 }, (_, i) => `<i style="--i:${i}"></i>`).join('') + '</div>' : '')
      + (active.includes(15) ? '<span class="christmas-stars">✦　　✧　　　✦　　　✧　　　✦</span>' : '');
  }
  function refresh() {
    if (!state || state.year !== now().getFullYear() || (previewYear && now().getMonth() === 11)) load();
    if (now().getMonth() === 11 || previewYear !== now().getFullYear()) previewYear = null;
    active = activeDays(state, now(), previewYear);
    document.body.classList.toggle('christmas-pack', active.includes(1));
    document.body.classList.toggle('christmas-golden', active.includes(1) && hasReward(state) && state.goldenEnabled);
    features.forEach(({ day }) => document.body.classList.toggle(`christmas-day-${day}`, active.includes(day)));
    document.body.dataset.christmasPalette = active.includes(14) ? state.palette : 'evergreen';
    document.body.dataset.christmasMakeover = active.includes(3) ? state.makeover : 'classic';
    const available = now().getMonth() === 11 || previewYear === now().getFullYear();
    badge.hidden = !available || !state.unlocked.includes(1); globe.hidden = !active.includes(13); layer.hidden = !active.length;
    greeting.hidden = !active.includes(24) || !rootPage;
    greeting.textContent = state.greeting || 'Merry Christmas from Zapman!';
    badgeLabel(); drawDecorations(); mount();
    if (!available) {
      if (panel?.open) panel.close(); toast.hidden = true;
      if (welcome?.open) welcome.close();
      if (rewardDialog?.open) rewardDialog.close();
      document.querySelectorAll('.christmas-confetti').forEach(node => node.remove());
    }
    // Expire at midnight, including pages left open on New Year’s Eve.
    clearTimeout(expiryTimer);
    const date = now(), midnight = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
    expiryTimer = setTimeout(refresh, Math.max(1, midnight - date));
    setTimeout(showPendingMessages, 0);
  }
  function unlock(day, options = {}) {
    const date = now();
    if (!Number.isInteger(day) || day < 1 || day > 24) return false;
    if (options.preview && date.getMonth() < 11) {
      if (day !== 1) return false;
      if (!previewYear) {
        previewYear = date.getFullYear();
        state = sanitize(read('sessionStorage', `zapman-christmas-preview-${previewYear}`), previewYear);
      }
      const url = new URL(location.href); url.searchParams.set('christmasPreview', String(previewYear));
      try { history.replaceState({}, '', url.href); } catch { /* The current page still previews the pack. */ }
    } else if (date.getMonth() !== 11 || day > date.getDate()) return false;
    else if (previewYear || state.year !== date.getFullYear()) { previewYear = null; load(); }
    grant(state, day); save(); refresh();
    announce(`${features[day - 1].title} unlocked${previewYear ? ' in preview' : ''}! Use the Christmas Pack button to choose your extras.`); burst();
    return true;
  }
  function isUnlocked(day) {
    const date = now();
    const limit = date.getMonth() === 11 ? date.getDate() : previewYear === date.getFullYear() ? 1 : 0;
    return day <= limit && state.unlocked.includes(day);
  }
  function showPanel() {
    if (!panel) {
      panel = document.createElement('dialog'); panel.id = 'christmas-pack-panel'; panel.setAttribute('aria-labelledby', 'christmas-pack-title'); document.body.append(panel);
      panel.addEventListener('click', event => {
        if (event.target.closest('[data-christmas-close]')) panel.close();
        if (event.target.closest('[data-christmas-celebrate]')) burst();
        if (event.target.closest('[data-christmas-reward-celebrate]') && hasReward(state)) burst(true);
        if (event.target.closest('[data-christmas-exit-preview]')) {
          previewYear = null; const url = new URL(location.href); url.searchParams.delete('christmasPreview');
          try { history.replaceState({}, '', url.href); } catch { /* No persistent December progress was changed. */ }
          load(); panel.close(); refresh();
        }
      });
      panel.addEventListener('change', event => {
        const target = event.target;
        if (target.dataset.christmasToggle) {
          const day = Number(target.dataset.christmasToggle);
          if (!isUnlocked(day)) return;
          state.disabled = target.checked ? state.disabled.filter(n => n !== day) : [...new Set([...state.disabled, day])];
        }
        if (target.id === 'christmas-makeover' && active.includes(3) && makeovers.includes(target.value)) state.makeover = target.value;
        if (target.id === 'christmas-palette' && active.includes(14) && palettes.includes(target.value)) state.palette = target.value;
        if (target.id === 'christmas-golden-toggle' && hasReward(state)) state.goldenEnabled = target.checked;
        save(); refresh();
      });
      panel.addEventListener('input', event => {
        if (event.target.id === 'christmas-wishes' && active.includes(19)) state.wishes = event.target.value.slice(0, 500);
        if (event.target.id === 'christmas-greeting' && active.includes(24)) state.greeting = event.target.value.slice(0, 100);
        save(); greeting.textContent = state.greeting || 'Merry Christmas from Zapman!';
      });
      panel.addEventListener('close', () => badge.focus());
    }
    refresh();
    panel.innerHTML = `<div class="christmas-panel-top"><span>${previewYear ? 'EARLY PREVIEW' : 'DECEMBER ' + state.year}</span><button type="button" data-christmas-close>Close</button></div>
      <h1 id="christmas-pack-title">Your Christmas Pack</h1><p>Open Advent Calendar doors to add more features. Everything ends on 1 January${previewYear ? '. Preview progress is separate from December' : ''}.</p>
      <section class="christmas-hunt"><h2>🎁 Present hunt · ${state.found.length}/${gifts.length}</h2><p>Find three glowing gifts on the Browny City, Bye!cycle and TNT Parkour cards in the game picker. Five more are near the right-hand edge inside Zapman, Browny City, Bye!cycle, TNT Parkour and Silly Billies.</p><p>${state.found.length === gifts.length ? 'You found every present! Merry Christmas, brilliant explorer!' : 'Look for a large gift marked Collect! Tap it to collect it. Each one counts once.'}</p></section>
      <section class="christmas-bonus"><h2>${hasReward(state) ? '🏆 Present Champion reward' : '🔒 Special Christmas reward'}</h2>${hasReward(state) ? `<p>Golden Christmas is yours! Enjoy an exclusive golden website and calendar makeover, plus your champion badge, until 1 January.</p><label><input id="christmas-golden-toggle" type="checkbox" ${state.goldenEnabled ? 'checked' : ''}> Use my Golden Christmas theme</label><button type="button" data-christmas-reward-celebrate>Celebrate my reward!</button>` : '<p>Collect all eight presents to unlock Golden Christmas: a special golden theme and the Present Champion badge.</p>'}</section>

      ${active.includes(3) ? '<label class="christmas-choice">Calendar makeover<select id="christmas-makeover"><option value="classic">Classic Christmas</option><option value="frost">Frost</option><option value="candy">Candy Cane</option><option value="gingerbread">Gingerbread</option><option value="midnight">Midnight</option></select></label>' : ''}
      ${active.includes(14) ? '<label class="christmas-choice">Website colours<select id="christmas-palette"><option value="evergreen">Evergreen</option><option value="frost">Frost Blue</option><option value="candy">Candy Pink</option></select></label>' : ''}
      ${active.includes(19) ? '<label class="christmas-choice">My wish list<textarea id="christmas-wishes" maxlength="500" rows="4" placeholder="Write your Christmas wishes here…"></textarea></label>' : ''}
      ${active.includes(24) ? '<label class="christmas-choice">My Christmas greeting<input id="christmas-greeting" maxlength="100" placeholder="Merry Christmas from Zapman!"></label>' : ''}
      <div class="christmas-feature-list">${features.map(feature => `<label class="christmas-feature ${isUnlocked(feature.day) ? '' : 'is-locked'}"><input type="checkbox" data-christmas-toggle="${feature.day}" ${isUnlocked(feature.day) ? '' : 'disabled'} ${isUnlocked(feature.day) && !state.disabled.includes(feature.day) ? 'checked' : ''}><span>${featureArt(feature)} ${feature.title}</span><small>${isUnlocked(feature.day) ? 'Unlocked' : 'Open door ' + feature.day}</small></label>`).join('')}</div>
      ${active.includes(22) ? '<button type="button" data-christmas-celebrate>Celebrate!</button>' : ''}
      ${previewYear ? '<button type="button" data-christmas-exit-preview>End Christmas preview</button>' : ''}`;
    for (const [id, value] of [['christmas-makeover', state.makeover], ['christmas-palette', state.palette], ['christmas-wishes', state.wishes], ['christmas-greeting', state.greeting]]) {
      const field = panel.querySelector('#' + id); if (field) field.value = value;
    }
    panel.showModal();
  }
  layer = document.createElement('div'); layer.id = 'christmas-decorations'; layer.setAttribute('aria-hidden', 'true');
  badge = document.createElement('button'); badge.type = 'button'; badge.id = 'christmas-pack-button'; badge.setAttribute('aria-haspopup', 'dialog'); badge.addEventListener('click', showPanel);
  toast = document.createElement('p'); toast.id = 'christmas-toast'; toast.hidden = true; toast.setAttribute('role', 'status');
  globe = document.createElement('button'); globe.type = 'button'; globe.id = 'christmas-snowglobe'; globe.innerHTML = '<span class="christmas-globe-glass" aria-hidden="true">🌲<i>❄</i><i>❄</i></span>'; globe.setAttribute('aria-label', 'Shake the Christmas snow globe');
  globe.addEventListener('click', () => { globe.classList.remove('is-shaking'); void globe.offsetWidth; globe.classList.add('is-shaking'); announce('You shook the snow globe! ❄ ❄ ❄'); });
  greeting = document.createElement('p'); greeting.id = 'christmas-greeting-banner';
  document.body.append(layer, badge, toast, globe, greeting);
  load(); refresh();
  host.addEventListener('focus', refresh); host.addEventListener('resize', mount);
  host.addEventListener('storage', event => { if (event.key?.startsWith('zapman-christmas-')) { load(); refresh(); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  // Queue the welcome after a calendar/settings dialog closes, never over it.
  document.addEventListener('close', () => setTimeout(showPendingMessages, 0), true);
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]'); if (!link) return;
    const url = new URL(link.href, location.href);
    if (url.protocol === location.protocol && url.host === location.host) link.href = withSettings(url.href);
  }, true);
  host.ZapmanChristmas = { features, picture, unlock, mount, withSettings, showPanel };
})(typeof window === 'undefined' ? null : window);
