const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");

function adventure(search = "") {
  const noop = () => {};
  const context = new Proxy({}, { get: (obj, name) => obj[name] ?? noop });
  const element = () => ({
    width: 1024, height: 640, getContext: () => context,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1024, height: 640 }),
    classList: { add: noop, remove: noop }, addEventListener: noop, append: noop, setAttribute: noop,
  });
  const env = vm.createContext({
    document: { querySelector: element, createElement: element },
    window: {...element(), location: {search}}, URLSearchParams, performance, requestAnimationFrame: noop, assert,
  });
  const run = code => vm.runInContext(code, env);
  run(fs.readFileSync(require.resolve("../game.js"), "utf8"));
  run("handleMenuClick({clientX:500,clientY:550}); draw();");
  return run;
}

test("The original edition has no Map 3 shortcut and ends at The Ruins", () => {
  adventure("?edition=original")(`
    assert.equal(screen,"menu");
    handleMenuClick({clientX:500,clientY:230});
    assert.equal(currentMapIndex,0);
    assert.equal(currentUnlockOrder()[0],"Snow");
    for (const name of currentUnlockOrder()) {
      startMission(mapRegions.find(r => r.name===name));
      completeMission("Done");
      if (name!=="The Ruins") continueAdventure();
    }
    assert.equal(teleportTimer,0);
    assert.equal(nextLevel.textContent,"Play Again");
    continueAdventure();
    assert.equal(currentMapIndex,0);
    assert.equal(unlockedRegionIndex,0);
    assert.equal(completedRegions.size,0);
  `);
});

test("Rainbow picker links point to real games and omit modern controls", () => {
  const html = fs.readFileSync(require.resolve("../index.html"),"utf8");
  const template = html.split('<template id="rainbowPicker">')[1].split("</template>")[0];
  const nav = template.split('<nav aria-label="Rainbow games">')[1].split("</nav>")[0];
  const links = [...nav.matchAll(/href="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(links).size,19);
  assert.equal(nav.match(/No index.html yet/g).length,2);
  assert.doesNotMatch(template, /<img|<input|profile|preview/i);
  for (const path of links) {
    const page = fs.readFileSync(require.resolve("../"+path),"utf8");
    assert.ok(page.includes("game-picker-back.js"),path);
  }
});

test("Map 3 follows the drawing and needs three crowns plus boarding", () => {
  adventure()(`
    assert.equal(activeMap(), crownMap);
    assert.equal(isRegionUnlocked(crownRegions[1]), false);
    for (const region of crownRegions) {
      assert.equal(regionAt({x:region.text[0],y:region.text[1]}), region);
      startMission(region);
      assert.equal(regionAt(player), region);
      for (const obj of [...people,...hazards,...pickups]) assert.equal(regionAt(obj), region);
      tick();
      if (region.crowns) break;
      for (const p of people) {
        player.x=p.x; player.y=p.y; checkFound();
      }
      assert.ok(gameWon);
      continueAdventure();
    }
    const visit = p => { player.x=p.x; player.y=p.y; tick(); };
    visit(pickups[0]); visit(pickups[1]); visit(starRocket);
    assert.ok(!gameWon);
    visit(pickups[2]);
    assert.ok(!gameWon);
    visit(starRocket);
    assert.ok(gameWon);
    assert.match(message.textContent,/Zoobloob 48/);
    continueAdventure();
    assert.equal(screen,"menu");
  `);
});

test("Map 3 hazards hurt, pursue, ram twice and shoot", () => {
  adventure()(`
    startMission(crownRegions[0]);
    function standOn(h) { player.x=h.x; player.y=h.y; damageCooldown=0; }
    standOn(hazards[0]); updateHazards(); assert.equal(hearts,4);
    standOn(hazards[1]); updateHazards(); assert.ok(heavenMode);
    unlockedRegionIndex=5;
    startMission(crownRegions[1]);
    const before=distance(hazards[0],player);
    updateHazards(); assert.ok(distance(hazards[0],player)<before);
    startMission(crownRegions[2]);
    hazards.length=1;
    for (let i=0;i<350 && !heavenMode;i++) updateHazards();
    assert.ok(heavenMode);
    leaveHeaven(); assert.equal(hearts,2);
    startMission(crownRegions[4]);
    hazards.length=1;
    const tank=hazards[0], range=distance(tank,player);
    for(let i=0;i<55;i++) updateHazards();
    assert.ok(distance(tank,player)<range);
    assert.equal(tank.bullets.length,1);
    for(let i=0;i<60;i++) updateHazards();
    assert.equal(hearts,4);
  `);
});

test("Scarve City leads to Map 3 and the original Desert retains storms", () => {
  adventure()(`
    beginAdventure(); unlockedRegionIndex=2;
    startMission(mapRegions.find(r=>r.name==="Desert"));
    assert.equal(hazards[0].type,"storm");
    startLevel(1); unlockedRegionIndex=4;
    startMission(secondMapRegions.find(r=>r.name==="Scarve City"));
    completeMission("Done"); continueAdventure();
    assert.equal(activeMap(),crownMap);
    assert.equal(unlockedRegionIndex,0);
  `);
});
