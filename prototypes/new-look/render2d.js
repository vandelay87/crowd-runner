// PROTOTYPE. How arcade machines like OutRunners did it. The road is drawn line by line, and everything else is a flat
// picture that gets bigger as it comes closer. The pictures are small snapshots of the 3D models, cut down to Mega Drive colours.
const ax=document.getElementById('px').getContext('2d',{alpha:false});
const BANDS=[0,230,700],sprites=new Map(),bakeScene=new THREE.Scene(),bakeCam=new THREE.PerspectiveCamera();let bakes=0,bakeMs=0;
const bakeMesh=new THREE.Mesh(MODELS.cop,carMat);bakeMesh.rotation.order='YXZ';bakeScene.add(bakeMesh);
// The car's body, invisible, drawn before the slot machine: whatever the seat and boot would hide is left out of its picture.
const hider=new THREE.Mesh(MODELS.body2,new THREE.MeshBasicMaterial({colorWrite:false,side:THREE.DoubleSide}));hider.rotation.order='YXZ';hider.renderOrder=-1;hider.visible=false;bakeScene.add(hider);
const CARS=new Set(['player','cop','gang','fbi','hatch','sedan','van','truck']);
function bake(key,type,yaw,roll,band,flash){const t0=performance.now(),D=200,f=210,H=CAMH,a=BANDS[band],k=f/(D+a),s=lowS*(band?cam.f/(cam.D+BANDS[band]*.62)/k:1);
  bakeMesh.geometry=MODELS[type];bakeMesh.material=flash==='rush'?rushMat:flash==='gold'?goldMat:flash?flashMat:type==='player'||SMOOTH.has(type)||SLOT.rots[type]?youMat:carMat;bakeMesh.position.set(0,0,-a);bakeMesh.rotation.set(0,yaw,roll);bakeMesh.scale.x=CARS.has(type)||SMOOTH.has(type)&&!SLOT.rots[type]&&!type.startsWith('ped_')?WIDE*(/^(body2|wheels2|all2)$/.test(type)?carW:1):1;bakeMesh.updateMatrixWorld();
  const bb=MODELS[type].boundingBox;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;const v=new THREE.Vector3();const see=(x,y,z)=>{v.set(x,y,z).applyMatrix4(bakeMesh.matrixWorld);const q=f/(D-v.z),X=v.x*q,Y=(v.y-H)*q;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)};
  for(const x of[bb.min.x,bb.max.x])for(const y of[bb.min.y,bb.max.y])for(const z of[bb.min.z,bb.max.z])see(x,y,z);
  const w=Math.max(4,Math.ceil((x1-x0)*s)+4),h=Math.max(4,Math.ceil((y1-y0)*s)+4),u=2/s;x0-=u;y1+=u;x1=x0+w/s;y0=y1-h/s;
  bakeCam.projectionMatrix.makePerspective(x0/f*10,x1/f*10,y1/f*10,y0/f*10,10,9000);bakeCam.projectionMatrixInverse.copy(bakeCam.projectionMatrix).invert();bakeCam.position.set(0,H,D);bakeCam.updateMatrixWorld();
  U.uBake.value=1;U.uShine.value=0;U.uFogOn.value=0;const keep=[U.uBulb.value,U.uRush.value];U.uBulb.value=0;U.uRush.value=0;
  const Q=SMOOTH.has(type)?4:1,T=new THREE.WebGLRenderTarget(w*Q,h*Q);U.uGloss.value=Q>1&&!type.startsWith('ped_')?1:0;gl.setRenderTarget(T);gl.setClearColor(0,0);gl.clear();if(SEATS[type]){hider.visible=true;hider.position.copy(bakeMesh.position);hider.rotation.copy(bakeMesh.rotation);hider.scale.x=WIDE*carW}gl.render(bakeScene,bakeCam);hider.visible=false;let d=new Uint8Array(w*h*4*Q*Q);gl.readRenderTargetPixels(T,0,0,w*Q,h*Q,d);U.uGloss.value=0;if(Q>1)d=shrink(d,w,h,Q);gl.setRenderTarget(null);T.dispose();[U.uBulb.value,U.uRush.value]=keep;U.uBake.value=0;
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),I=x.createImageData(w,h),o=I.data,on=(X,Y)=>X>=0&&Y>=0&&X<w&&Y<h&&d[((h-1-Y)*w+X)*4+3]>40;
  for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++){const i=((h-1-Y)*w+X)*4,j=(Y*w+X)*4;if(on(X,Y)){const q=Q>1?0:((X+Y)&1)*12-6;for(let n=0;n<3;n++)o[j+n]=Math.round(clamp(d[i+n]*1.06+q,0,255)/36.43)*36.43;o[j+3]=255}
    else if(on(X-1,Y)||on(X+1,Y)||on(X,Y-1)||on(X,Y+1)){o[j]=18;o[j+1]=10;o[j+2]=30;o[j+3]=255}}
  x.putImageData(I,0,0);const S_={c,w,h,ox:-x0*s,oy:(y1+H*k)*s,s:s*k,k};const MW=bakeMesh.matrixWorld.clone();S_.at=(X,Y,Z)=>{const p=new THREE.Vector3(X,Y,Z).applyMatrix4(MW),q=f/(D-p.z);return[(p.x*q-x0)*s,(y1-(p.y-H)*q)*s]};
  if(SLOT.rots[type]){const at=(px,py,pz)=>{const p=new THREE.Vector3(px,py,pz).applyEuler(new THREE.Euler(...SLOT.rots[type])).add(SEATS[type]?new THREE.Vector3(SEATS[type].x,SEATS[type].y,SEATS[type].z):new THREE.Vector3(SLOT.x,SLOT.y,SLOT.z)).applyMatrix4(bakeMesh.matrixWorld),q=f/(D-p.z);return[(p.x*q-x0)*s,(y1-(p.y-H)*q)*s]};S_.bulbs=SLOT.bulbs.map(([a,b])=>at(a,b,4.8));S_.reel=[at(-19.5,11.5,4.6),at(19.5,11.5,4.6)]}
  sprites.set(key,S_);bakes++;bakeMs+=performance.now()-t0;return S_}
// Smooth models are drawn four times larger and averaged down, so curves stay curved at this size.
function shrink(d,w,h,Q){const o=new Uint8Array(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let n=0,a=0,b=0,c=0;for(let j=0;j<Q;j++)for(let i=0;i<Q;i++){const k=((y*Q+j)*w*Q+x*Q+i)*4;if(d[k+3]>40){n++;a+=d[k];b+=d[k+1];c+=d[k+2]}}if(n>=Q*Q*.45){const k=(y*w+x)*4;o[k]=a/n;o[k+1]=b/n;o[k+2]=c/n;o[k+3]=255}}return o}
function sprite(type,rot,roll,a,flash,husk,spin){const ys=SMOOTH.has(type)?.05:.14;let yw=Math.round(-rot/ys)*ys,rl=0;if(husk){yw=.5;rl=(Math.round(roll/(Math.PI/4))%8+8)%8*Math.PI/4}if(spin)yw=((Math.round(-rot/(Math.PI/6))%12+12)%12)*Math.PI/6;else yw=clamp(yw,-.63,.63);const band=a<110?0:a<430?1:2,ph=Math.round(tod*4)/4,bl=(type==='cop'||type==='fbi')?perf*3%1>.5?1:0:0;
  const key=[type,yw.toFixed(2),rl.toFixed(1),band,flash||'',bl].join(),old=sprites.get(key);if(old&&(old.ph===ph||bakeLeft<=0))return old;
  // As the light changes, each picture is redone when there is time, a couple a frame. Until then its old one is used.
  bakeLeft--;U.uT.value=bl?.2:0;light();const made=bake(key,type,yw,rl,band,flash);made.ph=ph;return made}
let bakeLeft=2;
const dot=q=>{const p=S(q.x,PY-q.y,q.h),z=Math.max(1,Math.round(q.r*1.3*p[2]*lowS));ax.fillStyle=q.c;ax.fillRect(p[0]*lowS|0,p[1]*lowS|0,z,z)};
function stamp(s,X,Y,k,clipY){const z=k*lowS/s.s,w=Math.max(1,Math.round(s.w*z)),h=Math.max(1,Math.round(s.h*z)),x=Math.round(X*lowS-s.ox*z),y=Math.round(Y*lowS-s.oy*z);if(x>LW||x+w<0||y>LH)return null;ax.drawImage(s.c,x,y,w,h);return[x,y,z]}
// Mega Drive see-through: every other pixel, as a pattern fixed to the screen grid so it never turns into stripes.
const INK={soft:'#120a1e',shade:'#120a1e',red:'#ff283c',blue:'#3c6eff',beam:'#ffe696',pink:'#ff3ea5',cyan:'#2ee6ff',gold:'#ffc83c'},pat={};for(const k in INK){const c=document.createElement('canvas');c.width=c.height=2;const x=c.getContext('2d');x.fillStyle=INK[k];x.fillRect(0,0,1,1);x.fillRect(1,1,1,1);pat[k]=ax.createPattern(c,'repeat')}
function ghostBox(n,x0,y0,w,h){ax.fillStyle=pat[n];for(let i=0;i<h;i++){const v=(i+.5)/h*2-1,r=n==='shade'?1:n==='soft'?1-v**6*.35:n==='beam'?.45-.35*v:Math.sqrt(1-v*v),W_=Math.round(w*r);ax.fillRect(Math.round(x0-W_/2),y0+i,W_,1)}}
function ghostAt(n,x,a,w,l){const p=S(x,a+l/2),q=S(x,a-l/2),y=p[1]*lowS|0;ghostBox(n,(p[0]+q[0])/2*lowS,y,w*(p[2]+q[2])/2*lowS,Math.min(300,Math.max(1,(q[1]-p[1])*lowS|0)))}
let sky2=null,sky2key='';const ck=new Map();const C7=(c,m=1)=>{const q=c.map(v=>Math.round(clamp(v*m,0,1)*31)),k=q[0]*1024+q[1]*32+q[2];let s=ck.get(k);if(!s)ck.set(k,s=css(q.map(v=>v/31)));return s};
function draw2d(list){const you=list.find(c=>c.type==='player');if(you&&!NL)yawNow=you.husk?0:Math.round(you.rot/.14)*.14;ax.imageSmoothingEnabled=false;if(sky2key!==lowS){sky2key=lowS;const keep=[tod,pal];sky2=[0,1,2].map(t=>{tod=t;pal=palette(t);return paintSky(lowS,true)});[tod,pal]=keep}
  const sx=Math.round(shakeX*lowS),sy=Math.round(shakeY*lowS);ax.setTransform(1,0,0,1,0,0);const hz=cam.hor+e1*cam.f;ax.fillStyle=C7(pal.top);ax.fillRect(0,0,LW,LH);ax.setTransform(1,0,0,1,sx,sy);const s0=Math.min(1,Math.floor(tod)),sX=Math.round((VW/2-b1*cam.f-SKYW/2)*lowS),sY=Math.round((hz-HZ)*lowS);ax.drawImage(sky2[s0],sX,sY);if(tod>s0){ax.globalAlpha=tod-s0;ax.drawImage(sky2[s0+1],sX,sY);ax.globalAlpha=1}ax.fillStyle=C7(pal.sea[0]);
  const things=[];scenery((t,x,a,h)=>{things.push({a,f:()=>{if(a>2600&&t!=='boat')return;const p=S(x,a,h),s=sprite(t,t==='lamp'&&x>180?0:0,0,a);if(t==='lamp'&&x>180){ax.save();ax.scale(-1,1);ax.translate(-2*(p[0]*lowS|0),0);stamp(s,p[0],p[1],p[2]);ax.restore()}else stamp(s,p[0],p[1],p[2]);}});if(t==='lamp'&&pal.night>.6&&a<900)things.push({a:a+1,pool:1,f:()=>ghostAt(x>180?'cyan':'pink',x+(x>180?-45:45),a,120,110)})});
  for(const c of list)things.push({a:PY-c.y-c.h/2,f:()=>car2(c)});if(NL)lookThings((a,f,pool)=>things.push({a,f,pool}));for(const q of parts)things.push({a:PY-q.y,f:()=>dot(q)});
  // Banknotes: they burst out of the slot machine, tumble as they fall, and show a dark edge, a green face and a pale middle.
  if(!NL)for(const q of g.bills){const a=PY-q.y;things.push({a,f:()=>{const fl=Math.floor(q.t*16+q.r)%4,p=S(q.x,a,Math.max(3,42-q.t*170+Math.sin(q.r*9)*12)),k=p[2]*lowS,w=Math.max(3,[22,16,20,12][fl]*k|0),h=Math.max(2,[11,8,3,10][fl]*k|0),X=p[0]*lowS-w/2|0,Y=p[1]*lowS-h/2|0;ax.fillStyle='#0d4a2a';ax.fillRect(X-1,Y-1,w+2,h+2);ax.fillStyle=fl===1?'#8fe07a':'#4dbb5f';ax.fillRect(X,Y,w,h);if(h>3){ax.fillStyle='#e6ffd8';ax.fillRect(X+w*.36|0,Y+h*.22|0,Math.max(1,w*.3|0),Math.max(1,h*.6|0))}}})}
  for(const q of g.coins){const a=PY-q.y;things.push({a,f:()=>{const p=S(q.x,a,24),r=Math.max(1.5,8*p[2]*lowS),w=r*[1,.6,.25,.6][Math.floor(perf*20+q.x)%4&3];ax.fillStyle='#120a1e';ax.fillRect(p[0]*lowS-w-1|0,p[1]*lowS-r-1|0,w*2+2|0,r*2+2|0);ax.fillStyle='#ffd34d';ax.fillRect(p[0]*lowS-w|0,p[1]*lowS-r|0,Math.max(1,w*2|0),r*2|0);ax.fillStyle='#fffbe0';ax.fillRect(p[0]*lowS-w|0,p[1]*lowS-r|0,Math.max(1,w*.7|0),r*1.4|0)}})}
  for(const q of smoke)things.push({a:PY-q.y,f:()=>{const p=S(q.x,PY-q.y,q.h),r=q.r*p[2]*lowS|0,X=p[0]*lowS|0,Y=p[1]*lowS|0,k=puffC(q);for(let y=-r;y<=r;y++){const d=Math.sqrt(r*r-y*y)|0;ax.fillStyle=C7(k,y>r*.3?.75:1);ax.fillRect(X-d,Y+y,d*2||1,1)}}});
  // Close things wait until all the road is drawn, or the nearest strip would cover their wheels. Light on the road goes under them.
  const NEAR=160;if(look!=='lines'&&trail.length&&(!NL||g.rush>0))things.push({a:-34,f:tracks});things.sort((m,n)=>m.a<NEAR&&n.a<NEAR&&!m.pool!==!n.pool?(m.pool?-1:1):n.a-m.a);let n=0;const r=rows(),c0=S(0,r[r.length-1].a);let N=r.map(q=>{const k=cam.f/(cam.D+q.a);return{k,x:VW/2+wx(0,q.a)*k,y:cam.hor+(cam.h-wy(0,q.a))*k}});
  for(let j=r.length-2;j>=0;j--){const A=N[j],B=N[j+1],i=r[j].i,far=i<0,ya=Math.min(LH+10,A.y*lowS),yb=B.y*lowS;
    if(ya>yb){const Y0=Math.ceil(yb),o=far?0:(i>>1)&1,z=far?0:(i>>2)&1,hzc=clamp((r[j].a-900)/5600,0,1),m=c=>C7(mixA(c,pal.fog,hzc*hzc*(3-2*hzc)));
      const SEA=m(pal.sea[o]),FO=m(pal.foam),SA=m(pal.sand),KE=far?m(mixA(pal.kerb[0],pal.kerb[1],.5)):m(pal.kerb[i&1]),RO=m(pal.road[z]),GR=m(pal.grass[z]),RK=m(pal.rock[z]),RK2=m(mixA(pal.rock[1],[0,0,0],.2)),LI=m(pal.line),RA=m(pal.rail),wob=8*rnd(i,31);
      for(let y=Y0;y<ya;y++){const t=(y-yb)/(ya-yb),k=(B.k+(A.k-B.k)*t)*lowS,x0=(B.x+(A.x-B.x)*t)*lowS,X=v=>Math.round(x0+v*k);
        ax.fillStyle=SEA;ax.fillRect(-20,y,LW+40,1);let a=X(L-96-wob);ax.fillStyle=FO;ax.fillRect(a,y,LW,1);a=X(L-86);ax.fillStyle=SA;ax.fillRect(a,y,LW,1);a=X(L-10);ax.fillStyle=KE;ax.fillRect(a,y,X(R+10)-a,1);a=X(L);ax.fillStyle=RO;ax.fillRect(a,y,X(R)-a,1);
        if(!far&&i&1){ax.fillStyle=LI;for(let q=1;q<4;q++)ax.fillRect(X(L+q*76-2.5),y,Math.max(1,5*k|0),1)}
        a=X(R+10);ax.fillStyle=GR;ax.fillRect(a,y,LW*2,1);a=X(R+110);ax.fillStyle=RK2;ax.fillRect(a,y,LW*2,1);a=X(R+124);ax.fillStyle=RK;ax.fillRect(a,y,LW*3,1);
        const rh=13*k,rw=Math.max(1,3*k|0);ax.fillStyle=RA;if(r[j].a<2400)for(const s of[L-13,R+13]){ax.fillRect(X(s),y-rh|0,rw,Math.max(1,6*k|0));if(t>.75&&(i&1)===0&&!far)ax.fillRect(X(s),y-rh|0,rw,rh|0)}}}
    while(n<things.length&&things[n].a>=Math.max(r[j].a,NEAR)){if(things[n].a>-(cam.D-64))things[n].f();n++}}
  while(n<things.length){if(things[n].a>-(cam.D-64))things[n].f();n++}
  ax.fillStyle=C7(mixA(pal.fog,[1,1,1],.6));for(const q of streaks()){const p=S(q.x,q.a+q.len/2,q.h),t=S(q.x,q.a-q.len/2,q.h),n=Math.max(1,Math.abs(t[1]-p[1])*lowS|0);for(let i=0;i<n;i++)ax.fillRect((p[0]+(t[0]-p[0])*i/n)*lowS|0,p[1]*lowS+i|0,1,1)}
  ax.setTransform(1,0,0,1,0,0);if(g.rush>0&&look!=='fire')rushLines()}
// Your car pivots at its back wheels when you steer, so the nose swings out like OutRunners and the back stays put. Looks only: what it hits is unchanged.
function car2(c){if(NL&&c.type==='player')return carNew(c);const nose=c.type==='player'&&!c.husk?Math.sin(Math.round(c.rot/.14)*.14)*20:0,a=PY-c.y,p=S(c.x+nose,a,c.up),n=pal.night;if(c.up>-3)ghostAt('shade',c.x+nose+4,a-4,c.w*1.18,c.h*1.15);
  if(n>.6&&!c.husk&&a<1100&&!(a<-20&&Math.abs(c.x-g.p.x)<60))ghostAt('beam',c.x+nose*3.5,a+c.h/2+55,c.w*1.7,110);
  const thin=c.husk&&c.type!=='player'&&clear_==='glass'&&c.up>18;if(thin)ax.globalAlpha=.4;let s=sprite(c.type,c.rot,c.roll,a,c.flash,c.husk,c.spin),q=stamp(s,p[0],p[1],p[2]);ax.globalAlpha=1;if(!q)return;
  // The slot machine is stamped on top. It rattles, and slides across the back seat as you turn.
  if(c.type==='player'){const m=S(c.x+nose+slide.x*Math.cos(c.rot),a,c.up),hop=g.over?0:g.rush>0?Math.floor(perf*16)%2:Math.sin(g.dist/38)>.55?1:0;s=sprite(slide.x<-2?'slotL':slide.x>2?'slotR':'slotM',c.rot,c.roll,a,c.flash==='gold'?'gold':'',c.husk);q=stamp(s,m[0],m[1]-hop/lowS,m[2]);if(!q)return}
  if(s.bulbs){const[x,y,z]=q;s.bulbs.forEach(([X,Y],i)=>{const on=g.rush>0?Math.floor(perf*10+i)%2:i+.5<U.uBulb.value;ax.fillStyle=on?'#ffff92':'#6d4900';const b=Math.max(2,Math.round(2.7*p[2]*lowS));ax.fillRect(x+X*z-b/2|0,y+Y*z-b/2|0,b,b)});const[A,B]=s.reel;const z1=Math.max(1,Math.round(39*p[2]*lowS/28)),slope=(B[1]-A[1])/(B[0]-A[0]||1),mx=x+(A[0]+B[0])/2*z,my=y+(A[1]+B[1])/2*z;
    // Whole pixels only, so the symbols stay sharp. Each reel steps up or down as one piece to follow the tilt, which keeps its symbol intact.
    const wide=Math.min(28*z1,Math.round((B[0]-A[0])*z));for(let i=0;i<wide;i++){const u=Math.floor(i/wide*28);ax.drawImage(rc,u,0,1,13,Math.round(mx-wide/2)+i,Math.round(my-6.5*z1+((Math.min(2,Math.floor(u/9))-1)*wide/3)*slope),1,13*z1)}}
  if((c.type==='cop'||c.type==='fbi')&&!c.husk&&a<1300){const b=perf*3%1>.5,o=S(c.x+(b?-8:8),a,c.type==='fbi'?28:34),r=(n>.5?44:30)*o[2]*lowS|0;ghostBox(b?'red':'blue',o[0]*lowS,o[1]*lowS-r/2|0,r,r)}}

// ---- Rush. The back wheels leave burning tracks that follow your steering and spread out behind. No fire at the front: the owner did not like it.
const FIRE=['#ff4a1c','#ff9a1f','#ffe14d','#fffbe0'];
let trail=[],yawNow=0;
// Where the car was when it passed a point on the road, so the tracks bend as you steer.
function wasAt(d){for(let i=trail.length-1;i>0;i--){const p=trail[i-1],q=trail[i];if(p.d<=d)return q.d>p.d?p.x+(q.x-p.x)*clamp((d-p.d)/(q.d-p.d),0,1):q.x}return null}
function tracks(){const fl=Math.floor(perf*18),end=-(cam.D-64),rot=yawNow,sn=Math.sin(rot),cs=Math.cos(rot),nose=sn*20;
  // Each track starts at its own tyre, wherever the turn has put it, then eases into the line the car really drove.
  const tyre=[-1,1].map(s=>({s,x:nose-sn*31+s*16*WIDE*(NL?carW*1.13:1)*cs-s*15*WIDE,a:-31*cs-s*16*WIDE*sn-7}));
  // The car is a flat picture, so near the road's edge its tyres are not quite where the road says. Nudge each flame's start to match.
  const mid=S(g.p.x+nose,0,0);for(const t of tyre){const q=S(g.p.x+t.s*15*WIDE+t.x,t.a,0);t.fix=mid[0]+(t.s*15*WIDE+t.x-nose)*q[2]-q[0]}
  for(let n=0;n<4;n++)for(let a=end;a<-8;a+=3){const x=wasAt(g.dist+Math.min(0,a+36));if(x===null)continue;const u=clamp((a+36)/(end+36),0,1),i=Math.floor((g.dist+a)/3);for(const{s,x:ox,a:top,fix}of tyre){if(a>top)continue;const ease=clamp(1-(top-a)/60,0,1),X=x+s*15*WIDE+ox*ease,w=(19-n*4.6)*(.75+u*.65)*(.75+.5*rnd(i,fl+s)),h=(30-n*7)*(.3+u*.6)*(.4+.9*rnd(i*3+s,fl+n)),b=S(X,a,0),t=S(X,a,h);ax.fillStyle=FIRE[n];ax.fillRect((b[0]+fix*ease-w*b[2]/2)*lowS|0,t[1]*lowS|0,Math.max(1,w*b[2]*lowS|0),Math.max(1,(b[1]-t[1])*lowS|0))}}}
// Anime rush lines: spikes that point in from the edges of the screen and leave the road ahead clear.
function spike(x0,y0,x1,y1,w,col){ax.fillStyle=col;const dx=x1-x0,dy=y1-y0,L_=Math.hypot(dx,dy),n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))),flat=Math.abs(dx)>Math.abs(dy);for(let i=0;i<n;i++){const u=i/n,z=Math.max(1,Math.round(w*(1-u)));if(flat)ax.fillRect(x0+dx*u|0,y0+dy*u-z/2|0,1,z);else ax.fillRect(x0+dx*u-z/2|0,y0+dy*u|0,z,1)}}
function rushLines(){const f=Math.floor(perf*14),X=LW/2,Y=(cam.hor+cam.h*.7)*lowS,far=Math.hypot(LW,LH)*.62;for(let i=0;i<46;i++){const an=(i+rnd(i,f))*6.2832/46,c=Math.cos(an),s=Math.sin(an),hole=.98+.34*rnd(i,f+9),x1=X+c*LW*.43*hole,y1=Y+s*LH*.40*hole;if(rnd(i,f+3)<.25||x1<0||x1>LW)continue;spike(X+c*far,Y+s*far,x1,y1,(8+rnd(i,f+5)*15)*(LW/240),i%4?'#ffffff':i%8?'#ffe14d':'#8fe9ff')}}
