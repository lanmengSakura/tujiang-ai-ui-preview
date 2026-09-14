/* V30: six mixed-aspect artworks; visible cards are opaque, depth uses light.
 * Small showcase adapted from V36 immersive-gallery.js: camera travel,
 * perspective spread and near/far fading, not banner slot swapping. */
(() => {
  'use strict';
  const gallery=document.getElementById('gallery-demo'),stage=document.getElementById('gallery-stage');
  const planes=[...gallery.querySelectorAll('.art-plane')],motionButton=document.getElementById('motion-toggle');
  const nearZ=600,farZ=-800,depthSpan=nearZ-farZ,depthStep=depthSpan/planes.length;
  const placements=[[.02,.08,1.8],[-.80,-.72,-3.2],[.86,-.43,2.0],[.78,.90,-2.2],[-.78,.75,-3.0],[.08,-1.65,2.4]];
  const startingDepth=[140,-150,-300,-440,-540,-650];
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
  const wrap=z=>((z-farZ)%depthSpan+depthSpan)%depthSpan+farZ;
  const autoSpeed=30,wheelDistance=360;
  let travel=0,target=0,paused=false,raf=0,last=0,time=0,lastWheel=-Infinity,touchStart=null;
  let w=stage.clientWidth,h=stage.clientHeight,manualUntil=0;
  let cardSizes=planes.map(p=>({width:p.offsetWidth,height:p.offsetHeight}));
  function paint(){
    planes.forEach((plane,i)=>{
      const {width:cardWidth,height:cardHeight}=cardSizes[i];
      const [px,py,rz]=placements[i],z=wrap(startingDepth[i]+travel),depth=(z-farZ)/depthSpan;
      const farFade=smooth(farZ,farZ+100,z),nearFade=1-smooth(360,nearZ,z);
      let opacity=farFade*nearFade;
      const magnification=1200/(1200-z),rotationPadding=cardWidth*.10;
      const halfWidth=(cardWidth*.5+rotationPadding)*magnification;
      const room=Math.max(0,w*.5-halfWidth);
      // Keep projected image planes in their own column, including during travel.
      const x=clamp(px*w*.52,-room/magnification,room/magnification);
      const halfHeight=(cardHeight*.5+rotationPadding)*magnification;
      // Near planes dissolve before they can grow across copy or viewport edges.
      opacity*=1-smooth(.84,1.,Math.max(halfWidth*2/w,halfHeight*2/h));
      const verticalRoom=Math.max(0,h*.5-halfHeight);
      const y=clamp(py*h*.38+Math.sin(time*.24+i*1.7)*4,-verticalRoom/magnification,verticalRoom/magnification);
      const brightness=clamp(.82+depth*.22,.82,1.04);
      plane.style.transform=`translate3d(calc(-50% + ${x.toFixed(2)}px),calc(-50% + ${y.toFixed(2)}px),${z.toFixed(3)}px) rotateX(${(py*2).toFixed(2)}deg) rotateY(${(-px*5).toFixed(2)}deg) rotateZ(${rz}deg)`;
      plane.style.opacity=opacity.toFixed(4);
      plane.style.filter=`brightness(${brightness.toFixed(3)}) saturate(${(.94+depth*.06).toFixed(3)})`;
      plane.style.zIndex=String(Math.round(z-farZ));plane.dataset.currentZ=z.toFixed(3);
      plane.setAttribute('aria-hidden',String(opacity<.08));
    });
  }
  function tick(now){
    raf=0;if(paused||document.hidden){last=0;return;}
    const dt=last?Math.min((now-last)/1000,.08):0;last=now;time+=dt;
    target+=autoSpeed*dt;travel+=(target-travel)*(1-Math.exp(-dt*3.6));
    paint();raf=requestAnimationFrame(tick);
  }
  function resume(){if(!raf&&!paused&&!document.hidden)raf=requestAnimationFrame(tick);}
  function step(direction){
    if(!direction)return false;
    target+=Math.sign(direction)*wheelDistance;manualUntil=performance.now()+1250;
    if(paused){travel=target;paint();}else resume();return true;
  }
  function syncMotion(){
    document.body.classList.toggle('is-paused',paused);document.body.classList.toggle('motion-enabled',!paused);
    document.getElementById('motion-note').textContent=paused?'静静欣赏':'海洋正在呼吸';
    document.getElementById('motion-label').textContent=paused?'开启动画':'关闭动画';
    motionButton.setAttribute('aria-pressed',String(paused));
    motionButton.setAttribute('aria-label',paused?'开启页面动画':'关闭页面动画');last=0;
    if(paused){cancelAnimationFrame(raf);raf=0;target=travel;}else resume();
    dispatchEvent(new CustomEvent('tujiang:motion',{detail:{paused}}));
  }
  motionButton.addEventListener('click',()=>{paused=!paused;syncMotion();});
  gallery.addEventListener('wheel',e=>{
    if(e.ctrlKey||Math.abs(e.deltaY)<3)return;
    e.preventDefault();const now=performance.now();if(now-lastWheel<380)return;
    lastWheel=now;step(e.deltaY>0?1:-1);
  },{passive:false});
  gallery.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)){
      e.preventDefault();if(!e.repeat)step(['ArrowRight','ArrowDown'].includes(e.key)?1:-1);
    }
  });
  gallery.addEventListener('touchstart',e=>{touchStart={x:e.changedTouches[0].clientX,y:e.changedTouches[0].clientY};},{passive:true});
  gallery.addEventListener('touchend',e=>{
    if(!touchStart)return;
    const dx=e.changedTouches[0].clientX-touchStart.x,dy=e.changedTouches[0].clientY-touchStart.y;
    if(Math.abs(dx)>38&&Math.abs(dx)>Math.abs(dy)*1.2)step(dx<0?1:-1);touchStart=null;
  },{passive:true});
  gallery.addEventListener('touchcancel',()=>{touchStart=null;},{passive:true});
  document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){cancelAnimationFrame(raf);raf=0;}else resume();});
  new ResizeObserver(()=>{w=stage.clientWidth;h=stage.clientHeight;cardSizes=planes.map(p=>({width:p.offsetWidth,height:p.offsetHeight}));paint();}).observe(stage);
  planes.forEach(plane=>plane.querySelector('img').addEventListener('error',()=>plane.classList.add('is-unavailable')));
  window.TujiangLanding={
    getState:()=>({mode:'inspiration-flight',paused,travel,target,time,busy:performance.now()<manualUntil,autoSpeed,depthSpan,depthStep,planes:planes.map(p=>({z:Number(p.dataset.currentZ),opacity:Number(p.style.opacity)}))}),
    step,seek:value=>{travel=target=value;last=0;paint();}
  };
  paint();syncMotion();
})();
