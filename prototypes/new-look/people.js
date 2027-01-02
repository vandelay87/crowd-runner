// PROTOTYPE, THROWAWAY. The tourist as a 3D model, lit and seen from the same angle as everything else. Loaded after bake.js.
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
{const add=(k,fn)=>{MODELS[k]=mk(fn);SMOOTH.add(k)};for(const p of['calm','panicA','panicB'])add('ped_'+p,b=>touristModel(b,p));
// Head over heels, in eight steps, and flat on his back.
for(let i=0;i<8;i++)add('ped_air'+i,b=>b.turn(0,0,.45,0,0,0,b=>b.turn(-i*Math.PI/4,0,0,0,0,0,b=>b.turn(0,0,0,0,-27,0,b=>touristModel(b,'air')))));add('ped_down',b=>b.turn(0,.5,0,0,0,0,b=>b.turn(-1.35,0,0,0,10,16,b=>touristModel(b,'air'))))}
const flashPic=()=>pix('camflash',26,26,x=>{const q=[];for(let i=0;i<16;i++){const a=i/16*6.2832,r=i%2?4.5:12;q.push(13+Math.cos(a)*r,13+Math.sin(a)*r)}poly(x,'#ffffff',...q)},'#ffe9a0');
function drawModelPed(q){const a=q.d-g.dist;if(a>2400)return;const put=(t,h,rot)=>{const p=S(q.x,a,h);stamp(sprite(t,rot,0,a,''),p[0],p[1],p[2])},low=clamp(1-q.h/160,.35,1);ghostAt('soft',q.x+3,a,30*low,24*low);
  if(q.st==='calm'){put('ped_calm',0,q.side*.25);if(Math.floor(q.t*1.4)%3===1&&q.t*1.4%1<.45)blit(flashPic(),q.x+5,a-8,44,1.2);return}
  if(q.st==='panic')return put(Math.floor(q.t*8)%2?'ped_panicA':'ped_panicB',Math.abs(Math.sin(q.t*12.5))*8,q.side*.25);
  if(q.st==='hit')return put('ped_air'+Math.floor(q.t*12)%8,q.h+27,0);
  put('ped_down',0,0);blit(starPic(Math.floor(q.t*9)%8),q.x,a,30,1.4)}
