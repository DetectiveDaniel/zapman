const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const nodes = new Map();
const context2d = new Proxy({ createLinearGradient: () => ({ addColorStop() {} }) }, {
  get: (target, key) => target[key] || (() => {}),
  set: (target, key, value) => { target[key] = value; return true; }
});
function element(id) {
  if (!nodes.has(id)) nodes.set(id, {
    width: 1120, height: 630, getContext: () => context2d,
    addEventListener(event,fn) { this[event]=fn; }, classList: { add() {}, remove() {} }
  });
  return nodes.get(id);
}
const document = { body: { classList: { toggle() {} } }, querySelector: element, hidden: false, addEventListener() {} };
const world = vm.createContext({ document, window: { addEventListener() {} }, performance: { now: () => 0 }, requestAnimationFrame() {} });
const source = fs.readFileSync(path.resolve(__dirname, '../games/tnt-parkour/game.js'), 'utf8');
vm.runInContext(source + `\nglobalThis.testGame = {
  startNextLevel, skipLevel, restart, update, draw, resolveSolids, shoot,
  player, keys, solids, springs, enemies, cloudClumps, missiles, bombs, tnts,
  get pendingTnt() {return pendingTnt;},
  get level() { return currentLevel; }, get finish() { return finish; },
  get gun() { return gun; }, get won() { return won; }, get gameOver() { return gameOver; },
  pause(value) { paused = value; }
};`, world);
const game = world.testGame;
const tick = seconds => { for (let time = 0; time < seconds; time += 1 / 60) game.update(1 / 60); };

game.skipLevel(); game.skipLevel(); game.skipLevel();
assert.equal(game.level, 4); assert(!game.won);
assert.equal(game.solids.filter(solid => solid.type === 'cloud').length, 11);
assert.equal(game.springs.length, 4);
for(const type of ['cloud-man','launcher','bomber'])assert.equal(game.enemies.filter(e=>e.type===type).length,4);
assert.equal(game.tnts.length,4);
const positions = game.enemies.map(enemy => [enemy.x, enemy.y]);
tick(2); assert.equal(game.cloudClumps.length, 0, 'Cloud men stay quiet outside their firing range.');
assert.deepEqual(game.enemies.map(enemy => [enemy.x, enemy.y]), positions);
assert.equal(game.bombs.length+game.missiles.length,0);

const launcher=game.enemies.find(e=>e.type==='launcher');
Object.assign(game.player,{x:500,y:450});
game.update(1/60);
assert(launcher.lock);game.draw();
const target=launcher.lock.x;
game.player.x+=40;game.update(1/60);
assert.equal(launcher.lock.x,target);
for(let i=0;i<72;i++){
  Object.assign(game.player,{x:530,y:360,vy:0});
  game.update(1/60);
}
assert(game.bombs.length && game.missiles.length);
game.draw();
const missile=game.missiles[0],x=missile.x;
game.pause(true);tick(.5);assert.equal(missile.x,x);
game.pause(false);game.update(1/60);assert(missile.x<x);
Object.assign(missile,{x:game.player.x,y:game.player.y,vx:0,vy:0});
game.update(1/60);assert.equal(game.player.lives,2);
game.startNextLevel(4);assert.equal(game.missiles.length+game.bombs.length,0);
const crate=game.tnts[0];
Object.assign(game.player,{x:crate.x,y:crate.y,vy:0});game.update(1/60);
assert.equal(game.pendingTnt,crate);
nodes.get('#lightTnt').click();
assert(crate.lit);game.player.x=100;tick(1.3);
assert(!crate.alive && !game.enemies.find(e=>e.type==='launcher').alive);
assert(game.solids.every(s=>s.alive),'TNT leaves the cloud route intact');

const cloud = game.solids.find(solid => solid.type === 'cloud');
Object.assign(game.player, { x: cloud.x + 30, y: cloud.y - game.player.h + 1, vx: 0, vy: 5 });
game.resolveSolids(game.player);
assert.equal(game.player.vy, -14.5); assert(!game.player.onGround); assert(cloud.bouncePulse > 0);
Object.assign(game.player, { x: cloud.x + 30, y: cloud.y + cloud.h - 1, vx: 0, vy: -4 });
game.resolveSolids(game.player); assert.equal(game.player.vy, 0, 'An underside hit does not bounce the player upward.');

game.startNextLevel(4);
Object.assign(game.player, { x: 220, y: 500, vx: 0, vy: 0 });
game.update(1 / 60); assert.equal(game.player.vy, -18, 'Springs launch higher than clouds.');

game.startNextLevel(4);
game.player.x = game.enemies[0].x - 240; game.player.y = game.enemies[0].y;
for (let frame = 0; frame < 55; frame++) {
  Object.assign(game.player, { y: game.enemies[0].y, vy: 0 });
  game.update(1 / 60);
}
assert(game.cloudClumps.length > 0, 'Nearby cloud men shoot after their warning.');
const shot = game.cloudClumps[0], previousX = shot.x;
game.update(1 / 60); assert.notEqual(shot.x, previousX);
const frozen = JSON.stringify(game.cloudClumps); game.pause(true); tick(.5); assert.equal(JSON.stringify(game.cloudClumps), frozen);
game.pause(false); document.hidden = true; tick(.5); assert.equal(JSON.stringify(game.cloudClumps), frozen); document.hidden = false;
game.startNextLevel(4); assert.equal(game.cloudClumps.length, 0, 'Changing levels clears old shots.');
const lives = game.player.lives;
game.cloudClumps.push({ x: game.player.x, y: game.player.y, w: 28, h: 20, vx: 0, vy: 0, life: 2 });
game.update(1 / 60); assert.equal(game.player.lives, lives - 1); assert.equal(game.cloudClumps.length, 0);

// The normal Level 3 finish also enters Cloud City.
game.restart(); game.startNextLevel(3);
Object.assign(game.player, { x: game.finish.x, y: game.finish.y, vx: 0, vy: 0 });
game.update(1 / 60); assert.equal(game.level, 4); assert(!game.won);

// Pick up the earlier gun, then complete Cloud City using movement, jumps and shots.
game.restart(); game.startNextLevel(2);
Object.assign(game.player, { x: game.gun.x, y: game.gun.y, vx: 0, vy: 0 });
game.update(1 / 60); assert(game.player.hasGun);
game.startNextLevel(4); assert(game.player.hasGun);
for (let frame = 0; frame < 3000 && !game.won && !game.gameOver; frame++) {
  game.keys.clear(); game.keys.add('ArrowRight');
  const floor = game.solids.find(solid => game.player.x + game.player.w > solid.x && game.player.x < solid.x + solid.w && Math.abs(game.player.y + game.player.h - solid.y) < 3);
  if (game.player.onGround && floor && game.player.x > floor.x + floor.w - 95) game.keys.add('ArrowUp');
  if (frame % 15 === 0) game.shoot();
  game.update(1 / 60);
  if(game.pendingTnt)nodes.get('#skipTnt').click();
}
assert(game.won, 'Cloud City can be finished with normal lives and the carried weapon.');
assert(game.player.lives > 0); game.draw();
assert.equal(nodes.get('#levelIndicator').textContent, 'LEVEL 4 / 4 · CLOUD CITY');
game.restart(); assert.equal(game.level, 1); assert.equal(game.player.lives, 3); assert.equal(game.cloudClumps.length, 0);
console.log('Passed four-level progression, automatic cloud bounces, stronger springs, stationary enemies, proximity shots, damage, pause/hidden-tab behavior, reset and a full winning Cloud City run.');
