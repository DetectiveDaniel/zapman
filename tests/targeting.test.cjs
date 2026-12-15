const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');

const document = {
  currentScript: { src: 'file:///zapman/display-settings.js' },
  createElement: () => ({}), documentElement: { classList: { toggle() {} }, style: { setProperty() {} } },
  head: { append() {} }, addEventListener() {},
};
const settingsWindow = { addEventListener() {}, dispatchEvent() {} };
const location = new URL('file:///zapman/index.html?display=14.100000');
const settingsContext = vm.createContext({ document, window: settingsWindow, URL, location,
  localStorage: { getItem() { throw Error('Blocked'); }, setItem() { throw Error('Blocked'); } },
  history: { replaceState(_, __, url) { location.href = url; } }, CustomEvent: class {},
});
vm.runInContext(source('display-settings.js'), settingsContext);
const settings = settingsWindow.ZapmanDisplay;
assert.equal(settings.get().targeting, false);
assert.equal(settings.get().invincibility, false);
assert.equal(settings.get().oneHitKills, false);
settings.set('targeting', true);
settings.set('invincibility', true);
settings.set('oneHitKills', true);
const gameUrl = new URL(settings.withSettings('games/snake-clash/index.html'));
assert.equal(gameUrl.searchParams.get('display'), '14.100000');
assert.equal(gameUrl.searchParams.get('targeting'), '1');
delete settingsWindow.ZapmanDisplay;
location.href = gameUrl.href;
vm.runInContext(source('display-settings.js'), settingsContext);
assert(settingsWindow.ZapmanDisplay.get().targeting, 'Targeting travels to the game even without local storage.');
assert(settingsWindow.ZapmanDisplay.get().invincibility);
assert(settingsWindow.ZapmanDisplay.get().oneHitKills);

const elements = new Map();
const ctx = new Proxy({}, { get: (target, key) => target[key] ?? (() => {}) });
function element(id) {
  if (!elements.has(id)) elements.set(id, {
    style: {}, listeners: {}, classList: { add() {}, remove() {} }, getContext: () => ctx,
    getBoundingClientRect: () => ({ left: 30, top: 20, width: 1280, height: 720 }),
    addEventListener(type, fn) { this.listeners[type] = fn; },
  });
  return elements.get(id);
}
let enabled = false;
const cheats = { invincibility: false, oneHitKills: false };
const snakeWindow = { addEventListener() {}, ZapmanDisplay: { get: () => ({ targeting: enabled, ...cheats }) } };
const snakeWorld = vm.createContext({ document: { querySelector: element }, window: snakeWindow,
  requestAnimationFrame() {}, performance: { now: () => 1000 }, setTimeout() {},
});
vm.runInContext(`${source('games/snake-clash/game.js')}
  globalThis.setup = () => {
    startGame();
    const head = player.points[0];
    // A close decoy must be ignored while pursuing the selected rival.
    rivals = [makeSnake({x:head.x+29,y:head.y,angle:Math.PI,length:6}),
      makeSnake({x:head.x+95,y:head.y+95,angle:0,length:4})];
    return { player, rivals, worldToScreen, steerPlayer, checkBites, checkRivalBites,
      transformPlayer, startNextDragonLevel, update, get selected() { return selectedRival; } };
  };`, snakeWorld);
const snake = snakeWorld.setup();
const [decoy, selected] = snake.rivals;
const click = point => {
  const {x, y} = snake.worldToScreen(point);
  element('#game').listeners.pointerdown({ clientX: x + 30, clientY: y + 20, button: 0 });
};
click(selected.points[1]);
assert.equal(snake.selected, selected, 'Clicking a body segment selects its snake.');
snake.steerPlayer(.02);
const manualAngle = snake.player.targetAngle;
enabled = true;
snake.steerPlayer(.02);
assert.notEqual(snake.player.targetAngle, manualAngle, 'Auto targeting pursues the closest segment as the snake moves.');
snake.checkBites();
assert.equal(decoy.points.length, 6);
for (let i = 0; i < 180 && !selected.dead; i++) snake.update(.02);
assert(selected.dead, 'The selected rival is chased and bitten automatically.');
assert.equal(snake.selected, null);

snake.transformPlayer();
const size = snake.player.radius;
for (let level = 2; level <= 5; level++) snake.startNextDragonLevel();
assert(!snake.player.royal);
snake.startNextDragonLevel();
assert(snake.player.royal && snake.player.radius > size && snake.player.spacing > 27);
snake.startNextDragonLevel();
assert(snake.player.royal, 'The new form persists into later levels.');
assert(!snakeWorld.setup().player.royal, 'A fresh run starts without the crown.');
const assisted = snakeWorld.setup();
assisted.transformPlayer();
assisted.player.invulnerable = 0;
cheats.invincibility = true;
const armour = assisted.player.points.length;
assisted.checkRivalBites();
assert.equal(assisted.player.points.length, armour, 'Invincibility preserves dragon armour.');
cheats.invincibility = false;
assisted.checkRivalBites();
assert.equal(assisted.player.points.length, armour - 1, 'Turning the cheat off restores rival damage.');
cheats.oneHitKills = true;
assisted.checkBites();
assert(assisted.rivals[0].dead, 'One bite defeats a full-length rival.');

const zapmanWorld = vm.createContext({});
vm.runInContext(source('games/zapman/model.js'), zapmanWorld);
const zapman = zapmanWorld.ZapmanAdventure.create({ cheatEnabled: key => cheats[key] === true });
cheats.oneHitKills = false;
const { state } = zapman;
zapman.retryCity();
const [first, target] = state.robots;
Object.assign(state.player, { x: 450, y: 490 });
Object.assign(first, { x: 570, homeX: 570, y: 640 });
Object.assign(target, { x: 740, homeX: 740, y: 460 });
assert.equal(zapman.shootZap(), false, 'Manual firing still follows the original rules in the city.');
zapman.lockWatchTarget(target.x, target.y - target.h / 2);
assert.equal(state.watchTarget, target);
zapman.togglePause(); zapman.update(.05);
assert.equal(state.zaps.length, 0);
zapman.togglePause();
for (let i = 0; i < 300; i++) zapman.update(.01);
assert(!target.alive && first.hp === 3);
assert.equal(state.watchTarget, null);
assert.equal(state.zaps.length, 0);
zapman.lockWatchTarget(first.x, first.y - first.h / 2);
zapman.retryCity();
assert.equal(state.watchTarget, null, 'Retry clears the lock.');

const [robot] = state.robots;
Object.assign(state.player, { x: robot.x - 155, y: robot.y });
cheats.oneHitKills = true;
zapman.lockWatchTarget(robot.x, robot.y - robot.h / 2);
assert(zapman.shootZap());
for (let i = 0; i < 45; i++) zapman.update(.01);
assert(!robot.alive && robot.hp === 0, 'A single watch bolt defeats a healthy robot.');

state.level = 2;
zapman.retryLevel();
for (let i = 0; i < 124; i++) zapman.update(.05);
assert.equal(state.stage, 'wardrobe');
cheats.invincibility = true;
const scorpion = () => ({ x: state.player.x, y: state.player.y - 12, w: 24, h: 14, vx: 0, vy: 0, flight: 1, life: 1, dir: 1 });
state.scorpions.push(scorpion()); zapman.update(.01);
assert.equal(state.health, 5);
assert.equal(state.stage, 'wardrobe');
cheats.invincibility = false;
state.scorpions.push(scorpion()); zapman.update(.01);
assert.equal(state.stage, 'lost', 'Scorpions still trigger their usual game over with Invincibility off.');
console.log('Passed cheat settings transport, Snake Clash targeting, royal form and both cheats, and Zapman watch attacks, pause, retry and invincibility.');
