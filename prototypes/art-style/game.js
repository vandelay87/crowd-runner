// PROTOTYPE. Runs the rules, hands the same scene to whichever style is on, and draws the score, bar and multiplier on top.
const $=id=>document.getElementById(id),hud=$('hud').getContext('2d');
const STYLES=['a','b','c'],NAME={a:'A  Arcade sprites',b:'B  Pixel-filtered 3D',c:'C  Crisp 3D'},TIMES=['auto','afternoon','sunset','night'],TN={auto:'Time: auto',afternoon:'Afternoon',sunset:'Sunset',night:'Night'},GRAIN={chunky:180,medium:240,fine:320};
let style=STYLES.includes(location.hash.slice(1))?location.hash.slice(1):'a',time='auto',grain='medium',demo=true,g,tx=180,live=true,best=0,keys={},overAt=0,last=null,parts=[],pops=[],rings=[],smoke=[],freeze=0,slow=0,shake=0,flash=0,shakeX=0,shakeY=0,ac,perf=0,fx={slow:true,sound:false},scale=1,lowS=.67,LW=240,LH=427,bench=null,times=[];
const Q=new URLSearchParams(location.search);if(TIMES.includes(Q.get('time')))time=Q.get('time');if(GRAIN[Q.get('grain')])grain=Q.get('grain');
function size(){const d=Math.min(2,devicePixelRatio||1),iw=innerWidth,ih=innerHeight;scale=Math.min(iw/360,ih/640);VW=clamp(iw/scale,360,900);VH=clamp(ih/scale,640,820);const w=VW*scale,h=VH*scale;
  const n=Math.max(1,Math.round(360*scale*(devicePixelRatio||1)/GRAIN[grain]));LW=Math.ceil(w*(devicePixelRatio||1)/n);LH=Math.ceil(h*(devicePixelRatio||1)/n);lowS=LW/VW;
  for(const id of['gl','px','hud']){const c=$(id);c.style.width=w+'px';c.style.height=h+'px'}$('box').style.width=w+'px';$('box').style.height=h+'px';$('px').width=LW;$('px').height=LH;
  const low=style!=='c';hud.canvas.width=low?LW:Math.round(w*d);hud.canvas.height=low?LH:Math.round(h*d);$('hud').style.imageRendering=low?'pixelated':'auto';$('px').hidden=style!=='a';$('gl').style.visibility=style==='a'?'hidden':'visible';
  if(style!=='a')size3d(style,Math.round(w*d),Math.round(h*d),LW,LH);sprites.clear();sky2key=sky3key=''}
function setStyle(s){style=s;try{history.replaceState(null,'','#'+s)}catch{}size();labels()}
addEventListener('hashchange',()=>{const s=location.hash.slice(1);if(STYLES.includes(s)&&s!==style)setStyle(s)});addEventListener('resize',size);
function reset(){g=newGame(Math.floor(Math.random()*1e6),{});tx=180;live=true;parts=[];pops=[];rings=[];smoke=[];freeze=slow=shake=flash=0}reset();
function play(){if(bench)return;if(!ac)try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch{}ac?.resume?.();fx.sound=true;if(demo){demo=false;reset();labels()}else if(g.over&&performance.now()-overAt>700)reset()}
const H_=$('hud');H_.addEventListener('pointerdown',e=>{H_.setPointerCapture(e.pointerId);last=e.clientX;play()});H_.addEventListener('pointermove',e=>{if(last===null||demo)return;tx=clamp(tx+(e.clientX-last)/scale*1.6,L+20,R-20);last=e.clientX});for(const n of['pointerup','pointercancel'])H_.addEventListener(n,()=>last=null);
addEventListener('keydown',e=>{if(!$('panel').hidden)return;if('123'.includes(e.key)){setStyle(STYLES[e.key-1]);return}keys[e.key]=1;if([' ','Enter','ArrowLeft','ArrowRight','a','d'].includes(e.key)){e.preventDefault();if(!e.repeat)play()}});
addEventListener('keyup',e=>{delete keys[e.key];if(/Arrow(L|R)|^[ad]$/.test(e.key))tx=g.p.x+g.p.vx*.06});addEventListener('blur',()=>keys={});
function botSteer(){const p=g.p,bad=x=>g.cars.some(c=>(c.kind==='car'||c.kind==='truck')&&c.y<p.y&&p.y-c.y<road(g)*.72&&Math.abs(c.x-x)<(c.w+p.w)/2+6);
  const v=g.cars.find(c=>c.kind==='rival'&&Math.abs(c.y-p.y)<35&&Math.abs(c.x-p.x)<95);if(v&&!bad(v.x)){tx=v.x+(v.x<p.x?-50:50);return}
  if(bad(p.x)){const o=[66,142,218,294].filter(x=>!bad(x)).sort((a,b)=>Math.abs(a-p.x)-Math.abs(b-p.x));if(o.length)tx=o[0]}}
// Fire and smoke: each puff cools from white through orange to dark smoke.
const puff=(x,y,h,r,T=.7)=>smoke.push({x,y,h,r,T,t:T,s:Math.random()*6,vx:(Math.random()-.5)*120,vy:(Math.random()-.5)*60,vh:50+Math.random()*110});
const HEAT=['#fffbd0','#ffd93b','#ff8b1f','#d6321f','#4a3040','#2a2030'].map(rgb),puffC=q=>{const u=clamp(1-q.t/q.T,0,.99)*5,i=u|0;return mixA(HEAT[i],HEAT[i+1],u-i)};
function streaks(){const out=[];if(g.over)return out;const len=24+road(g)*.09,i0=Math.floor(g.dist/40);for(let i=i0-3;i<i0+30;i++){const v=rnd(i,50),w=rnd(i,51),a=i*40-g.dist;if(v<.45||a<-(cam.D-90))continue;out.push({x:180+(v<.72?-1:1)*(195+w*260),a,h:8+rnd(i,52)*110,len})}return out}
const SKINS={car:['hatch','sedan','van']};
function skin(c){if(c.skin)return c.skin;if(c.kind==='truck')return c.skin='truck';if(c.kind==='car')return c.skin=SKINS.car[c.hue];if(c.kind!=='rival')return c.skin='sedan';const r=c.pack%6;return c.skin=tod<.7?'cop':tod<1.5?(r%2?'gang':'cop'):['fbi','gang','fbi','cop','fbi','gang'][r]}
function sceneList(){const out=[];for(const c of g.cars){const t=skin(c),d=PY-c.y;if(d>3000)continue;if(c.kind==='husk'){const u=1-c.life/1.1,up=c.over?(c.x<180?150*u-420*u*u:150*Math.sin(u*2.4)):Math.sin(u*Math.PI)*(c.lift||55);out.push({type:t,x:c.x,y:c.y,w:c.w,h:c.h,up:up+(Math.abs(Math.sin(c.rot||0))*14),rot:.3,roll:c.rot||.01,husk:1});continue}
    out.push({type:t,x:c.x,y:c.y,w:c.w,h:c.h,up:0,rot:c.kind==='rival'?clamp(c.vx*.0011,-.5,.5):c.stun>0?c.vx*.0015:0,roll:0,flash:c.kind==='rival'&&c.st==='wind'&&Math.floor(c.tm*16)%2?'hit':''})}
  const p=g.p;if(g.over){const u=Math.min(1,since()/.9),off=g.why==='RAMMED OFF THE ROAD',d=p.x<180?-1:1;out.push({type:'player',x:p.x+(off?d*75*u:0),y:p.y,w:49,h:104,up:Math.sin(u*Math.PI)*85+(u<1?8:0),rot:.35*d*u,roll:u<1?u*d*6.283:0,husk:u<1})}
  else if(!(g.rush<=0&&p.inv>0&&Math.floor(p.inv*14)%2))out.push({type:'player',x:p.x,y:p.y,w:49,h:104,up:0,rot:clamp(p.vx*.0009,-.45,.45),roll:0,flash:g.rush>0&&Math.floor(g.t*8)%4===0?'rush':''});return out}
// ---- Score, bar and multiplier. Pixel styles use an 8x8 arcade font on the same coarse grid as the picture.
let hs=1;const pixel=()=>style!=='c';
function txt(s,x,y,z,c='#fff',al='center'){s=String(s);hud.textAlign=al;if(pixel()){const q=Math.max(1,Math.round(z*.78*hs/8))*8;hud.font=`${q}px "Press Start 2P",monospace`;x=Math.round(x*hs);y=Math.round(y*hs);if(al==='center'&&(s.length*q)%2)x+=.5;hud.fillStyle='#120a1e';const o=Math.max(1,q/8|0);for(const[a,b]of[[o,0],[-o,0],[0,o],[0,-o],[o,o]])hud.fillText(s,x+a,y+b);hud.fillStyle=c;hud.fillText(s,x,y)}
  else{hud.font=`italic ${z*1.08*hs}px "Racing Sans One",system-ui`;hud.lineJoin='round';hud.lineWidth=Math.max(3,z*.16)*hs;hud.strokeStyle='#160a2ccc';hud.strokeText(s,x*hs,y*hs);hud.fillStyle=c;hud.fillText(s,x*hs,y*hs)}}
function rect(x,y,w,h,c){hud.fillStyle=c;if(pixel()){const a=Math.round(x*hs),b=Math.round(y*hs);hud.fillRect(a,b,Math.max(1,Math.round((x+w)*hs)-a),Math.max(1,Math.round((y+h)*hs)-b))}else hud.fillRect(x*hs,y*hs,w*hs,h*hs)}
function bar(){const x0=VW/2-166,w=332/7,y=50,h=24,f=g.boost/C.seg,on=Math.floor(f+.001),K=['#ffe14d','#ffc93d','#ffae33','#ff8f2e','#ff6d2e','#ff4a3d','#ff2e63'];
  if(pixel()){rect(x0-5,y-5,342,h+10,'#ffffff');rect(x0-3,y-3,338,h+6,'#120a1e')}
  for(let i=0;i<7;i++){const a=g.rush>0?(f>i?1:0):clamp(f-i,0,1),x=x0+i*w+2,c=g.rush>0?(Math.floor(perf*12+i)%2?'#ffffff':'#ffd34d'):K[i],blink=i===6&&on===6&&g.rush<=0&&Math.floor(perf*6)%2;
    if(pixel()){rect(x,y,w-4,h,blink?'#92244a':'#3a2a50');if(a>0){rect(x,y,(w-4)*a,h,c);rect(x,y,(w-4)*a,5,'#ffffff');rect(x,y+h-5,(w-4)*a,5,'#92243f')}}
    else{const s=7,pg=(q,col)=>{hud.fillStyle=col;hud.beginPath();hud.moveTo((x+s)*hs,y*hs);hud.lineTo((x+s+(w-5)*q)*hs,y*hs);hud.lineTo((x+(w-5)*q)*hs,(y+h)*hs);hud.lineTo(x*hs,(y+h)*hs);hud.fill()};pg(1,blink?'#ff2e6399':'#160a2c99');if(a>0){hud.shadowColor=c;hud.shadowBlur=10*hs;pg(a,c);hud.shadowBlur=0}}}
  if(g.rush>0)txt('JACKPOT',VW/2,y+h*.5+(pixel()?7:10),pixel()?21:26,'#ff2e63')}
function drawHud(){hs=hud.canvas.width/VW;hud.clearRect(0,0,hud.canvas.width,hud.canvas.height);hud.textBaseline='alphabetic';
  for(const q of rings){const r=q.m*(1-q.t*1.6);hud.globalAlpha=pixel()?1:clamp(q.t*2,0,1);hud.strokeStyle='#fff';hud.lineWidth=(pixel()?3:5)*hs;hud.beginPath();for(let i=0;i<=24;i++){const t=P(q.x+Math.cos(i*Math.PI/12)*r,q.y+Math.sin(i*Math.PI/12)*r,10);hud.lineTo(t[0]*hs,t[1]*hs)}hud.stroke()}hud.globalAlpha=1;
  for(const c of g.cars)if(c.kind==='rival'){const t=P(c.x,c.y,52);if(c.st==='wind')txt('!',clamp(t[0],14,VW-14),Math.min(t[1],VH-60),30,'#ff4d52');const tail=P(c.x,c.y-c.h/2,20);if(c.y>g.p.y&&tail[1]>VH-64){const z=clamp(1.5-(c.y-g.p.y)/260,.6,1.4)*13,x=clamp(VW/2+(c.x-camx)*1.15,18,VW-18);if(pixel())for(let k=0;k<5;k++)rect(x-z*(k+1)/5,VH-82+k*z*.28,z*2*(k+1)/5,z*.3,'#ff4d52');else{hud.fillStyle='#ff4d52';hud.strokeStyle='#160a2ccc';hud.lineWidth=4*hs;hud.beginPath();hud.moveTo((x-z)*hs,(VH-60)*hs);hud.lineTo(x*hs,(VH-60-z*1.5)*hs);hud.lineTo((x+z)*hs,(VH-60)*hs);hud.closePath();hud.stroke();hud.fill()}}}
  if(!g.over&&g.mult>1){const t=P(g.p.x,g.p.y+58),u=clamp(g.multT/g.multMax,0,1),z=Math.min(44,22+g.mult*1.6),y=t[1]+8+z*.7;txt((pixel()?'x':'×')+g.mult,t[0],y,z,g.mult>=15?'#ff7ae0':g.mult>=6?'#ff8a3d':'#ffd34d');rect(t[0]-32,y+5,64,7,'#120a1e');rect(t[0]-31,y+6,62*u,5,u<.3?'#ff4d52':'#ffd34d')}
  for(const q of pops){const t=P(q.x,q.y,50);hud.globalAlpha=pixel()?1:Math.min(1,q.t*2);if(pixel()&&q.t<.25&&Math.floor(q.t*30)%2)continue;txt(q.s,clamp(t[0],90,VW-90),t[1]-(.9-q.t)*40,q.z,q.c)}hud.globalAlpha=1;
  if(flash>0){hud.globalAlpha=flash;rect(0,0,VW,VH,'#ff3c3c');hud.globalAlpha=1}
  const x0=VW/2-168;txt('SCORE',x0,18,11,'#ff6ac1','left');txt(g.score,x0,37,20,'#fff','left');txt('HIGH',VW/2+168,18,11,'#ff6ac1','right');txt(Math.max(best,demo?0:g.score),VW/2+168,37,20,'#ffd34d','right');if(!g.over)bar();
  if(demo&&!bench){txt('SUPER',VW/2,150,34,'#ffd34d');txt('SPIN OUT',VW/2,190,44,'#ff3ea5');if(perf%1<.65)txt('TAP TO PLAY',VW/2,226,21,'#fff')}
  if(bench)txt('SPEED TEST '+Math.ceil(bench.left),VW/2,130,21,'#ffd34d');
  if(!demo&&g.over&&since()>.9){txt('TOTALED',VW/2,190,46,'#ff4d52');txt(g.score,VW/2,240,40,'#ffd34d');txt(g.wrecks+' WRECKS',VW/2,272,20,'#fff');if(perf%1<.65)txt('TAP TO GO AGAIN',VW/2,316,20,'#fff')}}
function finish(){overAt=performance.now();if(!demo)best=Math.max(best,g.score)}
let prev=performance.now(),acc=0,lastBulb=0;
function frame(now){const raw=Math.max(0,now-prev),dt=Math.min(.05,raw/1000);prev=now;perf+=dt;const t0=performance.now();
  const want=time==='auto'?(demo&&!bench?(perf/9%1<.72?Math.floor(perf/9)%3:Math.min(2,Math.floor(perf/9)%3+(perf/9%1-.72)/.28)):g.t<20?0:g.t<30?(g.t-20)/10:g.t<50?1:g.t<60?1+(g.t-50)/10:2):TIMES.indexOf(time)-1,q=Math.round(want*8)/8;if(q!==tod||!frame.on){tod=q;pal=palette(tod);frame.on=1}
  if(freeze>0)freeze-=dt;else{const sp=slow>0?.35:1;slow-=dt;acc+=dt*sp;while(acc>=1/120){acc-=1/120;if(g.over)break;const k=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0);if(k&&!demo)tx=g.p.x+k*85;if(demo)botSteer();step(g,1/120,tx);
      for(const e of g.ev){react(e);if(['wreck','boom','smash','knock','end'].includes(e.e)){const n=e.e==='end'?26:e.e==='wreck'?13:6;for(let i=0;i<n;i++)puff(e.x+(Math.random()-.5)*36,e.y+(Math.random()-.5)*30,8+Math.random()*24,4+Math.random()*(e.e==='knock'?5:8),.45+Math.random()*.6);if(e.e==='wreck')burst(e.x,e.y,14,260,['#ffd34d','#ffb91f','#fff27a'])}}g.ev=[];if(g.over)finish();if(freeze>0){acc=0;break}}
    if(g.over){if(since()<1.6)aftermath(dt*sp);const off=g.why==='RAMMED OFF THE ROAD'?(g.p.x<180?-75:75)*Math.min(1,since()/.9):0;if(since()>.3&&Math.random()<dt*38)puff(g.p.x+off+(Math.random()-.5)*26,g.p.y+(Math.random()-.5)*40,22,6+Math.random()*9,.9);if(demo&&since()>2.2)reset()}
    for(const q of parts){q.x+=q.vx*dt*sp;q.y+=q.vy*dt*sp;q.vh-=500*dt*sp;q.h=Math.max(0,q.h+q.vh*dt*sp);q.t-=dt*sp}parts=parts.filter(q=>q.t>0).slice(-300);
    for(const q of smoke){q.x+=q.vx*dt*sp;q.y+=(q.vy+(g.over?0:road(g)*.3))*dt*sp;q.h+=q.vh*dt*sp;q.r+=14*dt*sp;q.t-=dt*sp}smoke=smoke.filter(q=>q.t>0&&q.y<PY+120).slice(-140)}
  for(const q of pops)q.t-=dt;pops=pops.filter(q=>q.t>0);for(const q of rings)q.t-=dt;rings=rings.filter(q=>q.t>0);shake=Math.max(0,shake-dt*38);flash=Math.max(0,flash-dt);shakeX=(Math.random()-.5)*shake*.8;shakeY=(Math.random()-.5)*shake*.8;
  // The slot machine: reels spin during a rush, then stop one by one.
  U.uT.value=perf;U.uBulb.value=Math.floor(g.boost/C.seg+.001);U.uRush.value=g.rush>0?1:0;if(g.rush>0){for(let i=0;i<3;i++)if(g.rush>1.5-i*.6||i===2&&g.rush>.25)reelPos[i]+=dt*(11+i*2);else reelPos[i]=Math.round(reelPos[i]);drawReels()}
  aim(g);const list=sceneList();if(style==='a')draw2d(list);else draw3d(style,list);drawHud();
  if(bench)benchStep(raw,performance.now()-t0,dt);requestAnimationFrame(frame)}
// Speed test: each style plays itself for 8 seconds at night, the heaviest scene.
function benchStep(raw,work,dt){const b=bench;b.left-=dt;if(b.skip>0){b.skip-=dt;return}b.f.push(raw);b.w+=work;b.s-=dt;if(b.s>0)return;const a=[...b.f].sort((x,y)=>x-y),sum=a.reduce((x,y)=>x+y,0);b.out.push(`${NAME[style].trim()}: ${(1000*a.length/sum).toFixed(0)} fps, slowest 1% ${(1000/a[Math.floor(a.length*.99)]).toFixed(0)} fps, ${(b.w/a.length).toFixed(1)} ms of work a frame`);
  b.i++;if(b.i<3){setStyle(STYLES[b.i]);Object.assign(b,{f:[],w:0,s:8,skip:1.5})}else{const o=b.out;bench=null;time=b.time;setStyle(b.was);$('result').textContent=o.join('\n')+`\nScreen ${innerWidth}x${innerHeight} at ${devicePixelRatio}x, pixels ${grain}`;$('panel').hidden=false}}
function labels(){$('name').textContent=NAME[style];$('time').textContent=TN[time];for(const b of document.querySelectorAll('[data-grain]'))b.className=b.dataset.grain===grain?'on':''}
const blurAll=fn=>e=>{e.currentTarget.blur();fn(e)};
$('prev').onclick=blurAll(()=>setStyle(STYLES[(STYLES.indexOf(style)+2)%3]));$('next').onclick=$('name').onclick=blurAll(()=>setStyle(STYLES[(STYLES.indexOf(style)+1)%3]));$('time').onclick=blurAll(()=>{time=TIMES[(TIMES.indexOf(time)+1)%4];labels()});$('more').onclick=blurAll(()=>{$('panel').hidden=false});$('close').onclick=()=>{$('panel').hidden=true};
for(const b of document.querySelectorAll('[data-grain]'))b.onclick=()=>{grain=b.dataset.grain;size();labels()};$('watch').onclick=()=>{demo=true;fx.sound=false;reset();$('panel').hidden=true};
$('test').onclick=()=>{$('panel').hidden=true;demo=true;fx.sound=false;reset();bench={i:0,out:[],f:[],w:0,s:8,skip:1.5,left:28.5,time,was:style};time='night';setStyle('a')};
size();labels();document.fonts?.load?.('16px "Press Start 2P"');document.fonts?.load?.('italic 16px "Racing Sans One"');requestAnimationFrame(frame);
