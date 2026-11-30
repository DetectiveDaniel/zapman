/* A dated December calendar, with a separate Day 1 early preview. */
(() => {
  'use strict';
  const surprises = window.ZapmanChristmas.features.map(({ icon, title, description }) => [icon, title, description]);
  let dialog, preview = false, opened = new Set(), calendarYear, opener;
  const openedByYear = new Map();

  function season() {
    const date = new Date();
    return { december: date.getMonth() === 11, day: date.getDate(), year: date.getFullYear() };
  }
  function doorAvailable(day, today = season()) {
    return today.year === calendarYear && (preview
      ? !today.december && day === 1
      : today.december && day <= today.day);
  }
  function readOpened(year) {
    if (openedByYear.has(year)) return openedByYear.get(year);
    try {
      const saved = JSON.parse(localStorage.getItem(`zapman-advent-${year}`));
      return new Set(Array.isArray(saved) ? saved.filter(day => Number.isInteger(day) && day >= 1 && day <= 24) : []);
    } catch { return new Set(); }
  }
  function mount(root = document) {
    const { december } = season();
    root.querySelectorAll('[data-advent-calendar]').forEach(button => {
      button.textContent = december ? 'Advent Calendar!' : 'Try Advent Calendar!';
      button.setAttribute('aria-haspopup', 'dialog');
      button.setAttribute('aria-controls', 'zapman-advent');
    });
  }
  function updateDoors() {
    const today = season();
    dialog.querySelectorAll('[data-advent-day]').forEach(button => {
      const day = Number(button.dataset.adventDay);
      const available = doorAvailable(day, today);
      const revealed = opened.has(day) && available;
      button.classList.toggle('is-open', revealed);
      button.classList.toggle('is-locked', !available);
      button.setAttribute('aria-disabled', String(!available));
      button.setAttribute('aria-label', `Day ${day}${revealed ? ', opened' : available ? ', open your surprise' : ', opens on ' + day + ' December'}`);
      const picture = revealed && window.ZapmanChristmas.picture(day);
      const symbol = picture ? `<img class="advent-reward-picture" src="${picture}" alt="">` : revealed ? surprises[day - 1][0] : available ? '✦' : '🔒';
      button.innerHTML = `<span class="advent-door-number">${day}</span><span class="advent-door-symbol" aria-hidden="true">${symbol}</span><span class="advent-door-note">${revealed ? 'Open again' : available ? 'Open me' : 'Not yet'}</span>`;
    });
    dialog.querySelector('#advent-count').textContent = `${[...opened].filter(day => doorAvailable(day, today)).length} / 24 doors opened${preview ? ' in preview' : ''}`;
  }
  function showMessage(title, message, symbol = '🎁', day = null) {
    dialog.querySelector('#advent-surprise-title').textContent = title;
    dialog.querySelector('#advent-surprise-copy').textContent = message;
    dialog.querySelector('#advent-surprise-symbol').textContent = symbol;
    const picture = day && window.ZapmanChristmas.picture(day);
    if (picture) dialog.querySelector('#advent-surprise-symbol').innerHTML = `<img class="advent-reward-picture" src="${picture}" alt="">`;
    dialog.querySelector('#advent-pack-settings').hidden = true;
  }
  function open(trigger, rebuild = false) {
    if (dialog?.open && !rebuild) return;
    const today = season();
    preview = !today.december;
    calendarYear = today.year;
    opened = preview ? new Set() : readOpened(calendarYear);
    if (!preview) openedByYear.set(calendarYear, opened);
    opener = trigger;
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.id = 'zapman-advent';
      dialog.setAttribute('aria-labelledby', 'advent-title');
      document.body.append(dialog);
      dialog.addEventListener('click', event => {
        if (event.target.closest('[data-advent-close]')) { dialog.close(); return; }
        if (event.target.closest('[data-advent-pack]')) { dialog.close(); window.ZapmanChristmas.showPanel(); return; }
        const button = event.target.closest('[data-advent-day]');
        if (!button) return;
        const day = Number(button.dataset.adventDay), now = season();
        // Check the actual date again: leaving the calendar open cannot unlock future doors.
        if (!doorAvailable(day, now)) {
          refresh();
          showMessage('A little patience!', `Door ${day} opens on ${day} December. Try an earlier door today.`, '🔒');
          return;
        }
        opened.add(day);
        if (!preview) {
          try { localStorage.setItem(`zapman-advent-${calendarYear}`, JSON.stringify([...opened])); }
          catch { /* Doors remain open for this visit if saving is unavailable. */ }
        }
        updateDoors();
        const [symbol, title, message] = surprises[day - 1];
        showMessage(title, message, symbol, day);
        const unlocked = window.ZapmanChristmas.unlock(day, { preview });
        dialog.querySelector('#advent-pack-settings').hidden = !unlocked;
      });
      dialog.addEventListener('close', () => opener?.focus());
    }
    dialog.innerHTML = `
      <div class="advent-topline"><span>ZAPMAN’S FESTIVE COUNTDOWN</span><button type="button" data-advent-close aria-label="Close Advent Calendar">Close</button></div>
      <header class="advent-header"><span class="advent-badge">${preview ? 'EARLY PREVIEW · DAY 1 ONLY' : 'DECEMBER ' + calendarYear}</span><h1 id="advent-title">Advent Calendar<span aria-hidden="true">!</span></h1><p>A little surprise, every day until Christmas Eve.</p><p class="advent-preview-note">${preview ? 'Try Day 1 now! The other doors unlock on their December dates. Preview progress stays separate.' : 'A new door unlocks each day. Earlier days stay available, and your opened doors are saved on this device.'}</p></header>
      <section class="advent-surprise" aria-live="polite" aria-atomic="true"><span id="advent-surprise-symbol" aria-hidden="true"></span><div><h2 id="advent-surprise-title"></h2><p id="advent-surprise-copy"></p><button id="advent-pack-settings" type="button" data-advent-pack hidden>Christmas Pack settings</button></div></section>
      <div class="advent-grid" role="group" aria-label="24 Advent Calendar doors">${surprises.map((_, i) => `<button type="button" class="advent-door" data-advent-day="${i + 1}"></button>`).join('')}</div>
      <footer class="advent-footer"><span id="advent-count"></span><span>1–24 DECEMBER · MADE FOR PLAY</span></footer>`;
    showMessage(preview ? 'Have a sneak peek!' : 'Your December adventure', preview ? 'Open Day 1 to try the Christmas Pack. Day 2 opens on 2 December, then one more door each day.' : 'Pick an unlocked door to add a new feature to your Christmas Pack.');
    updateDoors();
    if (!dialog.open) dialog.showModal();
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-advent-calendar]');
    if (button) open(button);
  });
  function refresh() {
    mount();
    if (!dialog?.open) return;
    const today = season();
    if (preview !== !today.december || calendarYear !== today.year) open(opener, true);
    else updateDoors();
  }
  window.addEventListener('focus', refresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  // Reveal the December label even when the picker stays open across midnight.
  setInterval(refresh, 60000);
  window.ZapmanAdvent = { mount };
})();
