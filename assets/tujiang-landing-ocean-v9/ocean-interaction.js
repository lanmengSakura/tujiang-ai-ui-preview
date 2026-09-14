/* Tap-only ocean gestures. Background canvas stays pointer-transparent so UI,
   selection, scrolling, trackpad zoom and the gallery keep their own gestures. */
(() => {
  'use strict';
  const ocean=window.TujiangOcean;
  if(!ocean)return;
  const protectedUI='a,button,input,textarea,select,[contenteditable],[role="button"],.hero-copy,.gallery-demo,.site-header,.site-footer';
  let pending=null,lastHoverAt=0,hoverId=null;
  const blocked=target=>target instanceof Element&&!!target.closest(protectedUI);
  const eligible=e=>!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!blocked(e.target)&&ocean.canInteract();
  function setHover(id){
    if(hoverId===id)return;
    hoverId=id;document.body.classList.toggle('ocean-can-touch',!!id);
  }
  function clear(){pending=null;setHover(null);}
  document.addEventListener('pointerdown',e=>{
    pending=null;
    if(!e.isPrimary||e.button!==0||!eligible(e))return;
    pending={id:e.pointerId,x:e.clientX,y:e.clientY,at:performance.now(),scroll:scrollY,moved:false,touch:e.pointerType!=='mouse'};
  },{passive:true});
  document.addEventListener('pointermove',e=>{
    if(pending&&e.pointerId===pending.id&&Math.hypot(e.clientX-pending.x,e.clientY-pending.y)>(pending.touch?12:7))pending.moved=true;
    if(e.pointerType!=='mouse'||e.buttons||!eligible(e)){setHover(null);return;}
    const now=performance.now();if(now-lastHoverAt<70)return;lastHoverAt=now;
    const hit=ocean.pickProbe(e.clientX,e.clientY,9);setHover(hit?.id||null);
  },{passive:true});
  document.addEventListener('pointerup',e=>{
    const p=pending;pending=null;
    if(!p||p.id!==e.pointerId||!e.isPrimary||e.button!==0||p.moved||!eligible(e))return;
    if(performance.now()-p.at>650||Math.abs(scrollY-p.scroll)>2||Math.hypot(e.clientX-p.x,e.clientY-p.y)>(p.touch?12:7))return;
    ocean.burstAt(e.clientX,e.clientY,p.touch?15:9);
    setHover(null);
  },{passive:true});
  document.addEventListener('pointercancel',clear,{passive:true});
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget)clear();},{passive:true});
  document.addEventListener('scroll',clear,{passive:true,capture:true});
  document.addEventListener('visibilitychange',clear);
  addEventListener('blur',clear);
  addEventListener('resize',clear);
  addEventListener('tujiang:motion',clear);
})();
