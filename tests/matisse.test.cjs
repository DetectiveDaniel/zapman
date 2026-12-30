const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");

test("Ninja Matisse stretches, chains two shocks and recharges", () => {
  const noop = () => {};
  const draws = [];
  const ctx = new Proxy({
    drawImage: (...args) => draws.push(args),
    createLinearGradient: () => ({ addColorStop: noop }),
  }, { get: (obj, name) => obj[name] ?? noop });
  const element = () => ({
    width: 1280, height: 720, style: {}, addEventListener: noop,
    append: noop, getContext: () => ctx,
  });
  const env = vm.createContext({
    document: { querySelector: element, createElement: element, addEventListener: noop },
    window: element(), performance, requestAnimationFrame: noop, assert, draws,
    Image: class { complete = true; },
  });
  vm.runInContext(fs.readFileSync(require.resolve("../games/super-detective-64/game.js"), "utf8"), env);
  vm.runInContext(`
    chooseHero(1);
    startGame();
    assert.equal(powerNameEl.textContent, "Lightning Gum Gum");
    const agentAt = (dx,dy) => ({x:player.x+dx,y:player.y+dy,hp:2,stun:0});
    const direct = agentAt(320,0);
    const side = agentAt(320,110);
    const next = agentAt(320,230);
    const spare = agentAt(320,340);
    const behind = agentAt(-50,0);
    agents = [spare,next,side,direct,behind];
    usePower();
    assert.equal(agents.includes(direct),false);
    assert.equal(side.hp,1);
    assert.equal(next.hp,1);
    assert.ok(next.stun > .5);
    assert.equal(spare.hp,2);
    assert.equal(behind.hp,2);
    assert.equal(player.cooldown,1);
    updateParticles(.15);
    for (cameraIndex=0; cameraIndex<cameraModes.length; cameraIndex++) draw();
    assert.ok(draws.some(([image]) => image === images.matisse));
    player.angle = Math.PI;
    usePower();
    assert.equal(behind.hp,2);
    updateParticles(.3);
    assert.equal(punch,null);
    player.cooldown = 0;
    usePower();
    assert.equal(behind.hp,0);
    chooseHero(0);
    assert.equal(punch,null);
  `,env);
});
