(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  const {create,finish,obstacles,boxes}=BalloonBrigade;
  const game=create(()=>window.ZapmanWallet?.award(),()=>window.ZapmanDisplay?.get().invincibility);
  const {s}=game;
  const scene=$("world"), actors=$("actors"), sky=$("sky");
  const repeat=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join("");
  function drawObject({x,y,w,kind}){
    const r=w/2;
    const art={
      house:`<rect x="-72" y="57" width="144" height="180" fill="#ffce74"/>
        <path d="M-78 62L0 0L78 62Z" fill="#ff7151"/>
        <path d="M-51 48L0 10L51 48M-13 12V52M13 12V52" stroke="#ac483a" fill="none"/>
        <rect x="-50" y="77" width="100" height="41" rx="4" fill="#95e1ef"/>
        <path d="M-50 98H50M0 77V118M-20 190V133H20V190" fill="#24a999"/>`,
      tower:`<rect x="-${r}" width="${w}" height="360" rx="6" fill="#fbab86"/>
        <rect x="-${r}" width="${w}" height="14" rx="5" fill="#ffe6a6"/>
        <rect x="-41" y="19" width="84" height="328" stroke="none" fill="url(#windows)"/>`,
      umbrella:`<path d="M-50 47Q0-48 50 47Q20 32 0 47Q-23 32-50 47Z" fill="#f66051"/>
        <path d="M-14 41Q0-38 14 41L0 47Z" fill="#ffce4c"/>
        <path d="M0 47V89Q0 108-15 95M-13 99L-29 134L-46 155M-29 154L-44 198M-25 154L-14 198" fill="none" stroke-width="7"/>
        <rect x="-44" y="127" width="32" height="39" rx="10" fill="#43c39f"/>
        <circle cx="-29" cy="113" r="16" fill="#ffcf9f"/>
        <path d="M-44 110Q-34 86-14 106L-24 104L-34 110Z" fill="#613929"/>
        <path d="M-33 114h1M-24 114h1M-31 120l4 1" />`,
      fan:`<path d="M-8 34L-14 130H14L8 34Z" fill="#558a9f"/>
        <circle cy="41" r="40" fill="#fff4d0"/>
        <g fill="#3ebcb8">${repeat(4,i=>`<path d="M0 41Q-36 25-12 12Q9 0 0 41Z" transform="rotate(${i*90} 0 41)"/>`)}
        <circle cy="41" r="7" fill="#ffbf3b"/></g>`,
      can:`<path d="M0 58V160" stroke-width="10"/><g transform="rotate(-13 0 60)"><rect x="-31" y="7" width="62" height="97" rx="15" fill="#7acfc7"/>
        <ellipse cy="12" rx="30" ry="10" fill="#fff4c9"/><ellipse cy="11" rx="10" ry="4"/>
        <path d="M4 30L-16 62H-2L-5 87L17 50H4Z" fill="#ffd749"/></g>`
    };
    return `<g transform="translate(${x} ${y})">${art[kind]}</g>`;
  }
  $("distance").innerHTML=repeat(14,i=>`<use href="#cloud" x="${i*216-55}" y="${80+(i*89)%210}" opacity=".83"/>`)+
    repeat(40,i=>`<rect x="${i*74}" y="${364+60*Math.sin(i*9)}" width="69" height="230" rx="6" fill="#79b8c2" opacity=".35"/>`);
  scene.innerHTML=obstacles.map(drawObject).join("")+`
    <rect y="509" width="4200" height="30" fill="#72c69b"/>
    <g transform="translate(${finish} 0)">
      <path d="M0 0V509" stroke-dasharray="9 12" stroke-width="6" stroke="#27796a"/>
      <path d="M-69 509V365H69V509" fill="#ffda73"/>
      <rect x="-91" y="326" width="182" height="65" rx="6" fill="white"/>
      <text text-anchor="middle" fill="#173650" stroke="none" font-family="Chewy,sans-serif" font-size="40" y="371">FINISH</text>
      <text text-anchor="middle" fill="#173650" stroke="none" font-weight="bold" y="435">Zapman.uk<tspan x="0" dy="26">says</tspan><tspan x="0" dy="26">Well done!</tspan></text>
    </g>`;
  actors.innerHTML=boxes.map(([x,y])=>`<use href="#gift" x="${x}" y="${y}"/>`).join("")+
    repeat(s.birds.length,()=>'<use href="#bird"/>');
  function viewport(){
    const width=Math.min(1040,Math.max(574,sky.clientWidth*1.45));
    sky.setAttribute("viewBox",`0 0 ${width} 520`);
    return width;
  }
  let width=viewport(),lastMode="",painted=0;
  new ResizeObserver(()=>{width=viewport();}).observe(sky);
  function draw(){
    const offset=Math.max(0,s.x-width*.26);
    $("distance").setAttribute("transform",`translate(${-offset*.32})`);
    for(const g of [scene,actors,$("trail")])g.setAttribute("transform",`translate(${-offset})`);
    $("craft").setAttribute("transform",`translate(${s.x} ${s.y}) rotate(${s.vy*.04})`);
    $("bubble").style.display=game.invincible()?"":"none";
    boxes.forEach((_,i)=>actors.children[i].style.display=s.collected.has(i)?"none":"");
    s.birds.forEach((b,i)=>actors.children[i+boxes.length].setAttribute("transform",`translate(${b.x} ${b.y})`));
    if(painted>s.trail.length){$("trail").replaceChildren();painted=0;}
    while(painted<s.trail.length){
      const [x,y]=s.trail[painted++];
      const dot=document.createElementNS("http://www.w3.org/2000/svg","circle");
      dot.setAttribute("cx",x);dot.setAttribute("cy",y);dot.setAttribute("r",6);
      dot.setAttribute("fill",`hsl(${x*.7} 84% 57%)`);
      $("trail").append(dot);
    }
    $("progress").style.width=Math.min(100,(s.x-155)/(finish-155)*100)+"%";
    $("arrow").style.transform=`rotate(${s.wind}rad)`;
    $("status").textContent=s.shield>0?"Invincible "+s.shield.toFixed(1)+"s":game.invincible()?"Invincible":"";
    if(lastMode!==s.mode)displayMode();
  }
  function displayMode(){
    lastMode=s.mode;
    if(s.mode==="flying")sky.unpauseAnimations();
    else sky.pauseAnimations();
    const paused=s.mode==="paused", lost=s.mode==="lost", won=s.mode==="won";
    $("message").hidden=s.mode==="flying";
    $("pause").textContent=paused?"Resume":"Pause game";
    $("pause").disabled=!paused&&s.mode!=="flying";
    $("quit").disabled=lost||won;
    document.querySelectorAll("[data-step]").forEach(el=>el.disabled=lost||won);
    if(s.mode==="ready"||s.mode==="flying")return;
    $("result").textContent=won?"Well done!":lost?"Game over":"Flight paused";
    $("detail").textContent=won?"Zapman.uk salutes the Balloon Brigade!":lost?s.reason:"Your balloon is holding position.";
    $("start").textContent=paused?"Resume →":won?"Fly again →":"Try again →";
  }
  function adjust(key,n){
    game.adjust(key,n);
    $("speed").textContent=s.speed+" mph";
    $("pressure").textContent=s.pressure;
  }
  function toggle(){
    if(window.ZapmanEducation?.blocked)return;
    game.toggle();adjust("speed",0);draw();
  }
  function pause(){
    if(s.mode==="flying"||s.mode==="paused")toggle();
  }
  $("pause").onclick=pause;
  $("start").onclick=toggle;
  sky.addEventListener("click",()=>{if(s.mode==="ready")toggle();});
  $("quit").onclick=()=>{game.end("You ended your flight.");draw();};
  $("trails").onchange=()=>{
    s.trails=$("trails").checked;
    if(!s.trails)s.trail=[];
    draw();
  };
  document.querySelectorAll("[data-step]").forEach(btn=>btn.onclick=()=>adjust(btn.dataset.key,Number(btn.dataset.step)));
  const keys={arrowup:["pressure",1],arrowdown:["pressure",-1],arrowleft:["speed",-5],arrowright:["speed",5]};
  window.addEventListener("keydown",event=>{
    if(window.ZapmanEducation?.blocked||event.target.closest?.("dialog"))return;
    const key=event.key.toLowerCase();
    if(keys[key]){event.preventDefault();adjust(...keys[key]);}
    if(event.repeat)return;
    if(key==="t")$("trails").click();
    if(key==="p"||key==="escape")pause();
    if(key===" "&&!event.target.closest?.("button,input")){event.preventDefault();toggle();}
  });
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&s.mode==="flying")pause();});
  window.ZapmanEducation?.register({lost:()=>s.mode==="lost",restore:()=>{game.toggle();adjust("speed",0);draw();},release:()=>{}});
  window.ZapmanArcadeAudio?.register(()=>({active:s.mode==="flying",paused:s.mode==="paused",lost:s.mode==="lost",won:s.mode==="won",reward:s.collected.size,mood:"flight"}));
  let last=performance.now();
  function frame(now){
    let dt=Math.min(.08,(now-last)/1000);last=now;
    if(s.mode==="flying"&&!window.ZapmanEducation?.blocked){
      while(dt>0){const t=Math.min(dt,1/90);game.step(t);dt-=t;}
      draw();
    }
    requestAnimationFrame(frame);
  }
  adjust("speed",0);draw();requestAnimationFrame(frame);
})();
