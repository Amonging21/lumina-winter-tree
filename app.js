(() => {
  "use strict";
  const TAU = Math.PI * 2;
  const treeCanvas = document.getElementById("treeCanvas");
  const treeCtx = treeCanvas.getContext("2d", { alpha: true });
  const snowCanvas = document.getElementById("snow");
  const snowCtx = snowCanvas.getContext("2d", { alpha: true });
  const bloomButton = document.getElementById("bloomButton");
  const bloomText = document.getElementById("bloomText");
  const randomizeButton = document.getElementById("randomizeButton");
  const audioToggle = document.getElementById("audioToggle");
  const timeSlider = document.getElementById("timeSlider");
  const timeReadout = document.getElementById("timeReadout");
  const timeCaption = document.getElementById("timeCaption");
  const countdown = document.getElementById("countdown");
  const countdownNote = document.getElementById("countdownNote");
  const paletteSwatches = document.getElementById("paletteSwatches");
  const paletteName = document.getElementById("paletteName");
  const toast = document.getElementById("toast");
  const toastText = document.getElementById("toastText");
  const stageMode = document.getElementById("stageMode");
  const hintChip = document.getElementById("hintChip");
  const modal = document.getElementById("aboutModal");
  const root = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const state = {
    dpr: 1, width: 0, height: 0, stageW: 0, stageH: 0, particles: [], sparks: [], snow: [],
    rotation: -.2, targetRotation: -.2, tilt: 0, hoverY: 0, bloom: 1, blooming: false,
    last: performance.now(), elapsed: 0, palette: "aurora",
    colors: [{h:166,s:78,l:73},{h:188,s:74,l:77},{h:263,s:76,l:79},{h:42,s:89,l:79},{h:324,s:81,l:75}]
  };
  const palettes = {
    aurora:{label:"极光",colors:[{h:166,s:78,l:73},{h:188,s:74,l:77},{h:263,s:76,l:79},{h:42,s:89,l:79},{h:324,s:81,l:75}],accent:"#78f0db"},
    candy:{label:"糖果",colors:[{h:340,s:87,l:77},{h:204,s:90,l:79},{h:282,s:80,l:82},{h:47,s:92,l:80},{h:166,s:72,l:75}],accent:"#ffb0cd"},
    ember:{label:"炉火",colors:[{h:9,s:80,l:70},{h:28,s:91,l:75},{h:45,s:91,l:80},{h:337,s:65,l:73},{h:17,s:89,l:67}],accent:"#ffc27f"},
    moon:{label:"月光",colors:[{h:221,s:94,l:86},{h:190,s:69,l:78},{h:258,s:80,l:84},{h:44,s:79,l:83},{h:203,s:77,l:74}],accent:"#c5d5ff"}
  };
  function rand(seed){const x=Math.sin(seed*999.123+17.31)*43758.5453;return x-Math.floor(x)}
  function hsla(c,a=1){return `hsla(${c.h},${c.s}%,${c.l}%,${a})`}
  function resize(){const r=treeCanvas.getBoundingClientRect();state.stageW=Math.max(1,r.width);state.stageH=Math.max(1,r.height);state.width=innerWidth;state.height=innerHeight;state.dpr=Math.min(devicePixelRatio||1,2);treeCanvas.width=Math.round(state.stageW*state.dpr);treeCanvas.height=Math.round(state.stageH*state.dpr);snowCanvas.width=Math.round(state.width*state.dpr);snowCanvas.height=Math.round(state.height*state.dpr);treeCtx.setTransform(state.dpr,0,0,state.dpr,0,0);snowCtx.setTransform(state.dpr,0,0,state.dpr,0,0);makeSnow()}
  function makeParticles(){const count=innerWidth<600?1700:2400;state.particles=[];for(let i=0;i<count;i++){const u=rand(i+1),y=Math.pow(u,.78),width=Math.max(.03,1-y)*(.84+rand(i+91)*.22),angle=rand(i+124)*TAU,radius=Math.sqrt(rand(i+201))*width,core=rand(i+800)<.14;state.particles.push({y,radius:radius*(.78+rand(i+77)*.3),angle,depth:rand(i+531)*2-1,size:(core?1.6:.68+rand(i+332)*1.8)*(.76+(1-y)*.4),alpha:.32+rand(i+876)*.66,twinkle:rand(i+991)*TAU,speed:.35+rand(i+66)*1.4,color:Math.floor(rand(i+620)*state.colors.length),seed:rand(i+388),flare:core&&rand(i+654)>.45})}document.getElementById("particleCount").textContent=count.toLocaleString("en-US")}
  function makeSnow(){const n=Math.min(190,Math.max(90,Math.floor(state.width/8)));state.snow=Array.from({length:n},(_,i)=>({x:rand(i+280)*state.width,y:rand(i+381)*state.height,r:.35+rand(i+482)*1.35,vy:10+rand(i+583)*22,vx:-4+rand(i+684)*8,sway:rand(i+785)*TAU,op:.14+rand(i+886)*.45}))}
  function triggerBloom(x=.5,y=.18){state.bloom=0;state.blooming=true;stageMode.textContent="BLOOMING";bloomText.textContent="绽放中";if(window.SnowMusic)window.SnowMusic.bloom();for(let i=0;i<34;i++){const a=i/34*TAU+rand(i+state.elapsed)*.5,s=20+rand(i+21)*90;state.sparks.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-15,life:1,max:.7+rand(i+4)*.8,size:1+rand(i+51)*3,color:Math.floor(rand(i+88)*state.colors.length)})}setTimeout(()=>{state.blooming=false;bloomText.textContent="绽放一刻";stageMode.textContent="BLOOMING"},1250)}
  function project(p){const x=p.radius*Math.cos(p.angle+state.rotation)*(1+p.depth*.06),z=p.radius*Math.sin(p.angle+state.rotation),base=state.stageH*.78,height=Math.min(state.stageH*.69,490),perspective=1+z*.12;return{x:state.stageW*.5+x*height*.56*perspective,y:base-p.y*height+state.tilt*20*(p.y-.5),z,perspective}}
  function drawTree(dt){treeCtx.clearRect(0,0,state.stageW,state.stageH);state.rotation+=(state.targetRotation-state.rotation)*Math.min(1,dt*6);state.tilt+=(state.hoverY-state.tilt)*Math.min(1,dt*3);const breathe=1+Math.sin(state.elapsed*.68)*.009,items=state.particles.map(p=>({p,q:project(p)})).sort((a,b)=>a.q.z-b.q.z);treeCtx.save();treeCtx.globalCompositeOperation="lighter";for(const item of items){const p=item.p,q=item.q,tw=.78+Math.sin(state.elapsed*p.speed+p.twinkle)*.25,emergence=Math.max(0,Math.min(1,state.bloom+.08*Math.sin(p.seed*15))),spread=state.blooming?1+(1-state.bloom)*Math.max(0,p.depth)*.55:1,x=state.stageW*.5+(q.x-state.stageW*.5)*spread*breathe,y=q.y+(1-emergence)*(q.y-state.stageH*.72)*.35,r=Math.max(.34,p.size*q.perspective*tw),col=state.colors[p.color%state.colors.length],a=p.alpha*tw*(.34+emergence*.66);if(p.flare&&tw>.96){treeCtx.fillStyle=hsla(col,a*.12);treeCtx.beginPath();treeCtx.arc(x,y,r*4.5,0,TAU);treeCtx.fill();treeCtx.strokeStyle=hsla({h:col.h,s:col.s,l:col.l+12},a*.72);treeCtx.lineWidth=.55;treeCtx.beginPath();treeCtx.moveTo(x-r*3,y);treeCtx.lineTo(x+r*3,y);treeCtx.moveTo(x,y-r*3);treeCtx.lineTo(x,y+r*3);treeCtx.stroke()}treeCtx.fillStyle=hsla(col,a);treeCtx.beginPath();treeCtx.arc(x,y,r,0,TAU);treeCtx.fill()}treeCtx.restore();drawSparks(dt)}
  function drawSparks(dt){treeCtx.save();treeCtx.globalCompositeOperation="lighter";for(let i=state.sparks.length-1;i>=0;i--){const s=state.sparks[i];s.life-=dt/s.max;s.x+=s.vx*dt/100;s.y+=s.vy*dt/100;s.vy+=25*dt;if(s.life<=0){state.sparks.splice(i,1);continue}const x=s.x*state.stageW,y=s.y*state.stageH;treeCtx.fillStyle=hsla(state.colors[s.color],s.life*.75);treeCtx.shadowBlur=12;treeCtx.shadowColor=hsla(state.colors[s.color],s.life);treeCtx.beginPath();treeCtx.arc(x,y,s.size*s.life,0,TAU);treeCtx.fill()}treeCtx.restore()}
  function drawSnow(dt){snowCtx.clearRect(0,0,state.width,state.height);snowCtx.fillStyle="#dfe9ff";for(const s of state.snow){s.y+=s.vy*dt;s.x+=s.vx*dt+Math.sin(state.elapsed*.35+s.sway)*dt*3;if(s.y>state.height+8){s.y=-8;s.x=Math.random()*state.width}if(s.x<-8)s.x=state.width+8;if(s.x>state.width+8)s.x=-8;snowCtx.globalAlpha=s.op*(.7+.3*Math.sin(state.elapsed+s.sway));snowCtx.beginPath();snowCtx.arc(s.x,s.y,s.r,0,TAU);snowCtx.fill()}snowCtx.globalAlpha=1}
  function frame(now){const dt=Math.min(.04,(now-state.last)/1000);state.last=now;state.elapsed+=dt;state.bloom=Math.min(1,state.bloom+dt*.45);if(!reduced)drawSnow(dt);else snowCtx.clearRect(0,0,state.width,state.height);drawTree(dt);requestAnimationFrame(frame)}
  function showToast(msg){toastText.textContent=msg;toast.classList.add("show");clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove("show"),2600)}
  function setPalette(name){const p=palettes[name]||palettes.aurora;state.palette=name;state.colors=p.colors;paletteName.textContent=p.label;root.style.setProperty("--accent",p.accent);document.querySelectorAll(".swatch").forEach(x=>x.classList.toggle("active",x.dataset.palette===name));if(window.SnowMusic)window.SnowMusic.chime()}
  function updateTime(){const mins=Number(timeSlider.value),h=Math.floor(mins/60),m=mins%60;timeReadout.textContent=String(h).padStart(2,"0")+":"+String(m).padStart(2,"0");const pct=mins/1439*100;timeSlider.style.background=`linear-gradient(90deg,var(--accent) 0%,var(--accent) ${pct}%,rgba(255,255,255,.16) ${pct}%)`;let c="银河正穿过屋檐，适合许一个愿。";if(h>=5&&h<9)c="黎明把雪地染成了很淡的蓝。";else if(h>=9&&h<17)c="把愿望藏起来，等夜色回来。";else if(h>=17&&h<21)c="灯一盏一盏亮起，冬夜开始了。";timeCaption.textContent=c}
  function updateCountdown(){const now=new Date(), target=new Date(now.getFullYear(),11,25,0,0,0);if(now>=target)target.setFullYear(target.getFullYear()+1);let ms=target-now;const days=Math.floor(ms/86400000);ms%=86400000;const hours=Math.floor(ms/3600000);ms%=3600000;const minutes=Math.floor(ms/60000);countdown.innerHTML=`<strong>${String(days).padStart(2,"0")}</strong><i>天</i><strong>${String(hours).padStart(2,"0")}</strong><i>时</i><strong>${String(minutes).padStart(2,"0")}</strong><i>分</i>`;countdownNote.textContent=days===0?"圣诞就在今晚，雪会准时抵达":"今晚的雪，会准时抵达"}
  treeCanvas.addEventListener("pointermove",e=>{const r=treeCanvas.getBoundingClientRect();state.hoverY=(e.clientY-r.top)/r.height-.5;if(e.buttons){state.targetRotation+=e.movementX*.007;treeCanvas.setPointerCapture(e.pointerId)}});treeCanvas.addEventListener("pointerleave",()=>state.hoverY=0);treeCanvas.addEventListener("click",e=>{const r=treeCanvas.getBoundingClientRect();triggerBloom((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);showToast("星光收到了你的触碰")});
  bloomButton.addEventListener("click",()=>{triggerBloom();showToast("愿望已点亮，等它慢慢长成树")});randomizeButton.addEventListener("click",()=>{const ns=Object.keys(palettes);setPalette(ns[(ns.indexOf(state.palette)+1)%ns.length]);triggerBloom();showToast("换一束星光，换一种心情")});timeSlider.addEventListener("input",updateTime);paletteSwatches.addEventListener("click",e=>{const b=e.target.closest(".swatch");if(b)setPalette(b.dataset.palette)});
  document.querySelector(".tree-star").addEventListener("click",e=>{e.stopPropagation();triggerBloom(.5,.1);showToast("你找到了树顶的秘密");hintChip.innerHTML="<span>✦</span><b>愿望已收集</b><em>今晚会发光</em>";if(window.SnowMusic)window.SnowMusic.chime()});
  audioToggle.addEventListener("click",async()=>{const on=audioToggle.getAttribute("aria-pressed")==="true",enabled=window.SnowMusic?await window.SnowMusic.setEnabled(!on):!on;audioToggle.setAttribute("aria-pressed",String(enabled));audioToggle.setAttribute("aria-label",enabled?"关闭音乐":"开启音乐");showToast(enabled?"音乐盒已打开":"音乐盒已静音")});
  document.getElementById("aboutButton").addEventListener("click",()=>modal.showModal());document.getElementById("modalClose").addEventListener("click",()=>modal.close());modal.addEventListener("click",e=>{if(e.target===modal)modal.close()});
  addEventListener("resize",()=>{resize();makeParticles()});resize();makeParticles();updateTime();updateCountdown();setInterval(updateCountdown,30000);requestAnimationFrame(frame);
})();
