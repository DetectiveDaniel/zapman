const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const elements = new Map();
const handlers = new Map();
const gradient = { addColorStop() {} };
const context2d = new Proxy({}, {
  get(target, key) {
    if (key === 'createLinearGradient' || key === 'createRadialGradient') return () => gradient;
    if (key === 'measureText') return text => ({ width: text.length * 10 });
    return target[key] ?? (() => {});
  },
});
function element(id) {
  if (!elements.has(id)) {
    const classes = new Set();
    elements.set(id, {
      width: 1100, height: 620, dataset: {}, getContext: () => context2d,
      focus() {}, setAttribute() {},
      addEventListener(type, handler) { handlers.set(`${id}:${type}`, handler); },
      classList: {
        add: name => classes.add(name), remove: name => classes.delete(name), contains: name => classes.has(name),
      },
    });
  }
  return elements.get(id);
}

const world = vm.createContext({
  document: { querySelector: element, querySelectorAll: () => [], body: element('body') },
  window: { addEventListener(type, handler) { handlers.set(`window:${type}`, handler); } },
  requestAnimationFrame() {},
});
const source = fs.readFileSync(path.join(__dirname, '../games/jump-jump/game.js'), 'utf8');
vm.runInContext(`${source}
  globalThis.game = {
    levels, update, draw, makePlayer, makeBlock, makeEnemy, resetLevel,
    get enemies() { return enemies; }, get blocks() { return blocks; },
    get pools() { return whirlpools; }, get effects() { return effects; },
    get activePlayers() { return activePlayers; }, get shots() { return shots; },
    get state() { return state; }, get score() { return score; },
    launch(hero, pullX, pullY) {
      selectedHero = hero;
      player = makePlayer();
      player.x -= pullX;
      player.y += pullY;
      mouse.down = true;
      pointerUp();
    },
  };`, world);
const game = world.game;
const click = id => handlers.get(`#${id}:click`)();
const tick = frames => { for (let frame = 0; frame < frames; frame += 1) game.update(); };

click('comicSkip'); click('startGame');
assert.equal(game.levels.length, 30);
for (let level = 1; level < 21; level += 1) {
  assert.equal(game.enemies.some(enemy => enemy.isBoss), level === 10 || level === 20);
  click('next');
}
assert.equal(element('#level').textContent, '21');
assert.match(element('#message').textContent, /The Blue Rollers/);

let roller = game.enemies[0];
assert(roller.rolling && roller.r > 2 * game.enemies[1].r);
const startX = roller.x;
tick(25);
assert(roller.x < startX && roller.rotation < 0, 'The sad blue face rolls along its patrol.');
tick(95);
assert.equal(roller.direction, 1, 'The roller turns back at the edge of its route.');

function addJumper(x, y, vx, vy) {
  const actor = Object.assign(game.makePlayer(), { x, y, vx, vy, launched: true, flying: true });
  game.activePlayers.push(actor);
  return actor;
}

const lowJumper = addJumper(roller.x - roller.r - 14, roller.y, 4, 0);
tick(1);
assert(!lowJumper.flying && roller.alive, 'A glancing hit crushes the jumper.');
const highJumper = addJumper(roller.x, roller.y - roller.r - 20, 0, 8);
tick(1);
assert(highJumper.flying && !roller.alive, 'A jumper can land on the roller and survive.');

click('next');
assert.equal(element('#level').textContent, '22');
const [pool] = game.pools;
const jumper = addJumper(pool.x, 246, 24, 5);
const block = game.makeBlock(pool.x - 10, 230, 20, 20, 'wood');
const enemy = game.makeEnemy(pool.x + 16, 250, 'normal', 'none');
game.blocks.push(block);
game.enemies.push(enemy);
tick(1);
assert(jumper.y < 246 && block.y < 230 && enemy.y < 250);
tick(18);
assert(!jumper.flying && block.dead && !enemy.alive, 'The ceiling crash affects humans, blocks and faces.');
assert(game.effects.some(effect => effect.type === 'ceiling-crash'));
game.draw();

for (let level = 22; level < 30; level += 1) {
  click('next');
  assert.equal(element('#level').textContent, String(level + 1));
  assert.match(element('#message').textContent, new RegExp(game.levels[level].name));
  assert(game.enemies.length > 0);
  assert.equal(game.effects.length, 0);
  game.draw();
}

const boss = game.enemies[0];
assert(boss.isBoss && boss.rolling && boss.type === 'tide-king');
assert.equal(game.shots, Infinity);
// Launch Bonk repeatedly through the normal slingshot path. His zap is a reliable boss tactic.
for (let attempt = 0; attempt < 20 && game.state !== 'won'; attempt += 1) {
  game.launch('bonk', 111, 36);
  tick(20);
  if (boss.alive && boss.health <= boss.maxHealth / 2) {
    assert(boss.enraged);
    assert.equal(game.pools.length, 2, 'The Tide King adds exactly one whirlpool.');
  }
}
assert.equal(game.state, 'won');
assert(boss.enraged && !boss.alive);
assert(Number.isFinite(game.score), 'Endless shots must not turn the victory score into Infinity.');
assert.match(element('#message').textContent, /JUMP JUMP champion/);
game.draw();
click('restart');
assert.equal(game.enemies[0].health, 100);
assert.equal(game.pools.length, 1);
click('next');
assert.equal(element('#level').textContent, '1');
assert.equal(game.pools.length, 0);
console.log('Passed 30-level progression, rolling and crushing, ceiling crashes, Tide King phases and victory, and level reset.');
