// PROTOTYPE, THROWAWAY. The pedestrians as 3D models, lit and seen from the same angle as everything else. Loaded after bake.js.
let people='model';
const TUBE=(b,c,r,...p)=>{for(let i=0;i<p.length-1;i++)for(let k=0;k<=5;k++){const u=k/5,a=p[i],z=p[i+1];b.ball(...a.map((v,n)=>v+(z[n]-v)*u),r,r,r,c,0,6,8)}};
// He faces you (+z). His head is large and tipped back, so the face still shows from a camera above him.
function touristModel(b,pose){const SK='#dd9468',up=pose!=='calm',air=pose==='air',B=pose==='panicB'?1:0;b.turn(-.12,0,up&&!air?(B?.09:-.09):0,0,0,0,b=>{
  for(const s of[-1,1]){const w=air?6:up?(s>0)===!!B?5:1:0,lift=up&&!air&&(s>0)===!!B?5:0;TUBE(b,SK,2.7,[s*4.6,15,0],[s*(5+w),7+lift,air?4:lift*.6]);TUBE(b,'#ffffff',2.9,[s*(5+w),6+lift,air?4:lift*.6],[s*(5.2+w),3+lift,air?5:lift*.6]);b.ball(s*(5.4+w),1.8+lift,2.5+(air?4:lift*.6),3,1.8,4.6,'#8a5c34')
    b.ball(s*4.6,15.5,0,5.2,5.4,5.6,'#b08a42');
    if(up)TUBE(b,SK,2.5,[s*9,31,0],[s*15,36+(s>0===!!B?3:0),2],[s*14,47+(s>0===!!B?4:0),3]);else TUBE(b,SK,2.5,[s*9,30,0],[s*13.5,27,5],[s*6,37,11]);b.ball(s*8.6,30.5,0,4.4,4,4.4,'#2f9be0')}
  // Loud shirt over a big belly.
  b.ball(0,24.5,1,10.6,10.4,9.6,(x,y,z)=>rnd(Math.round(Math.atan2(x,z)*3.2)+Math.round(y*3.4)*9,8)<.3?'#ffe14d':'#2f9be0');
  b.turn(up?-.5:-.3,0,0,0,41,0,b=>{const r=9;b.ball(0,0,0,r,r*.96,r,(x,y,z)=>z<-.1&&y<.3?'#8a5230':'#ee8460');for(const s of[-1,1])b.ball(s*r,-.5,0,1.8,2.4,1.6,SK);
    b.ball(0,-1.2,r*.98,2,1.8,1.8,'#e8402c');
    for(const s of[-1,1]){b.ball(s*3.5,2.2,r*.84,up?3.1:2.3,up?3.5:2.4,1.8,'#ffffff',1).ball(s*3.3,2.2,r*1.02,1.3,1.5,1.1,'#15101f')}
    if(up)b.ball(0,-5,r*.8,3.1,2.9,2,'#6a1008');
    // Straw hat, pushed well back.
    b.turn(-.35,0,0,0,5.6,-1.5,b=>b.ball(0,0,0,13,1.5,12.4,'#ecd594').ball(0,3.4,-.5,7.6,6,7.4,(x,y)=>y<-.05||y<.22?'#e8202f':'#ecd594'))});
  const cam=(x,y,z)=>{b.box(x-5.5,x+5.5,y-3.6,y+3.6,z-2,z+2,'#2a2f3d').box(x-4.5,x-1,y+3.6,y+5,z-1.5,z+1.5,'#2a2f3d').ball(x,y,z+2.2,2.7,2.7,1.8,'#9fe0ff')};
  if(up){cam(0,26,12);TUBE(b,'#15101f',.6,[-4,35,5],[-4,29,11]);TUBE(b,'#15101f',.6,[4,35,5],[4,29,11])}else cam(0,40,12.5)})}
// The old lady: tiny, in her best dress, with a bun, big glasses, a flag and a handbag.
const ring=(y,r,n=16)=>[...Array(n+1)].map((_,i)=>{const a=i/n*6.2832;return[Math.cos(a)*r,y,Math.sin(a)*r]});
function ladyModel(b,pose){const SK='#e0a07c',up=pose!=='calm',air=pose==='air',B=pose==='panicB'||pose==='calmB'?1:0;b.turn(-.12,0,up&&!air?(B?.1:-.1):0,0,0,0,b=>{
  for(const s of[-1,1]){const w=air?5:0,l=up&&!air&&(s>0)===!!B?5:0;TUBE(b,'#d8b8a0',2,[s*4,12,0],[s*(4+w),3+l,l*.5]);b.ball(s*(4+w),1.8+l,2+l*.5,2.6,1.8,4,'#4a2058')}
  b.skin([ring(7,11.5),ring(10,11),ring(10.1,10.9),ring(18,8),ring(25,5.5)],i=>i===0?'#ffffff':'#8d3cb0').ball(0,26,0,7.4,7.6,6.4,'#ef7fb8').ball(0,31.5,2.5,4.6,1.8,4,'#ffffff');
  const hi=up||pose==='calmB',R=[13,hi?42:34,4],L=up?[-13,44-(B?4:0),3]:[-11,20,5];TUBE(b,'#ef7fb8',2.5,[7,29,0],[12,hi?34:28,2]);TUBE(b,SK,2.2,[12,hi?34:28,2],R);TUBE(b,'#ef7fb8',2.5,[-7,29,0],[-12,up?35:25,2]);TUBE(b,SK,2.2,[-12,up?35:25,2],L);
  const[fx,fy,fz]=R;TUBE(b,'#8a5c34',.9,[fx,fy-5,fz],[fx,fy+8,fz],[fx,fy+17,fz]);b.turn(0,0,B?.25:-.15,fx,fy+12,fz,b=>b.box(0,13,-1,7,-.7,.7,'#ffe14d',[0,0,0]));
  if(!air)b.turn(0,0,up?.5:0,L[0],L[1]-5,L[2]+1,b=>b.box(-5,5,-4,3.4,-2.4,2.4,'#b5451c',[.8,0,0]).box(-1,1,-.5,1.5,2.3,3,'#ffd34d'));
  b.turn(up?-.5:-.32,0,0,0,40,0,b=>{const r=8;b.ball(0,0,0,r,r*.95,r,(x,y,z)=>z<.15||y>.5?'#cfcfe6':SK).ball(0,1.6,-1.2,r*1.1,r*.95,r*1.04,(x,y,z)=>z<.45?'#cfcfe6':'#dcdcf0').ball(0,10.4,-3,4.8,4.4,4.8,'#dcdcf0').ball(0,-1.5,r*.95,1.6,1.5,1.5,'#d98060');
    for(const s of[-1,1])b.ball(s*3.5,1,r*.93,3.5,3.5,1.3,'#15101f').ball(s*3.5,1,r*1.04,2.6,2.6,1.3,'#ffffff',1).ball(s*3.2,.9,r*1.2,1.1,1.2,.8,'#15101f');
    b.ball(0,-4.9,r*.84,up?2.7:2.3,up?2.5:1,1.6,up?'#6a1008':'#d0254a')})})}
// The ice cream seller. When he is hit he ends up wearing his stock.
function sellerModel(b,pose){const SK='#dd9468',up=pose!=='calm',air=pose==='air',B=pose==='panicB'?1:0,PK='#ff8cc8',CR='#fff3dc';b.turn(-.12,0,up&&!air?(B?.09:-.09):0,0,0,0,b=>{
  for(const s of[-1,1]){const w=air?6:0,l=up&&!air&&(s>0)===!!B?5:0;TUBE(b,'#35458c',3,[s*4.2,16,0],[s*(4.6+w),4+l,l*.5]);b.ball(s*(4.8+w),1.9+l,2.4+l*.5,3,1.9,4.6,'#15101f')}
  b.ball(0,24,0,9,11.5,8,(x,y,z)=>Math.floor(Math.atan2(x,z)*4.2+.5)%2?'#ff6fae':'#ffffff').ball(0,31.5,5.5,4.5,1.8,2,'#e8202f');
  const arm=(s,...p)=>{TUBE(b,'#ffffff',2.7,[s*8,30,0],...p.slice(0,-1));TUBE(b,'#ffffff',2.5,p.at(-2),p.at(-1));b.ball(...p.at(-1),2.8,2.8,2.8,SK)};
  if(up)for(const s of[-1,1])arm(s,[s*14,35+(s>0===!!B?3:0),2],[s*13.5,46+(s>0===!!B?4:0),3]);else{arm(-1,[-12,25,2],[-11,18,5]);arm(1,[13,27,5],[14,35,8]);b.skin([ring(35,.6,10),ring(43,3.4,10)].map(r=>r.map(([x,y,z])=>[x+14,y,z+8])),'#c98a3c').ball(14,45.5,8,4.2,4.2,4.2,PK)}
  b.turn(up?-.5:-.3,0,0,0,41,0,b=>{const r=8.6;b.ball(0,0,0,r,r*.98,r,(x,y,z)=>z<-.05&&y<.5?'#3a2218':SK).ball(0,-1,r*.98,1.9,1.7,1.7,'#e07a58');
    for(const s of[-1,1]){b.ball(s*3.4,2,r*.85,up?3:2.2,up?3.4:2.3,1.7,'#ffffff',1).ball(s*3.2,2,r*1.03,1.2,1.4,1,'#15101f').ball(s*3,-3.4,r*.92,3.3,1.5,1.5,'#3a2218')}if(up)b.ball(0,-6,r*.72,2.6,2.2,1.8,'#6a1008');
    if(air){for(const[x,y,z,q,c]of[[0,8,-1,8.6,PK],[-7,4,3,4.2,CR],[7,5,2,4.4,CR],[3,8,6,4,CR],[-4,-8,7,3.4,PK]])b.ball(x,y,z,q,q*.85,q,c);b.skin([ring(12,6.4,12),ring(27,.5,12)],(i,j)=>j%2?'#c98a3c':'#b0742c')}
    else b.turn(-.15,0,0,0,7,-.5,b=>b.box(-6.5,6.5,0,7,-7,6,'#ffffff',[-.8,0,0]).box(-6.8,6.8,0,2.4,-7.2,6.3,'#ff3ea5'))});
  if(air)for(const[x,y,z,q,c]of[[-6,29,6,5,CR],[5,24,7,5.6,PK],[-2,18,7,4,CR],[9,33,1,3.6,PK]])b.ball(x,y,z,q,q,q*.8,c)})}
function cartModel(b){for(const s of[-1,1])b.wheel(s*12,6,10,6,2.6,'#23232c','#ffffff').wheel(s*12,6,-10,6,2.6,'#23232c','#ffffff');b.box(-18,18,7,25,-13,13,'#f6ead0',[0,0,0]).box(-18.6,18.6,22,26,-13.6,13.6,'#39b6d8').box(-1,1,26,58,-1,1,'#c9d2dc');
  b.skin([ring(15,2.2,10),ring(9.5,.4,10)].map(r=>r.map(([x,y,z])=>[x,y,13.4+z*.3])),'#c98a3c').ball(0,17,13.4,3.8,3.8,1.6,'#ff8cc8').ball(-9,27,2,4,3,4,'#ff8cc8').ball(9,27,2,4,3,4,'#fff3dc');
  b.skin([ring(50,25),ring(56,15),ring(60,.5)],(i,j)=>(j>>1)%2?'#ffffff':'#ff3ea5')}
const PEOPLE={tourist:touristModel,lady:ladyModel,seller:sellerModel};
{const add=(k,fn)=>{MODELS[k]=mk(fn);SMOOTH.add(k)};add('ped_cart',cartModel);
for(const k in PEOPLE){const M_=PEOPLE[k];for(const p of['calm','panicA','panicB',...k==='lady'?['calmB']:[]])add(`ped_${k}_${p}`,b=>M_(b,p));
// Head over heels, in eight steps, and flat on their back.
for(let i=0;i<8;i++)add(`ped_${k}_air${i}`,b=>b.turn(0,0,.45,0,0,0,b=>b.turn(-i*Math.PI/4,0,0,0,0,0,b=>b.turn(0,0,0,0,-27,0,b=>M_(b,'air')))));add(`ped_${k}_down`,b=>b.turn(0,.5,0,0,0,0,b=>b.turn(-1.35,0,0,0,10,16,b=>M_(b,'air'))))}}
const flashPic=()=>pix('camflash',26,26,x=>{const q=[];for(let i=0;i<16;i++){const a=i/16*6.2832,r=i%2?4.5:12;q.push(13+Math.cos(a)*r,13+Math.sin(a)*r)}poly(x,'#ffffff',...q)},'#ffe9a0');
function drawModelPed(q){const a=q.d-g.dist;if(a>2400)return;const N=`ped_${q.k}_`,put=(t,h,rot,x=q.x,A=a)=>{const p=S(x,A,h);stamp(sprite(t,rot,0,A,''),p[0],p[1],p[2])},low=clamp(1-q.h/160,.35,1),still_=q.st==='calm'||q.st==='panic';
  if(q.k==='seller'&&still_){const x=q.x+q.side*42;ghostAt('soft',x+4,a+6,52,40);put('ped_cart',0,q.side*.25,x,a+6)}
  ghostAt('soft',q.x+3,a,30*low,24*low);
  if(q.st==='calm'){put(N+(q.k==='lady'&&Math.floor(q.t*4)%2?'calmB':'calm'),0,q.side*.25);if(q.k==='tourist'&&Math.floor(q.t*1.4)%3===1&&q.t*1.4%1<.45)blit(flashPic(),q.x+5,a-8,44,1.2);return}
  if(q.st==='panic')return put(N+(Math.floor(q.t*8)%2?'panicA':'panicB'),Math.abs(Math.sin(q.t*12.5))*8,q.side*.25);
  if(q.st==='hit')return put(N+'air'+Math.floor(q.t*12)%8,q.h+27,0);
  put(N+'down',0,0);blit(starPic(Math.floor(q.t*9)%8),q.x,a,30,1.4)}
