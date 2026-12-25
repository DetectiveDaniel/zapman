(() => {
  const finish = 3240;
  const obstacles = [
    ["house",65,346,156],["umbrella",321,313,100],["fan",462,405,82],
    ["tower",625,268,119],["can",880,385,70],["house",1040,330,154],
    ["tower",1320,203,128],["fan",1570,375,82],["umbrella",1740,317,100],
    ["tower",1990,238,119],["can",2190,385,70],["house",2370,324,156],
    ["tower",2630,192,119],["fan",2840,390,82],["umbrella",3010,318,100]
  ].map(([kind,x,y,w])=>({kind,x,y,w}));
  const boxes = [[826,174],[1870,190],[2810,123]];
  function create(award=()=>{},cheat=()=>false){
    const s={trails:false};
    function reset(){
      Object.assign(s,{mode:"ready",x:155,y:210,speed:55,pressure:5,vy:0,time:0,
        shield:0,reason:"",trail:[],collected:new Set(),wind:0,birds:[]});
      weather();
    }
    function weather(){
      s.wind=Math.floor(s.time/6)*Math.PI*.75+.32;
      s.birds=[535,1010,1510,1820,2270,2550,2970].map((x,i)=>({
        x:x+60*Math.sin(s.time*1.1+i),y:157+95*Math.sin(s.time*1.52+i*3.7+1.1)
      }));
    }
    function end(reason){
      if(s.mode==="won"||s.mode==="lost")return;
      s.mode="lost";s.reason=reason;
    }
    function toggle(){
      if(["won","lost"].includes(s.mode))reset();
      s.mode=s.mode==="flying"?"paused":"flying";
    }
    function adjust(key,delta){
      if(["won","lost"].includes(s.mode))return;
      const [lo,hi]=key==="speed"?[15,95]:[1,9];
      s[key]=Math.max(lo,Math.min(hi,s[key]+delta));
    }
    function step(dt){
      if(s.mode!=="flying")return;
      s.time+=dt;
      weather();
      s.shield=Math.max(0,s.shield-dt);
      // Neutral pressure holds altitude. Wind adds just two pixels per second.
      s.vy+=((5-s.pressure)*41-s.vy)*(1-Math.exp(-7*dt));
      s.x+=(s.speed*2+2*Math.cos(s.wind))*dt;
      s.y+=(s.vy+2*Math.sin(s.wind))*dt;
      if(s.trails&&(!s.trail.length||s.x-s.trail.at(-1)[0]>=5))s.trail.push([s.x,s.y+16]);
      // Two separate hit areas for the canopy and the narrower gondola.
      const hit=(x,y,w,h)=>Math.abs(s.x-x)<w+34&&Math.abs(s.y-24-y)<h+25 ||
        Math.abs(s.x-x)<w+20&&Math.abs(s.y+20-y)<h+22;
      boxes.forEach(([x,y],i)=>{
        if(!s.collected.has(i)&&hit(x,y,20,20)){s.collected.add(i);s.shield=5;}
      });
      if(s.shield>0||cheat()){
        s.y=Math.max(51,Math.min(464,s.y));
      }else{
        if(s.y<=49||s.y>=466)return end("You hit the edge of the sky.");
        for(const b of s.birds)if(hit(b.x,b.y,23,13))return end("A bird popped your balloon!");
        for(const o of obstacles){
          const roof=o.kind==="house"?Math.min(62,Math.max(0,Math.abs(s.x-o.x)-20)*62/(o.w/2)):0;
          if(hit(o.x,o.y+roof+260,o.w/2,260))return end("You clipped the "+o.kind+"!");
        }
      }
      if(s.x>=finish){s.mode="won";award();}
    }
    reset();
    return {s,toggle,adjust,end,step,invincible:()=>s.shield>0||cheat()};
  }
  globalThis.BalloonBrigade={create,finish,obstacles,boxes};
})();
