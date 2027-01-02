// PROTOTYPE. Styles B and C: real 3D. C draws it sharp. B draws it very small, then a filter adds outlines, limits the colours and blows it up.
THREE.ColorManagement.enabled=false;
const gl=new THREE.WebGLRenderer({canvas:document.getElementById('gl'),antialias:true,powerPreference:'high-performance'});gl.outputColorSpace=THREE.LinearSRGBColorSpace;gl.autoClear=false;
const V3=a=>new THREE.Vector3(...a),U={uSun:{value:V3([1,1,1])},uUp:{value:V3([1,1,1])},uDown:{value:V3([1,1,1])},uDir:{value:V3([0,1,0])},uFog:{value:V3([1,1,1])},uNight:{value:0},uT:{value:0},uBulb:{value:0},uRush:{value:0},uShine:{value:0},uBake:{value:0},uFogOn:{value:1}};
const mat=(id,flash=0,col='#ffffff')=>new THREE.ShaderMaterial({uniforms:{...U,uId:{value:id},uFlash:{value:flash},uFlashC:{value:V3(rgb(col))}},side:THREE.DoubleSide,blending:THREE.NoBlending,
  vertexShader:`attribute vec3 color;attribute float glow;varying vec3 vC,vN,vP;varying float vG;void main(){vC=color;vG=glow;mat4 m=modelMatrix;
    #ifdef USE_INSTANCING
    m=m*instanceMatrix;
    #endif
    vN=mat3(m)*normal;vec4 p=m*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`uniform vec3 uSun,uUp,uDown,uDir,uFog,uFlashC;uniform float uNight,uT,uBulb,uRush,uShine,uId,uFlash,uBake,uFogOn;varying vec3 vC,vN,vP;varying float vG;
    void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vP);vec3 c=vC*(mix(uDown,uUp,n.y*.5+.5)+uSun*max(0.,dot(n,uDir))*.75);
      c+=vC*uNight*(vec3(1.,.15,.6)*max(0.,-n.x)+vec3(.1,.8,1.)*max(0.,n.x))*.7;
      if(uShine>0.&&uId>.4){float s=pow(max(0.,dot(reflect(-uDir,n),v)),18.);c+=uSun*s*.55+uFog*pow(1.-max(0.,dot(n,v)),3.)*.45;}
      float G=0.;float b=step(.5,fract(uT*3.));if(vG>.5&&vG<1.5)G=mix(.75,1.,uNight);else if(vG>1.5&&vG<2.5)G=b;else if(vG>2.5&&vG<3.5)G=1.-b;else if(vG>3.5&&vG<4.5)G=uNight;
      else if(vG>9.5){float i=vG-10.;G=uRush>.5?step(.5,fract(uT*5.+i*.5)):step(i+.5,uBulb);c*=.45;}
      c=mix(c,vC*1.15,G);c=mix(c,uFlashC,uFlash);
      float d=length(vP-cameraPosition);c=mix(c,uFog,uFogOn*.92*smoothstep(900.,5200.,d)*(1.-G*.6));gl_FragColor=vec4(c,max(uId,uBake));}`});
const carMat=mat(.5),youMat=mat(.8),sceneMat=mat(.2),flashMat=mat(.5,.85),rushMat=mat(.8,.5,'#8fe3ff'),goldMat=mat(.8,.45,'#ffd34d');
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera();camera.matrixAutoUpdate=true;
// Ground: one mesh, rebuilt each frame from strips running along the road.
const MAXR=100,STR=22,gp=new Float32Array(MAXR*STR*18),gc=new Float32Array(MAXR*STR*18),ground=new THREE.BufferGeometry();
ground.setAttribute('position',new THREE.BufferAttribute(gp,3).setUsage(THREE.DynamicDrawUsage));ground.setAttribute('color',new THREE.BufferAttribute(gc,3).setUsage(THREE.DynamicDrawUsage));
const groundMat=new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,blending:THREE.NoBlending,vertexShader:`attribute vec3 color;varying vec3 vC,vP;void main(){vC=color;vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform vec3 uFog;varying vec3 vC,vP;void main(){gl_FragColor=vec4(mix(vC,uFog,.95*smoothstep(900.,6500.,length(vP-cameraPosition))),0.);}`});
const gm=new THREE.Mesh(ground,groundMat);gm.frustumCulled=false;scene.add(gm);
const rockH=(i,c)=>i<0?[0,70,130,170][c]:[0,46,105,160][c]*(.65+.7*rnd(i>>1,20+c));
function buildGround(){const r=rows();let n=0;const put=(x,a,h,c,m)=>{gp[n]=wx(x,a);gp[n+1]=wy(h,a);gp[n+2]=-a;gc[n]=c[0]*m;gc[n+1]=c[1]*m;gc[n+2]=c[2]*m;n+=3};
  const quad=(A,B,x0,h0,x1,h1,c,m=1,H0=h0,H1=h1)=>{put(x0,A,h0,c,m);put(x1,A,h1,c,m);put(x1,B,H1,c,m);put(x0,A,h0,c,m);put(x1,B,H1,c,m);put(x0,B,H0,c,m)};const t=g.t||0;
  for(let j=r.length-2;j>=0;j--){const A=r[j].a,B=r[j+1].a,i=r[j].i,far=i<0,o=far?0:(i>>1)%2?1:0,pk=(c,k)=>far?mixA(c[0],c[1],.5):c[k];
    const sp=far?.5:rnd(i,30+Math.floor(perf*2.2)%7);quad(A,B,-16000,-50,L-300,-50,pk(pal.sea,o));quad(A,B,L-300,-50,L-118,-50,pk(pal.sea,sp>.5?1:0));quad(A,B,L-118,-50,L-104-8*rnd(i,31),-49,pal.foam);
    quad(A,B,L-112,-49,L-64,-40,pal.sand,far?1:.94+.06*o);quad(A,B,L-64,-40,L-32,0,pal.cliff,far?.9:.75+.3*rnd(i,32));quad(A,B,L-32,0,L-10,0,pal.sand,.96);
    quad(A,B,L-10,.2,L,.2,far?mixA(pal.kerb[0],pal.kerb[1],.5):pal.kerb[(i&1)]);quad(A,B,L,0,R,0,pk(pal.road,(i>>2)&1));quad(A,B,R,.2,R+10,.2,far?mixA(pal.kerb[0],pal.kerb[1],.5):pal.kerb[(i&1)]);
    if(!far&&i&1)for(let k=1;k<4;k++)quad(A,B,L+k*76-2.5,.6,L+k*76+2.5,.6,pal.line);
    quad(A,B,R+10,0,R+84,0,pk(pal.grass,(i>>2)&1));const X=[84,135,230,420];for(let k=0;k<3;k++)quad(A,B,R+X[k],rockH(i,k),R+X[k+1],rockH(i,k+1),pal.rock[(i+k)&1],far?1:.85+.3*rnd(i,40+k),rockH(r[j+1].i,k),rockH(r[j+1].i,k+1));
    quad(A,B,R+420,rockH(i,3),16000,rockH(i,3)+120,pal.rock[1],1,rockH(r[j+1].i,3),rockH(r[j+1].i,3)+120);
    for(const s of[L-13,R+13]){quad(A,B,s,6,s,13,pal.rail,1);if(!far){quad(A,B,s-1.5,13,s+1.5,13,pal.rail,1.1);if(i%2===0)quad(A,A+3,s,0,s,7,pal.rail,.5)}}}
  ground.setDrawRange(0,n/3);ground.attributes.position.needsUpdate=ground.attributes.color.needsUpdate=true}
// Scenery: one instanced mesh per model, so a whole row of palms is a single draw.
const inst={};for(const k of['palm','lamp','hotel','tower','rock','sign','boat']){const m=new THREE.InstancedMesh(MODELS[k],sceneMat,90);m.frustumCulled=false;m.count=0;scene.add(m);inst[k]=m}
const O3=new THREE.Object3D(),Col=new THREE.Color();O3.rotation.order='YXZ';
// Soft glows, shadows, sparks and smoke: flat shapes sharing a few instanced meshes.
function flat(tex,blend,n){const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:blend?THREE.OneFactor:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,side:THREE.DoubleSide}),n);m.setColorAt(0,Col.set(1,1,1));m.frustumCulled=false;m.count=0;scene.add(m);return m}
function dot(fn){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');fn(x);return new THREE.CanvasTexture(c)}
const soft_=dot(x=>{const G=x.createRadialGradient(32,32,0,32,32,32);G.addColorStop(0,'#fff');G.addColorStop(.35,'#fff8');G.addColorStop(1,'#fff0');x.fillStyle=G;x.fillRect(0,0,64,64)}),
  blob=dot(x=>{x.filter='blur(4px)';x.fillStyle='#fff';x.fillRect(9,9,46,46)}),beam=dot(x=>{const G=x.createLinearGradient(0,64,0,0);G.addColorStop(0,'#fffc');G.addColorStop(1,'#fff0');x.filter='blur(3px)';x.fillStyle=G;x.beginPath();x.moveTo(24,62);x.lineTo(40,62);x.lineTo(60,2);x.lineTo(4,2);x.fill()});
const shadows=flat(blob,false,60),beams=flat(beam,true,60),glows=flat(soft_,true,160);shadows.renderOrder=1;beams.renderOrder=2;glows.renderOrder=5;
const bits=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({blending:THREE.NoBlending}),420);bits.setColorAt(0,Col);bits.frustumCulled=false;scene.add(bits);
const puffs=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshBasicMaterial({blending:THREE.NoBlending}),200);puffs.setColorAt(0,Col);puffs.frustumCulled=false;scene.add(puffs);
function add(m,x,a,h,sx,sy,sz,c,al=1,rx=0,ry=0,rz=0){if(m.count>=m.instanceMatrix.count)return;O3.position.set(wx(x,a),wy(h,a),-a);O3.rotation.set(rx,ry,rz);O3.scale.set(sx,sy,sz);O3.updateMatrix();m.setMatrixAt(m.count,O3.matrix);if(c)m.setColorAt(m.count,Col.setRGB(c[0]*al,c[1]*al,c[2]*al));m.count++}
const sky3=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({depthWrite:false,depthTest:false,blending:THREE.NoBlending}));sky3.renderOrder=-9;sky3.frustumCulled=false;scene.add(sky3);
// Cars: a small pool of meshes, reused every frame.
const pool=[];let used=0;function carMesh(type,m){let q=pool[used];if(!q){q=new THREE.Mesh(MODELS[type],m);q.rotation.order='YXZ';scene.add(q);pool.push(q)}used++;q.visible=true;q.geometry=MODELS[type];q.material=m;return q}
// The spinning reels.
const rc=document.createElement('canvas');rc.width=25;rc.height=11;const rx_=rc.getContext('2d'),reelTex=new THREE.CanvasTexture(rc);reelTex.magFilter=reelTex.minFilter=THREE.NearestFilter;reelTex.generateMipmaps=false;
let reelPos=[0,1,3];function drawReels(){rx_.fillStyle='#fffbe8';rx_.fillRect(0,0,25,11);for(let r=0;r<3;r++){const p=reelPos[r],b=Math.floor(p),f=p-b;for(let n=-1;n<2;n++){const s=SYM[((b+n)%4+4)%4];s.forEach((l,y)=>[...l].forEach((ch,x)=>{if(SC[ch]){rx_.fillStyle=SC[ch];rx_.fillRect(1+r*8+x,Math.round(2+y+(n-f)*10),1,1)}}))}rx_.fillStyle='#1c1020';rx_.fillRect(r*8,0,1,11);rx_.fillRect(24,0,1,11)}reelTex.needsUpdate=true}drawReels();
const reels=new THREE.Mesh(new THREE.PlaneGeometry(33,14),new THREE.ShaderMaterial({uniforms:{map:{value:reelTex}},vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform sampler2D map;varying vec2 u;void main(){gl_FragColor=vec4(texture2D(map,u).rgb,1.);}`}));
const slot=new THREE.Group();slot.position.set(SLOT.x,SLOT.y,SLOT.z);slot.rotation.set(...SLOT.rot);reels.position.set(0,10.6,4.9);slot.add(reels);const slotHolder=new THREE.Group();slotHolder.rotation.order='YXZ';slotHolder.add(slot,new THREE.Mesh(MODELS.slot,youMat));scene.add(slotHolder);
// B's filter.
let rt=null;const post=new THREE.ShaderMaterial({uniforms:{t:{value:null},px:{value:new THREE.Vector2()},lev:{value:10}},depthTest:false,blending:THREE.NoBlending,vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`uniform sampler2D t;uniform vec2 px;uniform float lev;varying vec2 u;
  float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}float B(vec2 p){return b2(.5*p)*.25+b2(p)-.45;}
  void main(){vec4 c=texture2D(t,u);float m=0.;m=max(m,c.a-texture2D(t,u+vec2(px.x,0.)).a);m=max(m,c.a-texture2D(t,u-vec2(px.x,0.)).a);m=max(m,c.a-texture2D(t,u+vec2(0.,px.y)).a);m=max(m,c.a-texture2D(t,u-vec2(0.,px.y)).a);
    vec3 k=c.rgb;float l=dot(k,vec3(.3,.59,.11));k=mix(vec3(l),k,1.18);if(c.a>.3&&m>.25)k*=.18;k=floor(clamp(k,0.,1.)*lev+.5+B(gl_FragCoord.xy)*.6)/lev;gl_FragColor=vec4(k,1.);}`});
const postScene=new THREE.Scene(),postCam=new THREE.Camera();{const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),post);m.frustumCulled=false;postScene.add(m)}
function light(){const p=pal;U.uSun.value.set(...p.sun);U.uUp.value.set(...p.up);U.uDown.value.set(...p.down);U.uDir.value.set(...p.dir).normalize();U.uFog.value.set(...p.fog);U.uNight.value=p.night}
function size3d(style,w,h,lw,lh){const c=gl.domElement;if(style==='b'){gl.setPixelRatio(1);gl.setSize(lw,lh,false);rt?.dispose();rt=new THREE.WebGLRenderTarget(lw,lh,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});post.uniforms.t.value=rt.texture;post.uniforms.px.value.set(1/lw,1/lh)}else if(style==='c'){gl.setPixelRatio(1);gl.setSize(w,h,false)}c.style.imageRendering=style==='b'?'pixelated':'auto'}
let sky3key='';
function draw3d(style,list){light();U.uShine.value=style==='c'?1:0;U.uBake.value=0;U.uFogOn.value=1;const key=style+tod.toFixed(2);
  if(key!==sky3key){sky3key=key;sky3.material.map?.dispose();const t=new THREE.CanvasTexture(paintSky(style==='c'?1.5:lowS,style==='b'));t.generateMipmaps=false;t.minFilter=t.magFilter=style==='b'?THREE.NearestFilter:THREE.LinearFilter;sky3.material.map=t;sky3.material.needsUpdate=true}
  const n=12,f=cam.f;camera.projectionMatrix.makePerspective(-VW/2/f*n,VW/2/f*n,cam.hor/f*n,-(VH-cam.hor)/f*n,n,30000);camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  camera.position.set(shakeX,cam.h+shakeY,cam.D);camera.updateMatrixWorld();
  const Z=12000,k=f/(Z+cam.D);sky3.scale.set(SKYW/k,SKYH/k,1);sky3.position.set(shakeX-b1*(Z+cam.D),cam.h+shakeY-e1*(Z+cam.D)+(HZ-SKYH/2)/k,-Z);
  buildGround();for(const q in inst)inst[q].count=0;for(const m of[shadows,beams,glows,bits,puffs])m.count=0;used=0;const N=pal.night;
  scenery((t,x,a,h,r)=>{add(inst[t],x,a,h,1,1,1,null,1,0,r,0);if(t==='lamp'&&N>.3){const s=x>180?-1:1;add(glows,x+s*29,a,100,70,70,1,x>180?[.2,.9,1]:[1,.3,.7],N*.7);if(a<1600)add(glows,x+s*50,a,1.5,190,190,1,x>180?[.1,.5,.7]:[.7,.15,.45],N*.38,-Math.PI/2)}});
  slotHolder.visible=false;
  for(const c of list){const a=PY-c.y;const m=carMesh(c.type,c.type==='player'?(c.flash==='rush'?rushMat:youMat):c.flash?flashMat:carMat);m.position.set(wx(c.x,a),wy(c.up,a),-a);const tilt=Math.atan((hill(g.dist+a+20)-hill(g.dist+a-20))/40-e1),yaw=-c.rot-Math.atan((bend(g.dist+a+20)-bend(g.dist+a-20))/40-b1);m.rotation.set(tilt,yaw,c.roll);
    if(c.roll||c.up>1){m.position.y+=0}
    const sh=1-clamp(c.up/160,0,.8);if(c.up>-3)add(shadows,c.x+(U.uDir.value.x<0?5:-4),a-3,.9,c.w*1.5*sh,c.h*1.42*sh,1,[0,0,0],1,-Math.PI/2,0,-c.rot+0);
    if(c.type==='player'){slotHolder.visible=true;slotHolder.position.copy(m.position);slotHolder.rotation.copy(m.rotation);if(g.rush>0)add(glows,c.x,a-20,40,150,150,1,[1,.75,.2],.55+.25*Math.sin(perf*20))}
    if(N>.3&&!c.husk){if(a<1500)add(beams,c.x,a+c.h/2+62,1.3,c.w*2.6,130,1,c.type==='fbi'?[.7,.9,1]:[1,.88,.6],N*.5,-Math.PI/2);for(const s of[-1,1])add(glows,c.x+s*c.w*.36,a-c.h/2-3,14,20,20,1,[1,.12,.08],N*.75)}
    if((c.type==='cop'||c.type==='fbi')&&!c.husk){const b=perf*3%1>.5,z=style==='c'||N>.5?1:.6;add(glows,c.x+(b?-7:7),a-(c.type==='fbi'?34:4),c.type==='fbi'?28:36,62,62,1,b?[1,.1,.15]:[.15,.35,1],z*.8);if(N>.3)add(glows,c.x+(b?-30:30),a,1.6,130,130,1,b?[.8,.05,.1]:[.1,.2,.9],N*.5,-Math.PI/2)}}
  for(let i=used;i<pool.length;i++)pool[i].visible=false;
  // The neon rails throw colour on the road at night.
  if(N>.5)for(let i=Math.floor(g.dist/160);i*160-g.dist<1500;i++){const a=i*160-g.dist;if(a<-150)continue;add(glows,L+6,a,1.2,90,330,1,[.9,.1,.5],N*.3,-Math.PI/2);add(glows,R-6,a,1.2,90,330,1,[.05,.55,.7],N*.3,-Math.PI/2)}
  for(const q of parts)add(bits,q.x,PY-q.y,q.h,q.r*1.3,q.r*1.3,q.r*1.3,rgb(hex(q.c)),1,q.t*9,q.t*7,0);
  for(const q of smoke)add(puffs,q.x,PY-q.y,q.h,q.r,q.r,q.r,puffC(q),1,q.s,q.s*2,0);
  for(const q of streaks())add(bits,q.x,q.a,q.h,1.1,1.1,q.len,mixA(pal.fog,[1,1,1],.6),.95);
  for(const m of[...Object.values(inst),shadows,beams,glows,bits,puffs]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.visible=m.count>0}
  if(style==='b'){gl.setRenderTarget(rt);gl.clear();gl.render(scene,camera);gl.setRenderTarget(null);gl.render(postScene,postCam)}else{gl.setRenderTarget(null);gl.clear();gl.render(scene,camera)}}
const hex=c=>c.length===4?'#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3]:c;
