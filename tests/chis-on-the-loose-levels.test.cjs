const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const nodes = new Map();
const text = [];
const ctx = new Proxy({ fillText: value => text.push(value) }, {
  get(target, key) {
    if (key === 'createLinearGradient' || key === 'createRadialGradient') return () => ({ addColorStop() {} });
    return target[key] ?? (() => {});
  },
});
function node(selector) {
  if (!nodes.has(selector)) nodes.set(selector, {
    width: 960, height: 540, listeners: {}, getContext: () => ctx,
    addEventListener(type, fn) { this.listeners[type] = fn; },
    setAttribute() {}, querySelector() { return {}; },
    paused: true, play() { return Promise.resolve(); }, pause() {},
  });
  return nodes.get(selector);
}

const source = fs.readFileSync(path.join(__dirname, '../games/chis-on-the-loose/game.js'), 'utf8');
const world = vm.createContext({
  window: node('window'), document: { querySelector: node, addEventListener() {} },
  CanvasRenderingContext2D: class {}, requestAnimationFrame() {},
});
vm.runInContext(`${source}
  Math.random = () => .32;
  globalThis.game = {
    update, draw, resetGame, chi,
    get level() { return level; }, get lives() { return lives; },
    get obstacles() { return obstacles; }, get running() { return running; },
    get distance() { return distance; }, get cleared() { return levelCleared; },
    get over() { return gameOver; }, get won() { return won; },
    get fish() { return fish; },
    get speed() { return speed; },
  };`, world);
const game = world.game;
const click = id => node(`#${id}`).listeners.click();

function playToFlag(stopAt = Infinity) {
  for (let frame = 0; frame < 1100 && game.running && game.distance < stopAt; frame++) {
    const lead = game.chi.x + game.chi.w - 18;
    const ahead = game.obstacles.find(o => o.x > lead);
    if (ahead && game.chi.grounded && ahead.x - lead < game.speed * 6) click('jumpButton');
    game.update(16.67);
  }
}

click('startButton');
playToFlag(640);
game.draw();
assert(text.includes('LEVEL 2') && text.includes('Go, Chi!'), 'The flag and crowd are visible on the approach.');
playToFlag();
assert(game.cleared && !game.won && !game.over);
assert.equal(node('#startButton').textContent, 'Play Level 2');
const fishBefore = game.fish;
click('startButton');
assert.equal(game.level, 2);
assert.equal(game.fish, fishBefore, 'Fish carry over from Level 1.');
assert.equal(game.lives, 3);
assert(game.obstacles.some(o => o.kind === 'box') && game.obstacles.some(o => o.kind === 'cat'));
game.draw();
playToFlag();
assert(game.won && !game.over && game.lives === 3, 'Every box and cat can be cleared at the default speed without upgrades.');
assert.equal(node('#startButton').textContent, 'Play again');

click('startButton');
assert.equal(game.level, 1);
game.resetGame(2);
for (let frame = 0; frame < 1100 && game.running; frame++) game.update(16.67);
assert(game.over && !game.won && game.lives === 0, 'Missing the jumps costs hearts.');
click('startButton');
assert.equal(game.level, 2, 'Retrying keeps you in Level 2.');
assert.equal(game.lives, 3);
assert.equal(game.distance, 0);
console.log('Passed the Level 1 finish flag and cheering crowd, Level 2 transition, jumping over boxes and cats, victory, and Level 2 retry.');
