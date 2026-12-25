const assert = require("node:assert/strict");
require("../games/zapman/model.js");
let rewards = 0;
const g = ZapmanAdventure.create({award: () => rewards++});
const s = g.state;
const tick = frames => { for(let i=0;i<frames;i++) g.update(1/60); };
s.level = 13;
g.retryLevel();
g.skipLevel();
assert.equal(s.stage, "empty");
Object.assign(s.people[0], {x:440, y:505});
tick(1);
assert(s.people[0].empty && s.people[0].speech > 0);
tick(200);
assert(s.infected && s.stage === "lost");
g.retryLevel();
assert.equal(rewards, 0);

// Complete the three levels with ordinary movement, no cheats or teleports.
function run(level, lane) {
  for(let i=0;i<2000 && s.level===level && !["warning","ending","lost"].includes(s.stage);i++){
    const p = s.player;
    g.keys.clear();
    if(["vengeance","challenge","brother"].includes(s.stage)) g.advance();
    g.keys.add(["swarm","timithus"].includes(s.stage) ? "j" : "d");
    const y = lane(p.x);
    if(Math.abs(p.y-y)>3) g.keys.add(p.y>y?"w":"s");
    tick(1);
  }
}
run(14,x=>s.mist.find(m=>m.x>x-78)?.y===505?610:535);
assert.equal(s.stage,"shuttle");
assert.equal(rewards,1);
assert.equal(g.shootZap(),false);
g.togglePause();
tick(90);
assert.equal(s.escapeTime,24);
g.togglePause();
tick(1450);
assert.equal(s.stage,"lost");
assert.match(s.failure,/time/);
g.retryLevel();
run(15,x=>x>3000?535:600);
assert.equal(s.stage,"warning");
assert.equal(rewards,2);
g.advance();
run(16,x=>x>1400?535:500);
assert.equal(s.stage,"ending");
assert.equal(rewards,3);
tick(1700);
assert.equal(s.stage,"won");
assert.equal(rewards,3);
g.restart();
assert.equal(s.stage,"watch");
