const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const { features, gifts, fresh, sanitize, activeDays, grant, collect, hasReward } = require('../christmas-pack.js');
assert.equal(features.length,24); assert.equal(new Set(features.map(f=>f.title)).size,24);
assert.equal(gifts.length,8);
const original=fresh(2026); grant(original,3); assert.deepEqual(original.unlocked,[1,3]);
assert(!grant(original,25)); assert(!grant(original,'1'));
assert.deepEqual(activeDays(original,new Date(2026,10,30),null),[]);
assert.deepEqual(activeDays(original,new Date(2026,10,30),2026),[1]);
assert.deepEqual(activeDays(original,new Date(2026,11,1),null),[1]);
assert.deepEqual(activeDays(original,new Date(2026,11,3),null),[1,3]);
assert.deepEqual(activeDays(original,new Date(2026,11,31,23,59,59),null),[1,3]);
assert.deepEqual(activeDays(original,new Date(2027,0,1),null),[]);
assert.deepEqual(activeDays(original,new Date(2027,11,1),null),[]);
assert(collect(original,gifts[0][0])); assert(!collect(original,gifts[0][0])); assert(!collect(original,'fake-gift'));
const bad=sanitize({year:2026,unlocked:[1,1,99,'3'],disabled:[99,3],found:[gifts[0][0],gifts[0][0],'fake'],makeover:'<script>',palette:'bad',wishes:'x'.repeat(700)},2026);
assert.deepEqual(bad.unlocked,[1]); assert.deepEqual(bad.disabled,[3]); assert.equal(bad.found.length,1);
assert.equal(bad.makeover,'classic'); assert.equal(bad.palette,'evergreen'); assert.equal(bad.wishes.length,500);
assert(!hasReward({found:Array(8).fill(gifts[0][0])}),'Duplicated presents cannot unlock the reward.');
assert(!hasReward({found:gifts.slice(0,7).map(g=>g[0])}));
assert(hasReward({found:gifts.map(g=>g[0])}));

const source=fs.readFileSync(path.join(__dirname,'../christmas-pack.js'),'utf8');
function setup(date, route='/index.html', local=new Map(), session=new Map(), blocked=false) {
  let clock=date, nextTimer=0;
  const timers=new Map(), events=new Map(), nodes=[];
  function element(tag) {
    const values=new Set();
    const node={tagName:tag,dataset:{},children:[],attrs:{},hidden:false,style:{setProperty(){}},
      classList:{toggle(name,on){on?values.add(name):values.delete(name)},add(name){values.add(name)},remove(name){values.delete(name)},contains:name=>values.has(name)},
      setAttribute(name,value){this.attrs[name]=value},events:{},addEventListener(type,fn){this.events[type]=fn},
      append(...children){for(const child of children){this.children.push(child);child.parentElement=this}},
      remove(){if(this.parentElement)this.parentElement.children=this.parentElement.children.filter(n=>n!==this);this.removed=true},
      getBoundingClientRect:()=>({left:10,top:10,right:210,width:200}),
      querySelector:()=>null,querySelectorAll:()=>[],focus(){this.focused=true},
      showModal(){this.open=true},close(){this.open=false;this.events.close?.();events.get('document-close')?.()}
    };
    nodes.push(node); return node;
  }
  const body=element('body'), head=element('head'), grid=element('div'), cards=new Map(); body.append(grid);
  for(const [,folder,type]of gifts)if(type==='picker') {const card=element('button');card.dataset.gameFolder=folder;grid.append(card);cards.set(folder,card);}
  const find=id=>nodes.find(n=>n.id===id);
  const document={currentScript:{src:'https://zapman.test/christmas-pack.js'},body,head,hidden:false,createElement:element,
    querySelector(selector){if(selector==='dialog[open]')return nodes.find(n=>n.tagName==='dialog'&&n.open);const folder=selector.match(/data-game-folder="([^"]+)"/);return folder?cards.get(folder[1]):null},
    querySelectorAll(selector){return selector==='[data-christmas-gift]'?nodes.filter(n=>n.dataset.christmasGift&&!n.removed):[]},
    addEventListener:(type,fn)=>events.set('document-'+type,fn)};
  const location=new URL('https://zapman.test'+route);
  const storage=map=>({getItem(key){if(blocked)throw Error('Blocked');return map.get(key)??null},setItem(key,value){if(blocked)throw Error('Blocked');map.set(key,value)}});
  const window={addEventListener:(type,fn)=>events.set(type,fn),localStorage:storage(local),sessionStorage:storage(session),matchMedia:()=>({matches:false})};
  class Clock extends Date{constructor(...args){super(...(args.length?args:[clock]))}}
  vm.runInNewContext(source,{window,document,location,Date:Clock,URL,localStorage:window.localStorage,sessionStorage:window.sessionStorage,
    history:{replaceState(_,__,href){location.href=href}},
    setTimeout(fn,delay){timers.set(++nextTimer,{fn,delay});return nextTimer},clearTimeout:id=>timers.delete(id)});
  return {api:window.ZapmanChristmas,body,find,local,session,location,cards,
    confettiCount:()=>nodes.filter(n=>n.className==='christmas-confetti'&&!n.removed).length,
    flushWelcome(){for(const[id,timer]of [...timers])if(timer.delay===0){timers.delete(id);timer.fn()}},
    date(value){clock=value;events.get('focus')()},
    giftButtons:()=>document.querySelectorAll('[data-christmas-gift]'),
    clickGift(){const button=this.giftButtons()[0];button.events.click({preventDefault(){},stopPropagation(){}});return button}
  };
}
let app=setup('2026-11-30T12:00:00');
assert(app.find('christmas-pack-button').hidden); assert(!app.body.classList.contains('christmas-pack'));
assert(app.api.unlock(1,{preview:true})); assert(app.body.classList.contains('christmas-pack'));
for(let day=2;day<=24;day++)assert(!app.api.unlock(day,{preview:true}), 'Future rewards cannot bypass preview locks.');
assert.equal(app.location.searchParams.get('christmasPreview'),'2026');
assert.equal(app.giftButtons().length,3); const found=app.clickGift(); assert(found.removed);
assert.equal(app.giftButtons().length,2,'Found presents disappear immediately without replacements.');
assert.equal(app.local.size,0,'Preview unlocks and collected gifts never write live December progress.');
assert(app.session.has('zapman-christmas-preview-2026'));
assert(new URL(app.api.withSettings('/games/tnt-parkour/index.html')).searchParams.has('christmasPreview'));
app=setup('2026-11-30T12:00:00','/games/tnt-parkour/index.html?christmasPreview=2026',app.local,app.session);
assert.equal(app.giftButtons().length,1); app.clickGift(); assert.equal(app.giftButtons().length,0);
app.date('2026-12-01T00:00:00');
assert(!app.body.classList.contains('christmas-pack'),'An open preview cannot leak unlocked extras into December.');
assert(app.find('christmas-pack-button').hidden);
assert(!app.api.unlock(3), 'The runtime also rejects a future-day reward.');
assert(app.api.unlock(1)); assert(app.local.has('zapman-christmas-2026')); assert(app.body.classList.contains('christmas-pack'));
assert(!new URL(app.api.withSettings('/index.html')).searchParams.has('christmasPreview'));
app=setup('2026-12-03T12:00:00','/index.html',app.local,app.session);
assert(app.body.classList.contains('christmas-pack'),'The pack survives a reload.');
app.api.unlock(2); app.api.unlock(3); assert(app.body.classList.contains('christmas-day-2'));
app.api.showPanel(); const panel=app.find('christmas-pack-panel');
panel.events.change({target:{id:'christmas-makeover',dataset:{},value:'frost'}});
assert.equal(app.body.dataset.christmasMakeover,'frost');
panel.events.change({target:{dataset:{christmasToggle:'2'},checked:false}});
assert(!app.body.classList.contains('christmas-day-2')); assert(app.body.classList.contains('christmas-pack'));
app.date('2026-12-24T12:00:00'); for(let day=1;day<=24;day++)assert(app.api.unlock(day));
assert(!app.find('christmas-snowglobe').hidden);
panel.events.change({target:{id:'christmas-palette',dataset:{},value:'candy'}}); assert.equal(app.body.dataset.christmasPalette,'candy');
panel.events.input({target:{id:'christmas-greeting',value:'<b>Hello!</b>'}});
assert.equal(app.find('christmas-greeting-banner').textContent,'<b>Hello!</b>','Personal text is displayed as text, never HTML.');
app.date('2027-01-01T00:00:00');
assert(!app.body.classList.contains('christmas-pack')); assert(app.find('christmas-pack-button').hidden);
assert(app.find('christmas-decorations').hidden); assert(app.find('christmas-greeting-banner').hidden);
assert.equal(app.giftButtons().length,0); assert(!panel.open);
app=setup('2026-12-01T12:00:00','/index.html',new Map([['zapman-advent-2026','[1]']]));
assert(app.body.classList.contains('christmas-pack'),'Previously opened Door 1 gets its new reward.');
const futureSaved = new Map([['zapman-christmas-2026',JSON.stringify({year:2026,unlocked:[1,2,3,24]})]]);
app=setup('2026-12-01T12:00:00','/index.html',futureSaved);
assert(!app.body.classList.contains('christmas-day-2'), 'Saved future rewards cannot activate early.');
app.api.showPanel(); assert(app.find('christmas-pack-panel').innerHTML.includes('data-christmas-toggle="2" disabled'));
app.date('2026-12-02T00:00:00');
assert(app.body.classList.contains('christmas-day-2')); assert(!app.body.classList.contains('christmas-day-3'));
app=setup('2026-11-30T12:00:00','/index.html?christmasPreview=2026',new Map(),new Map([['zapman-christmas-preview-2026',JSON.stringify({year:2026,unlocked:[1,2,3,24]})]]));
assert(!app.body.classList.contains('christmas-day-2'), 'Old all-door preview progress follows the new locks.');
app=setup('2026-12-02T12:00:00','/index.html',new Map(),new Map(),true);
assert(app.api.unlock(1)); app.api.unlock(2); app.date('2026-12-02T13:00:00'); assert(app.body.classList.contains('christmas-day-2'));
for(const [,folder,type]of gifts)if(type==='game') {
  const game=setup('2026-12-02T12:00:00',`/games/${folder}/index.html`,new Map([['zapman-advent-2026','[1]']]));
  assert.equal(game.giftButtons().length,1,folder+' has its own collectable present.');
}
app=setup('2026-11-30T12:00:00'); app.flushWelcome(); assert(!app.find('christmas-welcome'));
app.api.unlock(1,{preview:true}); app.flushWelcome();
assert(app.find('christmas-welcome').open); assert(app.find('christmas-welcome').innerHTML.includes('Christmas is here!'));
assert.equal(app.local.size,0,'Preview welcome does not dismiss the real December greeting.');
app.find('christmas-welcome').close(); app.flushWelcome(); assert(!app.find('christmas-welcome').open);
app.date('2026-12-01T00:00:00'); app.api.showPanel(); app.flushWelcome();
assert(!app.find('christmas-welcome').open,'The greeting waits while settings are open.');
app.find('christmas-pack-panel').close(); app.flushWelcome(); assert(app.find('christmas-welcome').open);
app.find('christmas-welcome').close(); app.flushWelcome();
const welcomeStorage=app.local; app=setup('2026-12-02T12:00:00','/index.html',welcomeStorage); app.flushWelcome();
assert(!app.find('christmas-welcome'),'The live welcome appears once per Christmas season.');
app.date('2027-12-01T00:00:00'); app.flushWelcome(); assert(app.find('christmas-welcome').open);
app.date('2028-01-01T00:00:00'); assert(!app.find('christmas-welcome').open,'The greeting also closes at seasonal expiry.');

// Finish the actual hunt across the picker and all five game pages.
function finishHunt(preview=false) {
  const local=new Map(), session=new Map(), date=preview?'2026-11-30T12:00:00':'2026-12-01T12:00:00';
  let hunt=setup(date,'/index.html',local,session); hunt.api.unlock(1,{preview});
  while(hunt.giftButtons().length)hunt.clickGift();
  let total=3;
  for(const [,folder,type]of gifts)if(type==='game') {
    hunt=setup(date,`/games/${folder}/index.html${preview?'?christmasPreview=2026':''}`,local,session);
    assert(!hunt.body.classList.contains('christmas-golden'),'Seven presents are not enough.');
    hunt.clickGift(); total++;
    assert.equal(hunt.body.classList.contains('christmas-golden'),total===8);
  }
  assert(hunt.confettiCount()>0,'The last present celebrates without waiting for Door 22.');
  assert(!hunt.find('christmas-reward'),'An active game is not interrupted by the reward dialog.');
  const saved=JSON.parse((preview?session:local).get(preview?'zapman-christmas-preview-2026':'zapman-christmas-2026'));
  assert.deepEqual(saved.unlocked,[1],'The bonus never unlocks future calendar doors.');
  assert(!saved.rewardCelebrated);
  hunt=setup(date,'/index.html'+(preview?'?christmasPreview=2026':''),local,session);
  hunt.flushWelcome(); assert(hunt.find('christmas-reward').open);
  assert(hunt.find('christmas-reward').innerHTML.includes('Golden Christmas unlocked!'));
  hunt.find('christmas-reward').close(); hunt.flushWelcome();
  if(hunt.find('christmas-welcome')?.open){hunt.find('christmas-welcome').close();hunt.flushWelcome()}
  return {hunt,local,session,date};
}
let completed=finishHunt(); app=completed.hunt;
assert(app.find('christmas-pack-button').textContent.includes('Present Champion'));
app.api.showPanel();
app.find('christmas-pack-panel').events.change({target:{id:'christmas-golden-toggle',dataset:{},checked:false}});
assert(!app.body.classList.contains('christmas-golden')); assert(app.find('christmas-pack-button').classList.contains('is-champion'));
app=setup(completed.date,'/index.html',completed.local,completed.session); app.flushWelcome();
assert(!app.body.classList.contains('christmas-golden'),'The reward preference survives reload.');
assert(!app.find('christmas-reward'),'The unlock dialog does not repeat after reload.');
app.api.showPanel();app.find('christmas-pack-panel').events.change({target:{id:'christmas-golden-toggle',dataset:{},checked:true}});
assert(app.body.classList.contains('christmas-golden'));
app.date('2027-01-01T00:00:00');assert(!app.body.classList.contains('christmas-golden'));
completed=finishHunt(true); app=completed.hunt;
assert.equal(completed.local.size,0,'A completed preview hunt never writes live rewards.');
app.date('2026-12-01T00:00:00');assert(!app.body.classList.contains('christmas-golden'));
const legacy={year:2026,unlocked:[1],found:gifts.map(g=>g[0])};
app=setup('2026-12-02T12:00:00','/index.html',new Map([['zapman-christmas-2026',JSON.stringify(legacy)]]));
assert(app.body.classList.contains('christmas-golden'),'An already completed hunt receives the new reward.');
console.log('Passed seasonal features, eight-present reward gating, full hunts across six pages, instant celebration, saved champion badge/theme controls, one-time reward dialog, legacy progress, preview isolation and January expiry.');
