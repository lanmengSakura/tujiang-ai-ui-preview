/* True three-dimensional ocean scene. No image-depth plane or billboard whale. */
(() => {
  'use strict';
  let canvas=document.getElementById('ocean-canvas');
  const geometry=window.TujiangOceanGeometry;
  const meshes={whale:geometry.whale(),jelly:geometry.jelly(),fish:geometry.fish(),smallFish:geometry.smallFish(),ray:geometry.ray(),dust:geometry.dust()};
  const inspect=new URLSearchParams(location.search).get('view')==='scene';
  document.body.classList.toggle('scene-inspect',inspect);
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
  const palette={ice:[.38,.80,.97],lavender:[.71,.60,.96],highlight:[.86,.96,1.]};
  const paletteStats={};
  // Material-only edit: positions, normals, point sizes and animation data stay intact.
  // Tint follows anatomy rather than random per-particle noise, so it moves WITH the animal.
  for(const name of ['whale','jelly','ray','fish','smallFish']){
    const mesh=meshes[name],d=mesh.data;let accentSum=0,lavenderPoints=0;
    for(let i=0;i<d.length;i+=13){
      const x=d[i],y=d[i+1],z=Math.abs(d[i+2]),part=d[i+12];let accent=0;
      if(name==='whale'){
        const ventral=smooth(.08,.80,-d[i+4]),aft=1-smooth(-5.2,2.2,x);
        accent=.50*ventral+.20*aft;
        if(part===1)accent=Math.max(accent,.88*smooth(.28,1.65,z));
        if(part===2)accent=Math.max(accent,.46*smooth(.95,2.22,z));
      }else if(name==='jelly')accent=.09+.81*smooth(-.06,.61,y);
      else if(name==='ray')accent=.62*Math.pow(smooth(.58,3.30,z),1.8);
      else accent=.32*(1-smooth(-.88,.12,x));
      const tone=clamp((d[i+6]*.2126+d[i+7]*.7152+d[i+8]*.0722)/.62,.12,1.12);
      for(let c=0;c<3;c++)d[i+6+c]=(palette.ice[c]*(1-accent)+palette.lavender[c]*accent)*tone;
      accentSum+=accent;if(accent>.42)lavenderPoints++;
    }
    paletteStats[name]={points:mesh.count,meanAccent:accentSum/mesh.count,lavenderFraction:lavenderPoints/mesh.count};
  }
  // Product choice: fresh visits always play. Only the explicit page toggle pauses.
  let width=innerWidth,height=innerHeight,paused=false,time=0,last=0,raf=0,dpr=1;
  let layout={},poseOverride=null,creatureOverride=null,contextLost=false;
  const scatterEffects=new Map();
  const SCATTER_DURATION=2.95;
  let scatterCount=0,lastScatter=null;
  const CAMERA_Z=22,TAN_FOV=8/22,CRUISE_RATE=2*Math.PI/76;
  // Fixed camera focus, measured after swimming AND scatter in camera space.
  // Spread existing points into Gaussian splats; never blur the page or add particles.
  const DOF=Object.freeze({focusDepth:21,farDepth:32,blurDiameter:11,maxPointDiameter:12});
  // Include the low-resolution blur footprint before skipping an offscreen turn.
  const POINT_VISIBILITY_PADDING=DOF.maxPointDiameter+28;
  function depthSplat(depth,baseDiameter=2,kind=0){
    const softness=smooth(DOF.focusDepth,DOF.farDepth,depth);
    const blurDiameter=DOF.blurDiameter*softness;
    const diameter=Math.min(DOF.maxPointDiameter,Math.hypot(baseDiameter,blurDiameter));
    const coreRatio=baseDiameter/diameter;
    const compensation=1+(kind===2?3.2:1.6)*(1-smooth(.90,2.10,baseDiameter*dpr))*smooth(0,.28,softness);
    return {depth,softness,blurDiameter,diameter,coreRatio,energy:coreRatio*coreRatio*compensation};
  }
  // Only the route clock can jump. Tail strokes and the rest of the ocean keep
  // their continuous animation clock, including during an offscreen handoff.
  let whaleTime=0,nextHandoffTime=0,handoffs=0,skippedTime=0,lastHandoff=null;
  const visibilityPositions=new Float32Array(meshes.whale.count*3);
  let visibilityAt=NaN,visibleWitness=0;
  let gl=canvas.getContext('webgl',{alpha:true,antialias:false,depth:true,powerPreference:'low-power',premultipliedAlpha:true});
  const vertex=`
    precision highp float;
    attribute vec3 a_position,a_normal,a_color;
    attribute vec4 a_info;
    uniform mat4 u_projection;
    uniform vec3 u_position,u_rotation;
    uniform float u_scale,u_time,u_alpha,u_dpr;
    uniform float u_scatterAge,u_scatterStrength,u_scatterReach;
    uniform vec3 u_scatterOrigin,u_scatterDirection;
    uniform mediump float u_kind;
    varying vec4 v_color;
    varying mediump float v_coreRatio;
    varying mediump float v_splatEnergy;
    vec3 rotate(vec3 p){
      float c=cos(u_rotation.x),s=sin(u_rotation.x);
      p=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);
      c=cos(u_rotation.z);s=sin(u_rotation.z);
      p=vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);
      c=cos(u_rotation.y);s=sin(u_rotation.y);
      return vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);
    }
    float bend(float u){return .58*pow(smoothstep(.28,1.,u),1.5)*sin(u_time*1.75-2.65*u);}
    void main(){
      vec3 p=a_position,n=a_normal;
      if(u_kind<.5){
        float u=clamp((6.-p.x)/12.,0.,1.);
        float slope=-(bend(min(1.,u+.003))-bend(max(0.,u-.003)))/.072;
        if(a_info.w>.5&&a_info.w<1.5){
          float hinge=-5.72;
          // Like pectorals, the attached root has zero extra stroke.
          float rootT=clamp((abs(p.z)-.12)/.73,0.,1.);
          float rootBlend=rootT*rootT*(3.-2.*rootT);
          float stroke=.38*cos(u_time*1.75-2.5);
          float pitch=stroke*rootBlend;
          float pitchSlope=stroke*6.*rootT*(1.-rootT)/.73*sign(p.z);
          float dx=p.x-hinge;
          float oldY=p.y;
          p.x=hinge+dx*cos(pitch)-oldY*sin(pitch);
          p.y=dx*sin(pitch)+oldY*cos(pitch);
          n=vec3(n.x*cos(pitch)-n.y*sin(pitch),n.x*sin(pitch)+n.y*cos(pitch),n.z);
          n.z-=(n.x*(-dx*sin(pitch)-oldY*cos(pitch))+n.y*(dx*cos(pitch)-oldY*sin(pitch)))*pitchSlope;
        }
        if(a_info.w>1.5&&a_info.w<2.5){
          float span=clamp((abs(p.z)-1.)/2.05,0.,1.);
          float beat=sin(u_time*.875+.4+sign(p.z)*.22)*span*span;
          p.y+=beat*.27;p.z+=sign(p.z)*beat*.035;
        }
        p.y+=bend(u);
        n=normalize(vec3(n.x-slope*n.y,n.y,n.z));
      }else if(u_kind<1.5){
        if(p.y>-.09){float pulse=sin(u_time*1.18);p.xz*=1.+pulse*.065;p.y*=1.-pulse*.05;}
        else{float t=-p.y;p.x+=sin(t*2.1-u_time*1.1+a_info.x*4.)*t*.085;p.z+=cos(t*1.7-u_time+a_info.x*4.)*t*.07;}
      }else if(u_kind<2.5){
        p.z+=sin(u_time*3.3+p.x*5.)*max(0.,-p.x)*.19;
      }else if(u_kind<3.5){
        p.x+=sin(u_time*.09+a_info.x*6.)*.17;p.y+=sin(u_time*.12+a_info.x*10.)*.20;
      }else{
        // The trunk stays steady. A travelling stroke bends and slightly folds
        // each flexible pectoral; its trailing edge follows after the leading edge.
        float span=clamp((abs(p.z)-.52)/2.86,0.,1.);
        float phase=u_time*1.32-span*1.13+p.x*.19;
        float wave=sin(phase),cw=cos(phase),s16=pow(span,1.6);
        float dyx=.2242*s16*cw;
        float dyz=sign(p.z)*1.18/2.86*(1.6*pow(max(span,.0001),.6)*wave-1.13*s16*cw);
        float dzx=-sign(p.z)*.0608*span*span*wave*cw;
        float dzz=1.-.16/2.86*(2.*span*wave*wave-2.26*span*span*wave*cw);
        float nz=(n.z-dyz*n.y)/dzz;
        n=normalize(vec3(n.x-dyx*n.y-dzx*nz,n.y,nz));
        p.y+=1.18*s16*wave;
        p.z-=sign(p.z)*.16*span*span*wave*wave;
        if(a_info.w>.5&&a_info.w<1.5){
          float tail=max(0.,-p.x-1.18);
          p.z+=sin(u_time*1.32-tail*1.4)*tail*tail*.048;
          p.y+=sin(u_time*1.32-tail*.9+.7)*tail*.042;
        }
      }
      vec3 world=rotate(p)*u_scale+u_position;
      // Displacement is relative to the CURRENT swimming pose, never a captured frame.
      // Inactive objects take the original path and keep their original buffers.
      float scatterAmount=0.;
      if(u_scatterAge>=0.){
        float delay=clamp(length(a_position-u_scatterOrigin)/u_scatterReach,0.,1.)*.30;
        if(u_kind>1.5&&u_kind<2.5)delay=0.;
        float age=max(0.,u_scatterAge-delay);
        scatterAmount=smoothstep(0.,.50,age)*(1.-smoothstep(.85,2.60,age));
        float seed=a_info.x*6.2831853;
        vec3 noise=vec3(sin(seed*7.13),cos(seed*5.71),sin(seed*9.17+1.7));
        vec3 scatterAxes=u_kind<.5?vec3(.16,1.25,1.15):vec3(.45,1.,.85);
        float scatterNoise=u_kind<.5?1.75:.8;
        vec3 dir=normalize((a_position-u_scatterOrigin)*scatterAxes+noise*scatterNoise+vec3(.001));
        vec3 tangent=vec3(-dir.y,dir.x,dir.z*.28);
        vec3 drift=dir*(.30+.70*a_info.x)+tangent*sin(age*2.4+seed*.6)*.16;
        vec3 offset=rotate(drift)*u_scatterStrength*scatterAmount;
        if(u_kind>1.5&&u_kind<2.5){
          // Fish dart as whole little bodies; they do not dissolve into dust.
          offset=u_scatterDirection*u_scatterStrength*scatterAmount;
        }
        world+=offset;
      }
      vec3 view=world-vec3(0.,0.,22.);
      n=normalize(rotate(n));
      vec3 toCamera=normalize(-view);
      float facing=dot(n,toCamera);
      float rim=pow(1.-abs(facing),2.6);
      vec3 keyDirection=normalize(vec3(.62,.85,.65));
      float key=max(dot(n,keyDirection),0.);
      float fill=max(dot(n,normalize(vec3(.15,-.72,.70))),0.);
      float nearFace=smoothstep(-.25,.42,facing);
      float transmission=mix(.025,1.,nearFace);
      float light=.08+key*1.05+fill*.10+rim*.84;
      // A shared top-right key; moving refraction is evaluated on the 3D surface.
      float shimmer=sin(world.x*2.6+world.z*3.1+u_time*.31)+sin(world.y*4.3-world.x*1.4-u_time*.23);
      float caustic=pow(max(0.,1.-abs(shimmer)*.75),10.)*key;
      float specular=pow(max(dot(n,normalize(keyDirection+toCamera)),0.),22.);
      if(u_kind<.5){
        light+=caustic*.40+specular*.88+pow(key,5.)*.38;
        transmission=max(transmission,rim*.80*smoothstep(-.10,.08,facing));
      }
      if(u_kind<.5&&a_info.w>3.5&&a_info.w<4.5){light+=.23;}
      if(u_kind>.5&&u_kind<1.5){transmission=mix(.26,1.,nearFace);light+=.15;}
      if(u_kind>2.5&&u_kind<3.5){transmission=1.;light=.65;}
      if(u_kind>3.5)light=.26+key*.70+fill*.28+rim*.24;
      if(u_kind<.5&&a_info.w>4.5&&a_info.w<5.5)light+=.3;
      float fog=exp(-max(0.,-world.z)*.07);
      float glint=.93+.07*sin(u_time*.5+a_info.x*30.);
      vec3 litColor=pow(max(a_color*light*glint,vec3(0.)),vec3(.92));
      if(u_kind<.5)litColor=mix(litColor,vec3(.75,.89,1.),clamp(specular*.40+rim*.24+caustic*.18,0.,.65));
      v_color=vec4(litColor,fog*transmission*a_info.y*u_alpha);
      v_color.a*=1.+scatterAmount*.18;
      gl_Position=u_projection*vec4(view,1.);
      float perspective=22./max(7.,-view.z);
      float footprint=clamp(u_scale,.70,1.45);
      if(u_kind>.5&&u_kind<1.5)footprint=max(footprint,1.);
      float spread=(u_kind>2.5&&u_kind<3.5)?1.:1.15;
      float baseSize=clamp((1.15*a_info.z+a_info.x*.30)*perspective*footprint*spread,.8/u_dpr,4.2);
      if(u_kind>1.5&&u_kind<2.5)baseSize*=.68;
      float softness=smoothstep(${DOF.focusDepth.toFixed(2)},${DOF.farDepth.toFixed(2)},-view.z);
      float blurDiameter=${DOF.blurDiameter.toFixed(2)}*softness;
      float diameter=min(${DOF.maxPointDiameter.toFixed(2)},sqrt(baseSize*baseSize+blurDiameter*blurDiameter));
      v_coreRatio=baseSize/diameter;
      // Area compensation, with a bounded continuous lift for subpixel points.
      // No integer size buckets: swimming through focus must not flicker.
      float smallPointLift=(u_kind>1.5&&u_kind<2.5)?3.2:1.6;
      float lift=1.+smallPointLift*(1.-smoothstep(.90,2.10,baseSize*u_dpr))*smoothstep(0.,.28,softness);
      v_splatEnergy=v_coreRatio*v_coreRatio*lift;
      gl_PointSize=diameter*u_dpr;
    }`;
  const fragment=`
    precision mediump float;
    varying vec4 v_color;
    varying mediump float v_coreRatio;
    varying mediump float v_splatEnergy;
    uniform float u_depthPass;
    uniform mediump float u_kind;
    void main(){
      float r=length(gl_PointCoord-.5)*2.;
      if(r>1.)discard;
      bool dust=u_kind>2.5&&u_kind<3.5;
      float spread=dust?1.:1.15;
      float energy=v_splatEnergy;
      // Defocus does not enlarge opaque depth disks. Very soft points only blend.
      if(u_depthPass>.5&&(r>.55/spread*v_coreRatio||v_color.a*energy<.24))discard;
      float core=exp(-r*r*3.2*spread*spread);
      // Normalize the enlarged Gaussian; no full-screen bloom or color wash.
      float halo=dust?0.:.12*exp(-r*r*1.6);
      float falloff=(core+halo)*(1.-smoothstep(.8,1.,r));
      vec3 color=dust?v_color.rgb:mix(v_color.rgb,vec3(.86,.96,1.),.12*core);
      gl_FragColor=vec4(color,v_color.a*falloff*energy);
    }`;
  let renderScene,resizeRenderer;
  const unitAtZ=z=>height/(2*(CAMERA_Z-z)*TAN_FOV);
  const pixelWorld=(x,y,z=0)=>[(x-width*.5)/unitAtZ(z),(height*.5-y)/unitAtZ(z),z];
  function whalePose(at=whaleTime){
    // Keep the approved 3D circuit and its tangent-derived pose inside the view.
    // advanceWhale skips only fully invisible pieces of the circuit.
    // World-space units, independent of particle count and frame rate.
    const phase=at*CRUISE_RATE-.10;
    const ax=layout.routeRadius,ay=.62,az=6.3;
    const dx=ax*Math.cos(phase),dy=ay*Math.sin(phase)+.20*Math.cos(phase*2+.6),dz=-az*Math.sin(phase);
    const heading=-Math.atan2(dz,dx);
    const position=[layout.whaleCenter[0]+ax*Math.sin(phase),layout.whaleCenter[1]-ay*Math.cos(phase)+.10*Math.sin(phase*2+.6),-2.6+az*Math.cos(phase)];
    const rotation=[.20+.12*Math.sin(phase),heading,.17+Math.atan2(dy,Math.hypot(dx,dz))];
    let scale=poseOverride?layout.inspectScale:layout.whaleScale;
    if(poseOverride){
      position.splice(0,3,...pixelWorld(width*.5,height*.53,0));rotation.splice(0,3,poseOverride.pitch,poseOverride.yaw,poseOverride.roll||0);
      if(poseOverride.tail){scale=Math.min(width*.66,height*.65)/unitAtZ(0)/4.5;const focus=rotateCPU([-6.15,0,0],rotation);position.forEach((v,j)=>position[j]=v-focus[j]*scale);}
    }
    return {phase,position,rotation,tangent:[dx,dy,dz],scale};
  }
  function whaleVisible(routeAt,swimAt=time,padding=POINT_VISIBILITY_PADDING){
    const pose=whalePose(routeAt),r=pose.rotation,scale=pose.scale;
    const effect=effectFor('whale-0'),scatterObject={...pose,kind:0,effect};
    const cx=Math.cos(r[0]),sx=Math.sin(r[0]),cy=Math.cos(r[1]),sy=Math.sin(r[1]),cz=Math.cos(r[2]),sz=Math.sin(r[2]);
    const halfX=width/height*TAN_FOV+padding*2*TAN_FOV/height;
    const halfY=TAN_FOV+padding*2*TAN_FOV/height;
    const project=(x,y,z)=>{
      const yy=y*cx-z*sx,zz=y*sx+z*cx,xx=x*cz-yy*sz;
      return [(xx*cy+zz*sy)*scale+pose.position[0],(x*sz+yy*cz)*scale+pose.position[1],CAMERA_Z-((-xx*sy+zz*cy)*scale+pose.position[2])];
    };
    const inside=q=>q[2]>.1&&Math.abs(q[0])<=q[2]*halfX&&Math.abs(q[1])<=q[2]*halfY;

    // Broad rejection: the enlarged model box encloses every stroke phase.
    // This keeps lookahead cheap while it scans the empty part of the route.
    const b=meshes.whale.bounds,scatterMargin=effect?effect.strength*1.35/scale:0,extra=[.2,1.2,.04].map(v=>v+scatterMargin);
    let left=true,right=true,top=true,bottom=true;
    for(let bits=0;bits<8;bits++){
      const p=[0,1,2].map(j=>(bits&(1<<j))?b.max[j]+extra[j]:b.min[j]-extra[j]);
      const q=project(...p);
      if(q[2]<=.1){left=right=top=bottom=false;break;}
      left=left&&q[0]<-q[2]*halfX;right=right&&q[0]>q[2]*halfX;
      top=top&&q[1]>q[2]*halfY;bottom=bottom&&q[1]<-q[2]*halfY;
    }
    if(left||right||top||bottom)return false;

    const d=meshes.whale.data;
    const localPoint=i=>{
      const k=i*13,raw=[d[k],d[k+1],d[k+2]],p=deformWhale(raw,d[k+12],swimAt);
      if(effect){const offset=scatterOffset(scatterObject,raw,d[k+9],true);return p.map((v,j)=>v+offset[j]/scale);}
      return p;
    };
    const visiblePoint=i=>inside(project(...localPoint(i)));
    // Usually the previously visible point still is, so normal frames are O(1).
    if(visiblePoint(visibleWitness))return true;
    for(let n=0;n<64;n++){
      const i=Math.floor(n*meshes.whale.count/64);
      if(visiblePoint(i)){visibleWitness=i;return true;}
    }
    // At a silhouette boundary verify EVERY actual, animated model point.
    // Never teleport because just the center or a sparse sample left the view.
    if(visibilityAt!==swimAt){
      for(let i=0;i<meshes.whale.count;i++){
        const p=localPoint(i);
        visibilityPositions.set(p,i*3);
      }
      visibilityAt=swimAt;
    }
    for(let i=0;i<meshes.whale.count;i++){
      if(inside(project(visibilityPositions[i*3],visibilityPositions[i*3+1],visibilityPositions[i*3+2]))){visibleWitness=i;return true;}
    }
    return false;
  }
  function advanceWhale(dt){
    whaleTime+=dt;
    if(poseOverride||creatureOverride||time<nextHandoffTime||whaleVisible(whaleTime))return;
    const from=whaleTime;
    let low=from,high=from,found=false;
    // Find the next entry along the SAME circuit, without animating its hidden turn.
    for(let i=1;i<=152;i++){
      high=from+i*.5;
      if(whaleVisible(high)){found=true;break;}
      low=high;
    }
    if(!found){nextHandoffTime=time+.5;return;}
    for(let i=0;i<13;i++){
      const middle=(low+high)*.5;
      if(whaleVisible(middle))high=middle;else low=middle;
    }
    // Visibility padding includes the softened point radius, even on HiDPI.
    // The leading point is still OUTSIDE the viewport at the destination.
    // Both ends of the cut are hidden; the next frames enter at normal speed.
    whaleTime=high;nextHandoffTime=time+.3;
    handoffs++;skippedTime+=high-from;
    lastHandoff={from,to:high,swimAt:time,skipped:high-from};
  }
  function rayPose(at=time,far=false){
    const phase=at*(far?.086:.105)+(far?2.5:-.85);
    const z0=far?-5:-1.2,ax=Math.min(far?2.4:3.0,width/unitAtZ(z0)*(far?.09:.12)),az=far?1.4:1.8;
    const center=pixelWorld(width*(far?.86:width<650?.88:.59),height*(far?.84:.86),z0);
    const dx=ax*Math.cos(phase),dy=.35*Math.sin(phase),dz=-az*Math.sin(phase);
    return {position:[center[0]+ax*Math.sin(phase),center[1]-.35*Math.cos(phase),z0+az*Math.cos(phase)],
      rotation:[.76+.22*Math.sin(phase),-Math.atan2(dz,dx),Math.atan2(dy,Math.hypot(dx,dz))],
      scale:Math.min(far?28:46,width*(width<650?.036:far?.02:.04))/unitAtZ(z0)};
  }
  let randSeed=29017;
  const random=()=>{randSeed=(1664525*randSeed+1013904223)>>>0;return randSeed/4294967296;};
  const school=Array.from({length:22},()=>({x:random(),y:random(),size:random(),phase:random()*8}));
  const minnows=Array.from({length:34},()=>({x:random(),y:random(),size:random(),phase:random()*8}));
  function fishPose(family,i,at=time){
    if(family==='school'){
      const f=school[i],u=(at*.014+.46)%1,p=at*.62+f.phase,z=-2.8+f.x*1.2;
      const position=pixelWorld(width*(-.18+u*1.36+(f.x-.5)*.19),height*(.18+(f.y-.5)*.095)+Math.sin(p)*4,z);
      return {position,rotation:[.12,.13*Math.sin(at*.2+f.phase),.04*Math.cos(p)],scale:(11+f.size*16)/1.58/unitAtZ(z),alpha:.56*Math.min(1,u*8,(1-u)*8),phase:f.phase};
    }
    if(family==='minnows'){
      // A local oval cruising route around the left kelp, with no edge teleport.
      const f=minnows[i],phase=at*.16,z=-4+f.y,p=at*.8+f.phase;
      const position=pixelWorld(width*(.105+.028*Math.sin(phase)+(f.x-.5)*.12),height*(.825+.018*Math.cos(phase)+(f.y-.5)*.075)+Math.sin(p)*3,z);
      const heading=Math.atan2(.028*width*Math.cos(phase),.020*width*Math.sin(phase));
      return {position,rotation:[.06,Math.PI*.5-heading+.12*Math.sin(p),.02],scale:(5+f.size*6)/1.58/unitAtZ(z),alpha:.68,phase:f.phase};
    }
    // Independent fish now TRAVEL through the scene. The old +/-25px idle sway
    // left their anchors in the same place even though their tails were moving.
    const margin=140,span=width+2*margin,speed=26+i*8,direction=i%2?-1:1;
    const u=(at*speed/span+[.77,.24,.37][i])%1,z=.8-i;
    const x=direction>0?-margin+u*span:width+margin-u*span;
    const y=height*(.655+i*.045)+Math.sin(u*Math.PI*2+i)*18;
    const dy=Math.cos(u*Math.PI*2+i)*18*Math.PI*2*speed/span;
    return {position:pixelWorld(x,y,z),rotation:[.08,direction>0?-.08:Math.PI+.08,Math.atan2(-dy,speed)],scale:(19+i*4)/1.58/unitAtZ(z),alpha:.55,phase:i*2.1};
  }
  const fishGroups=()=>[['school',width<650?12:22],['minnows',width<650?18:34],['solo',3]];
  function entities(){
    const a=[];
    const counts={};
    const add=(mesh,kind,position,rotation,scale,alpha=1,phase=0,id)=>{
      const n=counts[kind]||0;counts[kind]=n+1;
      id=id||['whale','jelly','fish','dust','ray'][kind]+'-'+n;
      a.push({id,mesh,kind,position,rotation,scale,alpha,phase,effect:effectFor(id)});
    };
    if(creatureOverride){
      const {name,rotation}=creatureOverride,mesh=meshes[name],kind={ray:4,jelly:1,fish:2,smallFish:2}[name];
      const scale=Math.min(width*.58,height*.67)/unitAtZ(0)/Math.max(...mesh.bounds.span);
      add(mesh,kind,pixelWorld(width*.5,height*.49,0),rotation,scale,1);return a;
    }
    if(!poseOverride){
      add(meshes.dust,3,[0,0,-1],[0,0,0],1,.6);
      const jelly=(x,y,z,pixels,rx,ry,rz,opacity,phase)=>add(meshes.jelly,1,pixelWorld(x*width+Math.sin(time*.12+phase)*width*.012,y*height+Math.sin(time*.4+phase)*16,z),[rx,ry+Math.sin(time*.15+phase)*.15,rz],pixels/unitAtZ(z),opacity,phase);
      jelly(width<650?.85:.94,.14,-1,Math.min(56,width*.040),-.22,-.4,.17,.80,6);
      jelly(width<650?.075:.055,width<650?.235:.32,-3,Math.min(30,width*.023),.1,.6,-.16,.59,8);
      jelly(.91,.90,-6,Math.min(23,width*.025),.16,.12,-.2,width<650?.25:.35,1);
      const ray=rayPose();
      add(meshes.ray,4,ray.position,ray.rotation,ray.scale,.91);
      if(width>=650){const farRay=rayPose(time,true);add(meshes.ray,4,farRay.position,farRay.rotation,farRay.scale,.49,2.2);}
      for(const [family,count] of fishGroups())for(let i=0;i<count;i++){
        const f=fishPose(family,i);
        add(family==='minnows'?meshes.smallFish:meshes.fish,2,f.position,f.rotation,f.scale,f.alpha,f.phase,family+'-'+i);
      }
    }
    const pose=whalePose();
    add(meshes.whale,0,pose.position,pose.rotation,pose.scale,width<650&&!inspect?.56:1.0);
    return a;
  }

  if(gl){
    const compile=(type,code)=>{const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
    const program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
    const u={};['projection','position','rotation','scale','time','kind','alpha','dpr','depthPass','scatterAge','scatterStrength','scatterReach','scatterOrigin','scatterDirection'].forEach(k=>u[k]=gl.getUniformLocation(program,'u_'+k));
    const attributes=[['a_position',3,0],['a_normal',3,3],['a_color',3,6],['a_info',4,9]].map(([name,size,offset])=>({location:gl.getAttribLocation(program,name),size,offset}));
    Object.values(meshes).forEach(mesh=>{mesh.buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);gl.bufferData(gl.ARRAY_BUFFER,mesh.data,gl.STATIC_DRAW);});
    // Low-resolution glow only for animals. Never blur the document or the gallery.
    const glowVertex=`attribute vec2 a_screen; varying vec2 v_uv; void main(){v_uv=a_screen*.5+.5;gl_Position=vec4(a_screen,0.,1.);}`;
    const glowFragment=`precision mediump float;uniform sampler2D u_image;uniform vec2 u_step;uniform float u_gain;varying vec2 v_uv;
      void main(){vec4 c=texture2D(u_image,v_uv)*.227027;
      c+=(texture2D(u_image,v_uv+u_step*1.384615)+texture2D(u_image,v_uv-u_step*1.384615))*.316216;
      c+=(texture2D(u_image,v_uv+u_step*3.230769)+texture2D(u_image,v_uv-u_step*3.230769))*.070270;
      gl_FragColor=c*u_gain;}`;
    const glowProgram=gl.createProgram();gl.attachShader(glowProgram,compile(gl.VERTEX_SHADER,glowVertex));gl.attachShader(glowProgram,compile(gl.FRAGMENT_SHADER,glowFragment));gl.linkProgram(glowProgram);
    if(!gl.getProgramParameter(glowProgram,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(glowProgram));
    const glowScreen=gl.getAttribLocation(glowProgram,'a_screen'),glowStep=gl.getUniformLocation(glowProgram,'u_step'),glowGain=gl.getUniformLocation(glowProgram,'u_gain');
    const triangle=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,triangle);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const glowTargets=Array.from({length:2},()=>({texture:gl.createTexture(),framebuffer:gl.createFramebuffer()}));
    let glowWidth=1,glowHeight=1;
    const post=(source,target,dx,dy,gain)=>{
      gl.bindFramebuffer(gl.FRAMEBUFFER,target?.framebuffer||null);gl.viewport(0,0,target?glowWidth:canvas.width,target?glowHeight:canvas.height);
      gl.useProgram(glowProgram);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,source.texture);
      gl.bindBuffer(gl.ARRAY_BUFFER,triangle);gl.enableVertexAttribArray(glowScreen);gl.vertexAttribPointer(glowScreen,2,gl.FLOAT,false,0,0);
      gl.uniform2f(glowStep,dx,dy);gl.uniform1f(glowGain,gain);gl.drawArrays(gl.TRIANGLES,0,3);
    };
    resizeRenderer=()=>{
      dpr=Math.min(devicePixelRatio||1,width<650?1.25:1.5);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);gl.viewport(0,0,canvas.width,canvas.height);
      const f=1/TAN_FOV,near=.1,far=100;
      gl.useProgram(program);gl.uniformMatrix4fv(u.projection,false,new Float32Array([f/(width/height),0,0,0,0,f,0,0,0,0,(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0]));gl.uniform1f(u.dpr,dpr);
      glowWidth=Math.max(1,Math.round(width*.35));glowHeight=Math.max(1,Math.round(height*.35));
      for(const target of glowTargets){
        gl.bindTexture(gl.TEXTURE_2D,target.texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,glowWidth,glowHeight,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.bindFramebuffer(gl.FRAMEBUFFER,target.framebuffer);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,target.texture,0);
        if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Ocean glow framebuffer unavailable');
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    };
    function draw(o){
      gl.bindBuffer(gl.ARRAY_BUFFER,o.mesh.buffer);
      for(const a of attributes){gl.enableVertexAttribArray(a.location);gl.vertexAttribPointer(a.location,a.size,gl.FLOAT,false,52,a.offset*4);}
      gl.uniform3fv(u.position,o.position);gl.uniform3fv(u.rotation,o.rotation);gl.uniform1f(u.scale,o.scale);gl.uniform1f(u.time,time+o.phase);gl.uniform1f(u.kind,o.kind);gl.uniform1f(u.alpha,o.alpha);
      const e=o.effect;
      gl.uniform1f(u.scatterAge,e?time-e.started:-1);
      if(e){gl.uniform1f(u.scatterStrength,e.strength);gl.uniform1f(u.scatterReach,e.reach);gl.uniform3fv(u.scatterOrigin,e.origin);gl.uniform3fv(u.scatterDirection,e.direction);}
      gl.drawArrays(gl.POINTS,0,o.mesh.count);
    }
    renderScene=()=>{
      if(contextLost)return;
      const objects=entities();
      gl.bindFramebuffer(gl.FRAMEBUFFER,glowTargets[0].framebuffer);gl.viewport(0,0,glowWidth,glowHeight);
      gl.useProgram(program);gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.colorMask(true,true,true,true);gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1f(u.depthPass,0);gl.uniform1f(u.dpr,.70);
      objects.filter(o=>o.kind===0||o.kind===1).forEach(draw);
      gl.disable(gl.BLEND);post(glowTargets[0],glowTargets[1],1.35/glowWidth,0,1.);
      post(glowTargets[1],glowTargets[0],0,1.35/glowHeight,1.);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      post(glowTargets[0],null,0,0,.42);
      gl.useProgram(program);gl.uniform1f(u.dpr,dpr);gl.enable(gl.DEPTH_TEST);
      // A depth-only core pass preserves near/far occlusion without filling particle gaps.
      gl.colorMask(false,false,false,false);gl.disable(gl.BLEND);gl.uniform1f(u.depthPass,1);
      objects.filter(o=>o.kind===0||o.kind===1||o.kind===4).forEach(draw);
      gl.colorMask(true,true,true,true);gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1f(u.depthPass,0);objects.forEach(draw);
    };
    canvas.dataset.renderer='webgl';
  }else{
    // Still projects the SAME XYZ model. No flat image is used even on the fallback path.
    const fallback=document.createElement('canvas');fallback.id=canvas.id;canvas.replaceWith(fallback);canvas=fallback;
    const ctx=canvas.getContext('2d');canvas.dataset.renderer='canvas3d-fallback';
    // Prepaint a bounded palette of soft discs once. Avoid per-point filter/shadow
    // work in the compatibility renderer; the same depth curve drives both paths.
    const softSprites=new Map();
    const spriteFor=color=>{
      const tint=color.map(v=>clamp(Math.round(v/16)*16,0,255)),key=tint.join(',');
      if(softSprites.has(key))return softSprites.get(key);
      const sprite=document.createElement('canvas');sprite.width=sprite.height=32;
      const paint=sprite.getContext('2d'),gradient=paint.createRadialGradient(16,16,0,16,16,16);
      for(let i=0;i<=10;i++){
        const r=i/10,alpha=Math.exp(-4.23*r*r)*(1-smooth(.8,1,r));
        gradient.addColorStop(r,`rgba(${key},${alpha})`);
      }
      paint.fillStyle=gradient;paint.fillRect(0,0,32,32);softSprites.set(key,sprite);return sprite;
    };
    for(const mesh of Object.values(meshes)){
      mesh.fallbackPaint=[];
      for(let i=0;i<mesh.data.length;i+=13*6){
        const c=[mesh.data[i+6],mesh.data[i+7],mesh.data[i+8]].map(v=>Math.round(v*255));
        mesh.fallbackPaint.push({color:`rgb(${c.join(',')})`,sprite:spriteFor(c)});
      }
    }
    resizeRenderer=()=>{canvas.width=width;canvas.height=height;};
    renderScene=()=>{
      ctx.clearRect(0,0,width,height);
      for(const o of entities()){
        const data=o.mesh.data;
        for(let i=0;i<data.length;i+=13*6){
          let p=[data[i],data[i+1],data[i+2]];
          if(o.kind===0)p=deformWhale(p,data[i+12],time);
          else p=deformCreature(p,o.kind,data[i+12],time+o.phase,data[i+9]);
          const offset=scatterOffset(o,[data[i],data[i+1],data[i+2]],data[i+9]);
          const q=rotateCPU(p,o.rotation).map((v,j)=>v*o.scale+o.position[j]+offset[j]),depth=CAMERA_Z-q[2];
          if(depth<.1)continue;
          const n=rotateCPU([data[i+3],data[i+4],data[i+5]],o.rotation),f=unitAtZ(q[2]);
          const alpha=o.alpha*data[i+10]*(n[2]>0?.8:.18),paint=o.mesh.fallbackPaint[i/78];
          const x=width*.5+q[0]*f,y=height*.5-q[1]*f,splat=depthSplat(depth,1.5);
          const sharp=1-smooth(0,.28,splat.softness),diameter=splat.diameter;
          if(sharp>0){ctx.globalAlpha=alpha*sharp;ctx.fillStyle=paint.color;ctx.fillRect(x,y,1.5,1.5);}
          if(sharp<1){
            // Normalize to the area of the original 1.5 px square, not its peak.
            ctx.globalAlpha=alpha*(1-sharp)*Math.min(1,2.25/(.174*diameter*diameter));
            ctx.drawImage(paint.sprite,x+.75-diameter*.5,y+.75-diameter*.5,diameter,diameter);
          }
        }
      }
      ctx.globalAlpha=1;
    };
  }
  function rotateCPU(p,r){
    let [x,y,z]=p,[rx,ry,rz]=r;
    [y,z]=[y*Math.cos(rx)-z*Math.sin(rx),y*Math.sin(rx)+z*Math.cos(rx)];
    [x,y]=[x*Math.cos(rz)-y*Math.sin(rz),x*Math.sin(rz)+y*Math.cos(rz)];
    [x,z]=[x*Math.cos(ry)+z*Math.sin(ry),-x*Math.sin(ry)+z*Math.cos(ry)];
    return [x,y,z];
  }
  function bendCPU(u,t){const x=clamp((u-.28)/.72,0,1),s=x*x*(3-2*x);return .58*Math.pow(s,1.5)*Math.sin(t*1.75-2.65*u);}
  function deformWhale(p,part,t){
    let [x,y,z]=p;const u=clamp((6-x)/12,0,1);
    if(part===1){const a=.38*Math.cos(t*1.75-2.5)*smooth(.12,.85,Math.abs(z)),d=x+5.72;x=-5.72+d*Math.cos(a)-y*Math.sin(a);y=d*Math.sin(a)+y*Math.cos(a);}
    if(part===2){const span=clamp((Math.abs(z)-1.)/2.05,0,1),beat=Math.sin(t*.875+.4+Math.sign(z)*.22)*span*span;y+=beat*.27;z+=Math.sign(z)*beat*.035;}
    return [x,y+bendCPU(u,t),z];
  }
  function deformCreature(p,kind,part,t,seed=0){
    let [x,y,z]=p;
    if(kind===4){
      const s=clamp((Math.abs(z)-.52)/2.86,0,1),wave=Math.sin(t*1.32-s*1.13+x*.19);
      y+=1.18*Math.pow(s,1.6)*wave;z-=Math.sign(z)*.16*s*s*wave*wave;
      if(part===1){const tail=Math.max(0,-x-1.18);z+=Math.sin(t*1.32-tail*1.4)*tail*tail*.048;y+=Math.sin(t*1.32-tail*.9+.7)*tail*.042;}
    }
    if(kind===2)z+=Math.sin(t*3.3+x*5)*Math.max(0,-x)*.19;
    if(kind===1){if(y>-.09){const pulse=Math.sin(t*1.18);x*=1+pulse*.065;z*=1+pulse*.065;y*=1-pulse*.05;}else{const q=-y;x+=Math.sin(q*2.1-t*1.1+seed*4)*q*.085;z+=Math.cos(q*1.7-t+seed*4)*q*.07;}}
    if(kind===3){x+=Math.sin(t*.09+seed*6)*.17;y+=Math.sin(t*.12+seed*10)*.20;}
    return [x,y,z];
  }
  function effectFor(id){
    const e=scatterEffects.get(id);
    if(e&&time-e.started>=SCATTER_DURATION){scatterEffects.delete(id);return null;}
    return e||null;
  }
  function scatterOffset(o,raw,seed,local=false){
    const e=o.effect;
    if(!e)return [0,0,0];
    const delay=o.kind===2?0:clamp(Math.hypot(...raw.map((v,j)=>v-e.origin[j]))/e.reach,0,1)*.30;
    const age=Math.max(0,time-e.started-delay);
    const amount=smooth(0,.50,age)*(1-smooth(.85,2.60,age));
    if(!amount)return [0,0,0];
    const angle=seed*6.2831853,noise=[Math.sin(angle*7.13),Math.cos(angle*5.71),Math.sin(angle*9.17+1.7)];
    if(o.kind===2)return e.direction.map(v=>v*e.strength*amount);
    const axes=o.kind===0?[.16,1.25,1.15]:[.45,1,.85],noiseGain=o.kind===0?1.75:.8;
    let dir=raw.map((v,j)=>(v-e.origin[j])*axes[j]+noise[j]*noiseGain+.001);
    const length=Math.hypot(...dir)||1;dir=dir.map(v=>v/length);
    const tangent=[-dir[1],dir[0],dir[2]*.28],swirl=Math.sin(age*2.4+angle*.6)*.16;
    const drift=dir.map((v,j)=>(v*(.30+.70*seed)+tangent[j]*swirl)*e.strength*amount);
    return local?drift:rotateCPU(drift,o.rotation);
  }
  function projectWorld(p){
    const k=unitAtZ(p[2]);return [width*.5+p[0]*k,height*.5-p[1]*k,p[2]];
  }
  function samplePoint(o,index,displaced=true){
    const d=o.mesh.data,i=index*13,raw=[d[i],d[i+1],d[i+2]];
    const p=o.kind===0?deformWhale(raw,d[i+12],time):deformCreature(raw,o.kind,d[i+12],time+o.phase,d[i+9]);
    const offset=displaced?scatterOffset(o,raw,d[i+9]):[0,0,0];
    const world=rotateCPU(p,o.rotation).map((v,j)=>v*o.scale+o.position[j]+offset[j]);
    return {raw,world,pixel:projectWorld(world),offset};
  }
  function projectedBounds(o){
    const b=o.mesh.bounds,min=[Infinity,Infinity],max=[-Infinity,-Infinity];
    // Broad-phase only. Actual taps are confirmed against animated point samples.
    const extra=o.kind===1?[1.1,.25,1.1]:o.kind===4?[.1,1.4,.3]:[.05,1.1,.25];
    const reach=o.effect?o.effect.strength*1.35:0;
    for(let bits=0;bits<8;bits++){
      const p=rotateCPU([0,1,2].map(j=>(bits&(1<<j))?b.max[j]+extra[j]:b.min[j]-extra[j]),o.rotation).map((v,j)=>v*o.scale+o.position[j]);
      const q=projectWorld(p),margin=reach*unitAtZ(p[2]+reach);
      for(let j=0;j<2;j++){min[j]=Math.min(min[j],q[j]-margin);max[j]=Math.max(max[j],q[j]+margin);}
    }
    return {min,max};
  }
  function pickCreature(x,y,tolerance=9){
    if(x<0||y<0||x>width||y>height||contextLost)return null;
    let best=null;
    for(const o of entities()){
      if(o.kind===3||o.alpha<.16)continue;
      const b=projectedBounds(o);
      if(x<b.min[0]-tolerance||x>b.max[0]+tolerance||y<b.min[1]-tolerance||y>b.max[1]+tolerance)continue;
      const step=Math.max(1,Math.ceil(o.mesh.count/(o.kind===0?2600:o.kind===2?100:1500)));
      let nearest=null;
      for(let index=0;index<o.mesh.count;index+=step){
        const sample=samplePoint(o,index),q=sample.pixel;
        if(q[2]>=CAMERA_Z-.1)continue;
        const distance=Math.hypot(q[0]-x,q[1]-y);
        if(distance<=tolerance&&(!nearest||distance<nearest.distance))nearest={id:o.id,kind:o.kind,index,distance,depth:q[2],pixel:q,origin:sample.raw};
      }
      if(nearest&&(!best||nearest.depth>best.depth+.35||Math.abs(nearest.depth-best.depth)<=.35&&nearest.distance<best.distance))best=nearest;
    }
    return best;
  }
  function burstAt(x,y,tolerance=9){
    if(paused||contextLost)return null;
    const hit=pickCreature(x,y,tolerance);
    if(!hit||effectFor(hit.id))return null;
    const objects=entities(),target=objects.find(o=>o.id===hit.id);
    if(!target)return null;
    const family=hit.id.split('-')[0],affected=[];
    for(const o of objects){
      const grouped=target.kind===2&&['school','minnows'].includes(family)&&o.id.startsWith(family+'-');
      if(o.id!==hit.id&&!grouped)continue;
      const screen=projectWorld(o.position),distance=Math.hypot(screen[0]-x,screen[1]-y);
      if(o.id!==hit.id&&distance>120)continue;
      if(effectFor(o.id)||scatterEffects.size>=40)continue;
      const origin=o.id===hit.id?hit.origin:[0,0,0];
      const b=o.mesh.bounds,reach=Math.hypot(...b.span)*1.1;
      const pixels=o.kind===0?clamp(width*.19,100,300):o.kind===1?clamp(width*.040,32,58):o.kind===2?clamp(width*.09,48,118):clamp(width*.05,42,72);
      const at=pixelWorld(x,y,o.position[2]),dx=o.position[0]-at[0],dy=o.position[1]-at[1];
      let direction=[dx,dy,.22*Math.sin(o.phase*2.1+.7)];
      if(Math.hypot(...direction)<.1)direction=[Math.cos(o.phase),Math.sin(o.phase),.2];
      const length=Math.hypot(...direction);direction=direction.map(v=>v/length);
      scatterEffects.set(o.id,{started:time+(o.id===hit.id?0:Math.min(.18,distance*.001)),origin:[...origin],reach,pixels,strength:pixels/unitAtZ(o.position[2]),direction});
      affected.push(o.id);
    }
    if(!affected.length)return null;
    scatterCount++;lastScatter={id:hit.id,kind:hit.kind,at:time,affected};
    visibilityAt=NaN;renderScene();return {...lastScatter};
  }
  function interactionProbe(){
    const active=entities().filter(o=>o.effect).map(o=>({id:o.id,kind:o.kind,age:time-o.effect.started,position:projectWorld(o.position),origin:o.effect.origin,strengthPixels:o.effect.pixels}));
    return {enabled:!paused&&!contextLost,count:scatterCount,last:lastScatter,duration:SCATTER_DURATION,active};
  }
  function pointProbe(id,count=40){
    const o=entities().find(o=>o.id===id);if(!o)return null;
    return Array.from({length:count},(_,n)=>{
      const index=Math.floor(n*o.mesh.count/count),p=samplePoint(o,index),base=samplePoint(o,index,false);
      return {index,pixel:p.pixel,base:base.pixel,offset:p.offset};
    });
  }
  function resize(){
    visibilityAt=NaN;
    const box=canvas.getBoundingClientRect();width=Math.max(1,box.width);height=Math.max(1,box.height);
    layout.inspectScale=Math.min(width*.83,height*1.5)/unitAtZ(0)/meshes.whale.bounds.span[0];
    layout.whaleScale=inspect?layout.inspectScale:Math.min(width*.73,height*1.52)/unitAtZ(0)/meshes.whale.bounds.span[0];
    if(width<801&&!inspect)layout.whaleScale=width*1.02/unitAtZ(0)/meshes.whale.bounds.span[0];
    layout.whaleCenter=pixelWorld(width*(inspect?.49:.30),inspect?height*.49:width<801?158:height*.24,0);
    // The viewport is a window into the ocean, not a cage around the creature.
    // Preserve the approved size and route. Its hidden turnaround is now skipped.
    layout.routeRadius=width/unitAtZ(0)*.68+layout.whaleScale*.55;
    resizeRenderer();renderScene();
  }
  function tick(now){
    raf=0;if(paused||document.hidden||contextLost){last=0;return;}
    if(last&&now-last<(gl?24:90)){raf=requestAnimationFrame(tick);return;}
    const dt=last?Math.min((now-last)/1000,.1):0;last=now;time+=dt;
    advanceWhale(dt);
    renderScene();raf=requestAnimationFrame(tick);
  }
  function resume(){if(!raf&&!paused&&!document.hidden&&!contextLost)raf=requestAnimationFrame(tick);}
  function setPaused(value){paused=!!value;last=0;if(paused){cancelAnimationFrame(raf);raf=0;renderScene();}else resume();}
  function resetHandoffs(){nextHandoffTime=0;handoffs=0;skippedTime=0;lastHandoff=null;visibilityAt=NaN;visibleWitness=0;}
  function reset(){time=0;whaleTime=0;resetHandoffs();scatterEffects.clear();scatterCount=0;lastScatter=null;poseOverride=null;creatureOverride=null;last=0;renderScene();}
  // Gestures are handled separately, without making the background intercept the UI.
  addEventListener('tujiang:motion',e=>setPaused(e.detail.paused));
  document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){cancelAnimationFrame(raf);raf=0;}else resume();});
  let resizeRAF=0;addEventListener('resize',()=>{cancelAnimationFrame(resizeRAF);resizeRAF=requestAnimationFrame(resize);});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();contextLost=true;cancelAnimationFrame(raf);raf=0;canvas.dataset.renderer='context-lost';});
  canvas.addEventListener('webglcontextrestored',()=>location.reload());
  function projectionProbe(yaw,pitch=.12){
    let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity,minZ=Infinity,maxZ=-Infinity;
    const d=meshes.whale.data;
    for(let i=0;i<d.length;i+=13){const p=rotateCPU(deformWhale([d[i],d[i+1],d[i+2]],d[i+12],0),[pitch,yaw,0]);const f=22/(22-p[2]);minX=Math.min(minX,p[0]*f);maxX=Math.max(maxX,p[0]*f);minY=Math.min(minY,p[1]*f);maxY=Math.max(maxY,p[1]*f);minZ=Math.min(minZ,p[2]);maxZ=Math.max(maxZ,p[2]);}
    return {width:maxX-minX,height:maxY-minY,depth:maxZ-minZ};
  }
  function finProbe(){
    const d=meshes.whale.data;
    const chord=(part,z)=>{let lo=Infinity,hi=-Infinity;for(let i=0;i<d.length;i+=13)if(d[i+12]===part&&Math.abs(d[i+2]-z)<.035){lo=Math.min(lo,d[i]);hi=Math.max(hi,d[i]);}return hi-lo;};
    return {pectoralMidChord:chord(2,1.36),flukeMidChord:chord(1,1.13)};
  }
  function routeProbe(at=whaleTime,swimAt=time,stride=7){
    const pose=whalePose(at),d=meshes.whale.data;
    const o={...pose,kind:0,effect:effectFor('whale-0')};
    const min=[Infinity,Infinity],max=[-Infinity,-Infinity];let visible=0,total=0;
    for(let i=0;i<d.length;i+=13*Math.max(1,stride)){
      const offset=scatterOffset(o,[d[i],d[i+1],d[i+2]],d[i+9]);
      const p=rotateCPU(deformWhale([d[i],d[i+1],d[i+2]],d[i+12],swimAt),pose.rotation).map((v,j)=>v*pose.scale+pose.position[j]+offset[j]);
      const f=unitAtZ(p[2]),q=[width*.5+p[0]*f,height*.5-p[1]*f];
      for(let j=0;j<2;j++){min[j]=Math.min(min[j],q[j]);max[j]=Math.max(max[j],q[j]);}
      if(q[0]>=0&&q[0]<=width&&q[1]>=0&&q[1]<=height)visible++;total++;
    }
    return {at,swimAt,min,max,visibleFraction:visible/total,offscreen:max[0]<0?'left':min[0]>width?'right':max[1]<0?'top':min[1]>height?'bottom':null};
  }
  window.TujiangOcean={
    getState:()=>({renderer:canvas.dataset.renderer,model:'parametric-3d',paused,time,routeTime:whaleTime,handoffs,skippedTime,lastHandoff,interactive:'tap-scatter',cruisePeriod:2*Math.PI/CRUISE_RATE,points:meshes.whale.count,modelBounds:meshes.whale.bounds,parts:meshes.whale.parts,pose:whalePose(),width,height,inspect}),
    canInteract:()=>!paused&&!contextLost&&!document.hidden,
    pickProbe:pickCreature,burstAt,interactionProbe,pointProbe,
    paletteProbe:()=>({name:'ice-lavender',colors:palette,distribution:paletteStats,pointDiameterCap:DOF.maxPointDiameter,extraRenderPasses:gl?4:0,glowResolution:.35}),
    depthOfFieldProbe:(depths=[17,20,22,24,27,30,33,40])=>({
      method:'depth-gaussian-splats',...DOF,offscreenPadding:POINT_VISIBILITY_PADDING,extraRenderPasses:gl?4:0,
      samples:depths.map(d=>({...depthSplat(d),worldZ:CAMERA_Z-d})),
      animals:entities().filter(o=>o.kind!==3).map(o=>{
        const samples=pointProbe(o.id,48).map(p=>depthSplat(CAMERA_Z-p.pixel[2]));
        return {id:o.id,centerDepth:CAMERA_Z-o.position[2],minDepth:Math.min(...samples.map(s=>s.depth)),maxDepth:Math.max(...samples.map(s=>s.depth)),meanSoftness:samples.reduce((a,s)=>a+s.softness,0)/samples.length};
      })
    }),
    ecosystem:()=>({meshes:Object.fromEntries(Object.entries(meshes).map(([name,m])=>[name,{points:m.count,bounds:m.bounds}])),animals:entities().reduce((counts,o)=>{const name=Object.keys(meshes).find(k=>meshes[k]===o.mesh);counts[name]=(counts[name]||0)+1;return counts;},{})}),
    previewCreature:(name,rotation=[1,0,0])=>{if(!['ray','jelly','fish','smallFish'].includes(name))return;creatureOverride={name,rotation};renderScene();},
    previewPose:(yaw,pitch=.12)=>{poseOverride={yaw,pitch};renderScene();},
    previewTail:(rotation=[1.5,0,0])=>{creatureOverride=null;poseOverride={yaw:rotation[1],pitch:rotation[0],roll:rotation[2],tail:true};renderScene();},
    seek:t=>{time=Math.max(0,t);whaleTime=time;resetHandoffs();scatterEffects.clear();last=0;renderScene();},reset,projectionProbe,finProbe,routeProbe,
    visibilityProbe:(padding=0)=>whaleVisible(whaleTime,time,padding),
    fishProbe:(at=time)=>fishGroups().flatMap(([family,count])=>Array.from({length:count},(_,i)=>{const f=fishPose(family,i,at),p=f.position,k=unitAtZ(p[2]);return {id:family+'-'+i,position:p,pixel:[width*.5+p[0]*k,height*.5-p[1]*k],alpha:f.alpha};})),
    swimProbe:t=>({tail:deformWhale([-6.1,.1,1.2],1,t),head:deformWhale([5.7,.05,.2],0,t),pose:whalePose(t)}),
    creatureProbe:t=>({rayWing:deformCreature([-1,0,3.2],4,0,t),rayRoot:deformCreature([.1,.3,.3],4,0,t),rayTail:deformCreature([-3.6,0,0],4,1,t),rayPose:rayPose(t),fishTail:deformCreature([-.90,.15,0],2,1,t),jellyRim:deformCreature([1,0,0],1,0,t)})
  };
  resize();resume();
})();
