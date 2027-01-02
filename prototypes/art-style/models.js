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
const SLOT={x:0,y:13,z:38,lean:-.12,s:1,bulbs:[...Array(7)].map((_,i)=>[-19.8+i*6.6,29.5+1.5*Math.sin(i/6*Math.PI)])};
const M={
player(){const b=new Build(),R='#e8202f',C='#f4f7fb',K='#fff0d0',I='#3a1226';wheels(b,20.5,[-36,32],9,'#ffffff');
  // Bonnet, then a wide open cabin, then the slot machine at the very back.
  b.box(-24,24,5,16,-60,52,R,[1,2,1]).box(-24.5,24.5,8.5,10.5,-56,50,C).box(-22.5,22.5,16,20,-59,-27,R,[2,5,0]).box(-4,4,20,21.3,-53,-28,C,[1,2,0]);
  for(const s of[-1,1]){b.box(s*23-1.5,s*23+1.5,16,21,-27,30,R);b.box(s*22-2.5,s*22+2.5,16,31,44,55,R,[.8,4,-3]);b.box(s*22-2.4,s*22+2.4,15,26,54.5,56.5,'#ff3528',[0,0,0],1);b.box(s*17-4.5,s*17+4.5,10,15.5,-62,-59,'#fff6cf',[0,0,0],1);b.box(s*26.5-2.5,s*26.5+2.5,20,24,-25,-21,C)}
  b.box(-25,25,5,9.5,52,57,C).box(-25,25,5,9.5,-63,-59.5,C).box(-19.5,19.5,16,18,44,53,R,[0,0,2]).box(-6,6,10.5,15,52,54,'#ffe9a8');
  b.box(-21.5,21.5,15,16.4,-27,30,I).box(-21,21,16,21,-27,-21,I,[0,0,2]);
  // An upright windscreen, so from behind you look through it: pale glass in a white frame.
  b.box(-20,20,20,32,-28,-27,'#7fdcff').box(-22,22,32,34.5,-29,-26,C);for(const s of[-1,1])b.box(s*21-1.2,s*21+1.2,20,33,-29,-26,C);
  // Two cream front seats.
  for(const s of[-1,1])b.box(s*11-8,s*11+8,16,20,-16,-2,K).box(s*11-8.5,s*11+8.5,18,29,-2,3,K,[1,0,0]).box(s*11-4.5,s*11+4.5,29,32,-1,3,K,[1,0,0]);
  // The driver: loud shirt, one arm on the door, far too relaxed.
  b.box(-18,-5,18,32,-9,-2,'#ffd21f',[1.5,0,0]).box(-16,-7,32,40,-10,-1,'#e8a877').box(-17,-6,35.5,43,-10.5,0,'#2a1712',[1.5,0,1]).box(-26.5,-17,22,26.5,-9,-3,'#ffd21f').box(-28,-22.5,21.5,25.5,-17,-8,'#e8a877').box(-6,-2,22,26,-19,-6,'#ffd21f').box(-6,-2,22,26,-23,-19,'#e8a877').box(-16,-5,23,25,-22,-20,'#16101c');
  // The slot machine: few big shapes, so the reels are the first thing you see.
  b.turn(SLOT.lean,0,0,SLOT.x,SLOT.y,SLOT.z,b=>{const G='#ffb41f';
    b.box(-25,25,0,24,-5,5,G).box(-25,25,24,36,-5,5,'#c8127a',[2,0,0]).box(-16,16,36,39.5,-4,5,G,[3,0,0]);
    b.box(-25,25,0,3,5,8,G).box(-24,24,3,23,5,6,'#1c1020').box(-25,25,23,24.5,-5,7,'#fff3b0');
    b.box(25,28.5,8,12,-3,3,C).box(27,29.5,10,29,-1.5,1.5,C).box(24,32.5,28,36.5,-4.2,4.2,'#ff2436',[1.5,1.5,1.5],1);
    SLOT.bulbs.forEach(([x,y],i)=>b.box(x-2.4,x+2.4,y-2.4,y+2.4,5,6,'#ffe45c',[0,0,0],10+i))},SLOT.s);
  return b},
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
const MODELS={};for(const k in M)MODELS[k]=M[k]().geo();
// Reel symbols, 11x11: seven, cherry, bar, coin.
const SYM=[['RRRRRRRRRRR','RRRRRRRRRRR','RRRRRRRRRRR','RR.....RRR.','......RRR..','.....RRR...','....RRRR...','....RRR....','...RRRR....','...RRRR....','...RRRR....'],['......GGGG.','.....GGG...','....GG.G...','...G...G...','..G.....G..','.RRR...RRR.','RRRRR.RRRRR','RORRR.RORRR','RRRRR.RRRRR','RRRRR.RRRRR','.RRR...RRR.'],['...........','KKKKKKKKKKK','KYYYYYYYYYK','KKKKKKKKKKK','KKKKKKKKKKK','KYYYYYYYYYK','KKKKKKKKKKK','KKKKKKKKKKK','KYYYYYYYYYK','KKKKKKKKKKK','...........'],['...YYYYY...','.YYOOOOOYY.','.YOOOYOOOY.','YOOYYYYYOOY','YOOYOYOOOOY','YOOYYYYYOOY','YOOOOYOYOOY','YOOYYYYYOOY','.YOOOYOOOY.','.YYOOOOOYY.','...YYYYY...']],SC={R:'#e3202f',G:'#1f9a4a',K:'#1c1020',Y:'#e08a00',O:'#ffd94a'};
