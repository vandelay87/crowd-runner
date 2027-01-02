// PROTOTYPE. What all three styles share: the camera, the colours for each time of day, the sky, and what stands beside the road.
const mixA=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),css=c=>`rgb(${c.map(v=>Math.max(0,Math.min(255,v*255|0))).join()})`;
const PHASES=[
 {top:'#1668d8',mid:'#4fb4f2',low:'#d8f4ff',fog:'#bfe6f5',sun:'#fff4d6',up:'#9fb4d0',down:'#7d7a70',cloud:'#ffffff',cloud2:'#a9d6f2',far:'#5b9fc4',
  road:['#6a6e7e','#646878'],line:'#ffffff',kerb:['#f4f4f6','#e63946'],rail:'#f2f5fa',sand:'#f3d898',cliff:'#c98f5c',sea:['#1493c8','#1fa6d8'],foam:'#e8fbff',grass:['#56b548','#4caa42'],rock:['#cf9160','#bb7d4e'],night:0,dir:[-.45,.8,.35]},
 {top:'#2b1a66',mid:'#d9417c',low:'#ffb657',fog:'#f59a68',sun:'#ffb070',up:'#8f5f92',down:'#6a3a58',cloud:'#ff8d7a',cloud2:'#8f2f78',far:'#6a2a68',
  road:['#614868','#56446a'],line:'#ffe2b8',kerb:['#ffd9b0','#d12f55'],rail:'#ffc9a0',sand:'#e0985f',cliff:'#a4563f',sea:['#a8406f','#e0705c'],foam:'#ffd08a',grass:['#7d6a3a','#705d36'],rock:['#b3593f','#964836'],night:.35,dir:[-.75,.42,-.25]},
 {top:'#05061c',mid:'#1b1150',low:'#7a2290',fog:'#3a1a66',sun:'#7f9cff',up:'#5b5f9e',down:'#4a2a6a',cloud:'#3b1f78',cloud2:'#1a1048',far:'#120a34',
  road:['#232040','#1e1b39'],line:'#c9d2ff',kerb:['#ff3ea5','#3a2468'],rail:'#2ee6ff',sand:'#4a3c78',cliff:'#2c2058',sea:['#0d1a55','#14277a'],foam:'#7f5bff',grass:['#1c3a56','#18324c'],rock:['#3a2a6c','#2d2058'],night:1,dir:[.3,.85,.3]}
].map(p=>{const o={};for(const k in p){const v=p[k];o[k]=typeof v==='string'?rgb(v):Array.isArray(v)&&typeof v[0]==='string'?v.map(rgb):v}return o});
function palette(t){const i=Math.min(1,Math.floor(t)),u=t-i,a=PHASES[i],b=PHASES[i+1],o={};for(const k in a){const x=a[k],y=b[k];o[k]=typeof x==='number'?x+(y-x)*u:Array.isArray(x[0])?x.map((v,j)=>mixA(v,y[j],u)):mixA(x,y,u)}return o}
let upNow=0; // how high your car is right now
// Rough desert colours, only so that the canyon makes sense. The real desert belongs to issue #31.
[{sea:['#e8b878','#e2b070'],foam:'#c98f58',sand:'#e6b478',grass:['#e2b070','#dba868'],rock:['#c8693f','#a9522f']},{sea:['#b8604a','#b05a46'],foam:'#8a3f3c',sand:'#b8604a',grass:['#b05a46','#a85442'],rock:['#9c3f3a','#7d3032']},{sea:['#2f2858','#2b2452'],foam:'#4a3c78',sand:'#332b5e',grass:['#2b2452','#28214c'],rock:['#4a2f6c','#382358']}].forEach((d,i)=>{for(const k in d)PHASES[i][k]=Array.isArray(d[k])?d[k].map(rgb):rgb(d[k])});
let pal=palette(0),tod=0;
// The camera, chosen by the owner after trying five heights from 314 down to 155. LIFT moves the car and the horizon up together,
// to leave room for a thumb: it costs sky, never road.
const CAMH=180,LIFT=140;
let VW=360,VH=640,cam={h:314,D:260,f:273,hor:170},camx=180,b0=0,b1=0,e0=0,e1=0;
// Hills flatten out around a canyon, so that it is never hidden behind a crest.
const flat=s=>{const c=g.canyon;if(!c)return 1;const sm=u=>{u=clamp(u,0,1);return u*u*(3-2*u)},near=Math.min(sm((s-c.d+2700)/1300),sm((c.d+c.len+1250-s)/900));return 1-near*sm((g.t-c.born)/1.2)};
const ramp=s=>{const u=clamp(s/2500,0,1);return u*u*(3-2*u)};
const bend=s=>ramp(s)*(250*Math.sin(s/900)+155*Math.sin(s/530+1)),hill=s=>flat(s)*ramp(s)*(70*Math.sin(s/700)+35*Math.sin(s/410+2));
function aim(g){upNow=g.over?0:elev(g,g.p.x,g.dist,g.p.fly);const u=clamp((road(g)-360)/900,0,1),D=260-85*u,ex=VH-640;cam={h:CAMH+upNow*.5,D,f:D*1.05,hor:480-CAMH*1.05+(314-CAMH)*.22+ex*.45-LIFT};camx=180+(g.p.x-180)*.45;const d=g.dist;
  b0=bend(d);e0=hill(d);b1=(bend(d+1)-bend(d-1))/2;e1=(hill(d+1)-hill(d-1))/2}
// Position in front of the camera for a point `a` ahead of the car, and where that lands on screen.
// Below your car the road runs straight on. Letting it keep bending there made the bottom of the screen curve outwards.
const wx=(x,a)=>x-camx+(a<0?0:bend(g.dist+a)-b0-b1*a),wy=(h,a)=>h+(a<0?0:hill(g.dist+a)-e0-e1*a);
function S(x,a,h=0){const k=cam.f/Math.max(30,cam.D+a);return[VW/2+wx(x,a)*k,cam.hor+(cam.h-wy(h,a))*k,k]}
const P=(x,y,h=0)=>S(x,PY-y,h);
const rnd=(i,n=0)=>{const v=Math.sin(i*127.1+n*311.7)*43758.5453;return v-Math.floor(v)};
// Distances of the rows that make up the ground: every 40 near the car, then wider and wider to the horizon.
function rows(){const out=[],i0=Math.floor(g.dist/40),near=-(cam.D-62);let i=Math.floor((g.dist+near)/40);out.push({a:near,i});for(i++;i*40-g.dist<2200;i++)out.push({a:i*40-g.dist,i});
  let a=i*40-g.dist;for(let n=0;a<14000;n++){out.push({a,i:-1});a*=1.22}return out}
// What stands beside the road, decided only by the distance, so it never changes as you approach.
function scenery(fn){const i1=Math.floor((g.dist+3400)/40);for(let i=i1;i*40-g.dist>-(cam.D-90);i--){const a=i*40-g.dist;if(inGap(g,i*40,70))continue;
    if(i%6===0&&rnd(i)<.7)fn('cactus',L-40-rnd(i,7)*190,a,0,0);if(i%6===3&&rnd(i)<.7)fn('cactus',R+40+rnd(i,7)*50,a,0,0);if(i%17===5)fn('rock',L-330-rnd(i,8)*260,a,0,rnd(i)*6);
    if(i%9===4)fn('lamp',R+22,a,0,Math.PI);if(i%9===0)fn('lamp',L-22,a,0,0);
    if(i%14===7){const r=rnd(i,2);fn('rock',R+165,a,0,r*9)}
    if(i%14===0)fn('rock',R+200+rnd(i,3)*60,a,10,rnd(i,4)*6);
    if(i%37===12)fn('sign',R+62,a,0,0);}}
// The sky, painted once per time of day. s is how many canvas pixels one game unit gets. Pixel styles get bands and dithering.
const SKYW=1400,SKYH=620,HZ=600;
function paintSky(s,pixel){const c=document.createElement('canvas');c.width=SKYW*s;c.height=SKYH*s;const x=c.getContext('2d'),w=c.width,h=c.height,hz=HZ*s,q=pixel?snap:v=>v,n=pal.night;
  const at=u=>u>.4?mixA(pal.mid,pal.top,clamp((u-.4)/.6,0,1)):mixA(pal.low,pal.mid,u/.4);
  if(pixel){const B=16;for(let y=0;y<h;y++){const u=clamp((hz-y)/(430*s),0,1)*B,b=Math.floor(u),f=u-b;x.fillStyle=css(q(at(b/B)));x.fillRect(0,y,w,1);if(f>.5){x.fillStyle=css(q(at((b+1)/B)));for(let k=(y%2)*(f>.75?1:2);k<w;k+=f>.75?2:4)x.fillRect(k,y,1,1)}}}
  else{const G=x.createLinearGradient(0,hz-430*s,0,hz);for(let i=0;i<=10;i++)G.addColorStop(i/10,css(at(1-i/10)));x.fillStyle=G;x.fillRect(0,0,w,h)}
  const cx=w/2,disc=(X,Y,r,c)=>{x.fillStyle=c;if(pixel)for(let y=-r;y<=r;y++){const d=Math.sqrt(r*r-y*y)|0;x.fillRect(X-d|0,Y+y|0,d*2,1)}else{x.beginPath();x.arc(X,Y,r,0,7);x.fill()}};
  const near=t=>clamp(1-Math.abs(tod-t),0,1);
  if(near(2)>0){x.globalAlpha=near(2);for(let i=0;i<170;i++){x.fillStyle=i%5?'#aab4ff':'#fff';const z=pixel?1:(1+rnd(i,9)*1.6)*s*.7;x.fillRect(rnd(i)*w|0,rnd(i,1)*hz*.8|0,z,z)}disc(cx+120*s,hz-215*s,26*s|0,'#f4ecff');disc(cx+131*s,hz-221*s,22*s|0,css(q(at(.52))));x.globalAlpha=1}
  if(near(0)>0){x.globalAlpha=near(0);disc(cx-110*s,hz-235*s,24*s|0,'#fffbe0');x.globalAlpha=1}
  if(near(1)>0){const r=74*s|0,Y=hz-44*s|0;x.globalAlpha=near(1);for(let y=-r;y<=r;y++){const u=(y+r)/(2*r),d=Math.sqrt(r*r-y*y)|0;if(u>.42&&((y+r)%(13*s|0))<(u-.3)*9*s)continue;x.fillStyle=css(q(mixA([1,.93,.45],[1,.25,.5],u)));x.fillRect(cx-d,Y+y,d*2,1)}x.globalAlpha=1}
  for(let i=0;i<15;i++){const X=rnd(i,3)*w,Y=hz-(60+rnd(i,4)*270)*s,z=(16+rnd(i,5)*26)*s;for(const[col,dy]of[[pal.cloud2,z*.22],[pal.cloud,0]]){const k=css(q(col));x.globalAlpha=pixel?1:.8;for(let j=-3;j<=3;j++){const r=z*(1-Math.abs(j)/4.2)*(.55+.45*rnd(i*7+j,6));x.fillStyle=k;if(pixel)x.fillRect(X+j*z*.6-r|0,Y-r*.45+dy|0,r*2|0,r*.8|0);else{x.beginPath();x.ellipse(X+j*z*.62,Y+dy,r,r*.5,0,0,7);x.fill()}}}}x.globalAlpha=1;
  // Far headland on the land side, with a city that lights up at night.
  const far=q(mixA(pal.far,pal.fog,.25));x.fillStyle=css(far);for(let X=0;X<w;X+=pixel?1:2){const u=X/w,H=(u>.53?(u-.53)*150*(1+.3*Math.sin(u*40)+.15*Math.sin(u*97)):0)+(u<.3?12*Math.max(0,Math.sin(u*14)):0);x.fillRect(X,hz-H*s,pixel?1:2,H*s+2)}
  for(let i=0;i<46;i++){const X=(.5+i*.0108)*w|0,H=(12+rnd(i,7)*46)*s|0,W2=(10+rnd(i,8)*9)*s|0;x.fillStyle=css(q(mixA(pal.far,pal.fog,i%2?.1:.4)));x.fillRect(X,hz-H,W2,H+2);if(n>.3)for(let k=0;k<7;k++)if(rnd(i*9+k)<n*.8){x.fillStyle=['#ffd873','#ff6ac1','#6af0ff'][k%3];x.fillRect(X+2+rnd(i*9+k,1)*(W2-4)|0,hz-H+2+rnd(i*9+k,2)*(H-4)|0,Math.max(1,1.6*s|0),Math.max(1,1.6*s|0))}}
  x.fillStyle=css(q(pal.fog));x.fillRect(0,hz,w,h-hz);return c}
// The Mega Drive had 8 steps each of red, green and blue.
const snap=c=>c.map(v=>Math.round(clamp(v,0,1)*7)/7);
