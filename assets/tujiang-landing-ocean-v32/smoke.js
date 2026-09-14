/* V32: sparse low haze; no filled smoke plates over rays or kelp. */
(()=>{
  'use strict';
  const vertex='attribute vec2 point;void main(){gl_Position=vec4(point,0.,1.);}';
  const fragment=`
    precision highp float;
    uniform float phase;
    uniform float kind;
    uniform vec2 resolution;
    float key(vec2 p){return fract(sin(dot(p,vec2(73.27,169.83)))*41327.123);}
    float noiseAt(vec2 p){
      vec2 i=floor(p),f=fract(p),s=f*f*f*(f*(f*6.-15.)+10.);
      return mix(mix(key(i),key(i+vec2(1.,0.)),s.x),
                 mix(key(i+vec2(0.,1.)),key(i+vec2(1.,1.)),s.x),s.y);
    }
    float weave(vec2 p){
      mat2 turn=mat2(.8,-.6,.6,.8);
      float a=noiseAt(p)*.58;
      p=turn*p*2.07+vec2(13.7,-8.3);a+=noiseAt(p)*.28;
      p=turn*p*2.13+vec2(-4.1,31.8);a+=noiseAt(p)*.14;
      return a;
    }
    void main(){
      vec2 uv=gl_FragCoord.xy/resolution;
      float t=phase*(.16+kind*.023)+kind*17.3;
      float band=.43+.17*cos(uv.x*11.3+.25)+.035*sin(uv.x*22.0);
      bool anchored=kind<.5||kind>3.5;
      // The band is only a density mask, never a texture path.
      vec2 p=vec2(uv.x*(8.2+kind*.83),uv.y*(3.1+kind*.37))+vec2(kind*19.7,-kind*13.1);
      if(!anchored)p.x-=t*.55;
      vec2 bend=vec2(weave(p*.69+vec2(anchored?0.:t*.08,8.2)),
                     weave(p*.72+vec2(16.4,anchored?0.:-t*.11)))-.5;
      if(anchored){
        // Fixed spatial fields; bounded local deformation, no directional drift.
        vec2 curlA=vec2(weave(p*.83+vec2(9.3,31.7)),weave(p*.91+vec2(42.6,7.1)))-.5;
        vec2 curlB=vec2(weave(p*.57+vec2(28.1,3.8)),weave(p*.61+vec2(4.7,51.2)))-.5;
        bend+=curlA*sin(t*.63)*.18+curlB*(cos(t*.47)-1.)*.13;
      }
      vec2 q=p+bend*(3.8+kind*.27);
      float body=weave(q*1.25+vec2(0.,anchored?0.:t*.075));
      float curl=weave(q*2.2+vec2(24.1,-7.3));
      float ribbon=exp(-abs(body-.52)*(anchored?40.:24.));
      float threads=exp(-abs(body+curl*.14-.59)*(59.-kind*5.));
      float breaks=smoothstep(.27,.64,weave(p*.8+vec2(7.8,17.2)));
      float veil=smoothstep(.32,.67,body)*(anchored?.015:.12);
      float density=(veil+ribbon*(anchored?.14:.27)+threads*(anchored?.19:.16))*breaks*(kind<.5?1.85:1.);
      if(anchored){
        // Break large closed contours into airy fragments; preserve fine highlights.
        density*=mix(.28,1.,smoothstep(.32,.68,weave(q*1.7+vec2(33.2,5.8))));
        // Upper haze yields to rays; lower thin filaments remain readable.
        density*=.45+.55*(1.-smoothstep(.42,.80,uv.y));
      }
      float channel=kind<.5?band:kind>3.5?.46+.10*sin(uv.x*8.+(weave(p*.69+vec2(0.,8.2))-.5)*3.):.46+.10*sin(uv.x*8.+bend.x*3.+t*.18);
      float vertical=exp(-pow((uv.y-channel)/(kind<.5?.19:.26+kind*.022),2.));
      float ends=smoothstep(0.,kind<.5?.055:.18,uv.x)*(1.-smoothstep(kind<.5?.95:.78,1.,uv.x));
      float rim=smoothstep(0.,.12,uv.y)*(1.-smoothstep(.78,1.,uv.y));
      float alpha=clamp(density*vertical*ends*rim,0.,.50);
      vec3 ink=mix(vec3(.30,.59,.72),vec3(.53,.47,.69),smoothstep(.38,.78,curl)*.48);
      ink=mix(ink,vec3(.59,.78,.88),threads*.28);
      gl_FragColor=vec4(ink*alpha,alpha);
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
      const localTime=time*(1+kind*.14)+kind*12.7;
      const ink=ctx.createLinearGradient(0,0,w,0);
      ink.addColorStop(0,'rgba(105,181,211,0)');
      ink.addColorStop(.28,kind===0?'rgba(105,181,211,.13)':'rgba(105,181,211,.065)');
      ink.addColorStop(.62,kind===0?'rgba(138,160,204,.16)':'rgba(138,160,204,.08)');
      ink.addColorStop(1,'rgba(110,180,216,0)');
      ctx.strokeStyle=ink;ctx.lineCap='round';
      const anchored=kind===0||kind===4;
      ctx.globalAlpha=anchored?.70:1;
      for(let n=0;n<22;n++){
        ctx.lineWidth=anchored?1.15+Math.sin(n*2.7)*.65:2.5+Math.sin(n*2.7)*1.8;ctx.beginPath();
        for(let i=0;i<=100;i++){
          const group=Math.floor(n/3),center=(group+.55)/8,span=.09+.026*Math.sin(group*2.3);
          const u=anchored?center+(i/100-.5)*span*2:i/100;
          const bend=anchored
            ?Math.sin(u*(8+kind*.7)+n*.057)*(.12+kind*.015+.025*Math.sin(localTime*.14+n*.73))
              +Math.sin(u*(14+kind)+n*.21)*(.06+.018*Math.cos(localTime*.11+n*.47))
            :Math.sin(u*(8+kind*.7)+localTime*.09+n*.057)*(.12+kind*.015)+Math.sin(u*(14+kind)-localTime*.12+n*.21)*.06;
          const band=.43+.17*Math.cos(center*11.3+.25)+.035*Math.sin(center*22);
          const y=h*(kind===0?1-band+bend*.55+(n%3-1)*.007:.53+bend+(n-11)*.004);
          if(i===0)ctx.moveTo(u*w,y);else ctx.lineTo(u*w,y);
        }
        ctx.stroke();
      }
    }
    function draw(){
      if(disposed||lost)return;
      if(gl){gl.viewport(0,0,canvas.width,canvas.height);gl.useProgram(program);gl.uniform1f(phaseUniform,time);gl.uniform2f(sizeUniform,canvas.width,canvas.height);gl.drawArrays(gl.TRIANGLES,0,6);}else drawFallback();
    }
    function resize(){
      const rect=host.getBoundingClientRect(),scale=Math.min(1,(kind===0?840:kind===3?380:460)/Math.max(1,rect.width));
      canvas.width=Math.max(1,Math.round(rect.width*scale));canvas.height=Math.max(1,Math.round(rect.height*scale));canvas.dataset.renderer=gl?'webgl':'canvas2d';draw();
    }
    const observer=new ResizeObserver(resize);observer.observe(host);
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;});
    canvas.addEventListener('webglcontextrestored',()=>{try{lost=false;setup();resize();}catch{lost=false;fallback();resize();}});
    const getState=()=>({id,kind,motion:kind===0||kind===4?'anchored-local':'drift',renderer:gl?'webgl':'canvas2d',width:canvas.width,height:canvas.height,lost});
    function sample(){
      draw();const pixels=gl?new Uint8Array(canvas.width*canvas.height*4):ctx?.getImageData(0,0,canvas.width,canvas.height).data;
      if(gl&&!lost)gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
      let hash=2166136261,lit=0,centerLit=0;
      if(pixels)for(let i=0;i<pixels.length;i+=4){hash=Math.imul(hash^pixels[i],16777619);if(pixels[i+3]>8){lit++;const x=i/4%canvas.width;if(x>canvas.width*.31&&x<canvas.width*.69)centerLit++;}}
      return{hash:hash>>>0,lit,centerLit};
    }
    resize();return{draw,resize,getState,sample,suspend:()=>observer.disconnect(),resume:()=>observer.observe(host)};
  }
  layers.push(createLayer('wispy-smoke-canvas',0),
    createLayer('wispy-smoke-left-canvas',1),
    createLayer('wispy-smoke-right-canvas',2),
    createLayer('wispy-smoke-far-canvas',3),
    createLayer('wispy-smoke-near-canvas',4));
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
  window.TujiangWispySmoke={
    getState:()=>({time,frames,paused,...layers[0]?.getState(),layers:layers.map(layer=>layer?.getState())}),
    seek:value=>{time=Math.max(0,Number(value)||0);draw();},
    sample:()=>layers[0]?.sample(),sampleAll:()=>layers.map(layer=>layer?.sample())
  };
  sync();
})();
