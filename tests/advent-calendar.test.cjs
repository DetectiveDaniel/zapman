const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../advent-calendar.js'), 'utf8');
const { features } = require('../christmas-pack.js');

function setup(initialDate, stored = new Map(), storageBlocked = false) {
  let now = initialDate;
  const listeners = new Map(), nodes = new Map(), timers = [], rewards = [];
  function node(tag, dataset = {}) {
    const classes = new Set();
    return {
      tagName: tag, dataset, attrs: {}, textContent: '', open: false,
      classList: { toggle(name, on) { on ? classes.add(name) : classes.delete(name); }, contains(name) { return classes.has(name); } },
      children: [], events: {},
      append(child) { this.children.push(child); if (child.id) nodes.set('#' + child.id, child); },
      setAttribute(name, value) { this.attrs[name] = value; },
      addEventListener(type, callback) { this.events[type] = callback; },
      focus() { this.focused = true; },
      closest(selector) {
        if (selector === '[data-advent-calendar]' && this === trigger) return this;
        if (selector === '[data-advent-close]' && this.dataset.adventClose !== undefined) return this;
        if (selector === '[data-advent-day]' && this.dataset.adventDay) return this;
        return null;
      },
      querySelector(selector) { return nodes.get(selector); },
      querySelectorAll(selector) { return selector === '[data-advent-day]' ? this.children.filter(child => child.dataset.adventDay) : [trigger]; },
      set innerHTML(html) {
        this.markup = html;
        if (this.tagName !== 'dialog') return;
        this.children = [];
        for (const match of html.matchAll(/id="([^"]+)"/g)) nodes.set('#' + match[1], node('div'));
        for (const match of html.matchAll(/data-advent-day="(\d+)"/g)) this.children.push(node('button', { adventDay: match[1] }));
      },
      showModal() { this.open = true; },
      close() { this.open = false; this.events.close?.(); }
    };
  }
  const trigger = node('button');
  const document = {
    hidden: false, body: node('body'), createElement: node,
    querySelectorAll: () => [trigger],
    addEventListener: (type, callback) => listeners.set(type, callback)
  };
  const window = { addEventListener: (type, callback) => listeners.set(type, callback), ZapmanChristmas: {
    features, picture(day) { return features[day - 1].image || null; }, unlock(day, options) { rewards.push({ day, preview: options.preview }); return true; }, showPanel() {}
  } };
  class Clock extends Date { constructor(...args) { super(...(args.length ? args : [now])); } }
  vm.runInNewContext(source, {
    document, window, Date: Clock,
    localStorage: {
      getItem(key) { if (storageBlocked) throw Error('Blocked'); return stored.get(key) ?? null; },
      setItem(key, value) { if (storageBlocked) throw Error('Blocked'); stored.set(key, value); }
    },
    setInterval(callback) { timers.push(callback); }
  });
  window.ZapmanAdvent.mount();
  return {
    trigger, stored, nodes, rewards,
    setDate(value) { now = value; timers[0](); },
    get dialog() { return nodes.get('#zapman-advent'); },
    open() { listeners.get('click')({ target: trigger }); },
    day(number) { return this.dialog.children.find(child => Number(child.dataset.adventDay) === number); },
    choose(number) { this.dialog.events.click({ target: this.day(number) }); },
    close() { this.dialog.events.click({ target: node('button', { adventClose: '' }) }); },
    copy() { return nodes.get('#advent-surprise-copy').textContent; }
  };
}

let app = setup('2026-11-27T12:00:00');
assert.equal(app.trigger.textContent, 'Try Advent Calendar!');
app.open();
assert(app.dialog.open); assert.equal(app.dialog.children.length, 24);
app.choose(1); assert(app.day(1).classList.contains('is-open'));
for (let day = 2; day <= 24; day++) {
  assert.equal(app.day(day).attrs['aria-disabled'], 'true');
  app.choose(day); assert(!app.day(day).classList.contains('is-open'));
  assert(app.copy().includes(`${day} December`));
}
assert.equal(app.rewards.length, 1); assert(app.rewards[0].preview);
assert.equal(app.stored.size, 0, 'Day 1 preview never saves December progress.');
app.close(); assert(app.trigger.focused, 'Closing returns keyboard focus to the launcher.');
app.open(); assert(!app.day(24).classList.contains('is-open'), 'Reopening preview starts fresh.');
app.choose(1);
app.setDate('2026-12-01T00:00:01');
assert.equal(app.trigger.textContent, 'Advent Calendar!', 'The button switches automatically at the December boundary.');
assert(!app.day(1).classList.contains('is-open'), 'An open preview switches to separate live December progress.');
assert.equal(app.day(1).attrs['aria-disabled'], 'false');
assert.equal(app.day(2).attrs['aria-disabled'], 'true');
app.choose(24); assert(!app.day(24).classList.contains('is-open')); assert(app.copy().includes('24 December'));
assert.equal(app.rewards.length, 2, 'A locked door cannot grant a feature, even across the preview boundary.');
app.choose(1); assert.deepEqual(JSON.parse(app.stored.get('zapman-advent-2026')), [1]);
app.setDate('2026-12-02T00:00:01');
assert.equal(app.day(1).attrs['aria-disabled'], 'false', 'Earlier doors stay available.');
assert.equal(app.day(2).attrs['aria-disabled'], 'false', 'Day 2 unlocks at the next midnight without reopening.');
assert.equal(app.day(3).attrs['aria-disabled'], 'true');
app.choose(2); assert(app.day(2).classList.contains('is-open'));
app.close(); app.open(); assert(app.day(1).classList.contains('is-open'));
const saved = app.stored;
app = setup('2026-12-03T12:00:00', saved); app.open();
assert(app.day(1).classList.contains('is-open'), 'Real calendar progress survives reload.');
app.choose(2); app.choose(3); assert.equal(app.day(4).attrs['aria-disabled'], 'true');
app.setDate('2026-12-24T12:00:00'); assert.equal(app.day(24).attrs['aria-disabled'], 'false');
app.choose(24); assert(app.copy().includes('Merry Christmas'));
app.setDate('2027-01-01T00:00:01'); app.choose(4);
assert(!app.day(4).classList.contains('is-open'), 'An old live calendar cannot open doors after the season.');
app.close(); app = setup('2027-12-01T12:00:00', saved); app.open();
assert(!app.day(1).classList.contains('is-open'), 'Each year starts with its own progress.');
app = setup('2026-12-05T12:00:00', new Map([['zapman-advent-2026', '{broken']])); app.open(); app.choose(5);
assert(app.day(5).classList.contains('is-open'), 'Corrupt saved data does not stop the calendar.');
app = setup('2026-12-05T12:00:00', new Map(), true); app.open(); app.choose(5); app.close(); app.open();
assert(app.day(5).classList.contains('is-open'), 'Blocked storage retains progress for the current visit.');
app = setup('2026-12-01T12:00:00'); app.open();
for (let today = 1; today <= 24; today++) {
  app.setDate(`2026-12-${String(today).padStart(2, '0')}T00:00:01`);
  for (let day = 1; day <= 24; day++) assert.equal(app.day(day).attrs['aria-disabled'], String(day > today));
  app.choose(today); assert(app.day(today).classList.contains('is-open')); assert(app.copy().length > 20);
}
assert.deepEqual(app.rewards.map(reward => reward.day), Array.from({ length:24 }, (_, i) => i + 1));
app = setup('2026-12-01T12:00:00', new Map([['zapman-advent-2026','[1,2,24]']])); app.open();
assert(!app.day(2).classList.contains('is-open'), 'Saved future doors still stay locked.');
assert.equal(app.nodes.get('#advent-count').textContent, '1 / 24 doors opened');
console.log('Passed Day 1 preview, all 24 daily unlocks, preview isolation, open-calendar midnight switch, future saved-door locks, catch-up, saving/reload, year rollover, corrupt/blocked storage and focus return.');
