(() => {
  const regions = [
    ["Fernwood",22,32,"#91ba69","#345d48","slime","bat"],
    ["Frostpeak",68,20,"#bbdef0","#496583","wolf","golem"],
    ["Sunfall Ruins",77,67,"#e8af69","#9b4d39","golem","slime"],
    ["Violet Marsh",29,76,"#aaa0ce","#594975","bat","wolf"],
    ["Gronda Keep",49,46,"#8c7398","#382642","dragon","bat"]
  ].map(([name,x,y,ground,edge,first,second])=>({name,x,y,ground,edge,first,second}));
  const stats={
    slime:[2,52,21], wolf:[3,78,24], bat:[2,96,18], golem:[5,38,27], dragon:[34,65,47]
  };
  function create(award=()=>{},cheat=()=>false,cleared=[]){
    const s={mode:"map",clear:new Set(cleared.filter(i=>regions[i])),id:0};
    const unlocked=i=>i!==4||regions.slice(0,4).every((_,j)=>s.clear.has(j));
    const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
    const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
    function spawn(type,x,y){
      const [hp,speed,r]=stats[type];
      s.foes.push({x,y,hp,max:hp,speed,r,type,phase:s.foes.length*1.3,wait:1+s.foes.length*.45,hit:0});
    }
    function wave(){
      const {first,second}=regions[s.id];
      if(s.id===4){
        spawn("dragon",480,108);
        spawn("bat",124,180);spawn("bat",836,180);
      }else{
        spawn(first,130,130);spawn(second,820,120);spawn(first,805,420);
        if(s.wave===2){spawn(second,140,410);spawn(first,480,85);}
      }
    }
    function enter(id){
      if(!regions[id]||!unlocked(id))return false;
      Object.assign(s,{mode:"play",id,time:0,wave:1,foes:[],shots:[],arrows:[],sparks:[],
        hero:{x:480,y:323,hp:6,hurt:0,cool:0,dash:0,rest:0,dx:1,dy:0,face:1,walking:false}});
      wave();return true;
    }
    function burst(a,color){
      for(let i=0;i<12;i++)s.sparks.push({x:a.x,y:a.y,vx:Math.sin(i*2.4)*100,vy:Math.cos(i*2.4)*100,life:.3,color});
    }
    function hurt(){
      const p=s.hero;
      if(p.hurt>0||p.dash>0||cheat("invincibility"))return;
      p.hurt=1.15;burst(p,"#ff6363");
      if(--p.hp===0)s.mode="lost";
    }
    function step(dt,input){
      if(s.mode!=="play")return;
      s.time+=dt;
      const p=s.hero;
      for(const k of ["hurt","dash","rest","cool"])p[k]=Math.max(0,p[k]-dt);
      const length=Math.hypot(input.x,input.y);
      p.walking=length>0;
      if(length&&p.dash<=0){p.dx=input.x/length;p.dy=input.y/length;}
      if(input.dash&&!p.rest){p.dash=.16;p.rest=1.4;burst(p,"#8ffff9");}
      const speed=p.dash?675:length?225:0;
      p.x=clamp(p.x+p.dx*speed*dt,48,912);
      p.y=clamp(p.y+p.dy*speed*dt,70,497);
      if(input.x)p.face=Math.sign(input.x);
      if(input.fire&&!p.cool){
        const target=input.aim||s.foes.reduce((a,b)=>distance(a,p)<distance(b,p)?a:b);
        const angle=Math.atan2(target.y-p.y,target.x-p.x);
        p.face=Math.cos(angle)<0?-1:1;
        s.arrows.push({x:p.x,y:p.y,angle});p.cool=.24;
      }
      for(const a of s.arrows){
        a.x+=Math.cos(a.angle)*dt*640;a.y+=Math.sin(a.angle)*dt*640;
        const f=s.foes.find(f=>f.hp>0&&distance(a,f)<f.r+6);
        if(f){
          a.used=true;f.hit=.12;f.hp=cheat("oneHitKills")?0:f.hp-1;
          burst(f,f.hp?"#b4fffc":"#ffdb62");
        }
      }
      s.arrows=s.arrows.filter(a=>!a.used&&a.x>0&&a.x<960&&a.y>0&&a.y<540);
      s.foes=s.foes.filter(f=>f.hp>0);
      if(!s.foes.length){
        s.shots=[];s.arrows=[];
        if(s.wave===1&&s.id!==4){s.wave++;p.hp=Math.min(6,p.hp+1);p.hurt=1;wave();}
        else{s.clear.add(s.id);s.mode=s.id===4?"won":"clear";award(s.id);}
        return;
      }
      for(const f of s.foes){
        f.hit=Math.max(0,f.hit-dt);
        f.wait-=dt;
        const dragon=f.type==="dragon", ranged=dragon||f.type==="golem";
        const angle=Math.atan2(p.y-f.y,p.x-f.x);
        const chase=angle+(f.type==="bat" ? .75*Math.sin(s.time*5+f.phase) : 0);
        const pace=f.type==="wolf"&&f.wait<.3?225:f.speed;
        if(!ranged||distance(p,f)>225){
          f.x+=Math.cos(chase)*pace*dt;f.y+=Math.sin(chase)*pace*dt;
        }
        if(f.wait<=0){
          f.wait=dragon?1.38:2.6;
          if(ranged){
            const count=dragon?(f.hp<18?3:2):0;
            for(let i=-count;i<=count;i++){
              const dir=angle+i*.28;
              s.shots.push({x:f.x,y:f.y,vx:Math.cos(dir)*203,vy:Math.sin(dir)*203});
            }
          }
        }
        if(distance(p,f)<f.r+15)hurt();
      }
      for(const a of s.shots){
        a.x+=a.vx*dt;a.y+=a.vy*dt;
        if(distance(a,p)<23){hurt();a.used=true;}
      }
      s.shots=s.shots.filter(a=>!a.used&&a.x>0&&a.x<960&&a.y>0&&a.y<540);
      for(const a of s.sparks){a.life-=dt;a.x+=a.vx*dt;a.y+=a.vy*dt;}
      s.sparks=s.sparks.filter(a=>a.life>0);
    }
    return {s,step,enter,unlocked};
  }
  globalThis.Drydrel={create,regions};
})();
