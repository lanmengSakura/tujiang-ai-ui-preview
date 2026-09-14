/* Independent, bounded water lighting. Height-field normals for the ceiling;
   warped cellular distance gaps for the seabed. No third-party shader code. */
(()=>{
  'use strict';
  const vertex='attribute vec2 point;void main(){gl_Position=vec4(point,0.,1.);}';
  const fragment=`
    precision highp float;
    uniform float phase;
    uniform float kind;
    float noiseKey(vec2 p){return fract(sin(dot(p,vec2(71.27,159.83)))*41327.123);}
    float waterNoise(vec2 p){
      vec2 i=floor(p),f=fract(p);
      vec2 s=f*f*f*(f*(f*6.-15.)+10.);
      return mix(mix(noiseKey(i),noiseKey(i+vec2(1.,0.)),s.x),
                 mix(noiseKey(i+vec2(0.,1.)),noiseKey(i+vec2(1.,1.)),s.x),s.y);
    }
    float heightAt(vec2 p,float t){
      // Independently drifting scales with rotated coordinates: no periodic crests.
      mat2 turn=mat2(.79,-.613,.613,.79);
      float broad=waterNoise(p*.54+vec2(t*.12,-t*.085));
      p=turn*p;
      float middle=waterNoise(p*1.31+vec2(19.7-t*.16,6.3+t*.11));
      p=turn*p;
      float fine=waterNoise(p*2.83+vec2(-7.2+t*.13,31.4-t*.19));
      float grain=waterNoise(turn*p*5.77+vec2(47.1-t*.08,-23.8+t*.17));
      return broad*1.45+middle*.48+fine*.085+grain*.012;
    }
    vec2 seed(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
    uniform vec2 resolution;
    void main(){
      vec2 uv=gl_FragCoord.xy/resolution;
      float down=1.-uv.y;
      if(kind<.5){
        // A grazing plane: distant ripples are compressed towards the top.
        float perspective=.52+down*1.1;
        vec2 p=vec2((uv.x-.5)*12./perspective,log(perspective)*8.);
        // Slow local stretch bends the field, creating sparse and crowded regions.
        vec2 swell=vec2(waterNoise(p*.19+vec2(phase*.047,8.2)),
                        waterNoise(p*.23+vec2(16.8,-phase*.052)))-.5;
        p+=swell*3.7;
        float h=heightAt(p,phase),eps=.028;
        float dx=(heightAt(p+vec2(eps,0.),phase)-h)/eps;
        float dy=(heightAt(p+vec2(0.,eps),phase)-h)/eps;
        vec3 normal=normalize(vec3(-dx*1.6,-dy*1.8,1.));
        float facing=max(dot(normal,normalize(vec3(-.22,.7,1.))),0.);
        float facet=pow(facing,7.);
        float roughness=waterNoise(p*.38+vec2(8.3,phase*.055));
        float sheen=pow(facing,mix(20.,64.,roughness));
        float glint=pow(facing,mix(72.,155.,roughness));
        float broken=.13+.87*smoothstep(.23,.78,waterNoise(p*.31+vec2(-11.2+phase*.045,4.7)));
        float envelope=exp(-pow((uv.x-.5)*2.7,2.))*(1.-smoothstep(.06,.98,down));
        float brightness=(.045+facet*.50+sheen*.98+glint*.85)*broken;
        vec3 ink=mix(vec3(.16,.43,.60),vec3(.55,.85,.99),smoothstep(.2,.8,facet));
        ink=mix(ink,vec3(.82,.94,1.),glint*.7);
        float alpha=min(.92,brightness)*envelope;
        gl_FragColor=vec4(ink*alpha,alpha);
      }else{
        float t=phase*.36;
        vec2 p=vec2(uv.x*26.,down*5.2);
        p+=vec2(sin(p.y*1.7+p.x*.35+t*.23),cos(p.x*.8-p.y*.5-t*.19))*.60;
        p+=vec2(sin(p.y*2.4+p.x*.3+t*.12),cos(p.x*2.1+p.y*.4+t*.17))*.26;
        vec2 cell=floor(p),f=fract(p);
        float first=8.,second=8.;
        for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
          vec2 offset=vec2(float(x),float(y));
          vec2 random=seed(cell+offset);
          vec2 site=.5+.32*sin(6.2831*random+t*.42);
          vec2 delta=offset+site-f;
          float d=dot(delta,delta);
          if(d<first){second=first;first=d;}else{second=min(second,d);}
        }
        float gap=second-first;
        float ridge=exp(-gap*35.)*.72+exp(-gap*10.)*.09;
        float scatter=smoothstep(-.45,.8,sin(p.x*1.15-p.y*.85+t*.29));
        float side=.06*(1.-smoothstep(.14,.31,min(uv.x,1.-uv.x)));
        // Keep the decorative edges quiet; gather caustics in the open center.
        float center=.85*exp(-pow((uv.x-.5)/.18,2.))*smoothstep(.42,.84,down);
        side=max(side,center);
        float vertical=smoothstep(0.,.72,down)*(1.-smoothstep(.91,1.08,down));
        float alpha=ridge*(.23+.77*scatter)*side*vertical;
        vec3 ink=mix(vec3(.29,.73,.94),vec3(.65,.49,.87),smoothstep(.35,.93,sin(p.x*.78+p.y+t*.12))*.65);
        gl_FragColor=vec4(ink*alpha,alpha);
      }
    }`;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let paused=document.body.classList.contains('is-paused')||reduced.matches&&!document.body.classList.contains('motion-enabled');
  let time=0,frames=0,last=0,raf=0,disposed=false;
  const layers=[];
  function createLayer(id,kind){
    let canvas=document.getElementById(id);
    if(!canvas)return null;
    const host=canvas.parentElement;
    let gl=null,ctx=null,program=null,buffer=null,phaseUniform=null,sizeUniform=null,lost=false;
    function compile(type,source){
      const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){const message=gl.getShaderInfoLog(shader);gl.deleteShader(shader);throw Error(message);}
      return shader;
    }
    function setup(){
      const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment);
      program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
      gl.deleteShader(vs);gl.deleteShader(fs);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
      const attribute=gl.getAttribLocation(program,'point');gl.enableVertexAttribArray(attribute);gl.vertexAttribPointer(attribute,2,gl.FLOAT,false,0,0);
      phaseUniform=gl.getUniformLocation(program,'phase');sizeUniform=gl.getUniformLocation(program,'resolution');
      gl.uniform1f(gl.getUniformLocation(program,'kind'),kind);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
    }
    function fallback(){
      if(gl){if(buffer)gl.deleteBuffer(buffer);if(program)gl.deleteProgram(program);const next=canvas.cloneNode(false);canvas.replaceWith(next);canvas=next;gl=null;}
      ctx=canvas.getContext('2d',{willReadFrequently:true});canvas.dataset.renderer='canvas2d';
    }
    try{gl=canvas.getContext('webgl',{alpha:true,antialias:false,depth:false,premultipliedAlpha:true,powerPreference:'low-power'});if(gl)setup();else fallback();}catch{fallback();}
    function drawFallback(){
      if(!ctx)return;
      const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);
      if(kind===0){
        // Fixed random seeds, smoothly animated: no rows, no per-frame reseeding.
        const random=n=>{const value=Math.sin(n*127.13+31.7)*41827.91;return value-Math.floor(value);};
        for(let n=0;n<128;n++){
          const u=random(n*7+1),v=random(n*7+2);
          const x=u*w,y=v*h,span=w*(.004+Math.pow(random(n*7+3),2)*.052);
          const depth=.65+random(n*7+4)*4.3;
          const drift=Math.sin(time*(.12+random(n*7+5)*.24)+n*2.7);
          const alpha=.30*(1-v)*Math.max(0,1-Math.abs(u-.5)*2)*(.35+.65*random(n*7+6))*(.7+.3*drift);
          ctx.save();ctx.translate(x+drift*5,y+Math.cos(n+time*.18)*2);
          ctx.rotate((random(n*7+7)-.5)*.38);
          ctx.fillStyle='rgba(113,204,246,'+alpha+')';ctx.strokeStyle='rgba(168,225,250,'+alpha*1.6+')';ctx.lineWidth=.5+random(n+71)*.55;
          ctx.beginPath();ctx.moveTo(-span,0);ctx.bezierCurveTo(-span*.55,-depth,span*.15,-depth*.7,span,0);ctx.bezierCurveTo(span*.2,depth*.65,-span*.65,depth*.12,-span,0);ctx.fill();ctx.stroke();ctx.restore();
        }
      }else{
        for(let side=0;side<2;side++)for(let row=0;row<4;row++)for(let col=0;col<7;col++){
          const u=col/7*.28,x=(side===0?u:1-u)*w,y=h*(.3+row*.19),n=row*7+col+side*3;
          const span=w*.025,phase=time*.12;
          ctx.strokeStyle='rgba(117,177,222,'+(.012*(1-col/7)*(row+1)/4)+')';ctx.lineWidth=.85;
          ctx.beginPath();ctx.moveTo(x-span,y+Math.sin(n+phase)*9);ctx.bezierCurveTo(x-span*.3,y-7,x+span*.4,y+8,x+span,y+Math.cos(n+phase)*8);ctx.stroke();
        }
        for(let row=0;row<3;row++)for(let col=0;col<9;col++){
          const u=.33+col*.043,x=u*w,y=h*(.65+row*.12),n=row*9+col;
          const span=w*.018,phase=time*.12;
          const weight=Math.exp(-Math.pow((u-.5)/.19,2));
          ctx.strokeStyle='rgba(117,177,222,'+(.20*weight*(row+1)/3)+')';ctx.lineWidth=.85;
          ctx.beginPath();ctx.moveTo(x-span,y+Math.sin(n+phase)*7);ctx.bezierCurveTo(x-span*.3,y-5,x+span*.4,y+6,x+span,y+Math.cos(n+phase)*6);ctx.stroke();
        }
      }
    }
    function draw(){
      if(disposed||lost)return;
      if(gl){gl.viewport(0,0,canvas.width,canvas.height);gl.useProgram(program);gl.uniform1f(phaseUniform,time);gl.uniform2f(sizeUniform,canvas.width,canvas.height);gl.drawArrays(gl.TRIANGLES,0,6);}else drawFallback();
    }
    function resize(){
      const rect=host.getBoundingClientRect(),scale=Math.min(1,(kind===0?960:1280)/Math.max(1,rect.width));
      canvas.width=Math.max(1,Math.round(rect.width*scale));canvas.height=Math.max(1,Math.round(rect.height*scale));canvas.dataset.renderer=gl?'webgl':'canvas2d';draw();
    }
    const observer=new ResizeObserver(resize);observer.observe(host);
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;});
    canvas.addEventListener('webglcontextrestored',()=>{try{lost=false;setup();resize();}catch{lost=false;fallback();resize();}});
    const getState=()=>({renderer:gl?'webgl':'canvas2d',width:canvas.width,height:canvas.height,lost});
    function sample(){
      draw();const pixels=gl?new Uint8Array(canvas.width*canvas.height*4):ctx?.getImageData(0,0,canvas.width,canvas.height).data;
      if(gl&&!lost)gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
      let hash=2166136261,lit=0,centerLit=0;
      if(pixels)for(let i=0;i<pixels.length;i+=4){hash=Math.imul(hash^pixels[i],16777619);if(pixels[i+3]>8){lit++;const x=i/4%canvas.width;if(x>canvas.width*.31&&x<canvas.width*.69)centerLit++;}}
      return{hash:hash>>>0,lit,centerLit};
    }
    resize();return{draw,resize,getState,sample,suspend:()=>observer.disconnect(),resume:()=>observer.observe(host)};
  }
  layers.push(createLayer('water-ripple-canvas',0),createLayer('seabed-caustics-canvas',1));
  function draw(){layers.forEach(layer=>layer?.draw());frames++;}
  function tick(now){
    raf=0;if(paused||document.hidden||disposed)return;
    if(!last)last=now;
    const elapsed=now-last,interval=layers.some(layer=>layer?.getState().renderer==='canvas2d')?50:1000/30;
    if(elapsed>=interval){time+=Math.min(elapsed,100)/1000;last=now;draw();}
    raf=requestAnimationFrame(tick);
  }
  function sync(){cancelAnimationFrame(raf);raf=0;last=0;if(!paused&&!document.hidden&&!disposed)raf=requestAnimationFrame(tick);}
  addEventListener('tujiang:motion',e=>{paused=!!e.detail.paused;sync();});
  document.addEventListener('visibilitychange',sync);
  addEventListener('pagehide',()=>{disposed=true;layers.forEach(layer=>layer?.suspend());sync();});
  addEventListener('pageshow',()=>{if(disposed){disposed=false;layers.forEach(layer=>{layer?.resume();layer?.resize();});sync();}});
  window.TujiangWaterLight={
    getState:()=>({time,frames,paused,...layers[0]?.getState(),seabed:layers[1]?.getState()}),
    seek:value=>{time=Math.max(0,Number(value)||0);draw();},
    sample:()=>layers[0]?.sample(),sampleSeabed:()=>layers[1]?.sample()
  };
  sync();
})();
