const assert = require("node:assert/strict");
require("../games/dink/model.js");
const rewards=[];
const g=Drydrel.create(id=>rewards.push(id));
const idle={x:0,y:0};
const vulnerable=Drydrel.create(undefined,key=>key==="invincibility");
vulnerable.enter(0);
const hero=vulnerable.s.hero;
Object.assign(vulnerable.s.foes[0],{x:hero.x,y:hero.y});
vulnerable.step(.01,idle);
assert.equal(hero.hp,5);
vulnerable.step(.01,idle);
assert.equal(hero.hp,5,"A hit still gives Dink recovery time");
vulnerable.enter(1);
vulnerable.s.shots.push({x:480,y:323,vx:0,vy:0});
vulnerable.step(.01,idle);
assert.equal(vulnerable.s.hero.hp,5);
assert.equal(g.s.mode,"map");
assert.equal(g.enter(4),false);
assert(g.enter(2));
g.step(.01,{x:1,y:0,dash:true});
assert(g.s.hero.dash>0);
g.step(.01,{...idle,fire:true,aim:{x:0,y:323}});
assert(g.s.arrows[0].x<g.s.hero.x);
for(let j=0;j<1800;j++)g.step(1/60,idle);
assert.equal(g.s.mode,"lost");
assert.equal(rewards.length,0);
for(const id of [3,1,0,2]){
  assert(g.enter(id));
  assert(!g.unlocked(4));
  for(let j=0;j<1800;j++)g.step(1/60,{...idle,fire:true});
  assert.equal(g.s.wave,2);
  assert.equal(g.s.mode,"clear");
}
assert.deepEqual(rewards,[3,1,0,2]);
const restored=Drydrel.create(id=>rewards.push(id),undefined,[...g.s.clear]);
assert(restored.enter(4));
for(let j=0;j<2400;j++){
  restored.step(1/60,{x:Math.sign(Math.cos(j*Math.PI/120)),y:0,fire:true});
}
assert.equal(restored.s.mode,"won");
assert.deepEqual(rewards,[3,1,0,2,4]);
