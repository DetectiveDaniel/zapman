const assert=require('node:assert/strict'),{Mission,distance}=require('../games/detective-mission/mission-core.js');
const motion=require('../games/detective-mission/view-motion.js');
function make(){const m=new Mission(0,()=>.5);m.start();m.guards=m.guards.slice(0,1);const g=m.guards[0];Object.assign(g,{x:0,z:20,cooldown:999,phase:0});return {m,g};}
function tick(m,time,input={},hz=120){for(let left=time;left>1e-8;left-=1/hz)m.update(Math.min(left,1/hz),input);}
let {m,g}=make();const start=g.z;m.update(1/120);assert(g.z<start);assert(g.moveSpeed>0&&g.moveSpeed<g.speed*.1,'Gentle first step.');
tick(m,.6);assert(g.moveSpeed>g.speed*.98);assert(g.step>.5);assert(g.walking>.9);
// Identical elapsed time yields the same approach at 30, 60 and 120 Hz.
const positions=[30,60,120].map(hz=>{const q=make();tick(q.m,1,{},hz);return q.g.z;});assert(Math.max(...positions)-Math.min(...positions)<1e-9);
// A turn starts by reducing existing momentum, not snapping to the other side.
({m,g}=make());m.player.x=10;tick(m,.7);const right=g.vx;assert(right>.1);m.player.x=-10;m.update(1/120);assert(g.vx>0&&g.vx<right);tick(m,.7);assert(g.vx<-.1);
// Close guards keep circling rather than standing still at firing range.
({m,g}=make());Object.assign(g,{z:6,phase:Math.PI/2});tick(m,1);assert(Math.abs(g.x)>.3);assert(distance(g,m.player)>4);
// Charging eases into a planted stance; its existing warning and travelling zap remain.
({m,g}=make());tick(m,.8);const speed=g.moveSpeed;g.charge=1.1;m.update(1/120);assert(g.moveSpeed>0&&g.moveSpeed<speed);assert(g.casting>0&&g.casting<1);
tick(m,.7);assert(g.moveSpeed<.01);assert(g.walking<.02);assert(g.casting>.99);tick(m,.5);assert(m.projectiles.length>0);assert(g.charge===0);tick(m,.5);assert(g.casting<.02);assert(g.moveSpeed>.5);
// Contact adds a smooth separating impulse without a position jump.
({m,g}=make());g.z=1;m.update(.001);assert.equal(m.player.health,82);assert(Math.abs(g.z-1)<.01);assert(g.vz>0);
// A defeated guard never advances again. Pausing freezes the whole gait.
({m,g}=make());tick(m,.6);m.pause();const frozen=JSON.stringify(g);tick(m,1);assert.equal(JSON.stringify(g),frozen);m.pause();
m.fire(g.id);tick(m,.35);m.fire(g.id);assert(!g.alive);const dead={x:g.x,z:g.z,step:g.step};tick(m,.5);assert.deepEqual({x:g.x,z:g.z,step:g.step},dead);
m.start();assert(m.guards.every(enemy=>enemy.step===0&&enemy.vx===0&&enemy.walking===0&&enemy.casting===0));
// Continuous frame weights include the last-to-first wrap and stop when travel stops.
for(let step=0;step<10;step+=.005){const f=motion.guardFrames({step,phase:.2});assert(f.a>=0&&f.a<4);assert.equal(f.b,(f.a+1)%4);assert(f.mix>=0&&f.mix<1);}
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),root=path.resolve(__dirname,'../games/detective-mission'),scope={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'art-data.js'),'utf8'),scope);
const image=fs.readFileSync(path.join(root,'assets/guards-walking.png')),rects=scope.window.DetectiveArt.guardWalking;
assert.equal(image[25],6,'The walking guards retain transparent PNG alpha.');assert.equal(rects.length,2);
for(const row of rects){assert.equal(row.length,3);for(const [x,y,w,h]of row){assert(w>190&&h>390);assert(x>=0&&y>=0&&x+w<=image.readUInt32BE(16)&&y+h<=image.readUInt32BE(20));assert(y+h<=845,'Only the two complete walking rows are used.');}}
console.log('Passed smooth approaches and turns, consistent frame rates, close-range circling, charge braking/pose blends, real zaps, contact impulses, death/pause/restart and continuous guard footsteps.');
