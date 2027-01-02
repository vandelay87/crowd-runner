// PROTOTYPE, THROWAWAY (issue #29). How the canyon, its ramp and arrow, and oncoming headlights are drawn and heard. The rules are in sim.js.
let plumes=[];function canyonReset(){plumes=[]}
const ABYSS=[.09,.04,.14];
// The far wall of the canyon, from the far edge of the road down into the dark. The near ground is drawn over it afterwards.
function canyonWall(B){const k=B.k*lowS,y0=Math.ceil(B.y*lowS),x0=B.x*lowS;for(let y=y0;y<LH+10;y++){const d=(y-y0)/k,f=clamp(d/430,0,1),b=Math.floor((d+5*Math.sin(d*.09))/24),c=d<5?mixA(pal.rock[0],[1,1,1],.35):mixA(pal.rock[b&1],b%5===3?[1,.8,.55]:pal.rock[b&1],.25);ax.fillStyle=C7(mixA(c,ABYSS,f));ax.fillRect(-20,y,LW+40,1)}
  for(let i=-16;i<17;i++){const X=Math.round(x0+(180+i*58+rnd(i,71)*34)*k),w=Math.max(1,(4+rnd(i,72)*12)*k|0),t=rnd(i,73)*60,l=50+rnd(i,74)*190;for(let y=Math.round(y0+t*k);y<Math.min(LH+10,y0+(t+l)*k);y++){const f=clamp((y-y0)/k/430,0,1);ax.fillStyle=C7(mixA(mixA(pal.rock[1],[0,0,0],.35),ABYSS,f));ax.fillRect(X,y,w,1)}}}
const flatQuad=(pts,c)=>fillQuad(pts.map(([x,a,h])=>{const s=S(x,a,h);return[s[0]*lowS,s[1]*lowS]}),c);
function canyonThings(things){const c=g.canyon;if(!c)return;const e=c.d-g.dist;
  // The ramp, in four strips so that the road is drawn in the right order around it. Each has a chevron pointing up it.
  for(let i=0;i<4;i++){const a=e-CY.up+i*40,b=a+40,h=i*CY.h/4,t=h+CY.h/4,l=c.x-c.w/2,r=c.x+c.w/2;if(b<-(cam.D-70)||a>2200)continue;things.push({a,pool:1,f:()=>{for(const x of[l,r])flatQuad([[x-1.5,a,0],[x+1.5,a,h],[x+1.5,b,t],[x-1.5,b,0]],'#7a4a12');flatQuad([[l,a,h],[r,a,h],[r,b,t],[l,b,t]],i%2?'#ffc53d':'#ffd34d');const H=u=>h+(t-h)*u,m=c.w*.33;for(const s of[-1,1])flatQuad([[c.x+s*m,a+2,H(.05)],[c.x+s*m,a+18,H(.45)],[c.x,a+38,H(.95)],[c.x,a+22,H(.55)]],'#2a1430');for(const[x,y]of[[l,l+5],[r-5,r]])flatQuad([[x,a,h],[y,a,h],[y,b,t],[x,b,t]],i%2?'#ffffff':'#e63946')}})}
  // The gold bridge: bars of gold appear under you as you go and drop away behind.
  if(g.p.fly?.bridge||g.rush>0&&g.o.cross==='bridge'&&!onRamp(c,g.p.x)&&e<260&&e>0)for(let i=c.i0;i<c.i1;i++){const a=i*40-g.dist;if(a>230||a<-(cam.D-70))continue;const x=a<0?wasAt(g.dist+a)??g.p.x:g.p.x,h=a<-50?-(((a+50)/10)**2):a>120?-(a-120)*.5:0;things.push({a,pool:1,f:()=>{flatQuad([[x-44,a+2,h-9],[x+44,a+2,h-9],[x+44,a+2,h],[x-44,a+2,h]],'#9a5f10');flatQuad([[x-44,a+2,h],[x+44,a+2,h],[x+44,a+37,h],[x-44,a+37,h]],'#ffc53d');flatQuad([[x-38,a+22,h],[x+38,a+22,h],[x+38,a+33,h],[x-38,a+33,h]],(i+Math.floor(perf*12))%4?'#ffe98a':'#ffffff')}})}}
// Oncoming headlights: steady at night, and flashing hard whenever you are in their way.
function headlights(c,a){const w=c.h>100?17:12,hi=c.h>100?15:13,on=c.beam&&Math.floor(perf*14)%2,n=pal.night;for(const s of[-1,1]){const p=S(c.x+s*w*WIDE,a-c.h/2,hi),z=Math.max(on?15:3,(on?44:n>.5?14:7)*p[2])*lowS*(c.beam&&!on?.5:1)|0,X=p[0]*lowS|0,Y=p[1]*lowS|0;if(on||n>.5)ghostBox('beam',X,Y-z|0,z*2,Math.max(2,z*2));ax.fillStyle=on?'#ffffff':'#ffe696';const q=Math.max(1,z*.5|0);ax.fillRect(X-q,Y-(q>>1),q*2,Math.max(1,q));if(on){ax.fillRect(X-z,Y,z*2,1);ax.fillRect(X,Y-z,1,z*2)}}}
// A car that falls in is heard first, then seen as a puff of fire rising from the depths.
const plume=(x,d,t=.45)=>plumes.push({x,d,t});
function canyonStep(dt){for(const q of plumes){q.t-=dt;if(q.t<=0){const y=PY-(q.d-g.dist);if(y<PY+60){boom(q.x,y,1.5,-70);boom(q.x+18,y-10,1,-20,.1);for(let i=0;i<5;i++)wisp(q.x+(Math.random()-.5)*60,y,-20,10,'grey',1,(Math.random()-.5)*50,90)}noise(.6,.6,500);tone(80,28,.5,.4,'sine');shake=Math.max(shake,9)}}plumes=plumes.filter(q=>q.t>0);
  const p=g.p;if(p.fly&&!g.over&&g.rush>0&&!p.fly.bridge){for(const s of[-1,1])if(Math.random()<dt*90){puff(p.x+s*17,p.y+40,Math.max(2,upNow-6),3+Math.random()*4,.32);Object.assign(smoke.at(-1),{vx:0,vy:260,vh:-40})}}
  if(p.fly?.bridge&&Math.random()<dt*50)parts.push({x:p.x+(Math.random()-.5)*80,y:p.y+20,h:6,vh:60+Math.random()*80,vx:(Math.random()-.5)*120,vy:60,t:.5,r:3,c:GOLD[Math.random()*3|0]})}
function canyonEvent(e){const fallS=()=>tone(1100,140,.75,.09,'triangle');
  if(e.e==='arrow'){tone(880,880,.09,.1);setTimeout(()=>tone(1170,1170,.12,.1),110);return true}
  if(e.e==='horn'){tone(415,400,.32,.07,'sawtooth');tone(523,505,.32,.06,'sawtooth');return true}
  if(e.e==='jump'){if(!e.on&&g.p.fly.bridge){[0,4,7,12].forEach((k,i)=>note(784*2**(k/12),i*.06,.16,.07))}else{tone(180,620,.5,.12,'sawtooth');if(e.rush){shake=Math.max(shake,12);noise(.5,.5,2600)}}bob.v-=40;return true}
  if(e.e==='land'){shake=Math.max(shake,13);bob.v+=70;noise(.55,.22,700);tone(110,38,.2,.35,'sine');navigator.vibrate?.(30);for(let i=0;i<14;i++)wisp(e.x+(Math.random()-.5)*70,e.y+30+Math.random()*10,4,4+Math.random()*7,'white',.4+Math.random()*.25,(Math.random()-.5)*190,28);return true}
  if(e.e==='end'&&e.why.includes('CANYON')){fallS();slow=.25;plume(g.p.x,g.dist+430,.95);return true}
  if((e.e==='wreck'||e.e==='boom')&&e.fell){const c=g.canyon;plume(e.x,c.d+c.len*.72);fallS();if(e.e==='wreck'){freeze=.07;slow=.35;shake=Math.max(shake,8);say(e.x,e.y-24,e.n>1?['','','DOUBLE','TRIPLE','QUAD'][e.n]||'PILE-UP '+e.n:e.how,'#ff7ae0',20);say(e.x,e.y+6,'+'+e.pts,'#ffffff',20);navigator.vibrate?.(50)}return true}
  return false}
// The arrows: a big one over the ramp, and one beside your car until you are lined up. You never have to look away from the road.
function hudPoly(pts,c){hud.beginPath();for(const[x,y]of pts)hud.lineTo(Math.round(x*hs),Math.round(y*hs));hud.closePath();hud.lineJoin='miter';hud.lineWidth=Math.max(2,5*hs);hud.strokeStyle='#120a1e';hud.stroke();hud.fillStyle=c;hud.fill()}
function canyonHud(){const c=g.canyon;if(!c?.arrow||g.over||g.dist>c.d||demo&&g.t<1)return;const fl=Math.floor(perf*9)%2,lined=onRamp(c,g.p.x),col=lined?(fl?'#7dff8a':'#ffffff'):fl?'#ffd34d':'#ffffff',a=Math.max(-20,c.d-g.dist-70),t=S(c.x,a,CY.h+34),z=clamp(t[2]*46,15,40),x=t[0],y=t[1]-z*1.2+(fl?0:-3);
  hudPoly([[x-z*.38,y-z*1.3],[x+z*.38,y-z*1.3],[x+z*.38,y-z*.3],[x+z*.9,y-z*.3],[x,y+z*.75],[x-z*.9,y-z*.3],[x-z*.38,y-z*.3]],col);
  if(!lined){const s=c.x<g.p.x?-1:1,q=S(g.p.x,0,34);for(let i=0;i<2;i++){const X=q[0]+s*(54+i*24),Y=q[1],w=(Math.floor(perf*9)+i)%2?'#ffd34d':'#ffffff';hudPoly([[X-s*8,Y-17],[X+s*3,Y-17],[X+s*16,Y],[X+s*3,Y+17],[X-s*8,Y+17],[X+s*5,Y]],w)}}}
// Sets up one thing to watch. The steering is done for you; then the car is yours.
function canyonStage(k,add){if(!/^[co]-/.test(k))return false;g.nextC=g.nextO=1e9;g.quiet=6;peds=[];nextPed=1e9;const V=road(g),p=g.p;tx=180;
  if(k[0]==='c'){const x={'c-jump':236,'c-rush':250,'c-slam':200,'c-both':200,'c-miss':250}[k];makeCanyon(g,V*(k==='c-rush'?2.5:2.3),x);const c=g.canyon;if(k==='c-rush'){p.x=tx=100;startRush()}if(k==='c-miss'){g.o.safe=false;p.x=tx=95}
    if(k==='c-slam'||k==='c-both'){p.x=tx=170;const r=add(232,PY,0);r.side=1;r.tm=99}
    script={t:0,fn:()=>{const eta=(c.d-g.dist)/road(g);if(k==='c-jump'&&eta<1.2)tx=c.x;if((k==='c-slam'||k==='c-both')&&eta<1.9)tx=c.x-30;if(k==='c-slam'&&eta<.42&&eta>.2)tx=p.x+90;else if(k==='c-slam'&&eta<=.2)tx=clamp(p.x,c.x-50,c.x+50);return g.dist<c.d+c.len+200}};return true}
  const on=(x,y,hue=0)=>g.cars.push({kind:'car',on:1,x,y,vx:0,vy:V*ON.v,w:36*WIDE,h:58,stun:0,hue});
  if(k==='o-path'){p.x=tx=142;on(142,PY-2300);script={t:0,fn:t=>{if(t>1.72)tx=225;return t<2.6}}}
  if(k==='o-side'){p.x=tx=240;on(66,PY-2300,1);on(142,PY-2800,2);script={t:0,fn:t=>t<3}}
  if(k==='o-slam'){p.x=tx=220;add(152,PY,0).tm=99;on(84,PY-1270,2);script={t:0,fn:t=>{if(t>.92&&t<1.06)tx=p.x-95;else if(t>=1.06)tx=230;return t<2.4}}}
  return true}
