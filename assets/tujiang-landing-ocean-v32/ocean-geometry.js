/* Based on the user's Kimi parametric whale study; see ../tujiang-landing-ocean-v5/DESIGN.md for provenance.
 * Local axes: +X = head, +Y = dorsal/up, +/-Z = port/starboard. No image sampling. */
(() => {
  'use strict';
  const PI=Math.PI,TAU=2*PI;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const mix=(a,b,t)=>a+(b-a)*t;
  const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
  let seed=20260913;
  const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
  const norm=(p)=>{const l=Math.hypot(...p)||1;return p.map(v=>v/l);};
  function profile(keys,u){
    for(let i=1;i<keys.length;i++)if(u<=keys[i][0])return mix(keys[i-1][1],keys[i][1],smooth(keys[i-1][0],keys[i][0],u));
    return keys[keys.length-1][1];
  }
  // C1 monotone interpolation removes the stationary tangent at every body key.
  // Preserve every approved cross-section without scalloped rings or overshoot.
  function bodyProfile(keys,u){
    const slope=i=>{
      if(i===0)return (keys[1][1]-keys[0][1])/(keys[1][0]-keys[0][0]);
      if(i===keys.length-1)return (keys[i][1]-keys[i-1][1])/(keys[i][0]-keys[i-1][0]);
      const h0=keys[i][0]-keys[i-1][0],h1=keys[i+1][0]-keys[i][0];
      const a=(keys[i][1]-keys[i-1][1])/h0,b=(keys[i+1][1]-keys[i][1])/h1;
      return a*b<=0?0:3*(h0+h1)/((2*h1+h0)/a+(h1+2*h0)/b);
    };
    for(let i=1;i<keys.length;i++)if(u<=keys[i][0]){
      const h=keys[i][0]-keys[i-1][0],t=clamp((u-keys[i-1][0])/h,0,1),t2=t*t,t3=t2*t;
      return (2*t3-3*t2+1)*keys[i-1][1]+(t3-2*t2+t)*h*slope(i-1)+(-2*t3+3*t2)*keys[i][1]+(t3-t2)*h*slope(i);
    }
    return keys[keys.length-1][1];
  }
  function mesh(){
    const a=[];const parts={};
    return {
      point(p,n,c,alpha=.8,size=1,part=0){a.push(...p,...norm(n),...c,random(),alpha,size,part);parts[part]=(parts[part]||0)+1;},
      end(){
        const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
        for(let i=0;i<a.length;i+=13)for(let j=0;j<3;j++){min[j]=Math.min(min[j],a[i+j]);max[j]=Math.max(max[j],a[i+j]);}
        return {data:new Float32Array(a),count:a.length/13,bounds:{min,max,span:max.map((v,i)=>v-min[i])},parts};
      }
    };
  }
  // Adapted from Kimi's keyed width/depth profiles, with a broader muzzle and flatter rostrum.
  // Fuller rostrum and thorax; retain the approved broad horizontal tail flukes.
  const WK=[[0,.040],[.025,.060],[.07,.083],[.15,.103],[.26,.112],[.37,.105],[.49,.089],[.62,.065],[.74,.043],[.85,.029],[.93,.018],[1,.009]];
  const HK=[[0,.019],[.035,.039],[.09,.063],[.19,.084],[.31,.099],[.44,.091],[.57,.075],[.7,.054],[.83,.035],[.93,.020],[1,.009]];
  const width=u=>12*bodyProfile(WK,u);
  const height=u=>12*bodyProfile(HK,u)*(1-.12*(1-smooth(.03,.31,u)));
  const spine=u=>.14*(1-smooth(0,.28,u))-.06*smooth(.82,1,u);
  function surface(u,theta){
    const s=Math.sin(theta),w=width(u),h=height(u);
    const exponent=s<0?mix(.70,1,smooth(.1,.53,u)):1.05;
    return [(0.5-u)*12,Math.sign(s)*Math.pow(Math.abs(s),exponent)*h+spine(u),Math.cos(theta)*w];
  }
  function normal(u,t){
    const p=surface(u,t),u1=surface(clamp(u+.001,0,1),t),q=surface(u,t+.002);
    const a=q.map((v,i)=>v-p[i]),b=u1.map((v,i)=>v-p[i]);
    return norm([a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]);
  }
  function whale(){
    const m=mesh();
    const bodyPoints=innerWidth<650?36000:76000;
    for(let i=0;i<bodyPoints;i++){
      let u=random();
      // Avoid dense bright tail rings: approximately area-weighted surface sampling.
      if(random()>(width(u)+height(u)+.25)/2.8){i--;continue;}
      const t=random()*TAU,p=surface(u,t),n=normal(u,t),ventral=Math.max(0,-Math.sin(t));
      const jawT=-.06-.33*smooth(.015,.31,u);
      const theta=Math.atan2(Math.sin(t),Math.abs(Math.cos(t)));
      const jaw=u<.335&&Math.abs(theta-jawT)<.034;
      const eye=Math.hypot((u-.19)*12,(theta-.11)*height(u))<.06;
      if(jaw||eye)continue;
      const mottling=.60+random()*.34+.07*Math.sin(u*46+t*7)*Math.sin(u*31-t*11);
      const c=[mix(.27,.50,ventral),mix(.56,.78,ventral),mix(.76,.92,ventral)].map(v=>v*mottling);
      m.point(p,n,c,.84,.60+random()*.48,0);
    }
    // Rounded rostrum, flush with the body at x=6. Differential-facing normals
    // replace the flat luminous end plate while retaining a broad blue-whale nose.
    for(let i=0;i<1100;i++){
      const r=Math.sqrt(random()),a=random()*TAU,crown=Math.sqrt(1-r*r),s=Math.sin(a),c=Math.cos(a);
      const p=[6+.16*crown,spine(0)+s*height(0)*r,c*width(0)*r];
      const n=norm([crown/.16,s*r/height(0),c*r/width(0)]);
      m.point(p,n,[.34,.60,.77],.78,.73,0);
    }
    // Blue-whale flukes: continuous broad span, gently curved leading edge,
    // near-straight trailing edge and a compact median notch (not two leaves).
    const flukeSurface=(t,c,side,skin)=>{
      const leading=-5.34-.30*t-1.10*t*t;
      const trailing=-6.74+.07*Math.sin(t*PI)+.56*Math.exp(-Math.pow(t/.12,2));
      const section=Math.sin(c*PI),z=side*t*2.25;
      const thickness=(.058*(1-t)+.048*Math.exp(-Math.pow(t/.18,2)))*section;
      const x=mix(leading,trailing,c);
      // Seat the root on the tail-peduncle centerline; keep the approved X/Z outline.
      const rootCenter=mix(spine(clamp((6-x)/12,0,1)),-.025,smooth(.04,.32,t));
      return [x,rootCenter+.038*Math.sin(t*PI)*section+skin*thickness,z];
    };
    const flukeNormal=(t,c,side,skin)=>{
      const a0=flukeSurface(Math.max(0,t-.001),c,side,skin),a1=flukeSurface(Math.min(1,t+.001),c,side,skin);
      const b0=flukeSurface(t,Math.max(0,c-.001),side,skin),b1=flukeSurface(t,Math.min(1,c+.001),side,skin);
      const a=a1.map((v,j)=>v-a0[j]),b=b1.map((v,j)=>v-b0[j]);
      let n=norm([a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]);
      if(n[1]*skin<0)n=n.map(v=>-v);return n;
    };
    for(let i=0;i<6400;i++){
      const side=random()<.5?-1:1,t=random(),c=random(),skin=random()<.5?-1:1;
      const a=flukeSurface(t,0,side,skin),b=flukeSurface(t,1,side,skin);
      if(random()>(a[0]-b[0])/1.23){i--;continue;}
      m.point(flukeSurface(t,c,side,skin),flukeNormal(t,c,side,skin),skin>0?[.30,.62,.80]:[.51,.78,.90],.84,.85,1);
    }
    // Broad swept pectorals with a cambered foil and a thick shoulder. Real
    // surface normals make the highlight travel over the fin as it rolls.
    const finChord=s=>bodyProfile([[0,.90],[.18,1.40],[.40,1.23],[.66,.89],[.9,.36],[1,.022]],s);
    const finSurface=(s,c,side,skin)=>{
      const section=Math.pow(Math.max(0,Math.sin(c*PI)),.75);
      const thickness=(.095*Math.pow(1-s,.8)+.065*Math.exp(-Math.pow(s/.24,2)))*section;
      const camber=.09*Math.sin(s*PI)*Math.sin(c*PI);
      return [1.70-1.60*s-.47*s*s+(c-.5)*finChord(s),-.62-.34*s-.30*s*s+Math.sin(s*PI)*.12+camber+skin*thickness,side*(1.0+s*2.05)];
    };
    const finNormal=(s,c,side,skin)=>{
      const a0=finSurface(clamp(s-.001,0,1),c,side,skin),a1=finSurface(clamp(s+.001,0,1),c,side,skin);
      const b0=finSurface(s,clamp(c-.001,0,1),side,skin),b1=finSurface(s,clamp(c+.001,0,1),side,skin);
      const a=a1.map((v,j)=>v-a0[j]),b=b1.map((v,j)=>v-b0[j]);
      let n=norm([a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]);
      if(n[1]*skin<0)n=n.map(v=>-v);return n;
    };
    for(let i=0;i<5800;i++){
      const side=random()<.5?-1:1,s=random(),c=random(),skin=random()<.5?-1:1;
      const chord=finChord(s);
      if(random()>chord/1.40){i--;continue;}
      m.point(finSurface(s,c,side,skin),finNormal(s,c,side,skin),skin>0?[.34,.64,.82]:[.54,.81,.93],.84,.85,2);
    }
    // Small, strongly swept dorsal fin (blue whale silhouette, not a shark fin).
    for(let i=0;i<520;i++){
      const s=random(),c=random(),x=-2.93-s*.39-c*.47*(1-s);
      const y=height(.745)+spine(.745)+s*.33;
      m.point([x,y,(random()-.5)*.045],[.1,.2,random()<.5?-1:1],[.25,.55,.76],.72,.75,3);
    }
    // Throat pleats wrap around the ventral volume, including the far side.
    for(let r=0;r<35;r++)for(let i=0;i<320;i++){
      const u=mix(.012,.56,i/319),t=-.20-r*(PI-.40)/34;
      const p=surface(u,t),n=normal(u,t),alpha=Math.pow(Math.sin(i/319*PI),.55)*.87;
      m.point(p.map((v,j)=>v+n[j]*.013),n,[.58,.81,.98],alpha,.68,4);
    }
    for(const side of [-1,1]){
      // Paired eyes sit on the real surface, so the far eye naturally turns away.
      for(let i=0;i<48;i++){
        const a=random()*TAU,r=.019+random()*.005,u=.19+Math.cos(a)*r/12;
        const theta=.11+Math.sin(a)*r/height(.19),t=side>0?theta:PI-theta;
        const p=surface(u,t),n=normal(u,t);
        m.point(p.map((v,j)=>v+n[j]*.018),n,[.44,.71,.84],.32+.32*Math.max(0,Math.sin(a)),.53,5);
      }
      // Thin lower-lip edge following the mouth crease.
      for(let i=0;i<480;i++){
        const u=mix(.002,.33,i/479),theta=-.098-.33*smooth(.015,.31,u),t=side>0?theta:PI-theta;
        const p=surface(u,t),n=normal(u,t);
        const taper=.25+.75*Math.pow(Math.sin(i/479*PI),.6);
        m.point(p.map((v,j)=>v+n[j]*.005),n,[.49,.73,.86],.66*taper,.61,6);
      }
    }
    return m.end();
  }
  function jelly(){
    const m=mesh();
    for(let i=0;i<4700;i++){
      const t=random(),a=random()*TAU,r=Math.sin(t*PI/2)*(1+.025*Math.cos(a*12)*t);
      const p=[Math.cos(a)*r,.79*Math.cos(t*PI/2)-.06*t,Math.sin(a)*r];
      const vein=Math.pow((Math.cos(a*12)+1)*.5,18),rim=t>.975?.25:0;
      m.point(p,norm([Math.cos(a)*t,1-t,Math.sin(a)*t]),[.35+vein*.2,.67+vein*.16,.83+vein*.12],.48+vein*.28+rim,.86,0);
    }
    for(let i=0;i<720;i++){
      const a=i/720*TAU;
      m.point([Math.cos(a),-.065+Math.sin(a*16)*.025,Math.sin(a)],[Math.cos(a),.2,Math.sin(a)],[.48,.83,.9],.9,.7,0);
    }
    for(let arm=0;arm<28;arm++)for(let i=0;i<130;i++){
      const a=arm/28*TAU,t=i/129,y=-.07-t*(2.4+(arm%5)*.16),r=.87-t*.08;
      const p=[Math.cos(a)*r+Math.sin(t*7+arm)*t*.12,y,Math.sin(a)*r+Math.cos(t*6+arm)*t*.1];
      m.point(p,norm([Math.cos(a),.1,Math.sin(a)]),[.33,.66,.81],.52*(1-t*.7),.65,1);
    }
    for(let arm=0;arm<6;arm++)for(let i=0;i<140;i++)for(let k=0;k<3;k++){
      const a=arm/6*TAU,t=i/139,r=.24+Math.sin(t*PI)*.18;
      m.point([Math.cos(a)*r+Math.sin(t*12+arm)*.11+(k-1)*.022,-t*1.9,Math.sin(a)*r+Math.cos(t*11+arm)*.1],[0,.3,1],[.43,.7,.85],.43*(1-t*.6),.68,2);
    }
    return m.end();
  }
  function fish(small=false){
    const m=mesh();
    const count=small?180:680,bodyDepth=small?.15:.26;
    for(let i=0;i<count;i++){
      const t=random(),a=random()*TAU,r=Math.pow(Math.sin(t*PI),.8)*bodyDepth;
      const p=[t*1.24-.60,Math.cos(a)*r,Math.sin(a)*r*.52];
      const shade=.84+random()*.16;
      m.point(p,norm([.12,Math.cos(a),Math.sin(a)]),[.39*shade,.67*shade,.81*shade],.72,.64,0);
    }
    for(let i=0;i<(small?65:170);i++){
      const side=random()<.5?-1:1,a=Math.sqrt(random()),b=random();
      // Forked tail: each lobe is a triangle with an inward notch.
      const p=[-.57*(1-a)+a*(-.94*b-.76*(1-b)),a*b*.29*side,(random()-.5)*.024];
      m.point(p,[0,.15,random()<.5?-1:1],[.43,.72,.84],.72,.64,1);
    }
    if(!small)for(let i=0;i<110;i++){
      const s=Math.sqrt(random()),c=random();
      m.point([.31-s*.55,bodyDepth+s*(1-c)*.18,(random()-.5)*.018],[.1,.8,.5],[.38,.65,.80],.7,.62,2);
    }
    return m.end();
  }
  function ray(){
    const m=mesh();
    // Manta anatomy: broad, swept pectorals grow continuously out of a fleshy disc.
    // +X is the mouth, +/-Z are the wings. Top and belly share one watertight rim.
    const R=3.38;
    // Smooth analytic edges avoid a scalloped contour at interpolation knots.
    // The wing tips sit ahead of the tail root: a swept diamond, not a triangular cape.
    const lead=t=>1.16+.18*Math.sin(t*PI)-1.58*Math.pow(t,1.5);
    const trail=t=>-1.35-.23*Math.sin(t*PI)+.93*Math.pow(t,2.1);
    const surface=(t,c,side,skin)=>{
      const z=side*t*R,x=mix(trail(t),lead(t),c),section=Math.max(0,Math.sin(c*PI));
      const chest=.30*Math.exp(-Math.pow(z/.64,2))*Math.pow(section,.48);
      const shoulder=.09*Math.exp(-Math.pow((Math.abs(z)-.65)/.33,2))*Math.pow(section,.7);
      const foil=.073*Math.pow(1-t,.75)*Math.pow(section,.72);
      const camber=.085*Math.sin(t*PI)*Math.sin(c*PI)+.028*section;
      return [x,camber+skin*(chest+shoulder+foil)*(skin>0?1:.55),z];
    };
    const normal=(t,c,side,skin)=>{
      const e=.001,p0=surface(clamp(t-e,0,1),c,side,skin),p1=surface(clamp(t+e,0,1),c,side,skin);
      const q0=surface(t,clamp(c-e,0,1),side,skin),q1=surface(t,clamp(c+e,0,1),side,skin);
      const a=p1.map((v,j)=>v-p0[j]),b=q1.map((v,j)=>v-q0[j]);
      let n=norm([a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]);
      if(n[1]*skin<0)n=n.map(v=>-v);return n;
    };
    // Area-weighted surface sampling, with real differential normals, not a flat kite.
    for(let i=0;i<22800;i++){
      const side=random()<.5?-1:1,t=random(),c=random(),skin=random()<.5?-1:1;
      if(random()>(lead(t)-trail(t))/2.55){i--;continue;}
      const p=surface(t,c,side,skin),n=normal(t,c,side,skin),z=Math.abs(p[2]);
      // A narrow terminal mouth, lateral eyes and five pairs of ventral gill slits.
      const eye=Math.hypot((p[0]-1.025)/.078,(z-.66)/.065);
      if(eye<1&&p[1]>.015&&p[1]<.17)continue;
      if(p[0]>1.125&&z<.37&&p[1]>-.055&&p[1]<.021)continue;
      let gill=false;
      if(skin<0&&z>.27&&z<.66)for(let g=0;g<5;g++){
        const crease=.59-g*.235-.17*Math.pow((z-.27)/.39,1.3);
        if(Math.abs(p[0]-crease)<.020)gill=true;
      }
      if(gill)continue;
      // Quiet pale shoulder patches; the belly is distinctly lighter than the back.
      const shoulder=skin>0?smooth(.38,.6,z)*(1-smooth(.92,1.34,z))*smooth(.02,.44,p[0])*(1-smooth(.65,.87,p[0])):0;
      const base=skin>0?[.24,.50,.68]:[.52,.77,.87],patch=[.46,.74,.85];
      const shade=.91+random()*.09;
      const color=base.map((v,j)=>mix(v,patch[j],shoulder*.68)*shade);
      m.point(p,n,color,.82,.76,0);
    }
    // The leading edge reads as a thin curved membrane, not a bright drawn outline.
    for(const side of [-1,1])for(let i=0;i<510;i++){
      const t=i/510;
      m.point(surface(t,.998,side,1),norm([.7,.3,side*.45]),[.43,.72,.85],.57,.62,0);
    }
    // A connected caudal peduncle tapers into a long, flexible cylindrical whip.
    for(let i=0;i<1350;i++){
      const t=random(),a=random()*TAU,r=.084*Math.exp(-t*7)+.016*(1-t)+.0025;
      const x=-1.18-2.52*t,y=-.045+.065*Math.sin(t*PI),z=.065*Math.sin(t*3.3)*t;
      m.point([x,y+Math.sin(a)*r,z+Math.cos(a)*r],norm([-.10,Math.sin(a),Math.cos(a)]),[.31,.60,.76],.76,.65,1);
    }
    // Small dorsal fin at the tail root, and paired rear pelvic lobes.
    for(let i=0;i<380;i++){
      const s=Math.sqrt(random()),c=random();
      m.point([-1.02-.44*s,.065+s*(1-c)*.24,(random()-.5)*.03],norm([.1,.15,random()<.5?-1:1]),[.31,.62,.77],.75,.68,3);
    }
    for(const side of [-1,1])for(let i=0;i<280;i++){
      const s=Math.sqrt(random()),c=random();
      m.point([-1.11-.48*s,-.042+Math.sin(c*PI)*.016,side*(.13+s*(1-c)*.36)],norm([-.12,1,side*.08]),[.34,.64,.79],.7,.65,3);
    }
    // Short rolled cephalic fins have thickness and an open inner seam. They are
    // rooted into the head; unlike v3 they do not trace two detached C-shaped wires.
    for(const side of [-1,1]){
      for(let i=0;i<880;i++){
        const t=random(),a=mix(-.35,TAU-.64,random()),r=.112*(1-t*.69),x=1.035+.49*t;
        const cy=.01+.065*Math.sin(t*PI)-.035*t,cz=side*(.47-.085*t*t);
        m.point([x,cy+Math.sin(a)*r,cz+Math.cos(a)*r],norm([.13,Math.sin(a),Math.cos(a)]),[.39,.68,.81],.82,.67,2);
      }
      // Set-in eyes: a small curved rim with a dark centre, not luminous dots.
      for(let i=0;i<115;i++){
        const a=random()*TAU,r=.026+random()*.008;
        m.point([1.025+Math.cos(a)*r,.075+Math.sin(a)*r,side*.678],norm([.2,.3,side]),[.40,.67,.80],.75,.52,4);
      }
    }
    // Delicate upper and lower lip edges make the forward-facing mouth legible.
    for(let i=0;i<400;i++){
      const z=mix(-.39,.39,random()),upper=random()<.5;
      const y=-.017+(upper?1:-1)*.036*Math.sqrt(Math.max(0,1-Math.pow(z/.39,2)));
      m.point([1.171,y,z],norm([1,upper?.25:-.25,0]),[.43,.70,.81],.66,.58,2);
    }
    return m.end();
  }
  function dust(){
    const m=mesh();
    for(let i=0;i<1300;i++)m.point([(random()-.5)*35,(random()-.5)*21,(random()-.5)*13],[0,0,1],[.46,.70,.80],.1+random()*.3,.5+random()*.4,0);
    return m.end();
  }
  window.TujiangOceanGeometry={whale,jelly,fish,smallFish:()=>fish(true),ray,dust};
})();
