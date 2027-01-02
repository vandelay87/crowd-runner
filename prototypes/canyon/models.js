// PROTOTYPE. Every model in the game, built from tapered boxes and cylinders. Units match the rules: the road is 304 wide.
// x is right, y is up, and the front of a car points to -z (away from the camera).
const rgb=c=>{const n=parseInt(c.slice(1),16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]};
// Glow codes: 0 normal, 1 always lit, 2 and 3 blink in turn, 4 lit at night only, 10 to 16 the seven slot machine bulbs.
class Build{
  constructor(){this.p=[];this.n=[];this.c=[];this.g=[];this.m=new THREE.Matrix4()}
  quad(v,c,g,mid){const q=v.map(a=>new THREE.Vector3(...a).applyMatrix4(this.m)),o=new THREE.Vector3(...mid).applyMatrix4(this.m);
    const n=new THREE.Vector3().crossVectors(q[1].clone().sub(q[0]),q[2].clone().sub(q[0]));if(n.lengthSq()<1e-9)n.crossVectors(q[2].clone().sub(q[0]),q[3].clone().sub(q[0]));n.normalize();
    const f=q.reduce((a,b)=>a.add(b.clone().multiplyScalar(.25)),new THREE.Vector3()).sub(o);let ord=[0,1,2,0,2,3];if(n.dot(f)<0){n.negate();ord=[0,2,1,0,3,2]}
    const k=rgb(c);for(const i of ord){this.p.push(q[i].x,q[i].y,q[i].z);this.n.push(n.x,n.y,n.z);this.c.push(...k);this.g.push(g)}}
  // A box from corner to corner. t narrows the top: [each side, front, back].
  box(x0,x1,y0,y1,z0,z1,c,t=[0,0,0],g=0){const[a,f,b]=t,V=[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[x0+a,y1,z0+f],[x1-a,y1,z0+f],[x1-a,y1,z1-b],[x0+a,y1,z1-b]],m=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2];
    for(const q of[[0,1,2,3],[4,5,6,7],[0,1,5,4],[3,2,6,7],[0,3,7,4],[1,2,6,5]])this.quad(q.map(i=>V[i]),c,g,m);return this}
  // A cylinder lying along x.
  wheel(x,y,z,r,w,c,hub){const N=10;for(let i=0;i<N;i++){const a=i/N*6.2832,b=(i+1)/N*6.2832,A=[y+Math.cos(a)*r,z+Math.sin(a)*r],B=[y+Math.cos(b)*r,z+Math.sin(b)*r];
      this.quad([[x-w/2,...A],[x+w/2,...A],[x+w/2,...B],[x-w/2,...B]],c,0,[x,y,z]);
      for(const s of[-1,1]){this.quad([[x+s*w/2,y,z],[x+s*w/2,...A],[x+s*w/2,...B],[x+s*w/2,y,z]],c,0,[x,y,z]);const h=.6,q=s*(w/2+.3),l=P=>[y+(P[0]-y)*h,z+(P[1]-z)*h];
        this.quad([[x+q,y,z],[x+q,...l(A)],[x+q,...l(B)],[x+q,y,z]],hub,0,[x,y,z])}}return this}
  turn(rx,ry,rz,x,y,z,fn,s=1){const o=this.m.clone();this.m.multiply(new THREE.Matrix4().makeTranslation(x,y,z)).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz))).multiply(new THREE.Matrix4().makeScale(s,s,s));fn(this);this.m=o;return this}
  geo(){const g=new THREE.BufferGeometry();for(const[k,a,n]of[['position',this.p,3],['normal',this.n,3],['color',this.c,3],['glow',this.g,1]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));g.computeBoundingBox();g.computeBoundingSphere();return g}
}
const wheels=(b,x,z,r,hub='#c9d2dc')=>{for(const s of[-1,1])for(const t of z)b.wheel(s*x,r,t,r,7,'#17171d',hub);return b};
// The slot machine's face, in its own space: used for the bulbs and the reels too.
const SLOT={x:0,y:13,z:18,rots:{slotL:[-.1,.05,.1],slotM:[-.1,0,0],slotR:[-.1,-.05,-.1]},bulbs:[...Array(6)].map((_,i)=>[-15.6+i*6.24,24.4])};
const M={
player(){const b=new Build(),R='#e8202f',C='#f4f7fb',K='#fff0d0',I='#3a1226';
  // The back tyres sit inside the body and just show below it. Hidden looked like no wheels; at the corners they stuck out too much.
  for(const s of[-1,1]){b.wheel(s*17.5,6.5,-21,6.5,7,'#17171d','#ffffff');b.wheel(s*16,7,31,7,7,'#23232c','#ffffff')}
  return b.turn(0,0,0,0,4,0,b=>{
  // Low and flat, and no bigger than the cars around it: bonnet, open cabin, boot.
  b.box(-20,20,3,11,-35,35,R,[1,2,1]).box(-20.4,20.4,5,6.5,-33,33,C).box(-18.5,18.5,11,13,-34,-15,R,[1.5,4,0]).box(-3,3,13,13.8,-30,-15,C).box(-18.5,18.5,11,12.5,27,34,R,[1,0,2]);
  b.box(-20.5,20.5,5.2,7.4,35,37,C).box(-20.5,20.5,3,6.5,-37.5,-35,C).box(-5,5,7,10.5,35,36,'#ffe9a8');
  for(const s of[-1,1]){b.box(s*19-1,s*19+1,11,13.5,-15,27,R).box(s*18-2,s*18+2,11,16,22,36,R,[.5,9,-1]).box(s*13.5-5,s*13.5+5,7,10.5,35,36.5,'#ff3528',[0,0,0],1).box(s*14-4,s*14+4,7,10.5,-36.5,-34.5,'#fff6cf',[0,0,0],1).box(s*21.5-1.8,s*21.5+1.8,13,16,-13,-10,C)}
  b.box(-18,18,10,11.3,-15,27,I);
  // A short windscreen in a white frame.
  b.box(-17,17,12,20,-15,-14,'#7fdcff',[1,0,0]).box(-18,18,20,21.8,-15.5,-13.5,C);
  // Front seats, and a wide back seat for the slot machine.
  for(const s of[-1,1])b.box(s*9-7,s*9+7,11,19,0,3.5,K,[1,0,0]);b.box(-18,18,11,16,23,27,K,[.5,0,0]);
  // The driver: loud shirt, arm on the door, head well clear of the windscreen.
  // Sitting up high enough to show over the slot machine from the lowest camera.
  b.box(-15,-3.5,11,29,-6,0,'#ffd21f',[1.5,0,0]).box(-13.5,-10.5,27,29.4,-5,.5,'#ff3d9a').box(-8,-5,27,29.4,-5,.5,'#18b7a6').box(-13.5,-5,28,34,-6,1,'#f2b688').box(-15.6,-2.9,30,33.5,-3,0,'#f2b688').box(-14.3,-4.2,32,39,-7,1.8,'#5a3018',[1,1,1]).box(-22.5,-14,14,18,-6,-1,'#ffd21f').box(-23.5,-19,14,17.5,-12,-5,'#eeb083')})},
// Its own model, so it gets its own outline and looks dropped in, not built in.
slot(rot){return new Build().turn(...rot,SLOT.x,SLOT.y,SLOT.z,b=>{const G='#ffb41f',V='#5a24b8';
    b.box(-20,20,0,21,-5,4,G).box(-20,20,21,28,-5,4,V,[1,0,0]).box(-11,11,28,30,-4,4,G,[2,0,0]).box(-20,20,0,3,4,6.5,G).box(-19.6,19.6,3,20,4,4.6,'#1c1020').box(-20,20,20,21,-5,5.5,'#fff3b0');
    b.box(20,22,6,9,-2,2,'#f4f7fb').box(21,23,7,22,-1,1,'#f4f7fb').box(19.3,24.7,21,26.5,-2.7,2.7,'#ff2436',[1,1,1],1);
    SLOT.bulbs.forEach(([x,y],i)=>b.box(x-1.5,x+1.5,y-1.5,y+1.5,4,4.8,'#ffe45c',[0,0,0],10+i))})},
cop(){const b=wheels(new Build(),16,[-20,20],7.5),K='#1a1f2e',W='#f2f5fa';
  b.box(-18,18,5,17,-33,33,K,[1,2,2]).box(-18.5,18.5,6,17,-11,13,W,[.8,0,0]).box(-16.5,16.5,17,29,-13,20,'#2b4468',[3,8,6]).box(-13.5,13.5,28.6,30.5,-5,14,W).box(-14,14,30.5,31.5,0,7,K);
  b.box(-13,-1,31,36,0,7,'#ff2a3c',[1,1,1],2).box(1,13,31,36,0,7,'#2f7bff',[1,1,1],3).box(-13,13,6,16,-37,-34,'#3a4254').box(-18,18,5,9,33,35.5,'#3a4254');
  for(const s of[-1,1])b.box(s*13-4,s*13+4,11,15,32.5,34,'#ff3528',[0,0,0],1).box(s*12-4,s*12+4,11,15,-34.5,-32,'#fff6cf',[0,0,0],1);return b.box(-5,5,10,14,32.5,33.8,W)},
gang(){const b=wheels(new Build(),16.5,[-23,23],6.8,'#ffc52e'),P='#8b2be0',G='#ffc52e';
  b.box(-18.5,18.5,3,14,-37,37,P,[1,1,1]).box(-19,19,6,7.5,-36,36,G).box(-17,17,14,17,-36,-9,P,[2,5,0]).box(-17,17,14,17,15,37,P,[1,0,2]).box(-16,16,14,25,-11,19,'#1c0f2e',[3,9,8]).box(-13,13,24.5,26.5,-1,10,'#f5f0ff');
  b.box(-4,4,17,18,-34,-11,G).box(-18,18,3,7,37,39.5,G).box(-18,18,3,8,-39.5,-37,G).box(-16,16,21,23,32,37,P);for(const s of[-1,1])b.box(s*14-1,s*14+1,16,21,33,36,P).box(s*12-5,s*12+5,9,12.5,36.5,38,'#ff3528',[0,0,0],1).box(s*12-4,s*12+4,9,13,-38,-36,'#fff6cf',[0,0,0],1);return b},
fbi(){const b=wheels(new Build(),16,[-20,20],9,'#5a6274'),K='#10121a';
  b.box(-18.5,18.5,7,23,-33,33,K,[1,1,1]).box(-17,17,23,37,-14,32,'#232c44',[2.5,7,3]).box(-14.5,14.5,36.5,39,-6,28,K).box(-18.7,18.7,13,14,-32,32,'#4a5268').box(-18,18,6,11,33,36,'#2a2f3d').box(-16,16,8,18,-36,-33,'#2a2f3d');
  b.box(-11,-1,26,29,31,33,'#ff2a3c',[0,0,0],2).box(1,11,26,29,31,33,'#2f7bff',[0,0,0],3).box(-5,5,14,18,32.5,33.8,'#f2f5fa').box(10,11,39,56,24,25,'#7d869c');
  for(const s of[-1,1])b.box(s*15.5-2,s*15.5+2,13,22,32.5,34,'#ff3528',[0,0,0],1).box(s*13-3.5,s*13+3.5,14,18,-34.5,-32,'#dff2ff',[0,0,0],1);return b},
hatch(){const b=wheels(new Build(),15.5,[-18,18],7);b.box(-17,17,5,17,-29,29,'#4fb3a5',[1,2,1]).box(-15.5,15.5,17,29,-12,27,'#31505c',[3,8,4]).box(-12.5,12.5,28.5,30,-3,23,'#4fb3a5').box(-17,17,5,9,29,31,'#d5dbe0').box(-5,5,10,14,28.5,29.8,'#fff');
  for(const s of[-1,1])b.box(s*13-3,s*13+3,11,16,28.5,30,'#ff3528',[0,0,0],1).box(s*12-4,s*12+4,11,15,-30,-28,'#fff6cf',[0,0,0],1);return b},
sedan(){const b=wheels(new Build(),15.5,[-18,18],7);b.box(-17.5,17.5,5,16,-29,29,'#e6cfa0',[1,2,1]).box(-16,16,16,27,-12,18,'#4b4a52',[3,7,6]).box(-13,13,26.5,28,-5,12,'#e6cfa0').box(-17.5,17.5,8,10,-28,28.4,'#8a5b36').box(-17,17,5,8,29,31,'#d5dbe0').box(-5,5,11,14,28.5,29.8,'#fff');
  for(const s of[-1,1])b.box(s*13-4,s*13+4,11,14.5,28.5,30,'#ff3528',[0,0,0],1).box(s*12-4,s*12+4,11,15,-30,-28,'#fff6cf',[0,0,0],1);return b},
van(){const b=wheels(new Build(),15.5,[-18,18],7);b.box(-17.5,17.5,5,18,-29,29,'#f58a3c',[.5,1,0]).box(-17,17,18,36,-27,29,'#fff4e0',[2,5,1]).box(-14,14,22,32,28.2,29.3,'#33515e').box(-12,-5,38,40.5,-30,28,'#39c6e8',[1,8,8]).box(2,9,38,40.5,-28,30,'#ff5c9d',[1,8,8]).box(-16,16,36,38,-14,-11,'#555').box(-16,16,36,38,14,17,'#555').box(-5,5,10,14,28.5,29.8,'#fff').box(-17,17,5,8,29,31,'#d5dbe0');
  for(const s of[-1,1])b.box(s*14-2.5,s*14+2.5,11,17,28.5,30,'#ff3528',[0,0,0],1).box(s*12-4,s*12+4,11,16,-30.5,-28,'#fff6cf',[0,0,0],1);return b},
truck(){const b=wheels(new Build(),20,[-44,20,42],9);b.box(-23,23,8,44,-58,-32,'#2f74c9',[1,5,0]).box(-21,21,26,40,-58.5,-50,'#223',[2,4,0]).box(-24,24,12,64,-28,58,'#eceff4').box(-24.3,24.3,26,34,-28,58.3,'#ff7a2e').box(-24.3,24.3,36,39,-28,58.3,'#ffc53d').box(-.7,.7,14,62,58,58.8,'#8b93a8').box(-22,22,7,12,57,60,'#333a48').box(-10,10,46,58,58,58.8,'#2f74c9');
  for(const s of[-1,1])b.box(s*18-4,s*18+4,7.5,11.5,59.5,61,'#ff3528',[0,0,0],1).box(s*21-1.5,s*21+1.5,58,61,58,59.5,'#ffb020',[0,0,0],1).box(s*17-4,s*17+4,12,18,-59.5,-57,'#fff6cf',[0,0,0],1);return b},
palm(){const b=new Build();let x=0;for(let i=0;i<5;i++){b.box(x-4+i*.4,x+5-i*.4,i*22,i*22+22.5,-4,4,i%2?'#9a6a3e':'#8a5c34',[.6,.6,.6]);x+=2.2}
  for(let i=0;i<7;i++)b.turn(0,i*.898+.3,0,x,110,0,b=>{b.turn(0,0,.35,0,0,0,b=>b.box(0,26,-1,2,-6,6,i%2?'#2fa855':'#37bd5e',[0,2,2])).turn(0,0,-.5,24,9,0,b=>b.box(0,26,-1,1,-5,5,i%2?'#27914a':'#2fa855',[0,4,4]))});
  return b.box(x-4,x+4,102,109,-4,4,'#6b4526')},
lamp(){return new Build().box(-2,2,0,105,-2,2,'#6c7488').box(-2,34,103,107,-2,2,'#6c7488').box(20,38,100,103,-4,4,'#ffe9b0',[0,0,0],4)},
hotel(){const b=new Build();b.box(-52,52,0,120,-40,40,'#ffb3c7').box(-30,30,120,150,-34,34,'#fff0e6').box(-5,5,120,196,36,44,'#39cfc5').box(-54,54,116,122,-42,42,'#ff3ea5',[0,0,0],4).box(-32,32,148,152,-36,36,'#2ee6ff',[0,0,0],4).box(-7,7,160,200,44,46,'#ff3ea5',[0,0,0],4);
  for(let r=0;r<4;r++)for(let i=0;i<5;i++)if((r*5+i*3)%7)b.box(-46+i*20,-34+i*20,14+r*26,30+r*26,40,41,(r+i)%3?'#ffe08a':'#8fe9ff',[0,0,0],4);for(let r=0;r<4;r++)for(let i=0;i<3;i++)b.box(-53,-52,14+r*26,30+r*26,-32+i*24,-18+i*24,'#ffe08a',[0,0,0],4);return b},
tower(){const b=new Build();b.box(-38,38,0,210,-34,34,'#8fd8d2').box(-28,28,210,236,-26,26,'#fff0e6').box(-40,40,206,212,-36,36,'#2ee6ff',[0,0,0],4);for(const s of[-1,1])b.box(s*37-2,s*37+2,0,210,33,36,'#b26bff',[0,0,0],4);
  for(let r=0;r<8;r++)for(let i=0;i<4;i++)if((r*3+i*5)%6)b.box(-32+i*17,-21+i*17,12+r*24,26+r*24,34,35,(r*i)%3?'#ffd873':'#ff9ad0',[0,0,0],4);return b},
rock(){return new Build().box(-70,60,0,70,-50,50,'#c98a5a',[22,20,24]).turn(0,.5,0,10,0,0,b=>b.box(-50,60,0,125,-40,40,'#b87848',[26,18,20])).turn(0,-.4,0,-35,0,20,b=>b.box(-30,30,0,48,-26,26,'#d99e6c',[10,10,10]))},
sign(){const b=new Build().box(-26,-22,0,60,-2,2,'#6c7488').box(22,26,0,60,-2,2,'#6c7488').box(-34,34,36,84,-2,2,'#1c1030').box(-36,36,84,87,-3,3,'#ffc52e',[0,0,0],4).box(-36,36,33,36,-3,3,'#ffc52e',[0,0,0],4);
  for(let i=0;i<3;i++)for(const s of[-1,1])b.turn(0,0,s*.7,-18+i*19,60-s*6.5,3,b=>b.box(-4,4,-11,11,-1,1,'#ff3ea5',[0,0,0],1));return b},
boat(){return new Build().box(-26,26,0,12,-9,9,'#ffffff',[-5,-2,-2]).box(-1,1,12,80,-1,1,'#8a5c34').box(0,26,18,76,-1,1,'#ff6a5c',[13,0,0])}
};
M.cactus=()=>new Build().box(-7,7,0,84,-7,7,'#3f9a4c',[2,2,2]).box(-27,-6,30,39,-5,5,'#3f9a4c').box(-28,-18,30,62,-5,5,'#4bab58',[2,2,2]).box(6,24,42,51,-5,5,'#378a44').box(15,25,42,76,-5,5,'#3f9a4c',[2,2,2]);
const MODELS={};for(const k in M)if(k!=='slot')MODELS[k]=M[k]().geo();for(const k in SLOT.rots)MODELS[k]=M.slot(SLOT.rots[k]).geo(); // the slot machine leaning left, upright and right
// Reel symbols, 8x9, one for each power-up: a banknote, a coin and a gold car.
const SYM=[['........','GGGGGGGG','GWGGGGWG','GGGWWGGG','GGWWWWGG','GGGWWGGG','GWGGGGWG','GGGGGGGG','........'],['..YYYY..','.YOOOOY.','YOOYYOOY','YOYOOOOY','YOOYYOOY','YOOOOYOY','YOOYYOOY','.YOOOOY.','..YYYY..'],['........','..OOOO..','.OBBBBO.','.OBBBBO.','OOOOOOOO','OROYYORO','OOOOOOOO','.KK..KK.','........']],SC={K:'#1c1020',W:'#d9ffd0',R:'#e3202f',G:'#12a150',B:'#1f6fe5',L:'#9fe0ff',Y:'#e08a00',O:'#ffd94a'};
const SYMC=SYM.map(m=>{const c=document.createElement('canvas');c.width=8;c.height=9;const x=c.getContext('2d');m.forEach((l,y)=>[...l].forEach((ch,i)=>{if(SC[ch]){x.fillStyle=SC[ch];x.fillRect(i,y,1,1)}}));return c});
