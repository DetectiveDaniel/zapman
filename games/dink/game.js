(() => {
  const $=id=>document.getElementById(id);
  const canvas=document.querySelector("canvas"), c=canvas.getContext("2d");
  const archer=new Image();archer.src="dink.svg";
  const saveKey="dink-drydrel-v1";
  let cleared=[];
  try{const data=JSON.parse(localStorage.getItem(saveKey));if(Array.isArray(data))cleared=data;}catch{}
  const {regions,create}=Drydrel;
  const game=create(()=>{
    try{localStorage.setItem(saveKey,JSON.stringify([...s.clear]));}catch{}
    window.ZapmanWallet?.award();
  },key=>window.ZapmanDisplay?.get()[key],cleared);
  const {s}=game, keys=new Set();
  let aim=null,held=false,roll=false,fireOnce=false;
  function release(){keys.clear();held=false;aim=null;roll=false;fireOnce=false;}
  function sync(){
    release();
    const map=s.mode==="map",active=s.mode==="play";
    $("count").textContent=s.clear.has(4)?"Drydrel saved":`◆ ${s.clear.size} / 4 seals`;
    $("map").hidden=$("guide").hidden=!map;
    $("battle").hidden=map;
    $("controls").hidden=$("help").hidden=!active;
    $("dialog").hidden=active||map;
    if(map){
      $("map").replaceChildren();
      regions.forEach((r,i)=>{
        const b=document.createElement("button");
        b.style.left=r.x+"%";b.style.top=r.y+"%";
        b.disabled=!game.unlocked(i);
        b.textContent=(s.clear.has(i)?"✓ ":b.disabled?"🔒 ":"")+r.name;
        if(s.clear.has(i))b.className="done";
        b.onclick=()=>{game.enter(i);sync();};
        $("map").append(b);
      });
      $("guide").innerHTML="<b>Drydrel</b> (Dr-oo-da-le) · "+(s.clear.has(4)?"Dink saved the realm! Revisit any region.":game.unlocked(4)?"The seal is broken. Face Gronda’s dragon!":"Choose a region. Win four seals to open Gronda Keep.");
    }else if(active){canvas.focus({preventScroll:true});draw();}
    else{
      const [title,body,action]={
        paused:["Paused",regions[s.id].name,"Resume"],
        lost:["Dink has fallen","Dodge the glowing shots. Keep moving while you shoot.","Try again"],
        clear:[regions[s.id].name+" saved!",game.unlocked(4)?"All four seals shine. Gronda Keep is open!":"The monsters are gone. Choose your next adventure.","Replay"],
        won:["The Legend of Gronda","The dragon falls. Dink raises her bow as sunlight returns to Drydrel.","Fight again"]
      }[s.mode];
      document.querySelector("h2").textContent=title;
      $("dialog").querySelector("p").textContent=body;
      $("again").textContent=action;
      $(s.mode==="clear"?"back":"again").focus({preventScroll:true});
    }
  }
  function pause(){if(s.mode==="play"){s.mode="paused";sync();}}
  function toMap(){s.mode="map";sync();}
  $("back").onclick=$("home").onclick=toMap;
  $("pause").onclick=pause;
  $("again").onclick=()=>{if(s.mode==="paused")s.mode="play";else game.enter(s.id);sync();};
  window.addEventListener("keydown",e=>{
    if(s.mode!=="play"||window.ZapmanEducation?.blocked)return;
    if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code))e.preventDefault();
    keys.add(e.code);
    if(e.code==="ShiftLeft"||e.code==="ShiftRight")roll=!e.repeat;
    if(e.code==="Escape"||e.code==="KeyP")pause();
  });
  window.addEventListener("keyup",e=>keys.delete(e.code));
  window.addEventListener("blur",pause);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)pause();});
  $("dash").onpointerdown=()=>roll=true;
  function point(e){
    const b=canvas.getBoundingClientRect();
    aim={x:(e.clientX-b.left)*960/b.width,y:(e.clientY-b.top)*540/b.height};
  }
  for(const target of [canvas,$("fire")]){
    target.onpointerdown=e=>{
      if(s.mode!=="play")return;
      target.setPointerCapture(e.pointerId);held=true;
      if(target===canvas)point(e);
      fireOnce=true;
    };
    target.onpointermove=e=>{if(target===canvas&&held&&aim)point(e);};
    target.onpointerup=target.onlostpointercapture=target.onpointercancel=()=>{held=false;if(!fireOnce)aim=null;};
  }
  function circle(x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  }
  function polygon(color,...pts){
    c.fillStyle=color;c.beginPath();c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    c.closePath();c.fill();
  }
  function terrain(){
    const r=regions[s.id];
    c.fillStyle=r.ground;c.fillRect(0,0,960,540);
    window.ZapmanDisplay?.paintTexture?.(c,0,0,960,540,.24);
    c.fillStyle="#fff5bd33";c.beginPath();c.ellipse(480,280,354,183,-.15,0,Math.PI*2);c.fill();
    for(let i=1;i<220;i++){
      const x=i*241%960,y=i*i*17%540;
      c.fillStyle=i%3?"#23185017":"#ffffff48";c.fillRect(x,y,9,4);
      if(i%7===0)circle(x+4,y-4,3,r.edge+"65");
    }
    if(s.id===4){
      c.strokeStyle="#ffd97785";c.lineWidth=4;c.beginPath();c.arc(480,275,153,0,Math.PI*2);c.stroke();
      for(let i=0;i<12;i++)circle(480+153*Math.cos(i*Math.PI/6),275+153*Math.sin(i*Math.PI/6),7,"#ffcf84");
    }
    for(let i=0;i<84;i++){
      const x=i<52?i%26*38:i%2?955:4,y=i<52?i<26?16:540:i%16*36;
      c.save();c.translate(x,y);
      const h=25+11*Math.sin(i*2);
      if(s.id===0||s.id===3){
        circle(0,0,h,r.edge);circle(-5,-7,h*.75,s.id===0?"#549146":"#835497");
        circle(-11,-13,h*.34,s.id===0?"#99c851":"#ce8acf");
      }else if(s.id===1){
        polygon(r.edge,-24,12,0,-h,24,12);polygon("white",-13,-h/2,0,-h,13,-h/2,0,-h/3);
      }else{
        c.fillStyle=r.edge;c.fillRect(-18,-h,36,40);c.fillStyle="#ffc483";c.fillRect(-18,-h,36,6);
      }
      c.restore();
    }
  }
  function monster(f){
    const dragon=f.type==="dragon",bat=f.type==="bat",wolf=f.type==="wolf";
    const color={wolf:"#405774",bat:"#703778",slime:"#58bb49",golem:"#935436",dragon:"#b83250"}[f.type];
    c.save();c.translate(f.x,f.y);c.scale(f.r/22,f.r/22);
    circle(0,10,20,"#18203340");
    c.translate(0,Math.sin(s.time*6+f.phase)*3);
    if(f.hit)c.globalAlpha=.55;
    const dark="#241934";
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      if(bat||dragon){
        const tip=-27+10*Math.sin(s.time*10);
        polygon(dark,12,2,27,-16,47,tip,39,13,27,7,17,16);
        polygon(color,17,1,30,-13,43,tip+5,35,7,26,2,17,10);
      }
      if(wolf||dragon||bat)polygon(dark,5,-13,23,-32,20,-3);
      if(f.type==="golem")circle(22,9,10,dark);
      c.restore();
    }
    circle(0,0,22,dark);circle(0,-1,19,color);
    if(f.type==="slime")circle(-8,-12,4,"#c8ff9c");
    if(dragon)polygon("#ffcd57",-13,-15,-17,-28,-6,-23,0,-34,6,-23,17,-28,13,-15);
    for(const j of [-1,1]){
      circle(j*9,-1,5,"#fff7b0");circle(j*8,0,2,dark);
      polygon("white",j*9,8,j*4,8,j*6,14);
    }
    c.fillStyle=dark;c.fillRect(-21,-42,42,5);
    c.fillStyle="#ff6473";c.fillRect(-20,-41,40*f.hp/f.max,3);
    c.restore();
  }
  function draw(){
    const p=s.hero;
    terrain();
    for(const f of s.foes)monster(f);
    for(const a of s.shots){circle(a.x,a.y,13,"#872642");circle(a.x,a.y,9,"#ff6b37");circle(a.x,a.y,5,"#fffda6");}
    for(const a of s.arrows){
      c.save();c.translate(a.x,a.y);c.rotate(a.angle);
      c.fillStyle="#11435b";c.fillRect(-22,-3,25,6);c.fillStyle="#89ffff";c.fillRect(-22,-1,25,2);
      polygon("#f6ffff",0,-6,12,0,0,6);c.restore();
    }
    c.save();c.translate(p.x,p.y);
    circle(0,19,20,"#12253444");
    if(p.hurt&&Math.sin(s.time*28)>0)c.globalAlpha=.45;
    c.scale(p.face,1);c.translate(0,p.walking?3*Math.sin(s.time*18):0);
    if(archer.naturalWidth)c.drawImage(archer,-30,-36,60,66);
    c.restore();
    for(const a of s.sparks)circle(a.x,a.y,10*a.life,a.color);
    $("life").textContent="♥".repeat(p.hp)+"♡".repeat(6-p.hp);
    $("place").textContent=regions[s.id].name+" · "+(s.id===4?"Dragon":`Wave ${s.wave}/2`);
    $("dash").disabled=p.rest>0;
  }
  let last=performance.now();
  function frame(now){
    let dt=Math.min(.06,(now-last)/1000);last=now;
    if(s.mode==="play"&&!window.ZapmanEducation?.blocked){
      const down=(a,b)=>Number(keys.has(a)||keys.has(b));
      const input={x:down("ArrowRight","KeyD")-down("ArrowLeft","KeyA"),y:down("ArrowDown","KeyS")-down("ArrowUp","KeyW"),fire:held||fireOnce||keys.has("Space"),aim,dash:roll};
      while(dt>0){const step=Math.min(dt,1/90);game.step(step,input);dt-=step;}
      roll=fireOnce=false;if(!held)aim=null;
      draw();
      if(s.mode!=="play")sync();
    }
    requestAnimationFrame(frame);
  }
  window.ZapmanEducation?.register({lost:()=>s.mode==="lost",restore:()=>{game.enter(s.id);sync();},release});
  window.ZapmanArcadeAudio?.register(()=>({active:s.mode==="play",paused:s.mode==="paused",won:["won","clear"].includes(s.mode),lost:s.mode==="lost",health:s.hero?.hp,shots:s.arrows?.length,mood:"fantasy"}));
  sync();requestAnimationFrame(frame);
})();
