// PROTOTYPE, THROWAWAY (issue #26). Everything that is new in the new look. The old look is still in the other files; NL switches between them.
let NL=true,headSize='1.5',debris='on',blood='rare',font='mix',sheet=false,carW=1.1; // carW: how much wider your car is drawn. What it hits is unchanged.
const YS=()=>NL?.05:.14; // how finely your car turns: about 3 degrees a picture, was 8

// ---- Curved models. The old cars are flat-sided boxes; these have rounded surfaces that catch the light smoothly.
Object.assign(Build.prototype,{
  face(v,n,c,g){const k=rgb(c),nm=new THREE.Matrix3().getNormalMatrix(this.m);for(const i of[0,1,2,0,2,3]){const p=new THREE.Vector3(...v[i]).applyMatrix4(this.m),q=new THREE.Vector3(...n[i]).applyMatrix3(nm).normalize();this.p.push(p.x,p.y,p.z);this.n.push(q.x,q.y,q.z);this.c.push(...k);this.g.push(g)}},
  // A skin stretched over rows of points. col gets the row, the column and the direction the surface faces.
  skin(P,col,g=0){const I=P.length,J=P[0].length,sub=(a,b)=>a.map((v,i)=>v-b[i]),N=P.map((r,i)=>r.map((_,j)=>{const a=sub(P[Math.min(I-1,i+1)][j],P[Math.max(0,i-1)][j]),b=sub(P[i][Math.min(J-1,j+1)],P[i][Math.max(0,j-1)]),n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],l=Math.hypot(...n)||1;return n.map(v=>v/l)}));
    for(let i=0;i<I-1;i++)for(let j=0;j<J-1;j++)this.face([P[i][j],P[i+1][j],P[i+1][j+1],P[i][j+1]],[N[i][j],N[i+1][j],N[i+1][j+1],N[i][j+1]],typeof col==='function'?col(i,j,N[i][j]):col,g);return this},
  ball(x,y,z,rx,ry,rz,col,g=0,A=12,B=18){const at=(i,j)=>{const a=i/A*Math.PI,b=j/B*6.2832;return[Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)]},pt=n=>[x+n[0]*rx,y+n[1]*ry,z+n[2]*rz],nn=n=>{const q=[n[0]/rx,n[1]/ry,n[2]/rz],l=Math.hypot(...q);return q.map(v=>v/l)};
    for(let i=0;i<A;i++)for(let j=0;j<B;j++){const q=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)],m=at(i+.5,j+.5);this.face(q.map(pt),q.map(nn),typeof col==='function'?col(...m):col,g)}return this}
});
const CHROME=(x,y)=>y>.5?'#ffffff':y>.1?'#c4dcf0':y>-.3?'#51637f':'#b9a99a';
const keyed=(K,z)=>{let i=0;while(i<K.length-2&&z>K[i+1][0])i++;const a=K[i],b=K[i+1],u=clamp((z-a[0])/(b[0]-a[0]),0,1),s=u*u*(3-2*u);return a.map((v,n)=>v+(b[n]-v)*(n?(s+u)/2:u))};
// The slot machine stands on the back seat: between the front seats and the seat's padded back, which hides its foot.
// It slides across the seat in seven small steps, from -4.5 to 4.5, and tips a little as it goes.
const SEAT={y:15,z:15,step:1.5},seatOf=i=>({x:i*SEAT.step,y:SEAT.y,z:SEAT.z,rot:[-.06,-.05*i/3,-.09*i/3]});
const N_={
wheels(b){for(const s of[-1,1]){b.wheel(s*17.5,6.5,-21,6.5,7,'#17171d','#ffffff');b.wheel(s*18.6,7,28,7.2,8,'#1d1d25','#ffffff')}},
body(b){const R='#ee1c2e',D='#8f0f22',I='#4a1730';b.turn(0,0,0,0,3.5,0,b=>{
  // Width and height of the body along its length: a tapered nose, a slim waist, back wings that flare out well past it (the owner wanted more OutRunners) and a rounded tail.
  const K=[[-38,9,7.5],[-36.5,14.5,9],[-33,18,10.6],[-25,19.6,11.8],[-10,19,12.6],[2,18.2,12.4],[12,20.8,13.6],[22,23,14.9],[30,22.4,14],[35.5,18.8,11.6],[37.5,13.5,9.4]];
  const zs=[-38,-37.3,-36.5,-35,-33,-30,-27,-23,-19,-15,-14,-13.9,-9,-4,1,6,11,16,21,25,27,27.1,29,31,33.5,35.5,36.7,37.5];
  const P=zs.map(z=>{const[,w,y]=keyed(K,z),cab=z>-14&&z<27.05,d=cab?8:y+.5,e=cab?8:y+1.9,h=[[.86,2],[.97,4],[1,y*.5],[1,y*.62],[.985,y*.82],[.93,y*.95],[cab?.9:.84,y+.2],[cab?.875:.76,y+.2],[cab?.865:.74,d]];return[...h.map(([a,v])=>[-a*w,v,z]),[-.36*w,(d+e*2)/3,z],[0,e,z],[.36*w,(d+e*2)/3,z],...h.slice().reverse().map(([a,v])=>[a*w,v,z])]});
  const J=P[0].length;b.skin(P,(i,j)=>{const q=Math.min(j,J-2-j),cab=zs[i]>-14&&zs[i]<27;return q===0?D:q===2?'#f4f7fb':q>=7&&cab?I:q===6&&cab?'#ff5a64':R});
  for(const i of[0,P.length-1]){const s=i?1:-1;for(let j=0;j<J-1;j++){const n=[0,0,s];b.face([P[i][j],P[i][j+1],[0,7,zs[i]],[0,7,zs[i]]],[n,n,n,n],D,0)}}
  for(const s of[-1,1]){b.ball(s*18.4,13.4,22,4.4,4.5,14,R).ball(s*16.4,10.8,35.2,5.3,4.3,2.6,CHROME).ball(s*16.4,10.8,36.2,4.5,3.6,2.1,'#5a0614',1).ball(s*16.4,10.8,37,3.7,2.8,2.1,'#ff1a1a',1).ball(s*16,11.6,38.6,1.3,1,.9,'#ffd0b0',1).ball(s*14,8.5,-36,4,2.8,2.2,'#fff6cf',1).ball(s*8.5,3.4,37.5,2,1.6,2,'#c4dcf0').ball(s*21,15.5,-10,2.6,2,1.6,CHROME)}
  b.ball(0,5.6,36.4,20.6,2.3,2.9,CHROME).ball(0,4.6,-37,16.5,2.2,2.6,CHROME).box(-5,5,7.5,11,37,38.3,'#ffe9a8').box(-.7,.7,13.6,15.6,-34,-15,'#f4f7fb');
  // A wraparound windscreen in a chrome frame.
  const arc=(y,dz,r=17.4)=>[...Array(13)].map((_,i)=>{const u=i/6-1;return[u*r,y,-17+u*u*6+dz]});b.skin([arc(12.4,0),arc(20.6,3.2,16.6)],(i,j)=>j===3||j===4?'#e2fbff':'#7fd8f8').skin([arc(20.4,3,16.8),arc(22.4,3.8,16.6)],'#ffffff');
  for(const s of[-1,1])b.ball(s*9,13,3.5,7.4,7.5,2.6,'#fff0d0');b.ball(0,9,15,17,3,9,'#e8d3ac');b.box(-17,17,7,18.6,23.4,26.8,'#dcb87c',[1,.3,.3]);for(let i=0;i<=16;i++){const u=i/8-1;b.ball(u*15.4,18.5-u**6*1.6,25.1,1.9,1.9,1.9,'#f0d4a0',0,6,8)}for(const q of[-6,6])b.box(q-.45,q+.45,10,21,23,27.1,'#a87c46')})},
torso(b){b.ball(-9,22,-1.5,8.6,10.5,5.6,(x,y,z)=>{const h=rnd(Math.round(x*3.2)+Math.round(y*3.4)*7+(z>0?40:0),3);return h<.2?'#ff3d9a':h<.38?'#18b7a6':'#ffd21f'}).ball(-9,31,-1.5,3.6,4,3.4,'#e5a273')},
// Everything about the head scales with r, so its size is one number.
head(b,r){const y=31.5+r*.9;b.turn(0,0,0,-9,y,-2,b=>{b.ball(0,0,0,r,r*1.02,r,(x,v,z)=>z>-.05||v>.3?'#b9601f':'#f2b688');
  b.ball(0,.3*r,.02*r,r*1.02,r*.86,r*1.02,'#b9601f');for(const s of[-1,1])b.ball(s*r*1.02,-.14*r,-.12*r,r*.2,r*.28,r*.2,'#f2b688').box(s*r*1.04-.5,s*r*1.04+.5,.0*r,.16*r,-.95*r,-.1*r,'#15101f');b.box(-.85*r,.85*r,-.16*r,.16*r,-1.1*r,-.9*r,'#15101f')})},
slot(b,o){b.turn(...o.rot,o.x,o.y,o.z,b=>{const G='#ffb41f',V='#6a2bd0';
  b.box(-20,20,0,21,-5,4,G).box(-20,20,21,28,-5,4,V,[1,0,0]).ball(0,28,-.5,13,4.5,4.3,G).ball(0,29,2.2,5,2.6,3,'#ff3ea5',1).box(-20,20,0,3,4,6.5,G).box(-19.6,19.6,3,20,4,4.6,'#1c1020').box(-20,20,20,21,-5,5.5,'#fff3b0').box(20,22.5,5,10,-2.5,2.5,'#f4f7fb');
  SLOT.bulbs.forEach(([x,y],i)=>b.box(x-1.5,x+1.5,y-1.5,y+1.5,4,4.8,'#ffe45c',[0,0,0],10+i))})}
};
const mk=fn=>{const b=new Build();fn(b);return b.geo()},HEADS=['1.2','1.5','1.8'],headR=s=>5*s;
Object.assign(MODELS,{wheels2:mk(N_.wheels),body2:mk(N_.body),torso2:mk(N_.torso)});for(const h of HEADS)MODELS['head'+h]=mk(b=>N_.head(b,headR(+h)));
const SEATS={};for(let i=-3;i<=3;i++){const k='slot2_'+i;SEATS[k]=seatOf(i);SLOT.rots[k]=SEATS[k].rot;MODELS[k]=mk(b=>N_.slot(b,SEATS[k]))}
MODELS.all2=mk(b=>{N_.wheels(b);N_.body(b);N_.torso(b);N_.head(b,7.5);b.ball(-9,31,8,5,7,4,'#a5501c');N_.slot(b,seatOf(0));b.ball(23,36,SEAT.z,3,3,3,'#ff2436',1)});
const SMOOTH=new Set(['wheels2','body2','torso2','all2',...Object.keys(SEATS),...HEADS.map(h=>'head'+h)]);

// ---- Pixel drawings. Drawn large, then one dot in every four is kept, so edges are hard like hand-placed pixels. A dark line goes round the outside.
const PX=new Map();
function pix(key,w,h,fn,line='#120a1e',thick=1){let c=PX.get(key);if(c)return c;const Z=4,a=document.createElement('canvas');a.width=w*Z;a.height=h*Z;const x=a.getContext('2d',{willReadFrequently:true});x.scale(Z,Z);x.lineCap=x.lineJoin='round';fn(x);const d=x.getImageData(0,0,w*Z,h*Z).data;
  c=document.createElement('canvas');c.width=w;c.height=h;const y=c.getContext('2d'),I=y.createImageData(w,h),o=I.data,at=(X,Y)=>((Y*Z+2)*w*Z+X*Z+2)*4,on=(X,Y)=>X>=0&&Y>=0&&X<w&&Y<h&&d[at(X,Y)+3]>127,L=rgb(line).map(v=>v*255);
  for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++){const j=(Y*w+X)*4;if(on(X,Y)){const i=at(X,Y);for(let n=0;n<3;n++)o[j+n]=Math.round(d[i+n]/36.43)*36.43;o[j+3]=255}else if(line){let t=0;for(let q=-thick;q<=thick&&!t;q++)for(let r=-thick;r<=thick;r++)if(Math.abs(q)+Math.abs(r)<=thick&&on(X+q,Y+r)){t=1;break}if(t){o[j]=L[0];o[j+1]=L[1];o[j+2]=L[2];o[j+3]=255}}}
  y.putImageData(I,0,0);PX.set(key,c);return c}
const disc_=(x,X,Y,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(X,Y,Math.max(.1,r),0,7);x.fill()},oval=(x,X,Y,a,b,c,t=0)=>{x.fillStyle=c;x.beginPath();x.ellipse(X,Y,a,b,t,0,7);x.fill()},limb=(x,w,c,...p)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.stroke()},box_=(x,X,Y,w,h,c)=>{x.fillStyle=c;x.fillRect(X,Y,w,h)},poly=(x,c,...p)=>{x.fillStyle=c;x.beginPath();for(let i=0;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.fill()};
// Puts a drawing in the world. u is how many road units one dot covers. ax_ and ay_ say which part of it sits on the point.
function blit(c,x,a,h,u,ax_=.5,ay_=.5,flip,cap=9){const p=S(x,a,h),z=u*Math.min(p[2],cap*cam.f/cam.D)*lowS,w=Math.max(1,Math.round(c.width*z)),q=Math.max(1,Math.round(c.height*z)),X=Math.round(p[0]*lowS-w*ax_),Y=Math.round(p[1]*lowS-q*ay_);if(X>LW||X+w<0||Y>LH||Y+q<0)return;if(flip){ax.save();ax.translate(X+w,Y);ax.scale(-1,1);ax.drawImage(c,0,0,w,q);ax.restore()}else ax.drawImage(c,X,Y,w,q)}

// ---- Explosions: seven drawings, held for a few frames each, like hand animation. Flash, fireball, fireball breaking up, curling smoke.
const FRAMES=[.05,.07,.08,.1,.12,.14,.16],BOOMT=FRAMES.reduce((a,b)=>a+b);
function boomPic(seed,f){return pix('boom'+seed+f,112,112,x=>{const C=56,R=(i,n)=>rnd(i+seed*31,n);
  if(f===0){for(const[k,c]of[[1,'#ffd93b'],[.78,'#ffffff']]){const p=[];for(let i=0;i<18;i++){const a=i/18*6.2832+seed,r=(i%2?15:30+12*R(i,1))*k;p.push(C+Math.cos(a)*r,C+Math.sin(a)*r)}poly(x,c,...p)}return}
  const n=f<3?13:12,sp=[0,11,20,25,26,28,31][f],rr=[0,9,11,10.5,10,8.5,5.5][f],up=[0,0,2,4,7,11,15][f],L=[];
  for(let i=0;i<n;i++){const a=i/n*6.2832+R(i,2)*.7;L.push([C+Math.cos(a)*sp*(.75+R(i,3)*.5),C+Math.sin(a)*sp*.85*(.75+R(i,4)*.5)-up,rr*(.55+R(i,5)*.95),i])}if(f<5)for(let i=0;i<7;i++)L.push([C+(R(i,6)-.5)*sp*1.2,C+(R(i,7)-.5)*sp*1.1-up,rr*(.7+R(i,8)*.6),i+20]);
  for(const[X,Y,r,i]of L){const hot=f<3||(f===3&&R(i,9)<.55)||(f===4&&i>=20&&R(i,9)<.5);
    if(hot){disc_(x,X,Y,r,'#8a1808');disc_(x,X-.3,Y-.5,r-1.5,f>2?'#e8420f':i>=20?'#ffc02e':'#ff6a1a');disc_(x,X-r*.2,Y-r*.26,r*.52,f>2?'#ff8a1f':i>=20?'#fff6c0':'#ffc02e')}
    else{disc_(x,X,Y,r,'#2b2136');disc_(x,X-.4,Y-.6,r-1.5,'#665c74');disc_(x,X-r*.2,Y-r*.26,r*.6,'#978da3');if(r>6){x.strokeStyle='#2b2136';x.lineWidth=1.3;x.beginPath();for(let k=0;k<=14;k++){const a=k*.42+R(i,10)*6,q=r*.62*(1-k/17);x.lineTo(X+Math.cos(a)*q,Y+Math.sin(a)*q)}x.stroke()}}}
  if(f===1)disc_(x,C,C,13,'#fffbe0')},'#150a1c',2)}
let booms=[],bits=[],wisps=[],notes=[],peds=[],splats=[],nextPed=0;
const boom=(x,y,size=1,h=22,dl=0)=>booms.push({x,y,h,size,t:-dl,s:Math.random()*4|0});
// Soft round puffs: white for tyres, grey for a wreck.
const WC={white:['#aab2c8','#e6eaf4','#ffffff'],grey:['#2b2136','#665c74','#978da3']};
function wispPic(c,r){return pix('w'+c+r,r*2+4,r*2+4,x=>{const C=r+2,k=WC[c];disc_(x,C,C,r,k[0]);disc_(x,C-.5,C-.7,r*.86,k[1]);disc_(x,C-r*.25,C-r*.3,r*.5,k[2])},c==='white'?'#8790aa':'#150a1c')}
const wisp=(x,y,h,r,c='white',T=.5,vx=0,vh=25)=>wisps.push({x,y,h,r,c,T,t:0,vx,vh});

// ---- Things that fly off. Car parts from every wreck, and something silly from each group.
const PAINT={cop:'#f2f5fa',gang:'#8b2be0',fbi:'#1b1e2a',hatch:'#4fb3a5',sedan:'#e6cfa0',van:'#f58a3c',truck:'#eceff4',player:'#ee1c2e'},JUNK={cop:['donut','paper','donut','paper','paper'],gang:['cardR','cardB','cardR','dice','cardB'],fbi:['folder','folder','paperB','shades']};
function bitPic(k,f,c=''){const a=f*Math.PI/4;return pix('b'+k+f+c,26,26,x=>{x.translate(13,13);const flat=()=>{x.rotate(a);x.scale(1,[1,.55,.85,.35][f%4])};
  if(k==='tyre'){x.rotate(a);x.scale(1,f%4===2?.45:.9);disc_(x,0,0,8,'#1d1d25');disc_(x,0,0,4.6,'#ffffff');disc_(x,0,0,2,'#6a6e7e')}
  if(k==='door'){flat();box_(x,-9,-6,18,12,c);box_(x,-7,-5,10,5,'#2b4468');box_(x,3,1,4,1.6,'#15101f')}
  if(k==='bonnet'){flat();poly(x,c,-9,-7,9,-7,7,7,-7,7);box_(x,-1,-6,2,12,'#ffffff66')}
  if(k==='bumper'){x.rotate(a);box_(x,-11,-2,22,4,'#dfe9f4');box_(x,-11,.6,22,1.6,'#51637f')}
  if(k==='donut'){x.rotate(a);x.scale(1,f%2?.7:1);x.lineWidth=5;x.strokeStyle='#d98f45';x.beginPath();x.arc(0,0,5.4,0,7);x.stroke();x.lineWidth=3.2;x.strokeStyle='#ff6fb5';x.beginPath();x.arc(0,-.4,5.3,0,7);x.stroke();for(let i=0;i<6;i++)box_(x,Math.cos(i*1.05)*5.3-.5,Math.sin(i*1.05)*5.3-.9,1.3,1.3,i%2?'#ffffff':'#ffe14d')}
  if(k==='paper'||k==='paperB'){flat();box_(x,-6,-7.5,12,15,'#ffffff');for(let i=0;i<4;i++)box_(x,-4.3,-5+i*3,i===3?5:8.6,1.3,k==='paper'?'#8fa4d0':'#15101f')}
  if(k==='cardR'||k==='cardB'){flat();const q=k==='cardR'?'#e8202f':'#15101f';box_(x,-5.5,-7.5,11,15,'#ffffff');poly(x,q,0,-4.5,3.6,0,0,4.5,-3.6,0);box_(x,-4.6,-6.6,1.8,1.8,q);box_(x,2.8,4.8,1.8,1.8,q)}
  if(k==='dice'){x.rotate(a);box_(x,-5,-5,10,10,'#ff5fb0');for(const[p,q]of[[-2.6,-2.6],[2.6,2.6],[0,0],[2.6,-2.6],[-2.6,2.6]])disc_(x,p,q,1.1,'#ffffff')}
  if(k==='folder'){flat();box_(x,-8,-6,16,12,'#2a2f3d');box_(x,-8,-8,7,3,'#2a2f3d');box_(x,-5,-2,10,3.4,'#f4f4f6');box_(x,-4,-1.1,8,1.6,'#e8202f')}
  if(k==='shades'){x.rotate(a);for(const s of[-1,1])disc_(x,s*4.4,0,3.8,'#15101f');box_(x,-8,-3.4,16,2.2,'#15101f');box_(x,-6,-2,2,1.3,'#9fe0ff');box_(x,3,-2,2,1.3,'#9fe0ff')}
  if(k==='scoopP')disc_(x,0,0,5,'#ff9ad0');if(k==='scoopW')disc_(x,0,0,5,'#fff6e0');if(k==='cone'){x.rotate(a);poly(x,'#e0a050',-4,-2,4,-2,0,9);disc_(x,0,-4,4.6,'#ff9ad0')}
  if(k==='bag'){x.rotate(a);x.strokeStyle='#7a2a10';x.lineWidth=1.4;x.beginPath();x.arc(0,-3,4,3.1,6.3);x.stroke();box_(x,-6,-3,12,8,'#b5451c');box_(x,-1,-2,2,2.4,'#ffd34d')}
  if(k==='camera'){x.rotate(a);box_(x,-6,-4,12,8,'#2a2f3d');disc_(x,0,0,2.8,'#9fe0ff');box_(x,-5,-6,4,2,'#2a2f3d')}
  if(k==='hat'){x.rotate(a);oval(x,0,2,8,2.4,'#fff0c0');box_(x,-4.5,-4,9,6,'#fff0c0');box_(x,-4.5,0,9,2,'#e8202f')}})}
function toss(k,x,y,o={}){bits.push({k,x:x+(Math.random()-.5)*20,y:y+(Math.random()-.5)*20,h:16,vx:(Math.random()-.5)*(o.v||300),vy:-60-Math.random()*(o.f||160),vh:130+Math.random()*(o.up||190),r:Math.random()*8,vr:(Math.random()-.5)*26,c:o.c||'',u:o.u||1,light:/paper|card|folder/.test(k),t:0})}
function wreckage(e,size){const c=g.cars.filter(c=>c.kind==='husk').sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y))[0],k=e.e==='end'?'player':c?skin(c):'cop',col=PAINT[k];boom(e.x,e.y,size);if(size>.85){boom(e.x+(Math.random()-.5)*50,e.y-10,size*.6,40,.09);for(let i=0;i<3;i++)wisp(e.x+(Math.random()-.5)*40,e.y,30,9,'grey',.9,(Math.random()-.5)*40,50)}
  for(const p of size>.85?['tyre','tyre','door','bonnet','bumper']:['tyre','bumper'])toss(p,e.x,e.y,{c:p==='door'||p==='bonnet'?col:''});
  if(debris==='on'&&JUNK[k])for(const j of JUNK[k])for(let n=0;n<2;n++)toss(j,e.x,e.y,{v:380,up:230,u:.95})}

// ---- Pedestrians: a tourist, an old lady and an ice cream seller. Each has calm, panic, hit and flying drawings.
const SKINC='#f4bd92';
const face=(x,X,Y,r,mad)=>{for(const s of[-1,1]){disc_(x,X+s*r*.4,Y-r*.05,mad?r*.34:r*.22,'#ffffff');disc_(x,X+s*r*.4,Y,mad?r*.14:r*.16,'#15101f')}if(mad)oval(x,X,Y+r*.55,r*.3,r*.36,'#7a1408');else limb(x,1.1,'#7a3a20',X-r*.25,Y+r*.5,X+r*.3,Y+r*.45)};
const WHO={
tourist(x,p){const up=p==='panic'||p==='air',w=p==='air'?6:0;limb(x,4,SKINC,17,35,15-w,42);limb(x,4,SKINC,25,35,27+w,42);limb(x,4,'#ffffff',15-w,41,15-w,44);limb(x,4,'#ffffff',27+w,41,27+w,44);limb(x,3,'#8a5c34',13-w,46,16-w,46);limb(x,3,'#8a5c34',26+w,46,29+w,46);
  box_(x,13.5,30,15,7,'#c9a45c');oval(x,21,25,9,8.5,'#2f9be0');for(const[a,b]of[[16,22],[24,20],[20,28],[26,27]])disc_(x,a,b,1.3,'#ffe14d');
  if(up){limb(x,3.6,SKINC,14,21,7,13,9,6);limb(x,3.6,SKINC,28,21,35,13,33,6)}else{limb(x,3.6,SKINC,14,21,11,25,17,18);limb(x,3.6,SKINC,28,21,31,25,25,18)}
  disc_(x,21,13,6.2,'#ff9a7a');oval(x,21,8.5,9,2.3,'#fff0c0');box_(x,15.5,3.5,11,5,'#fff0c0');box_(x,15.5,6.3,11,1.7,'#e8202f');
  if(up){face(x,21,13,6.2,1);limb(x,.9,'#15101f',16,19,21,26,26,19);box_(x,17,25,8,5,'#2a2f3d');disc_(x,21,27.5,1.7,'#9fe0ff')}else{box_(x,15,10.5,12,7,'#2a2f3d');disc_(x,21,14,2.6,'#9fe0ff');if(p==='calm1'){const q=[];for(let i=0;i<16;i++){const a=i/16*6.2832,r=i%2?4:11;q.push(25+Math.cos(a)*r,10+Math.sin(a)*r)}poly(x,'#ffffff',...q)}}},
lady(x,p){const up=p!=='calm0',w=p==='air'?5:0;limb(x,3,'#e8c8b0',18,38,17-w,44);limb(x,3,'#e8c8b0',24,38,25+w,44);limb(x,3,'#5a2a6a',15-w,46,18-w,46);limb(x,3,'#5a2a6a',24+w,46,27+w,46);
  poly(x,'#a04ac0',16,20,26,20,31,39,11,39);box_(x,12,35,18,2,'#ffffff');oval(x,21,22,6.5,5,'#ff9ad0');
  if(up){limb(x,3.2,'#ff9ad0',16,21,10,14);limb(x,3.2,SKINC,10,14,9,8);limb(x,3.2,'#ff9ad0',26,21,32,14);limb(x,3.2,SKINC,32,14,33,8);limb(x,1.3,'#8a5c34',33,13,33,-1);poly(x,'#ffe14d',33,0,42,3,33,7);if(p!=='air'){box_(x,4,8,8,6,'#b5451c')}}
  else{limb(x,3.2,'#ff9ad0',16,21,14,28);limb(x,3.2,'#ff9ad0',26,21,29,27);limb(x,1.3,'#8a5c34',30,26,30,12);poly(x,'#ffe14d',30,12,39,15,30,19);box_(x,9,29,8,6,'#b5451c')}
  disc_(x,21,3.5,3.4,'#e6e6f4');disc_(x,21,11,6.8,'#e6e6f4');disc_(x,21,13,5.4,SKINC);face(x,21,13,5.4,p==='panic'||p==='air');x.strokeStyle='#15101f';x.lineWidth=.8;for(const s of[-1,1]){x.beginPath();x.arc(21+s*2.3,12.8,2,0,7);x.stroke()}},
seller(x,p){const up=p==='panic'||p==='air'||p==='goo',w=p==='air'||p==='goo'?5:0,G=p==='goo';limb(x,4,'#3a4a8a',18,35,17-w,44);limb(x,4,'#3a4a8a',24,35,25+w,44);limb(x,3.4,'#15101f',14-w,46,18-w,46);limb(x,3.4,'#15101f',24+w,46,28+w,46);
  box_(x,14,19,14,18,'#ffffff');for(const q of[16,20,24])box_(x,q,19,2,18,'#ff7ab0');if(up){limb(x,3.6,'#ffffff',15,21,8,14,8,7);limb(x,3.6,'#ffffff',27,21,34,14,34,7)}else{limb(x,3.6,'#ffffff',15,21,11,28);limb(x,3.6,'#ffffff',27,21,32,17);poly(x,'#e0a050',30,15,35,15,32.5,21);disc_(x,32.5,12.5,3,'#ff9ad0')}
  disc_(x,21,12,6,SKINC);face(x,21,11.5,6,up);limb(x,2,'#4a2a18',17.5,14,21,13.4,24.5,14);box_(x,15,2.5,12,4.5,'#ffffff');box_(x,15,5.4,12,1.7,'#ff3ea5');
  if(G){for(const[a,b,r,c]of[[21,5,8,'#ff9ad0'],[14,9,4,'#fff6e0'],[28,10,4.4,'#fff6e0'],[16,21,5.4,'#fff6e0'],[26,23,6,'#ff9ad0'],[20,30,5,'#fff6e0'],[13,14,2.6,'#ff9ad0']])disc_(x,a,b,r,c);face(x,21,12.5,5,1);poly(x,'#e0a050',15,0,27,0,24,-9,20,-12)}}
};
function pedPic(k,p,r=0){return pix('p'+k+p+r,54,60,x=>{x.translate(27,32);if(r)x.rotate(r*Math.PI/4);x.translate(-21,-21);WHO[k](x,p)})}
const cartPic=()=>pix('cart',44,64,x=>{for(let i=0;i<6;i++)poly(x,i%2?'#ffffff':'#ff3ea5',22,2,2+i*6.7,16,8.7+i*6.7,16);box_(x,21,14,2,24,'#c9d2dc');box_(x,5,36,34,18,'#fff6e0');box_(x,5,36,34,4,'#39c6e8');poly(x,'#e0a050',18,44,26,44,22,53);disc_(x,22,42.5,4,'#ff9ad0');for(const q of[12,32]){disc_(x,q,57,5,'#23232c');disc_(x,q,57,2.2,'#ffffff')}});
// Blood: thick cartoon splatter, four drawings.
const bloodPic=(f,s)=>pix('blood'+f+s,72,60,x=>{const R=(i,n)=>rnd(i+s*17,n),sp=[9,17,22,25][f],r0=[10,10,7,4][f];for(const[c,d]of[['#8a0614',0],['#e0142a',1.3]])for(let i=0;i<15;i++){const a=i/15*6.2832,q=sp*(.5+R(i,1)*.95);if(i%2&&f<3){limb(x,Math.max(.5,(r0*.5-d)*1.3),c,36,32,36+Math.cos(a)*q,32+Math.sin(a)*q*.8)}disc_(x,36+Math.cos(a)*q,32+Math.sin(a)*q*.8+f*2,r0*(.35+R(i,2)*.6)-d,c)}if(f<2)disc_(x,31,27,r0*.4,'#ff6a70')},'#3a0410',1);
const splashPic=f=>pix('splash'+f,48,40,x=>{for(let i=0;i<7;i++){const u=i/6*2-1,h=[14,26,18,8][f]*(1-.6*Math.abs(u));limb(x,4,i%2?'#ffffff':'#8fe0ff',24+u*10,36,24+u*(14+f*3),36-h);disc_(x,24+u*(15+f*3),36-h-2,2.4,'#ffffff')}oval(x,24,36,16+f*2,3,'#ffffff')},'#1478b0');
const starPic=f=>pix('star'+f,26,12,x=>{for(let i=0;i<3;i++){const a=f*.8+i*2.1,X=13+Math.cos(a)*9,Y=6+Math.sin(a)*3;poly(x,'#ffe14d',X,Y-3,X+1,Y-1,X+3,Y,X+1,Y+1,X,Y+3,X-1,Y+1,X-3,Y,X-1,Y-1)}});
const KIND=['tourist','lady','seller'];
function addPed(k,side,d,force){peds.push({k,side,x:side<0?L-46-Math.random()*16:R+40+Math.random()*16,d,h:0,st:'calm',t:Math.random()*3,rot:0,force})}
const PV=()=>gal&&!gal.s.start?0:g.over?road(g)*Math.max(0,1-since()/1.1):road(g);
function hitPed(q,c){const odds={never:0,rare:.15,often:.5,always:1}[blood],bad=q.force?q.force==='blood':Math.random()<odds,V=gal?0:road(g);q.st=bad?'blood':'hit';q.t=0;q.vd=V*(bad?1.12:1.3);q.d=Math.max(q.d,g.dist+40);q.vx=q.side*(bad?0:q.k==='tourist'?75:12);q.vh=bad?60:300;shake=Math.max(shake,8);
  const Y=PY-(q.d-g.dist);if(bad){splats.push({x:q.x,d:q.d+20,t:0,s:Math.random()*3|0});for(let i=0;i<26;i++)parts.push({x:q.x,y:Y,h:26,vh:90+Math.random()*230,vx:(Math.random()-.5)*300,vy:-80+Math.random()*120,t:.5+Math.random()*.5,r:3+Math.random()*4,c:i%3?'#e0142a':'#8a0614'});toss({tourist:'camera',lady:'bag',seller:'cone'}[q.k],q.x,Y,{f:60});toss('hat',q.x,Y,{f:60});noise(.5,.25,600)}
  else{if(q.k==='seller'){q.goo=1;for(let i=0;i<16;i++)toss(['scoopP','scoopW','cone'][i%3],q.x,Y,{v:320,f:60})}if(q.k==='lady')toss('bag',q.x,Y);tone(900,1700,.18,.07);tone(1700,500,.5,.05,'triangle')}}
function pedStep(dt){const V=PV();while(nextPed<g.dist+2800){const i=Math.round(nextPed);if(nextPed>300&&!inGap(g,nextPed,130))addPed(KIND[Math.random()*3|0],Math.random()<.55?-1:1,nextPed);nextPed+=170+Math.random()*420}
  for(const q of peds){q.t+=dt;const a=q.d-g.dist;if(q.st==='calm'&&a<620&&!gal)q.st='panic';
    if(q.st==='calm'||q.st==='panic'){for(const c of g.cars)if(c.kind==='husk'&&c.over&&Math.abs(PY-c.y-a)<(q.force?140:58)&&(q.side<0?c.x<q.x+34:c.x>q.x-34)&&Math.abs(c.x-q.x)<130){hitPed(q,c);break}}
    else{q.d+=q.vd*dt;q.x+=q.vx*dt;q.vh-=480*dt;q.h+=q.vh*dt;if(q.h<=0&&q.vh<0){q.h=0;if(q.st==='hit'){q.st='dazed';q.t=0;q.vx=0;if(q.st==='sea')noise(.3,.4,2600)}q.vd=Math.max(0,q.vd-V*1.1*dt)}}}
  peds=peds.filter(q=>q.d-g.dist>-130&&q.d-g.dist<4200&&!(q.st==='blood'&&q.t>1.3));for(const q of splats)q.t+=dt;splats=splats.filter(q=>q.d-g.dist>-130)}
function drawPed(q){if((q.style||people)==='model'&&q.st!=='blood'&&q.st!=='sea')return drawModelPed(q);const a=q.d-g.dist,fl=q.side>0;if(a>2400)return;const U_=1.18;
  if(q.k==='seller'&&q.st!=='hit'&&q.st!=='dazed'&&q.st!=='sea'&&q.st!=='blood')blit(cartPic(),q.x+q.side*40,a+4,0,U_,.5,.97);
  if(q.st==='calm')return blit(pedPic(q.k,'calm'+(Math.floor(q.t*(q.k==='lady'?4:1.4))%(q.k==='tourist'?3:2)===1?1:0)),q.x,a,0,U_,.5,.97,fl);
  if(q.st==='panic')return blit(pedPic(q.k,'panic'),q.x,a,Math.abs(Math.sin(q.t*13))*9,U_,.5,.97,Math.floor(q.t*7)%2);
  if(q.st==='blood')return blit(bloodPic(Math.min(3,q.t/.13|0),q.k.length%3),q.x,a,q.h+26,1.7);
  if(q.st==='hit')return blit(pedPic(q.k,q.goo?'goo':'air',Math.floor(q.t*11)%8),q.x,a,q.h+26,U_);
  if(q.st==='sea')return q.t<.6&&blit(splashPic(Math.min(3,q.t/.13|0)),q.x,a,0,2,.5,.95);
  blit(pedPic(q.k,q.goo?'goo':'air',2),q.x,a,8,U_);blit(starPic(Math.floor(q.t*9)%8),q.x,a,44,1.4)}

// ---- Money. Flat notes lie thick on the road where cars lose grip; a few big ones tumble through the air for show.
function fillQuad(p,c){ax.fillStyle=c;let y0=1e9,y1=-1e9;for(const q of p){y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}y0=Math.max(0,Math.round(y0));y1=Math.min(LH,Math.max(y0+1,Math.round(y1)));for(let y=y0;y<y1;y++){let a=1e9,b=-1e9;const Y=clamp(y+.5,Math.min(...p.map(q=>q[1]))+.01,Math.max(...p.map(q=>q[1]))-.01);for(let i=0;i<p.length;i++){const m=p[i],n=p[(i+1)%p.length];if((m[1]<=Y)!==(n[1]<=Y)){const x=m[0]+(n[0]-m[0])*(Y-m[1])/(n[1]-m[1]);a=Math.min(a,x);b=Math.max(b,x)}}if(b>a)ax.fillRect(Math.round(a),y,Math.max(1,Math.round(b)-Math.round(a)),1)}}
function flatNote(x,a,an,v){const cs=Math.cos(an),sn=Math.sin(an),q=(w,l)=>[[-w,-l],[w,-l],[w,l],[-w,l]].map(([p,r])=>{const s=S(x+p*cs-r*sn,a+p*sn+r*cs,.5);return[s[0]*lowS,s[1]*lowS]});fillQuad(q(13.5,7.5),'#1f6b45');fillQuad(q(12,6),v<.5?'#a9e39a':'#c6f2b4');fillQuad(q(4,3.6),'#eefff0');fillQuad(q(1.3,2.4),'#1f6b45')}
function cashTrail(){const end=-(cam.D-66);for(let i=Math.ceil((g.dist-14)/3.6);i*3.6>g.dist+end;i--){const d=i*3.6,x=wasAt(d);if(x===null)break;if(!spillAt(d)||inGap(g,d))continue;const a=d-g.dist,sp=26-a*.34;flatNote(x+(rnd(i,61)*2-1)*sp,a,rnd(i,62)*6.28,rnd(i,63))}}
let spills=[];const spillAt=d=>spills.some(s=>d>=s[0]&&d<=s[1]);
const notePic=f=>pix('note'+f,30,22,x=>{x.translate(15,11);x.rotate([-.35,.1,.45,.9,.2,-.6][f]);const s=[1,.72,.3,.8,1,.45][f];x.scale(1,s);box_(x,-12,-6.5,24,13,'#1f6b45');box_(x,-10.8,-5.3,21.6,10.6,f%2?'#8fd486':'#b8ecaa');oval(x,0,0,4.6,4.2,'#eefff0');box_(x,-1,-2.6,2,5.2,'#1f6b45');for(const s of[-1,1])box_(x,s*8-1.2,-1.2,2.4,2.4,'#1f6b45')},'#0b3a24');
const flutter=(x,y,v=1)=>notes.push({x,y,h:24+Math.random()*16,vh:(70+Math.random()*110)*v,vx:(Math.random()-.5)*170,t:0,s:Math.random()*6});

// ---- Everything above, moved and drawn.
function lookReset(){booms=[];bits=[];wisps=[];notes=[];peds=[];splats=[];spills=[];nextPed=0;drag=0;lean.v=lean.x=yaw_.x=yaw_.v=bob.x=bob.v=0;pull=-1;if(typeof hairX!=='undefined')hairX=hairX.map(()=>0)}
const lean={x:0,v:0},yaw_={x:0,v:0},bob={x:0,v:0},lever={x:0,v:0};let pull=-1,drag=0,hairX=[0,0,0,0,0,0],lastVx=0,puffN=0,PULL=.95,noteN=0;
function lookStep(dt){const p=g.p,V=PV();pedStep(dt);
  for(const q of booms){q.t+=dt;q.y+=V*.07*dt;q.h+=26*dt}booms=booms.filter(q=>q.t<BOOMT);
  for(const q of bits){q.t+=dt;const air=q.h>0||q.vh>0;q.x+=q.vx*dt;q.y+=(q.vy+V*(air?.42:1))*dt;if(air){q.vh-=(q.light?300:560)*dt;if(q.light){q.vh=Math.max(q.vh,-75);q.vx+=Math.sin(q.t*9+q.r)*240*dt}q.h+=q.vh*dt;q.r+=q.vr*dt*(q.light?.45:1);if(q.h<=0){q.h=0;if(!q.light&&q.vh<-120){q.vh*=-.45;q.vx*=.7}else{q.vh=0;q.vx=q.vy=0}}}}bits=bits.filter(q=>q.y<PY+125).slice(-130);
  for(const q of wisps){q.t+=dt;q.x+=q.vx*dt;q.y+=V*(q.own??.3)*dt;q.h+=q.vh*dt}wisps=wisps.filter(q=>q.t<q.T&&q.y<PY+130).slice(-90);
  for(const q of notes){q.t+=dt;q.x+=(q.vx+Math.sin(q.t*8+q.s)*90)*dt;q.y+=V*(q.h>0?.2:1)*dt;q.vh=Math.max(-85,q.vh-330*dt);q.h=Math.max(0,q.h+q.vh*dt)}notes=notes.filter(q=>q.y<PY+125).slice(-60);
  // The body is on springs: it leans away from the turn, overshoots a little, then settles.
  const spring=(s,to,k,c)=>{s.v+=((to-s.x)*k-s.v*c)*dt;s.x+=s.v*dt};const over=g.over;
  spring(yaw_,over?0:clamp(p.vx*.0014,-.56,.56),700,42);const acc=clamp((p.vx-lastVx)/Math.max(dt,.004),-5000,5000);lastVx=p.vx;
  spring(lean,over?0:clamp(-p.vx*.00034-acc*.000012,-.15,.15),190,9);spring(bob,over?0:Math.abs(p.vx)*.0035+(g.rush>0?.8:0)+(Math.sin(g.dist/210)>.96?1.2:0),260,11);
  spring(lever,clamp(-acc*.00008-p.vx*.0005,-.5,.5),160,6);
  // White smoke from the back tyres on a hard flick.
  if(!over&&Math.abs(p.vx)>230||Math.abs(acc)>3800&&Math.abs(p.vx)>120&&!over){puffN+=dt*75;while(puffN>1){puffN--;for(const s of[-1,1])wisp(p.x+s*19-Math.sign(p.vx)*8,p.y+36+Math.random()*10,3,3+Math.random()*7,'white',.34+Math.random()*.22,-p.vx*.18+(Math.random()-.5)*50,34)}}
  if(pull>=0){pull+=dt;if(pull>PULL)pull=-1}
  // He takes a drag now and then, but never while his hand is needed.
  drag+=dt;if(drag>9)drag=0;if(!over&&!(gal&&!gal.s.start)&&Math.random()<dt*(drag>1.5&&drag<2.4?22:2))wisp(...cigAt(),drag>1.5&&drag<2.4?1.9:1.1,'white',.5,(Math.random()-.5)*14,18);
  for(let i=0;i<hairX.length;i++)hairX[i]+=((i?hairX[i-1]*1.22:-p.vx*.0032)-hairX[i])*Math.min(1,dt*(15-i*1.4));
  const on=g.pow?.k==='spill';if(on){if(!spills.length||spills.at(-1)[2])spills.push([g.dist-20,g.dist,0]);spills.at(-1)[1]=g.dist;noteN+=dt*20;while(noteN>1){noteN--;flutter(p.x+(Math.random()-.5)*44,p.y+22)}}else if(spills.length)spills.at(-1)[2]=1;spills=spills.filter(s=>s[1]>g.dist-400);
  for(const c of g.cars)if(c.spinT>0&&c.chain?.weak==='spill'&&Math.random()<dt*26)flutter(c.x+(Math.random()-.5)*40,c.y+14,.9);
  if(on&&!g.rush)trail.push({x:p.x,d:g.dist,t:perf})}
const cigAt=()=>[g.p.x-26+Math.sin(yaw_.x)*20,g.p.y+4,(drag>1&&drag<2.6?44:27)+upNow];
function lookThings(add){if(spills.length)add(-34.5,cashTrail,1);
  for(const q of splats)add(q.d-g.dist,()=>{const a=q.d-g.dist;for(let i=0;i<7;i++){const X=q.x+(rnd(i,q.s)-.5)*60,A=a+(rnd(i,q.s+5)-.5)*70,w=6+rnd(i,9)*12;fillQuad([[-w,0],[0,-w*.8],[w,0],[0,w*.8]].map(([m,n])=>{const s=S(X+m,A+n,0);return[s[0]*lowS,s[1]*lowS]}),i%2?'#b00c20':'#8a0614')}},1);
  for(const q of peds)add(q.d-g.dist,()=>drawPed(q));
  for(const q of booms)if(q.t>=0)add(PY-q.y-6,()=>{let f=0,t=q.t;while(f<6&&t>FRAMES[f])t-=FRAMES[f++];blit(boomPic(q.s,f),q.x,PY-q.y,q.h,1.4*q.size,.5,.5,false,.92)});
  for(const q of bits)add(PY-q.y,()=>blit(bitPic(q.k,(Math.floor(q.r)%8+8)%8,q.c),q.x,PY-q.y,q.h+4,1.05*q.u,.5,.5,false,1));
  const puffs=c=>wisps.filter(q=>q.c===c).map(q=>{const u=q.t/q.T,p=S(q.x,PY-q.y,q.h);return[p[0]*lowS,p[1]*lowS,Math.max(.6,q.r*(u<.3?.5+u*1.7:1.15-(u-.3)*1.2)*1.5*Math.min(p[2],1.2*cam.f/cam.D)*lowS)]});
  const cloud=(c,E)=>{const P_=puffs(c);blob(P_,E,P_.length>3?1:.4);blob(P_,WC[c][0]);blob(P_.map(([x,y,r])=>[x-r*.12,y-r*.16,r*.84]),WC[c][1]);blob(P_.map(([x,y,r])=>[x-r*.2,y-r*.34,r*.5]),WC[c][2])};if(wisps.length){add(-38,()=>cloud('white','#7d86a0'));add(-10,()=>cloud('grey','#150a1c'))}
  for(const q of notes)add(PY-q.y-3,()=>{if(q.h<=0)flatNote(q.x,PY-q.y,q.s,.2);else blit(notePic(Math.floor(q.t*11+q.s)%6),q.x,PY-q.y,q.h,1.15)})}

// ---- Your car, in layers: wheels stay on the road, the body leans on top of them, then the driver, the slot machine and his hair.
function leanStamp(s,X,Y,k,cx,dy){const z=k*lowS/s.s,w=Math.max(1,Math.round(s.w*z)),h=Math.max(1,Math.round(s.h*z)),x=Math.round(X*lowS-s.ox*z),y=Math.round(Y*lowS-s.oy*z)+dy,off=i=>Math.round((x+i-cx)*lean.x);let a=0;for(let i=1;i<=w;i++)if(i===w||off(i)!==off(a)){ax.drawImage(s.c,a*s.w/w,0,(i-a)*s.w/w,s.h,x+a,y+off(a),i-a,h);a=i}return[x,y,z]}
const blob=(pts,c,grow=0)=>{ax.fillStyle=c;for(const[x,y,r]of pts){const q=r+grow;for(let j=-Math.ceil(q);j<=q;j++){const d=Math.sqrt(Math.max(0,q*q-j*j));if(d>.3)ax.fillRect(Math.round(x-d),Math.round(y+j),Math.max(1,Math.round(d*2)),1)}}};
const bone=(a,m,b,r0,r1,n=9)=>[...Array(n)].map((_,i)=>{const t=i/(n-1),q=1-t;return[q*q*a[0]+2*q*t*m[0]+t*t*b[0],q*q*a[1]+2*q*t*m[1]+t*t*b[1],r0+(r1-r0)*t]});
function carNew(c){const rot=c.husk?c.rot:g.over?c.rot:yaw_.x,nose=c.husk?0:Math.sin(rot)*20,a=PY-c.y,X=c.x+nose,p=S(X,a,c.up),n=pal.night;yawNow=c.husk?0:rot;
  if(c.up>-3&&!c.gap)ghostAt('soft',X+4,a-4,c.w*1.18*carW,c.h*1.15);
  if(c.husk){stamp(sprite('all2',c.rot,c.roll,a,'',1),p[0],p[1],p[2]);return}
  const cx=p[0]*lowS,dy=Math.round(bob.x),fl=c.flash,px=p[2]*lowS,put=(t,x=p[0],y=p[1])=>{const s=sprite(t,rot,0,a,fl);return{s,q:leanStamp(s,x,y,p[2],cx,dy)}},at=(o,...v)=>{const[A,B]=o.s.at(...v),x=o.q[0]+A*o.q[2];return[x,o.q[1]+B*o.q[2]+Math.round((x-cx)*lean.x)]};
  // The lever pull. His arm is two bones that never change length, so when the lever is out of reach his body leans over instead.
  const u=pull<0?0:pull/PULL,ease=v=>v*v*(3-2*v),e=pull<0?0:u<.3?ease(u/.3):u<.74?1:ease(Math.max(0,1-(u-.74)/.26)),down=u<.34?0:u<.52?((u-.34)/.18)**2:u<.72?1:Math.max(0,1-(u-.72)/.1),th=down*.95+lever.x*.5,sw=lever.x*.5,so=SEATS['slot2_'+clamp(Math.round(slide.x*.53/SEAT.step),-3,3)];
  const LX=so.x+22,LY=so.y+7.5,LZ=so.z,UP=15,FORE=15,knob3=[LX+1.5+sw*9,LY+17*Math.cos(th),LZ+17*Math.sin(th)],rest3=[-4,24,-10],hand3=knob3.map((v,i)=>rest3[i]+(v-rest3[i])*e+(i===1?Math.sin(e*Math.PI)*7:0)),sh3=[.5,29,0].map((v,i)=>v+[4,-.5,3][i]*e);
  {const d=Math.hypot(...hand3.map((v,i)=>v-sh3[i])),far=UP+FORE-.6;if(d>far)for(let i=0;i<3;i++)sh3[i]+=(hand3[i]-sh3[i])*(1-far/d)}
  const tip=[sh3[0]-.5,sh3[2]]; // how far he leans: across, and back
  stamp(sprite('wheels2',rot,0,a,fl),p[0],p[1],p[2]);const body=put('body2'),r=headR(+headSize),beat=!g.over&&Math.sin(perf*11)>.35?1:0;const tx_=p[0]+tip[0]*p[2],ty_=p[1]+tip[1]*.62*p[2],torso=put('torso2',tx_,ty_);
  const SK=fl==='gold'?'#ffdf6a':'#f2b688',SL=fl==='gold'?'#e8a81c':'#ffd21f',LN='#120a1e',rod=(A,B,r0,r1)=>[0,1,2,3,4,5,6].map(i=>[A[0]+(B[0]-A[0])*i/6,A[1]+(B[1]-A[1])*i/6,(r0+(r1-r0)*i/6)*px]),arm=(pts,cut)=>{blob(pts,LN,1);blob(pts.slice(0,cut),SL);blob(pts.slice(cut),SK)};
  // Left arm: on the door, or up at his mouth with the cigarette.
  const up=drag>1&&drag<2.6&&!g.over?Math.min(1,(drag-1)*6,(2.6-drag)*6):0,mixP=(A,B,u)=>[A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u],hand=mixP(at(body,-21.5,19,-7),at(torso,-9-r*1.15,31+r*.5,-6),up),sh=at(torso,-15.5,28,-1),el=at(body,-24,23,0);
  arm([...rod(sh,el,3,2.7),...rod(el,hand,2.6,2.1)],4);ax.fillStyle='#ffffff';ax.fillRect(hand[0]-4|0,hand[1]-1|0,3,1);ax.fillStyle=Math.floor(perf*6)%3?'#ff7a1c':'#ffe14d';ax.fillRect(hand[0]-5|0,hand[1]-1|0,1,1);
  // The head turns into the corner a little before the car does, and nods to the music.
  const hs_=sprite('head'+headSize,clamp(rot*1.35,-.62,.62),0,a,fl),hq=leanStamp(hs_,tx_-tip[0]*.3*p[2],ty_+beat/lowS,p[2],cx,dy),head={s:hs_,q:hq};
  const sk='slot2_'+clamp(Math.round(slide.x*.53/SEAT.step),-3,3),hop=g.over?0:g.rush>0?Math.floor(perf*16)%2:Math.sin(g.dist/38)>.55?1:0,slot=put(sk,p[0],p[1]-hop/lowS);
  face_(slot,cx);
  // The lever swings loose in turns. When a rush starts he reaches back, still facing forward, and hauls it down.
  const piv=at(slot,LX,LY,LZ),knob=at(slot,LX+1.5+sw*9,LY+17*Math.cos(th),LZ+17*Math.sin(th)),stick=bone(piv,mixP(piv,knob,.5),knob,1*px,1*px,8);
  blob(stick,LN,1);blob(stick,'#dfe9f4');const kn=[[...knob,3.5*px]];blob(kn,LN,1);blob(kn,fl==='gold'?'#ffc81e':'#ff2436');blob([[knob[0]-1.2*px,knob[1]-1.2*px,1.1*px]],'#ffd0d0');
  if(pull>=0){const d3=hand3.map((v,i)=>v-sh3[i]),d=Math.max(4,Math.hypot(...d3)),n3=d3.map(v=>v/d),t=d/2,out_=Math.sqrt(Math.max(0,UP*UP-t*t)),pole=[.55,1,-.35],k=pole.reduce((q,v,i)=>q+v*n3[i],0),side=pole.map((v,i)=>v-k*n3[i]),sl=Math.hypot(...side)||1,el3=sh3.map((v,i)=>v+n3[i]*t+side[i]/sl*out_);
    const W3=WIDE*carW,pt=q=>at(body,q[0]/W3,q[1],q[2]),s0=pt(sh3),el=pt(el3),h0=pt(hand3),h=mixP(h0,knob,e);
    // Shirt sleeve to just above the elbow, then bare arm. The elbow is a little wider than the arm on either side of it.
    arm([...rod(s0,el,3.5,2.8),[...el,2.9*px],...rod(el,h,2.7,2)],5);blob([[h[0],h[1],3.1*px]],LN,1);blob([[h[0],h[1],3.1*px]],SK);ax.fillStyle=fl==='gold'?'#c98a10':'#b8734a';ax.fillRect(Math.round(h[0]-2*px),Math.round(h[1]+.8*px),Math.round(4*px),1)}
  // The hair: one windswept mane from the crown of his head down to the tips. Each lock lies over the head first, then streams free.
  // The same wave runs the whole way, small at the crown and bigger at the ends.
  const HC=fl==='gold'?['#e8a81c','#ffdf6a','#b87a10']:['#b9601f','#e8a04a','#8a4214'],V=g.over?0:1,cy=31.5+r*.9,ON=4,strand=(s,n)=>{const out=[];for(let i=0;i<ON+6;i++){const wave=Math.sin(perf*15-i*.95+n*1.7)*V;
      if(i<ON){const th=.15+i*.42,R_=r*1.04,sx_=Math.sin(th*.8+.25)*s,[X,Y]=at(head,-9+sx_*R_,cy+Math.cos(th)*R_*.98+r*.1,-2+Math.sin(th)*R_*Math.sqrt(Math.max(.1,1-sx_*sx_)));out.push([X+wave*(.25+i*.22)*px,Y,r*(.3+i*.045)*px])}
      else{const k=i-ON+1,t=k/6,b=out[ON-1];out.push([b[0]-s*r*.2*t*px+(hairX[k-1]*k*1.1+wave*(.9+t*1.5))*px,b[1]+(k*r*.3+Math.cos(perf*12-i+n)*t*V)*px,Math.max(.7,r*(.44-.3*t)*px)])}}return out};
  const mane=[-.8,.8,-.4,.4,0].map(strand);for(const l of mane)blob(l,LN,1);for(const l of mane)blob(l,HC[0]);
  const line=(l,c,from=0)=>{ax.fillStyle=c;for(let i=from;i<l.length-1;i++){const[x,y]=l[i],[X2,Y2]=l[i+1],n=Math.max(1,Math.round(Math.max(Math.abs(Y2-y),Math.abs(X2-x))));for(let j=0;j<n;j++)ax.fillRect(Math.round(x+(X2-x)*j/n),Math.round(y+(Y2-y)*j/n),1,1)}};
  [-.62,.15,.7].forEach((s,i)=>line(strand(s,i+.5),HC[2],1));[-.3,.42].forEach((s,i)=>line(strand(s,i+2),HC[1]));
}
// The reels and bulbs on the front of the machine, leaning with the car.
function face_(o,cx){const s=o.s,[x,y,z]=o.q,ly=X=>Math.round((X-cx)*lean.x),hit=shake>6&&g.rush<=0;s.bulbs.forEach(([A,B],i)=>{const on=g.rush>0?Math.floor(perf*10+i)%2:hit?Math.floor(perf*24+i*3)%2:i+.5<U.uBulb.value,b=Math.max(2,Math.round(2.7*lowS)),X=x+A*z;ax.fillStyle=on?'#ffff92':'#6d4900';ax.fillRect(X-b/2|0,y+B*z-b/2+ly(X)|0,b,b)});
  const[A,B]=s.reel,k=Math.max(1,Math.round(39*lowS*(cam.f/cam.D)/28)),slope=(B[1]-A[1])/(B[0]-A[0]||1)+lean.x,mx=x+(A[0]+B[0])/2*z,my=y+(A[1]+B[1])/2*z+ly(mx),wide=Math.min(28*k,Math.round((B[0]-A[0])*z));for(let i=0;i<wide;i++){const u=Math.floor(i/wide*28);ax.drawImage(rc,u,0,1,13,Math.round(mx-wide/2)+i,Math.round(my-6.5*k+((Math.min(2,Math.floor(u/9))-1)*wide/3)*slope),1,13*k)}}

// ---- Lettering. Hard-edged letters with a fade from light to dark, a bright top line and a thick dark edge.
const FONTS={press:['Press Start 2P','"Press Start 2P"',.78,0],jersey:['Jersey 15','"Jersey 15"',1.5,0],silk:['Silkscreen','700 "Silkscreen"',1.02,0],bungee:['Bungee','"Bungee"',.98,0]};
const TX=new Map(),tcv=document.createElement('canvas'),tcx=tcv.getContext('2d',{willReadFrequently:true});
function fancy(s,z,c,f=font){const F=FONTS[f],q=f==='press'||f==='silk'?Math.max(1,Math.round(z*F[2]*hs/8))*8:Math.max(9,Math.round(z*F[2]*hs)),key=s+'|'+q+c+f;let o=TX.get(key);if(o)return o;if(TX.size>500)TX.clear();
  const m=F[1].match(/^(\d+ )?(.*)$/),fs=(m[1]||'')+q+'px '+m[2]+',monospace';tcx.font=fs;const w=Math.ceil(tcx.measureText(s).width)+8,h=q+10;tcv.width=w;tcv.height=h;tcx.font=fs;tcx.textBaseline='alphabetic';tcx.fillStyle='#fff';tcx.fillText(s,4,q+3);const d=tcx.getImageData(0,0,w,h).data,on=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d[(y*w+x)*4+3]>120;
  let top=h,bot=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(on(x,y)){top=Math.min(top,y);bot=Math.max(bot,y)}const e=q>=24?2:1,cv=document.createElement('canvas');cv.width=w;cv.height=h+2;const x2=cv.getContext('2d'),I=x2.createImageData(w,h+2),p=I.data,C=rgb(c),set=(x,y,k)=>{const j=(y*w+x)*4;p[j]=k[0]*255;p[j+1]=k[1]*255;p[j+2]=k[2]*255;p[j+3]=255},small=q<12;
  for(let y=0;y<h+2;y++)for(let x=0;x<w;x++){if(on(x,y)){const u=(y-top)/Math.max(1,bot-top),b=Math.floor(u*6)/5;set(x,y,snap(small?(u<.4?mixA(C,[1,1,1],.45):C):!on(x,y-1)&&u<.6?[1,1,1]:b<.5?mixA(mixA(C,[1,1,1],.6),C,b*2):mixA(C,mixA(C,[.35,.05,.3],.55),b*2-1)))}else{let t=0;for(let i=-e;i<=e&&!t;i++)for(let j=-e-1;j<=e;j++)if(on(x+i,y+j)){t=1;break}if(t)set(x,y,[.07,.03,.12])}}
  x2.putImageData(I,0,0);o={cv,w,base:q+3};TX.set(key,o);return o}
// 'mix' is the owner's choice: Bungee for the big shouts, Press Start 2P for scores and small text.
function fancyTxt(s,x,y,z,c,al,f){f??=font==='mix'?(al==='center'&&z>=20?'bungee':'press'):font;const o=fancy(s,z,c,f);x=Math.round(x*hs);y=Math.round(y*hs);hud.drawImage(o.cv,al==='left'?x-4:al==='right'?x-o.w+4:Math.round(x-o.w/2),y-o.base)}
// The fonts side by side.
function fontSheet(){rect(0,0,VW,VH,'#120a2e');let y=52;txt_old('BEFORE',VW/2-160,y-22,11,'#ff6ac1','left');txt_old('12450 TRIPLE x12',VW/2-160,y+6,20,'#ffd34d','left');y+=74;for(const k in FONTS){fancyTxt(FONTS[k][0],VW/2-160,y-24,11,'#8fe9ff','left','press');fancyTxt('SCORE 12450',VW/2-160,y+6,20,'#ffffff','left',k);fancyTxt('TRIPLE!',VW/2-160,y+42,30,'#ff7ae0','left',k);fancyTxt('x12',VW/2+168,y+42,38,'#ffd34d','right',k);y+=112}}
