const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict");
const source = fs.readFileSync(require.resolve("../display-settings.js"),"utf8");
const data = new Map();
const noop = ()=>{};
function page(href) {
  const window = {addEventListener:noop,dispatchEvent:noop};
  const document = {
    currentScript:{src:new URL("display-settings.js",href).href},
    documentElement:{classList:{toggle:noop},style:{setProperty:noop}},
    createElement:()=>({style:{}}),head:{append:noop},addEventListener:noop
  };
  vm.runInNewContext(source,{URL,window,document,location:{href},setTimeout:noop,
    localStorage:{getItem:key=>data.get(key),setItem:(k,v)=>data.set(k,v)},CustomEvent:class {}});
  document.body={append:noop};
  return window;
}
const url = "https://zapman.uk/index.html?speedyKart=1";
const {ZapmanWallet:w,ZapmanDisplay:d} = page(url);
assert.equal(d.get().speedyKart,false);
assert.equal(w.buy("speedyKart"),false);
for(let i=0;i<8;i++){
  const before=w.coins;
  w.award();
  assert([1,2].includes(w.coins-before));
}
const total=w.coins;
assert(w.buy("speedyKart"));
assert(!w.buy("speedyKart"));
assert.equal(w.coins,total-6);
d.set("speedyKart",true);
const reload=page(url);
assert.equal(reload.ZapmanWallet.coins,total-6);
assert(reload.ZapmanWallet.owns("speedyKart") && reload.ZapmanDisplay.get().speedyKart);
const link=page("file:///arcade/index.html").ZapmanDisplay.withSettings("game.html");
data.clear();
assert.equal(page(link).ZapmanWallet.coins,total-6);
