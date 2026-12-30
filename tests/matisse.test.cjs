const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");

function mansion() {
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
  const events = {};
  const env = vm.createContext({
    document: { querySelector: element, createElement: element, addEventListener: noop },
    window: { addEventListener: (name, fn) => events[name] = fn },
    performance, requestAnimationFrame: noop, assert, draws, events,
    Image: class { complete = true; },
  });
  vm.runInContext(fs.readFileSync(require.resolve("../games/super-detective-64/game.js"), "utf8"), env);
  return env;
}

test("Level 5 opens the Grand Hall, Jim uses all five powers and can be defeated", () => {
  vm.runInContext(`
    let awards = 0;
    globalThis.ZapmanWallet = { award: () => awards++ };
    startGame(5);
    agents = [];
    player.x = 2250;
    player.y = 1560;
    checkExit();
    assert.equal(level,6);
    assert.equal(awards,1);
    assert.equal(agents[0],jim);
    draw();
    assert.ok(draws.some(([img]) => img.src === "assets/jim-slattery-boss.png"));
    const powers = new Set();
    const shots = new Set();
    let copies = 0, ring = 0;
    for (let i=0; i<900; i++) {
      player.invuln = 2;
      update(1/60);
      if (jim.time>=0) powers.add(bossMoves[jim.move].id);
      for (const p of projectiles) shots.add(p.kind);
      copies = Math.max(copies,agents.filter(a=>a.clone).length);
      ring = Math.max(ring,jim.ring);
      if (jim.ring) assert.equal(agents.length,1);
      if (i%12===0) {
        for (cameraIndex=0;cameraIndex<cameraModes.length;cameraIndex++) draw();
      }
    }
    assert.equal(powers.size,5);
    assert.equal(copies,3);
    assert.ok(ring>260 && ring<=arena.h/2);
    assert.ok(shots.has("energy") && shots.has("bolt") && shots.has("fist"));
    player.invuln=0;
    hurtPlayer(100);
    assert.equal(running,false);
    startGame(level);
    assert.equal(jim.hp,jim.maxHp);
    assert.equal(agents.length,1);
    chooseHero(1);
    events.keydown({key:"g"});
    for (let i=0; i<1200 && running; i++) {
      player.angle = Math.atan2(jim.y-player.y,jim.x-player.x);
      update(1/60);
    }
    assert.equal(running,false);
    assert.equal(awards,2);
    assert.equal(jim,null);
    assert.equal(level,1);
    assert.match(statusEl.textContent,/Victory/);
    startGame(5);
    skipLevel();
    assert.ok(jim);
    skipLevel();
    assert.equal(awards,2);
    assert.equal(jim,null);
  `,mansion());
});

test("Each stolen special can hurt the player after its warning", () => {
  vm.runInContext(`
    for (let i=0; i<bossMoves.length; i++) {
      startGame(6);
      jim.move=i;
      jim.x=player.x+210;
      jim.time=-.4;
      for(let frame=0;frame<20;frame++) update(1/60);
      assert.equal(player.health,100);
      for(let frame=0;frame<90 && player.health===100;frame++) update(1/60);
      assert.ok(player.health<100,bossMoves[i].id);
    }
  `,mansion());
});

test("Ninja Matisse stretches, chains two shocks and recharges", () => {
  const env = mansion();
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

test("All five hold-G specials, tap attacks and release controls", () => {
  vm.runInContext(`
    function press(key) { events.keydown({key}); }
    function release(key) { events.keyup({key}); }
    function frames(n) { for (let i=0; i<n; i++) update(1/60); }
    function special(index) {
      chooseHero(index);
      startGame();
      agents = [];
      press("g");
      frames(14);
      assert.ok(hold.active);
      for (let i=0; i<cameraModes.length; i++) { cameraIndex=i; draw(); }
      cameraIndex=2;
    }
    special(0);
    assert.equal(projectiles[0].kind,"energy");
    const start = player.y;
    press("s"); frames(5); release("s");
    assert.ok(player.y-start > 70);
    release("g");
    assert.equal(hold,null);
    special(1);
    const dummy = {x:player.x+80,y:player.y,hp:100,stun:1,reload:1};
    agents=[dummy];
    frames(60);
    assert.equal(dummy.hp,76);
    release("g");
    frames(10);
    assert.equal(punch,null);
    assert.equal(dummy.hp,76);
    press("g"); release("g");
    assert.equal(dummy.hp,74);
    special(2);
    assert.equal(projectiles.length,36);
    assert.equal(new Set(projectiles.map(p=>p.angle)).size,36);
    projectiles=[];
    frames(90);
    assert.equal(projectiles.length,0);
    frames(6);
    assert.equal(projectiles.length,36);
    release("g");
    special(3);
    release("g");
    assert.equal(roses.length,3);
    agents=[{...dummy,x:player.x+120,y:player.y,hp:20}];
    frames(25);
    assert.ok(agents[0].hp<20);
    assert.equal(projectiles.length,0);
    press("f");
    assert.equal(roses.length,0);
    special(3);
    release("g");
    press("g"); release("g");
    assert.equal(roses.length,0);
    assert.equal(projectiles[0].kind,"heart");
    special(4);
    const inside = {...dummy,x:player.x+100,y:player.y,hp:10,stun:10};
    const outside = {...inside,x:player.x-180};
    agents=[inside,outside];
    const initial = hold.whip.radius;
    frames(150);
    assert.ok(hold.whip.radius>initial);
    assert.equal(hold.whip.radius,rooms[0].h/2);
    assert.equal(inside.hp,7);
    assert.equal(outside.hp,10);
    events.blur();
    assert.equal(hold,null);
    special(3);
    press("1");
    release("g");
    assert.equal(roses.length,0);
    assert.equal(player.cooldown,0);
  `,mansion());
});
