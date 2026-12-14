(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const {sin,cos,PI,min,max,sqrt,pow,abs,round,random}=Math,TAU=PI*2;
  const sat=x=>max(0,min(1,x)),smooth=v=>(v=sat(v),v*v*(3-2*v));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx=$('weather').getContext('2d'),bg=$('sky').getContext('2d',{alpha:false});
  const {render,decor,themes,helix}=glitter($('tree'));
  let w,h,dpr,portrait,X,B,H,R,C,F,S,skyDirty=true,prev=0;
  let play=reduced?10:0,spin=0,target=0,clock=0,theme=0,flakes=reduced?0:1;
  let fly=-10,drag=null,showHint=true,first=true,currentHour=23,frameId=0;
  let stars=[],snow=[],bursts=[],orbits=[],glints=[];
  let palette=themes[theme],seed=1471;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const noise=()=>rand()+rand()+rand()-1.5;
  const textures={};
  for(const id of ['alpine','alpine-tall','dust','lunar']){
    const im=textures[id]=new Image();im.onload=()=>skyDirty=true;im.src='assets/'+id+'.webp';
  }
  function size(){
    const bounds=$('scene').getBoundingClientRect();
    w=bounds.width;h=bounds.height;
    dpr=min(devicePixelRatio||1,2,Math.max(1,sqrt(3800000/(w*h))));
    portrait=w<=h;
    for(const el of [$('tree'),$('weather'),$('sky')]){
      el.width=round(w*dpr);el.height=round(h*dpr);
    }
    bg.setTransform(dpr,0,0,dpr,0,0);ctx.setTransform(dpr,0,0,dpr,0,0);
    X=w*(portrait?.5:.525);
    F=h*(portrait&&w<=600?min(.823,1-136/h):h<510?.79:.827);
    R=portrait?min(w*.462,(F-h*.266)/2.04):min(.36*h,.262*w);
    C=F-R*1.055;
    H=R*(portrait?1.565:1.594);
    B=C+.759*R;
    S=min(2,max(.53,H/468));
    $('star').style.left=X+'px';$('star').style.top=(B-H)+'px';
    $('hint').style.left=(portrait?X:X+R*.68)+'px';
    $('hint').style.top=(portrait?C-R-34:B-H-25*S)+'px';
    seed=429;
    stars=Array.from({length:min(2300,round(w*h/580))},()=>({
      x:rand()*w,y:rand()*h*.665,r:.23+rand()**6*1.02,a:.12+rand()*.65,phase:rand()*TAU
    }));
    snow=Array.from({length:min(1150,round(w*h/2260+152))},(_,i)=>({
      x:rand()*w,y:rand()*h,r:.46+rand()**3*1.96,phi:rand()*TAU,near:i%17===0,fluffy:i%43===0
    }));
    orbits=Array.from({length:4000},(_,i)=>({
      a:rand()*TAU,g:noise()*(i%4?.005:.021),s:rand()**4*1.73+.45,phi:rand()*TAU,b:rand()
    }));
    glints=Array.from({length:350},()=>({a:rand()*TAU,u:1-sqrt(rand()),d:rand(),r:rand(),p:rand()*TAU}));
    skyDirty=true;
  }
  function glow(c,x,y,r,color,alpha=1,ry=r){
    if(alpha<=0||r<=0||ry<=0)return;
    c.save();c.translate(x,y);c.scale(1,ry/r);
    const g=c.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,color);g.addColorStop(.2,color+'9b');g.addColorStop(.5,color+'34');g.addColorStop(1,color+'00');
    c.globalAlpha=sat(alpha);c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore();
  }
  function bead(c,x,y,r,col,a){
    if(a<=0||r<=0)return;
    c.fillStyle=col;c.globalAlpha=sat(a);
    c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
  }
  function flare(c,x,y,r,col,a,turn=0,aspect=1){
    if(a<=.01||r<.1)return;
    c.save();c.globalAlpha=sat(a);c.fillStyle=col;c.translate(x,y);c.rotate(turn);c.scale(r*aspect,r);
    c.beginPath();c.moveTo(0,-1);
    for(let j=0;j<4;j++){
      c.bezierCurveTo(.036,-.069,.071,-.036,1,0);c.rotate(PI/2);
    }
    c.fill();c.restore();
  }
  function star(c,x,y,r,col,a,turn=0){
    c.save();c.translate(x,y);c.rotate(turn);c.fillStyle=col;c.globalAlpha=sat(a);c.beginPath();
    for(let j=0;j<10;j++){
      const l=j%2?r*.48:r;c.lineTo(sin(j*PI/5)*l,-cos(j*PI/5)*l);
    }
    c.closePath();c.fill();c.restore();
  }
  function flake(c,x,y,r,turn,col,a){
    c.save();c.translate(x,y);c.rotate(turn);c.strokeStyle=col;c.lineWidth=max(.6,r*.119);
    c.globalAlpha=sat(a);c.beginPath();
    for(let j=0;j<6;j++){
      c.moveTo(0,0);c.lineTo(0,-r);c.moveTo(-r*.24,-r*.77);c.lineTo(0,-r*.53);c.lineTo(r*.24,-r*.77);c.rotate(PI/3);
    }
    c.stroke();c.restore();
  }
  const skies=[
    [17,'#1d1b47','#55345d','#da706b','#ffc298'],[18.8,'#141736','#3a315e','#ab5982','#fba279'],
    [21,'#090d24','#1b2041','#524077','#bd81a3'],[23,'#04091d','#0e1430','#292952','#705486'],
    [25,'#030619','#0a122c','#162049','#374877'],[28,'#071731','#122f52','#376591','#849fc5'],
    [29.7,'#15284a','#284976','#94749a','#ffa891'],[31,'#14294d','#4e709b','#d79899','#ffe9c7']
  ];
  function mix(a,b,t){
    const rgb=v=>v.slice(1).match(/../g).map(x=>parseInt(x,16));
    const l=rgb(a),r=rgb(b);
    return 'rgb('+l.map((v,i)=>round(v+(r[i]-v)*t)).join(',')+')';
  }
  function paintSky(){
    skyDirty=false;
    const u=currentHour;
    let k=1;while(k<skies.length-1&&skies[k][0]<u) k++;
    const left=skies[k-1],right=skies[k],t=(u-left[0])/(right[0]-left[0]);
    const gradient=bg.createLinearGradient(0,0,0,h*.69);
    for(const [i,stop] of [0,.39,.75,1].entries())gradient.addColorStop(stop,mix(left[i+1],right[i+1],t));
    bg.globalCompositeOperation='source-over';bg.globalAlpha=1;bg.fillStyle=gradient;bg.fillRect(0,0,w,h);
    const day=sat((abs(u-24)-3)/4),night=1-day;
    bg.globalCompositeOperation='screen';
    if(textures.dust.naturalWidth){
      bg.globalAlpha=.34+night*.29;bg.drawImage(textures.dust,0,0,w,h*.78);
    }
    for(const s of stars)bead(bg,s.x,s.y,s.r*(portrait?.81:1),'#d8eaff',s.a*(.14+night*.86)*sat((h*.655-s.y)/(h*.18)));
    const moonX=w*(portrait?.785+.054*sin((u-20)*.4):.847-.108*((u-17)/14));
    const moonY=h*(.212+.313*((u-24)/7)**2+(portrait?.074:0));
    const mr=min(w*.052,h*.044)*(portrait?.94:1);
    const a=1-smooth((abs(u-24)-4.5)/2.6);
    if(a>.01) {
      glow(bg,moonX,moonY,mr*6.8,'#aabfff',a*.36);
      glow(bg,moonX,moonY,mr*2.17,'#fff1d4',a*.76);
      bead(bg,moonX,moonY,mr,'#fff7ee',a);
      if(textures.lunar.naturalWidth){
        bg.save();bg.clip();bg.globalCompositeOperation='multiply';bg.globalAlpha=.59*a;
        bg.drawImage(textures.lunar,moonX-mr,moonY-mr,mr*2,mr*2);bg.restore();
      }
      glow(bg,moonX-mr*.14,moonY-mr*.2,mr,'#ffedcc',a*.54);
    }
    if(day>.15){
      const sx=w*(u<23?.84:.21),sy=h*(.69-.21*day);
      glow(bg,sx,sy,h*.49,'#ff9962',.85*day);
      glow(bg,sx,sy,h*.166,'#ffe3a3',day);
      bead(bg,sx,sy,h*.029,'#fff0c1',day**2);
    }
    const land=textures[portrait?'alpine-tall':'alpine'];
    bg.globalCompositeOperation='source-over';
    if(land.naturalWidth){
      bg.save();bg.globalAlpha=1;
      bg.filter='brightness('+(0.83+day*.31)+')';
      bg.drawImage(land,0,h*.38,w,h*.62);
      bg.restore();
    }
    const tint=bg.createLinearGradient(0,h*.35,0,h);
    tint.addColorStop(0,'#b284c900');tint.addColorStop(.28,u<24?'#ff7955bb':'#f5b4a6aa');
    tint.addColorStop(.63,u<24?'#c2586280':'#c2edffa0');tint.addColorStop(1,'#3354920a');
    bg.globalAlpha=day*.66;bg.fillStyle=tint;bg.fillRect(0,h*.35,w,h*.65);
    glow(bg,X,C+R*.27,R*1.23,'#0b0b26',.45+.51*day,R*1.51);
    if(!portrait)glow(bg,w*.166,h*.37,h*.409,'#110f2a',.23+.3*day,h*.38);
    bg.globalCompositeOperation='screen';
    glow(bg,moonX,h*.84,h*.48,'#9dbafa',a*.24,h*.125);
    glow(bg,X,C+R*.23,R*1.42,'#dc7eaa',.098);
    bg.globalCompositeOperation='source-over';
    const shade=bg.createRadialGradient(w*.51,h*.49,h*.12,w*.51,h*.49,max(w*.69,h*.64));
    shade.addColorStop(0,'#02031b00');shade.addColorStop(.64,'#05051a0b');shade.addColorStop(1,'#01031c8c');
    bg.globalAlpha=1;bg.fillStyle=shade;bg.fillRect(0,0,w,h);
  }
  function atmosphere(dt){
    ctx.globalCompositeOperation='lighter';
    for(let i=0;i<stars.length;i+=17){
      const a=stars[i],v=sin(clock*1.54+a.phase);
      if(v>.2&&a.y<h*.565)flare(ctx,a.x,a.y,(2.3+a.r*4)*v,'#e3eeff',v*.69,.16);
    }
    if(!reduced){
      for(let i=0;i<2;i++){
        const u=(clock+i*6.1+3)%12.2;
        if(u>1.45)continue;
        const k=u/1.45,x=w*(i?.433-k*.28:.963-k*.24),y=h*(i?.025+.235*k:.044+k*.264);
        const len=min(w*.136,148);
        const g=ctx.createLinearGradient(x,y,x+len,y-len*.54);
        g.addColorStop(0,'#fffade');g.addColorStop(.16,'#e5c9cd98');g.addColorStop(1,'#d3daff00');
        ctx.strokeStyle=g;ctx.lineWidth=1.05;ctx.globalAlpha=sin(k*PI)*.84;ctx.beginPath();
        ctx.moveTo(x,y);ctx.lineTo(x+len,y-len*.54);ctx.stroke();
        glow(ctx,x,y,10,'#ffddc9',sin(k*PI));flare(ctx,x,y,5,'#fff2df',sin(k*PI));
      }
    }
    ctx.globalAlpha=1;
  }
  function drift(dt){
    ctx.globalCompositeOperation='lighter';
    const qty=flakes===0?0:flakes===1?.49:1;
    for(let i=0;i<snow.length*qty;i++){
      const p=snow[i],v=p.r*(p.near?1.36:1);
      const opacity=(.21+p.r*.19)*(.82+.18*cos(p.phi+clock*1.12));
      p.y+=dt*(13+21*v)*(flakes===2?1.49:1);
      p.x+=dt*(v*6+sin(p.phi+clock*.78)*(4+6*v)+(flakes===2?23:0));
      if(p.y>h+18){p.y=-18;p.x=random()*w}
      if(p.x>w+15)p.x=-15;if(p.x< -16)p.x=w+15;
      if(p.fluffy)glow(ctx,p.x,p.y,5+v*3,'#dae5ff',opacity*.69);
      else if(p.near)flake(ctx,p.x,p.y,v*2.14+2,p.phi+clock*.26,'#f1f5ff',min(.84,opacity*1.41));
      else bead(ctx,p.x,p.y,.46+v*.595,'#e4edff',opacity*1.16);
    }
    ctx.globalAlpha=1;
  }
  function project(t) {
    const [x,y,z]=helix(t,spin);
    return [X+x*H,B-(y-z*.113)*H,z];
  }
  function trail(pct,ending) {
    ctx.globalCompositeOperation='lighter';
    // Multiple threads gleam where the garland comes toward the viewer.
    for(let j=0;j<3;j++){
      let prev=null;
      const count=round(405*pct);
      for(let i=0;i<=count;i++){
        const t=i/405,[x,y,z]=project(t);
        const l=1-t;
        const v=x+sin(104*t+j*1.6)*j*1.96*S*l,p=y+cos(82*t+j*1.6)*j*2.35*S*l;
        if(prev&&t>.07){
          ctx.beginPath();ctx.moveTo(...prev);ctx.lineTo(v,p);
          ctx.strokeStyle=palette[j===1?4:3];ctx.lineWidth=(j===0?1.14:.61)*S;
          ctx.globalAlpha=(.14+.62*smooth(.5+z*6))*(.67+.24*sin(140*t+clock*1.41));
          ctx.stroke();
        }
        prev=[v,p];
      }
    }
    if(ending<1){
      let last;
      for(let i=80;i>=0;i--){
        const t=pct-i*.00125;
        if(t<=0)continue;
        const [x,y]=project(t),a=(1-i/81)*(1-ending);
        if(last){
          ctx.beginPath();ctx.moveTo(...last);ctx.lineTo(x,y);
          ctx.strokeStyle='#ffedc9';ctx.lineWidth=(1+3*a)*S;ctx.globalAlpha=a;ctx.stroke();
        }
        last=[x,y];
        const p=orbits[i];
        bead(ctx,x+cos(p.phi+clock)*i*.33,y+i*p.g*31,(p.s+.51)*S,palette[4],a);
        if(i%5===0)glow(ctx,x,y,23*S,palette[1],.21*a);
      }
    }
    ctx.globalAlpha=1;
  }
  function orb(pct) {
    const reveal=smooth(pct*2.32),shine=smooth((pct-.35)/.65);
    const col=palette[3],rim=palette[2];
    ctx.globalCompositeOperation='lighter';
    // Thin cold rim and a separate orbit reflected in the snow.
    glow(ctx,X,F,R*.97,palette[1],.47*reveal,R*.106);
    glow(ctx,X,F,R*.63,col,.44*reveal,R*.048);
    for(let i=0;i<orbits.length;i++){
      const p=orbits[i];
      const mode=i%10<3?0:i%10<7?1:2;
      if(!mode){
        const a=p.a+.16*clock,sz=R*(.745+p.g*2.8);
        const v=pow(.5+.5*cos(7*a-clock+p.g*11),2);
        const x=X+cos(a)*sz,y=F+sin(a)*sz*.142;
        bead(ctx,x,y,p.s*S*1.08,i%3?col:rim,(.34+.81*v)*reveal*(.19+p.b));
        if(i%79===0)flare(ctx,x,y,10*p.s*S,col,v*reveal);
      }else if(mode===1){
        const a=p.a+.018*clock;
        const v=pow(.5+.5*sin(9*a+clock*.5),3);
        const r=R*(1+p.g*.57);
        const x=X+cos(a)*r,y=C+sin(a)*r;
        const opacity=(.28+.78*v)*(.39+.76*sin(p.phi+clock*1.82)**2)*shine;
        bead(ctx,x,y,p.s*S*1.085,i%3?col:rim,opacity);
        if(i%57===3){
          glow(ctx,x,y,S*20,rim,.4*v*shine);
          flare(ctx,x,y,9*S,col,v*shine);
        }
      }else{
        const a=p.a+clock*.128;
        const d=R*(1+p.g*1.27);
        const x=X+d*(cos(a)*.97+.068*sin(a)),y=C+d*(.259*sin(a)-.25*cos(a));
        const front=sat(.62+.43*sin(a)),v=.28+.72*pow(.5+.5*cos(a*4+clock*.53),2);
        const alpha=shine*v*(p.b+.32)*front;
        bead(ctx,x,y,p.s*S*1.06,i%5?col:rim,alpha);
        if(i%81===9)flare(ctx,x,y,p.s*S*7,col,alpha);
      }
    }
    ctx.globalAlpha=shine*.65;
    const g=ctx.createLinearGradient(0,C-R,0,C+R);
    g.addColorStop(0,'#ffebe9bb');g.addColorStop(.33,'#f4d0f433');g.addColorStop(.65,'#ffe6ea44');g.addColorStop(1,'#e2d6ffc9');
    ctx.strokeStyle=g;ctx.lineWidth=.79*S;ctx.beginPath();ctx.arc(X,C,R,0,TAU);ctx.stroke();
    for(let i=0;i<4;i++){
      const a=clock*.115+i*1.577+.3, x=X+cos(a)*R,y=C+sin(a)*R;
      const brightness=shine*(.66+.28*sin(clock*1.3+i));
      glow(ctx,x,y,24*S,rim,.66*brightness);
      flare(ctx,x,y,14*S,col,brightness,.14);
    }
    ctx.globalAlpha=1;
  }
  function jewels(pct){
    const col=palette[3],light=palette[5],rose=palette[1];
    for(const p of glints){
      const v=smooth((pct-p.u*.91-.09)*16);
      if(v<=0)continue;
      const a=p.a+spin,x=X+H*cos(a)*(.03+.35*(1-p.u))*(.7+p.d*.57),y=B-H*p.u;
      const pulse=.5+.5*cos(p.p+clock*2.1);
      if(sin(a)<-.4)continue;
      const alpha=v*(.31+.6*pulse);
      if(p.r>.69){
        glow(ctx,x,y,(11+12*p.r)*S,rose,.23*alpha);
        flare(ctx,x,y,S*(2+10*p.r*pulse),col,alpha,.125);
      }else if(p.r>.52){
        glow(ctx,x,y,13*S,light,alpha*.35);bead(ctx,x,y,S*1.91,light,alpha);
      }
    }
    for(const p of decor){
      const v=smooth((pct-.06-.93*p.y)/.063),z=p.x*sin(spin)+p.z*cos(spin);
      const a=v*smooth(.33+z/(.05+.13*(1-p.y)));
      if(a<=.01)continue;
      const x=X+H*(p.x*cos(spin)-p.z*sin(spin)),y=B-H*(p.y-.113*z);
      const r=S*(5.4-p.y*1.83)*p.s;
      const pulse=.76+.24*cos(p.seed+clock*2.23);
      glow(ctx,x,y,r*3.6,p.style%3?rose:light,.52*pulse*a);
      if(p.style===0||p.style===4){
        flake(ctx,x,y,r*1.32,p.seed+clock*.14,col,a*pulse);
        flare(ctx,x,y,r*1.17,col,a);
      }else if(p.style===1||p.style===7){
        star(ctx,x,y,r*1.3,light,a*pulse,sin(p.seed+clock*.5)*.36);
      }else{
        ctx.save();ctx.globalCompositeOperation='source-over';
        const g=ctx.createRadialGradient(x-r*.35,y-r*.41,0,x,y,r);
        g.addColorStop(0,'#ffffff');g.addColorStop(.19,p.style===3?light:palette[2]);g.addColorStop(.55,p.style===3?palette[4]:rose);
        g.addColorStop(.86,palette[0]);g.addColorStop(1,light);
        bead(ctx,x,y,r,g,a);
        bead(ctx,x-r*.32,y-r*.36,r*.22,'#fffdf3',a);
        ctx.restore();
      }
    }
    ctx.globalAlpha=1;
  }
  function topper(pct,end){
    const [x,y]=project(pct);
    const u=1+.076*sin(clock*3)+sin(end*PI)*.54;
    const r=S*u*(15+end*5);
    ctx.globalCompositeOperation='lighter';
    glow(ctx,x,y,r*5,palette[1],.46);
    glow(ctx,x,y,r*2.09,'#ffd597',.77);
    glow(ctx,x,y,r*1.49,'#ffe2a9',.87);
    flare(ctx,x,y,r*2.82,'#ffdbc1',.68,-.129,1.57);
    flare(ctx,x,y,r*1.97,'#fff2c9',.48,.62);
    const rot=TAU*(pct-1)*2;
    star(ctx,x,y,r*1.08,'#ffd58a',1,rot);
    ctx.globalCompositeOperation='source-over';
    ctx.save();ctx.translate(x,y);ctx.rotate(rot);
    for(let i=0;i<5;i++){
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-r*1.08);ctx.lineTo(r*.30,-r*.415);
      ctx.closePath();ctx.fillStyle='#ffcb73';ctx.globalAlpha=.76;ctx.fill();ctx.rotate(TAU/5);
    }
    ctx.restore();ctx.globalCompositeOperation='lighter';
    glow(ctx,x,y,r*.88,'#fffed8',1);
    if(end>0&&end<1){
      for(let i=0;i<69;i++){
        const q=orbits[i],d=R*(.11+.49*q.b)*end;
        const dx=x+cos(q.a)*d,dy=y+sin(q.a)*d+end*end*R*.15;
        flare(ctx,dx,dy,6*q.s*S,'#fff1c2',1-end);
      }
    }
  }
  function shower(x,y,count){
    for(let i=0;i<count;i++){
      const a=TAU*random(),r=(26+random()*114)*S;
      bursts.push({x,y,a,r,v:1,d:.56+random()*.81,size:1+random()*6});
    }
    if(bursts.length>220)bursts.splice(0,bursts.length-220);
  }
  function frame(now){
    const dt=prev?min(.5,max(0,(now-prev)*.001)):0;prev=now;
    if(!reduced)clock+=dt;
    const was=play;
    play+=dt;
    const pct=sat((play-.24)/6.42);
    const end=smooth((play-6.66)/1.23);
    if(was<6.66&&play>=6.66){
      SnowMusic.chime();
      if(first&&!reduced&&showHint){
        $('hint').classList.add('show');
        setTimeout(()=>$('hint').classList.remove('show'),8200);
      }
      first=false;
    }
    if(skyDirty)paintSky();
    if(!drag&&!reduced&&pct>=1)target+=dt*.058;
    spin+=(target-spin)*(1-Math.exp(-dt*8.1));
    render({w,h,x:X,y:B,H,spin,time:clock,pct,theme,dpr,scale:S});
    ctx.clearRect(0,0,w,h);
    atmosphere(dt);
    orb(pct);
    trail(pct,end);
    jewels(pct);
    topper(pct,end);
    if($('star').hidden!==(pct<1))$('star').hidden=pct<1;
    drift(dt);
    for(let i=bursts.length-1;i>=0;i--){
      const p=bursts[i];p.v-=dt/p.d;
      if(p.v<=0){bursts.splice(i,1);continue}
      const k=1-p.v**2;
      flare(ctx,p.x+cos(p.a)*p.r*k,p.y+sin(p.a)*p.r*k+48*k*k,p.size*S,palette[i%2?4:3],p.v,p.a);
    }
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    if(fly>=0){
      fly+=dt/7.5;
      drawSleigh(ctx,w,h,fly);
      if(fly>=1){fly=-1;$('scene').classList.remove('flying')}
    }
    if(!document.hidden)frameId=requestAnimationFrame(frame);
  }
  function replay(){
    play=0;first=false;spin=target=0;fly=-1;bursts.length=0;$('scene').classList.remove('flying');
    $('star').hidden=true;$('hint').classList.remove('show');SnowMusic.bloom();
  }
  function summon(){
    if(fly>=0)return;
    fly=0;showHint=false;
    $('hint').classList.remove('show');$('scene').classList.add('flying');
    SnowMusic.bloom();
    shower(X,B-H,55);
  }
  function toast(s){
    clearTimeout(toast.timer);
    $('toast').textContent=s;$('toast').classList.add('show');
    toast.timer=setTimeout(()=>$('toast').classList.remove('show'),2100);
  }
  function updateHour(){
    const n=17*60+Number($('hour').value);
    currentHour=n/60;
    const time=pad(Math.floor(n/60)%24)+':'+pad(n%60);
    const label=currentHour<19?'黄昏':currentHour<22?'入夜':currentHour<27?'深夜':currentHour<29?'破晓前':'黎明';
    $('period').textContent=label;
    $('time').value=time;
    $('hour').setAttribute('aria-valuetext',label+' '+time);
    skyDirty=true;
  }
  const pad=n=>String(n).padStart(2,'0');
  function countdown(){
    const now=new Date(),isXmas=now.getMonth()===11&&now.getDate()===25;
    const target=new Date(now.getFullYear(),11,25);
    if(target<now)target.setFullYear(target.getFullYear()+1);
    const left=Math.ceil((target-now)/60000),days=Math.floor(left/1440);
    $('countdown').textContent=isXmas?'圣诞快乐': '距圣诞 '+(days?days+' 天 ':'')+pad(Math.floor(left/60)%24)+' 时 '+pad(left%60)+' 分';
  }
  function toggleSnow(set){
    flakes=set;
    $('snowName').textContent=['停雪','飘雪','大雪'][flakes];
    $('snow').toggleAttribute('data-off',flakes===0);
    $('snow').title='切换雪量 · '+$('snowName').textContent;
    $('snow').setAttribute('aria-label',$('snow').title);
  }
  $('snow').onclick=()=>{toggleSnow((flakes+1)%3);toast(['雪停了','轻轻飘雪','大雪纷飞'][flakes])};
  $('bloom').onclick=replay;$('star').onclick=summon;
  $('summon').onclick=()=>{$('guide').close();summon()};
  $('help').onclick=()=>$('guide').showModal();
  for(const el of document.querySelectorAll('dialog'))el.onclick=e=>{
    if(e.target!==el)return;
    const b=el.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)el.close();
  };
  $('hour').oninput=updateHour;
  $('dusk').onclick=()=>{$('hour').value=0;updateHour()};
  $('dawn').onclick=()=>{$('hour').value=840;updateHour()};
  const colors=[...$('colors').querySelectorAll('button')];
  colors.forEach((b,i)=>{
    b.title=b.getAttribute('aria-label');
    b.onclick=()=>{
      theme=i;palette=themes[theme];SnowMusic.chime();
      $('paletteName').textContent=b.title;
      colors.forEach((c,k)=>c.setAttribute('aria-pressed',k===theme));
      if(w<=800)toast(b.title);
    };
  });
  $('tree').addEventListener('pointerdown',e=>{
    if(!e.isPrimary)return;
    drag={x:e.clientX,y:e.clientY,origin:spin,moved:false};
    e.currentTarget.setPointerCapture(e.pointerId);
  });
  $('tree').addEventListener('pointermove',e=>{
    if(!drag||!e.isPrimary)return;
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6)drag.moved=true;
    if(drag.moved)target=drag.origin+(e.clientX-drag.x)*PI/(R*.96);
  });
  $('tree').onpointerup=e=>{
    if(drag&&!drag.moved){
      shower(e.clientX,e.clientY,36);SnowMusic.chime();
    }
    drag=null;
  };
  $('tree').onlostpointercapture=()=>{drag=null};
  const sound=$('sound');
  sound.onclick=async()=>{
    const on=await SnowMusic.setEnabled(sound.getAttribute('aria-pressed')!=='true');
    if(!on&&sound.getAttribute('aria-pressed')==='false')toast('当前浏览器无法播放音乐');
    else toast(on?'音乐盒 · 平安夜':'音乐已关闭');
    sound.setAttribute('aria-pressed',on);
    sound.title=on?'关闭音乐':'播放音乐';sound.setAttribute('aria-label',sound.title);
  };
  if(!document.fullscreenEnabled)$('expand').hidden=true;
  $('expand').onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch{toast('浏览器未允许全屏')}
  };
  document.onfullscreenchange=()=>{
    const full=!!document.fullscreenElement;
    $('expand').querySelector('use').setAttribute('href',full?'#exit':'#full');
    $('expand').title=full?'退出全屏':'全屏';$('expand').setAttribute('aria-label',$('expand').title);
    size();
  };
  $('share').onclick=async()=>{
    const url='https://amonging21.github.io/lumina-winter-tree/';
    if(navigator.share){
      try{await navigator.share({title:'送你一棵星光圣诞树',url});return}
      catch(e){if(e.name==='AbortError')return}
    }
    try{await navigator.clipboard.writeText(url);toast('分享链接已复制')}
    catch{$('link').value=url;$('copy').showModal();$('link').select()}
  };
  document.addEventListener('visibilitychange',()=>{
    cancelAnimationFrame(frameId);prev=0;
    if(!document.hidden)frameId=requestAnimationFrame(frame);
  });
  new ResizeObserver(size).observe($('scene'));
  window.addEventListener('resize',size);
  size();updateHour();toggleSnow(flakes);countdown();setInterval(countdown,15000);
  frameId=requestAnimationFrame(frame);
})();
