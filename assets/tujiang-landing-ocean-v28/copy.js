/* Glyph-local fracture masks: real font strokes, not replacement particles.
 * Only the six hint glyphs are duplicated, temporarily, during a hover. */
(() => {
  'use strict';
  const hint = document.getElementById('fish-interaction-hint');
  if (!hint) return;
  const characters = [...hint.querySelectorAll('.hint-character')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const box = (x0,y0,x1,y1) => [[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
  // Normalized em-square cuts follow the component layout of 点击鱼群交互.
  // These are visual masks, not a linguistic radical decomposition database.
  const cuts = [
    [box(0,0,1,.40),box(0,.40,1,.72),box(0,.72,.27,1),box(.27,.72,.5,1),box(.5,.72,.73,1),box(.73,.72,1,1)],
    [box(0,0,1,.27),box(0,.27,.45,.53),box(.45,.27,1,.53),box(0,.53,.43,1),box(.43,.53,.63,1),box(.63,.53,1,1)],
    [box(0,0,1,.30),box(0,.30,.5,.56),box(.5,.30,1,.56),box(0,.56,.5,.82),box(.5,.56,1,.82),box(0,.82,1,1)],
    [box(0,0,.55,.29),box(0,.29,.55,.57),box(0,.57,.55,1),box(.55,0,1,.34),box(.55,.34,1,.65),box(.55,.65,1,1)],
    [box(0,0,1,.28),box(0,.28,.5,.51),box(.5,.28,1,.51),box(0,.51,.5,.76),box(.5,.51,1,.76),box(0,.76,1,1)],
    [box(0,0,1,.25),box(0,.25,.5,.52),box(.5,.25,1,.52),box(0,.52,.5,.78),box(.5,.52,1,.78),box(0,.78,1,1)]
  ];
  let active = [], layer = null, armed = true, generation = 0;
  function restore() {
    generation++;
    active.forEach(animation => animation.cancel());
    active = [];
    if (layer) layer.remove();
    layer = null;
    hint.classList.remove('is-scattering');
  }
  function scatter() {
    if (!armed || active.length || document.hidden || document.body.classList.contains('is-paused')) return;
    armed = false;
    const run = ++generation;
    const origin = hint.getBoundingClientRect();
    const strength = (innerWidth < 600 ? .65 : 1) * (reduced.matches ? .8 : 1);
    layer = document.createElement('span');
    layer.className = 'hint-shards';
    layer.setAttribute('aria-hidden','true');
    hint.append(layer);
    const clamp = (n,min,max) => Math.max(min,Math.min(max,n));
    characters.forEach((character,i) => {
      const rect = character.getBoundingClientRect(),style = getComputedStyle(character);
      const em = parseFloat(style.fontSize);
      const top = (rect.height-em)/2;
      cuts[i].forEach((polygon,j) => {
        const fragment = document.createElement('span');
        fragment.className = 'hint-shard';
        fragment.dataset.glyph = String(i);
        fragment.dataset.piece = String(j);
        fragment.style.left = (rect.left-origin.left)+'px';
        fragment.style.top = (rect.top-origin.top)+'px';
        fragment.style.width = rect.width+'px';
        fragment.style.height = rect.height+'px';
        // Extend boundary cells to the line box edges so no font overshoot is lost.
        const points = polygon.map(([x,y]) => [
          x===1 ? rect.width : x*em,
          y===0 ? 0 : y===1 ? rect.height : top+y*em
        ]);
        const cx = points.reduce((sum,p)=>sum+p[0],0)/points.length;
        const cy = points.reduce((sum,p)=>sum+p[1],0)/points.length;
        fragment.style.transformOrigin = cx+'px '+cy+'px';
        const ink = document.createElement('span');
        ink.className = 'hint-shard-ink';
        ink.textContent = character.textContent;
        ink.style.clipPath = 'polygon('+points.map(p=>p[0]+'px '+p[1]+'px').join(',')+')';
        fragment.append(ink);
        layer.append(fragment);
        const n=i*6+j,angle=n*2.3999632297;
        const radius=(72+(n*37%83))*strength;
        const centerX=rect.left+cx,centerY=rect.top+cy;
        const x=clamp(Math.cos(angle)*radius,-centerX+18,innerWidth-centerX-18);
        const y=clamp((42+(n*29%77))*strength,-centerY+18,innerHeight-centerY-24);
        const launchY=clamp(Math.sin(angle)*radius*.60,-centerY+18,innerHeight-centerY-24);
        const rotation=reduced.matches?0:(n%2?-1:1)*(90+n*47%235);
        const scale=reduced.matches?1:1.3+(n%4)*.2;
        const pose=(dx,dy,turn,size)=>'translate('+dx+'px,'+dy+'px) rotate('+turn+'deg) scale('+size+')';
        active.push(fragment.animate([
          {transform:pose(0,0,0,1),opacity:1,color:'#93a9b8',offset:0,easing:'cubic-bezier(.1,.85,.2,1)'},
          {transform:pose(x*.86,launchY,rotation*.7,scale),opacity:1,color:'#e1f0f4',offset:.032,easing:'cubic-bezier(.25,.1,.4,1)'},
          {transform:pose(x,y,rotation,scale),opacity:.88,color:'#c6dde6',offset:.13,easing:'linear'},
          {transform:pose(x,y,rotation,scale),opacity:.88,color:'#c6dde6',offset:.61,easing:'cubic-bezier(.45,0,.25,1)'},
          {transform:pose(0,0,0,1),opacity:1,color:'#93a9b8',offset:1}
        ],{duration:8200,delay:(n%6)*12,easing:'linear',fill:'both'}));
      });
    });
    hint.classList.add('is-scattering');
    Promise.all(active.map(animation=>animation.finished.catch(()=>{}))).then(()=>{
      if(run===generation) restore();
    });
  }
  hint.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch') scatter();});
  hint.addEventListener('pointerleave',()=>{armed=true;});
  addEventListener('tujiang:motion',event=>{if(event.detail.paused) restore();});
  reduced.addEventListener('change',restore);
  document.addEventListener('visibilitychange',()=>{if(document.hidden) restore();});
  addEventListener('resize',restore);
})();
