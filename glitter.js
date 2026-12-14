// Particle coordinates are relative to the height of the tree. The rising star
// and its garland use the same helix. The distance along it drives each reveal.
(() => {
  const { PI, sin, cos, sqrt, pow, min, max, abs } = Math, TAU=2*PI;
  const themes = [
    ['#ba5779','#ff97b4','#ffbfd2','#fff3ed','#ffce92','#ffe4b5'],
    ['#5368c8','#719cff','#9adfff','#ecfeff','#c1b7ff','#ffe7d3'],
    ['#1d7a81','#3bd9ae','#83f6de','#edfff1','#ffb478','#ffdd99'],
    ['#bf6238','#ef964a','#ffcb72','#fff3ce','#fff3e4','#ffe9b3']
  ];
  const sat=v=>max(0,min(1,v));
  const smooth=v=>(v=sat(v),v*v*(3-2*v));
  const rad=y=>.339*pow(max(0,1-y),.87)+.004;
  function helix(t,spin=0) {
    const y=max(0,(t-.083)/.917);
    const r=rad(y)*smooth(t/.083)*(1+.022*sin(25*t));
    const a=TAU*(t*4.85-.13)+spin;
    return [cos(a)*r,y,sin(a)*r];
  }
  function makeTree() {
    let state=73;
    const r=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
    const n=()=>r()+r()+r()-1.5;
    const data=[],decor=[];
    function dot(x,y,z,size,alpha,c,birth,type=0) {
      data.push(x,y,z,size,alpha,c,birth,type,r()*6.28);
    }
    function foliage(a,radius,y,d,s,c){
      const noise=.84+.3*r(), u=radius*noise;
      dot(cos(a)*u, y, sin(a)*u, s, d, c, min(.978,.084+.888*y+r()*.045));
    }
    // Clusters of needles with their own set of secondary branches.
    for(let k=0;k<15;k++){
      const base=k/15, len=1-base;
      const branches=Math.floor(13+23*len);
      for(let i=0;i<branches;i++){
        const a=(i+.43*n())*TAU/branches+k*2.6;
        const tip=rad(base)*(.81+r()*.22);
        const low=base+n()*.024, slope=min(len,.073+.092*len)*(.71+.4*r());
        for(let j=0;j<12;j++){
          const t=.21+.79*(j+r())/12;
          const yy=low+slope*(1-t)**1.45+.017*sin(t*5.5);
          const subR=tip*t;
          const edge=sin(PI*t);
          const rand=r();
          for(let m=0;m<8;m++) {
            const side=m%2===0?-1:1;
            const v=r();
            const radius=subR+n()*.014*len;
            const angle=a+side*(.16*v*edge)+n()*.067;
            const y=yy+(.016*len+.008)*n()+(.034*v*edge*(.18+len));
            const size=.7+2.85*r()**2;
            const color=rand<.36?0:rand<.78?1:2;
            dot(cos(angle)*radius,y,sin(angle)*radius,size,(.29+.62*r())*(.54+.46*t),
              r()<.13 ? 3 : color, max(0,min(.98,.08+.88*y+.06*r())));
          }
        }
      }
    }
    for(let i=0;i<5800;i++){
      const y=1-sqrt(r()), u=rad(y)*(.75+r()*.48);
      foliage(TAU*r(),u,y+n()*.038,.13+.7*r(),.74+r()**4*3.35,r()<.64?2:3);
    }
    // Dense light strands follow the star. Alternating depths sculpt the tree.
    for(let i=0;i<8100;i++){
      const t=.055+.931*r(), p=helix(t), sz=(r()<.75?.007:.034)*(1.12-p[1]*.45);
      const c=r()<.52 ? 3 : r()<.66?4:2;
      const shift=sin(t*TAU*14)*.007;
      dot(p[0]+n()*sz,p[1]+n()*sz+(i%4===0?shift:0),p[2]+n()*sz,
        .8+3.34*r()**2,.36+.58*r(),c,t);
      if(i%26===0)dot(...p,22+24*r(),.064,1,t,1);
      if(i%78===0)dot(...p,10+12*r(),.92,5,t,2);
    }
    for(let i=0;i<1500;i++){
      const y=1-sqrt(r()), a=TAU*r(), u=rad(y)*(.82+.22*r());
      const p=[u*cos(a),y,u*sin(a)];
      dot(...p,3+3.2*r(),.5+.4*r(),r()<.38?4:2,.08+y*.9);
      if(i%5===0)dot(...p,16+16*r(),.13,r()<.7?1:4,.08+y*.9,1);
      if(i%21===0)dot(...p,13+18*r(),.99,3,.08+y*.9,2);
    }
    for(let i=0;i<82;i++){
      const y=.023+.877*(1-sqrt((i+.5)/82));
      const a=i*2.399+sin(i)*.2,u=rad(y)*(.91+r()*.11);
      decor.push({x:cos(a)*u,y,z:sin(a)*u,s:1+r()*.55,style:i%8,seed:r()*TAU});
    }
    return {vertices:new Float32Array(data),decor};
  }
  const vs=`
    precision highp float;
    attribute vec4 pos;
    attribute vec4 props;
    attribute float seed;
    uniform vec2 viewport, origin;
    uniform vec3 colors[6];
    uniform float height, angle, time, pct, dpr, scale;
    varying vec4 shade;
    varying float style;
    void main(){
      float t=clamp((pct-props.z+.055)/.09,0.,1.);
      t=t*t*(3.-2.*t);
      if (t<=.001) {gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=1.;return;}
      float a=angle-(1.-t)*.38;
      float x=pos.x*cos(a)-pos.z*sin(a);
      float z=pos.x*sin(a)+pos.z*cos(a);
      float y=pos.y-.113*z;
      float k=.72+.28*t;
      vec2 p=origin+height*vec2(x*k,-y+.035*(1.-t));
      float tw=.5+.5*sin(time*(1.65+1.2*fract(seed*12.))+seed*9.5);
      float bright=.735+.265*tw;
      float lum=smoothstep(-.13,.16,z);
      float dist=.36+.64*lum;
      float size=pos.w*scale*(.88+.18*lum);
      style=props.w;
      if(style>1.5){
        bright=.19+.81*pow(tw,4.);
        size*=.63+.58*tw;
      }else if(style<.5){
        bright=.42+.58*tw;
        size*=.76+.42*tw;
      }
      float alpha=t*props.x*bright*dist;
      vec3 col=colors[0];
      if(props.y>.5) col=colors[1];
      if(props.y>1.5) col=colors[2];
      if(props.y>2.5) col=colors[3];
      if(props.y>3.5) col=colors[4];
      if(props.y>4.5) col=colors[5];
      shade=vec4(col,alpha);
      gl_Position=vec4(p/viewport*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
      gl_PointSize=max(1.3,size*dpr);
    }
  `;
  const fs=`
    precision mediump float;
    varying vec4 shade;
    varying float style;
    void main(){
      vec2 q=abs(gl_PointCoord-.5)*2.;
      float d=length(q), light=0.;
      if(style<.5)light=1.-smoothstep(.17,1.,d);
      else if(style<1.5) light=pow(max(0.,1.-d),2.7);
      else {
        light=pow(max(0.,1.-d),6.)+pow(max(0.,1.-sqrt(q.x*q.y)*4.5),3.)*(1.-min(d,1.));
      }
      gl_FragColor=vec4(shade.rgb,1.)*(shade.a*light);
    }
  `;
  function renderGL(canvas,vertices){
    const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,depth:false,antialias:false});
    if(!gl)return null;
    const p=gl.createProgram();
    for(const [src,kind] of [[vs,gl.VERTEX_SHADER],[fs,gl.FRAGMENT_SHADER]]) {
      const s=gl.createShader(kind);
      gl.shaderSource(s,src);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(p,s);
    }
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
    for(const [name,count,offset] of [['pos',4,0],['props',4,16],['seed',1,32]]) {
      const a=gl.getAttribLocation(p,name);
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a,count,gl.FLOAT,false,36,offset);
    }
    const u={};
    for (const n of ['viewport','origin','time','pct','height','angle','scale','colors[0]','dpr'])u[n]=gl.getUniformLocation(p,n);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE,gl.ONE);
    const shades=themes.map(arr=>new Float32Array(arr.flatMap(v=>v.slice(1).match(/../g).map(d=>parseInt(d,16)/255))));
    return ({w,h,x,y,H,spin,time,pct,theme,dpr,scale})=>{
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u.viewport,w,h);gl.uniform2f(u.origin,x,y);
      gl.uniform1f(u.time,time);gl.uniform1f(u.pct,pct);gl.uniform1f(u.height,H);
      gl.uniform1f(u.angle,spin);gl.uniform1f(u.dpr,dpr);gl.uniform1f(u.scale,scale);
      gl.uniform3fv(u['colors[0]'],shades[theme]);
      gl.drawArrays(gl.POINTS,0,vertices.length/9);
    };
  }
  function render2D(canvas,v) {
    const c=canvas.getContext('2d');
    return ({w,h,x,y,H,spin,time,pct,theme,dpr,scale})=>{
      c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
      c.globalCompositeOperation='lighter';
      const ca=cos(spin),sa=sin(spin);
      for(let i=0;i<v.length;i+=27){
        if(v[i+6]>pct+.05||v[i+7]===1) continue;
        const z=v[i]*sa+v[i+2]*ca,tx=x+H*(v[i]*ca-v[i+2]*sa),ty=y-H*(v[i+1]-.113*z);
        const tw=.72+.28*sin(time*2+v[i+8]*9);
        let s=max(.78,min(v[i+3],5)*scale*.84*tw);
        c.globalAlpha=v[i+4]*tw*(z>0?.94:.53)*smooth((pct-v[i+6]+.05)*11);
        c.fillStyle=themes[theme][v[i+5]];c.fillRect(tx-s/2,ty-s/2,s,s)
      }
    };
  }
  window.glitter = canvas=>{
    const {vertices,decor}=makeTree();
    let draw=renderGL(canvas,vertices)||render2D(canvas,vertices);
    canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
    canvas.addEventListener('webglcontextrestored',()=>{draw=renderGL(canvas,vertices)});
    return {render:g=>draw(g),decor,themes,helix};
  };
})();
