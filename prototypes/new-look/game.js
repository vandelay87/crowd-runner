// PROTOTYPE. Runs the rules and draws the score, bar and multiplier on top.
const $=id=>document.getElementById(id),hud=$('hud').getContext('2d');
const TIMES=['auto','afternoon','sunset','night'],TN={auto:'Changes as you drive',afternoon:'Afternoon',sunset:'Sunset',night:'Night'},GRAIN={chunky:180,medium:240,fine:320};
// What to compare. 'before' is the art style prototype's rules, 'crash' adds chain reactions, 'all' adds the power-ups too.
const MODES={all:['Everything',{power:true,chain:true}],crash:['Crashes only',{power:false,chain:true}],before:['Before',{power:false,chain:false}]},PNAME={spill:'MONEY SPILL',cannon:'COIN CANNON',gold:'SOLID GOLD'},PSAY={spill:'SPINS CARS BEHIND',cannon:'3 HITS = BOOM',gold:'RAMS BOUNCE OFF YOU'},PCOL={spill:'#7dff8a',cannon:'#ffd34d',gold:'#ffb91f'};
let gal=null,slowmo='off',zoom='off',mode='all',reels='before',len='1',clear_='solid',hurt='off',safe='off',party='full',cele=0,script=null,runs=[];
const opts=()=>({...MODES[mode][1],reels,powLen:+len,hurt:hurt==='on',safe:safe==='on'});
let look='both',slide={x:3,v:0,side:1},sparks=[],fwT=0,wasRush=false,mus=null;
let time='auto',grain='medium',demo=true,g,tx=180,live=true,best=0,keys={},overAt=0,last=null,parts=[],pops=[],rings=[],smoke=[],freeze=0,slow=0,shake=0,flash=0,shakeX=0,shakeY=0,ac,perf=0,fx={slow:true,sound:false},scale=1,lowS=.67,LW=240,LH=427,bench=null,times=[];
const Q=new URLSearchParams(location.search);if(TIMES.includes(Q.get('time')))time=Q.get('time');if(GRAIN[Q.get('grain')])grain=Q.get('grain');if(Q.get('variant')==='old')NL=false;
function size(){const d=Math.min(2,devicePixelRatio||1),iw=innerWidth,ih=innerHeight;scale=Math.min(iw/360,ih/640);VW=clamp(iw/scale,360,900);VH=clamp(ih/scale,640,820);const w=VW*scale,h=VH*scale;
  const n=Math.max(1,Math.round(360*scale*(devicePixelRatio||1)/GRAIN[grain]));LW=Math.ceil(w*(devicePixelRatio||1)/n);LH=Math.ceil(h*(devicePixelRatio||1)/n);lowS=LW/VW;
  for(const id of['px','hud']){const c=$(id);c.style.width=w+'px';c.style.height=h+'px';c.width=LW;c.height=LH}$('box').style.width=w+'px';$('box').style.height=h+'px';sprites.clear();sky2key=''}
addEventListener('resize',size);
function reset(){g=newGame(Math.floor(Math.random()*1e6),opts());script=null;cele=0;tx=180;live=true;parts=[];pops=[];rings=[];smoke=[];trail=[];sparks=[];wasRush=false;lookReset();freeze=slow=shake=flash=0}reset();
function play(){if(bench)return;if(!ac)try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch{}ac?.resume?.();fx.sound=true;if(demo){demo=false;reset();labels()}else if(g.over&&since()>.7)reset()}
const H_=$('hud');H_.addEventListener('pointerdown',e=>{H_.setPointerCapture(e.pointerId);last=e.clientX;play()});H_.addEventListener('pointermove',e=>{if(last===null||demo)return;tx=clamp(tx+(e.clientX-last)/scale*1.6,L+20,R-20);last=e.clientX});for(const n of['pointerup','pointercancel'])H_.addEventListener(n,()=>last=null);
addEventListener('keydown',e=>{if(!$('panel').hidden)return;keys[e.key]=1;if([' ','Enter','ArrowLeft','ArrowRight','a','d'].includes(e.key)){e.preventDefault();if(!e.repeat)play()}});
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
function sceneList(){const out=[];for(const c of g.cars){const t=skin(c),d=PY-c.y;if(d>3000)continue;if(c.kind==='husk'){const u=1-c.life/1.1,up=c.over&&c.fl?0:c.over?(c.x<180?150*u-420*u*u:150*Math.sin(u*2.4)):Math.sin(u*Math.PI)*(c.lift||55);out.push({type:t,x:c.x,y:c.y,w:c.w,h:c.h,up:up+(Math.abs(Math.sin(c.rot||0))*14),rot:.3,roll:c.rot||.01,husk:1});continue}
    if(c.spinT>0){out.push({type:t,x:c.x,y:c.y,w:c.w,h:c.h,up:0,rot:c.yaw||0,roll:0,spin:1});continue}
    out.push({type:t,x:c.x,y:c.y,w:c.w,h:c.h,up:0,rot:c.kind==='rival'?clamp(c.vx*.0011,-.5,.5):c.stun>0?c.vx*.0015:0,roll:0,flash:c.lit>0?'hit':c.kind==='rival'&&c.st==='wind'&&Math.floor(c.tm*16)%2?'hit':''})}
  const p=g.p;if(g.over){const u=Math.min(1,since()/.9),off=g.why==='RAMMED OFF THE ROAD',d=p.x<180?-1:1;out.push({type:'player',x:p.x+(off?d*75*u:0),y:p.y,w:40*WIDE,h:66,up:Math.sin(u*Math.PI)*85+(u<1?8:0),rot:.35*d*u,roll:u<1?u*d*6.283:0,husk:u<1})}
  else if(!(g.rush<=0&&p.inv>0&&Math.floor(p.inv*14)%2))out.push({type:'player',x:p.x,y:p.y,w:40*WIDE,h:66,up:0,rot:clamp(p.vx*.0013,-.56,.56),roll:0,flash:g.pow?.k==='gold'&&(g.pow.t>1.2||Math.floor(g.pow.t*8)%2)?'gold':g.rush>0&&Math.floor(g.t*8)%4===0?'rush':''});return out}
// ---- Score, bar and multiplier. Pixel styles use an 8x8 arcade font on the same coarse grid as the picture.
let hs=1;const pixel=()=>true;
function txt(s,x,y,z,c='#ffffff',al='center'){if(c==='#fff')c='#ffffff';if(NL)fancyTxt(String(s),x,y,z,c,al);else txt_old(s,x,y,z,c,al)}
function txt_old(s,x,y,z,c='#fff',al='center'){s=String(s);hud.textAlign=al;if(pixel()){const q=Math.max(1,Math.round(z*.78*hs/8))*8;hud.font=`${q}px "Press Start 2P",monospace`;x=Math.round(x*hs);y=Math.round(y*hs);if(al==='center'&&(s.length*q)%2)x+=.5;hud.fillStyle='#120a1e';const o=Math.max(1,q/8|0);for(const[a,b]of[[o,0],[-o,0],[0,o],[0,-o],[o,o]])hud.fillText(s,x+a,y+b);hud.fillStyle=c;hud.fillText(s,x,y)}
  else{hud.font=`italic ${z*1.08*hs}px "Racing Sans One",system-ui`;hud.lineJoin='round';hud.lineWidth=Math.max(3,z*.16)*hs;hud.strokeStyle='#160a2ccc';hud.strokeText(s,x*hs,y*hs);hud.fillStyle=c;hud.fillText(s,x*hs,y*hs)}}
function rect(x,y,w,h,c){hud.fillStyle=c;if(pixel()){const a=Math.round(x*hs),b=Math.round(y*hs);hud.fillRect(a,b,Math.max(1,Math.round((x+w)*hs)-a),Math.max(1,Math.round((y+h)*hs)-b))}else hud.fillRect(x*hs,y*hs,w*hs,h*hs)}
// The gauge is the slot machine: each third is one reel. Two wrecks fill a third and light that reel. In a rush all three grow and spin.
function bar(){const big=g.rush>0||g.settle>0||cele>0,x0=VW/2-166,w=332/3,y=50,h=big?56:28,f=g.boost/C.seg/2,K=['#ffd93b','#ff9a2e','#ff3d5e'],fl=Math.floor(perf*8)%2;
  rect(x0-5,y-5,342,h+10,big?(fl?'#ffd34d':'#ff3ea5'):'#ffffff');rect(x0-3,y-3,338,h+6,'#120a1e');
  for(let i=0;i<3;i++){const x=x0+i*w+2,a=clamp(f-i,0,1),full=a>.99;
    if(big||full){const X=Math.round(x*hs),Y=Math.round(y*hs),W_=Math.round((w-4)*hs),H2=Math.round(h*hs),z=big?Math.max(1,Math.floor(H2/10)):Math.max(1,Math.floor(H2/9)),stopped=g.stops>i;hud.save();hud.beginPath();hud.rect(X,Y,W_,H2);hud.clip();rect(x,y,w-4,h,stopped&&fl?'#ffe98a':'#fffbe8');hud.imageSmoothingEnabled=false;
      const p=reelPos[i],b=Math.floor(p),q=p-b;for(let n=-1;n<3;n++)hud.drawImage(SYMC[((b+n)%3+3)%3],X+Math.round(W_/2-4*z),Y+Math.round(H2/2-4.5*z+(n-q)*12*z),8*z,9*z);rect(x,y,8,h,K[i]);rect(x+w-12,y,8,h,K[i]);rect(x,y,w-4,3,'#c9b98a');hud.restore()}
    else{rect(x,y,w-4,h,'#3a2a50');if(a>0){rect(x,y,(w-4)*a,h,K[i]);rect(x,y,(w-4)*a,5,'#ffffff');rect(x,y+h-5,(w-4)*a,5,'#92243f')}rect(x+w/2-3,y,3,h,'#120a1e');if(i===2&&f>=2.49&&fl)rect(x+w/2,y,w/2-4,h,'#92244a')}}
  if(g.rush>0)txt(g.stops?'RUSH ENDING':'RUSH!',VW/2,y+h+30,g.stops?20:fl?31:21,g.stops?(fl?'#ff4d52':'#ffffff'):fl?'#ffe14d':'#ffffff');
  // The power-up you won: its symbol, its name and the time left.
  if(g.pow&&!demo){const w=g.pow,Y=y+h+12,u=w.t/w.T,c=PCOL[w.k],z=Math.max(2,Math.round(2.6*hs)),low=w.t<1.3&&fl;rect(VW/2-118,Y,236,50,'#120a1e');txt(PSAY[w.k],VW/2,Y+44,10,'#ffffff');hud.imageSmoothingEnabled=false;hud.drawImage(SYMC[POWERS.indexOf(w.k)],Math.round((VW/2-112)*hs),Math.round((Y+17)*hs-4.5*z),8*z,9*z);txt(PNAME[w.k]+(w.hits?' x'+w.hits:''),VW/2+16,Y+17,w.hits?15:17,low?'#ff4d52':c);rect(VW/2-76,Y+23,186,6,'#3a2a50');rect(VW/2-76,Y+23,186*u,6,low?'#ff4d52':c)}}
function drawHud(){hs=hud.canvas.width/VW;hud.clearRect(0,0,hud.canvas.width,hud.canvas.height);if(sheet)return fontSheet();hud.textBaseline='alphabetic';
  for(const q of sparks)rect(q.x,q.y,q.r,q.r,q.t<.07?'#ffffff':q.c);
  for(const q of rings){const r=q.m*(1-q.t*1.6);hud.globalAlpha=pixel()?1:clamp(q.t*2,0,1);hud.strokeStyle='#fff';hud.lineWidth=(pixel()?3:5)*hs;hud.beginPath();for(let i=0;i<=24;i++){const t=P(q.x+Math.cos(i*Math.PI/12)*r,q.y+Math.sin(i*Math.PI/12)*r,10);hud.lineTo(t[0]*hs,t[1]*hs)}hud.stroke()}hud.globalAlpha=1;
  for(const c of g.cars)if(c.kind==='rival'){const t=P(c.x,c.y,52);if(c.st==='wind')txt('!',clamp(t[0],14,VW-14),Math.min(t[1],VH-60),30,'#ff4d52');const tail=P(c.x,c.y-c.h/2,20);if(c.y>g.p.y&&tail[1]>VH-64){const z=clamp(1.5-(c.y-g.p.y)/260,.6,1.4)*13,x=clamp(VW/2+(c.x-camx)*1.15,18,VW-18);if(pixel())for(let k=0;k<5;k++)rect(x-z*(k+1)/5,VH-82+k*z*.28,z*2*(k+1)/5,z*.3,'#ff4d52');else{hud.fillStyle='#ff4d52';hud.strokeStyle='#160a2ccc';hud.lineWidth=4*hs;hud.beginPath();hud.moveTo((x-z)*hs,(VH-60)*hs);hud.lineTo(x*hs,(VH-60-z*1.5)*hs);hud.lineTo((x+z)*hs,(VH-60)*hs);hud.closePath();hud.stroke();hud.fill()}}}
  if(!g.over&&g.mult>1){const t=P(g.p.x,g.p.y+42),u=clamp(g.multT/g.multMax,0,1),z=Math.min(44,22+g.mult*1.6),y=t[1]+8+z*.7;txt((pixel()?'x':'×')+g.mult,t[0],y,z,g.mult>=15?'#ff7ae0':g.mult>=6?'#ff8a3d':'#ffd34d');rect(t[0]-32,y+5,64,7,'#120a1e');rect(t[0]-31,y+6,62*u,5,u<.3?'#ff4d52':'#ffd34d')}
  for(const q of pops){const t=P(q.x,q.y,50);hud.globalAlpha=pixel()?1:Math.min(1,q.t*2);if(pixel()&&q.t<.25&&Math.floor(q.t*30)%2)continue;txt(q.s,clamp(t[0],90,VW-90),t[1]-(.9-q.t)*40,q.z,q.c)}hud.globalAlpha=1;
  if(flash>0){hud.globalAlpha=flash;rect(0,0,VW,VH,'#ff3c3c');hud.globalAlpha=1}
  const x0=VW/2-168;txt('SCORE',x0,18,11,'#ff6ac1','left');txt(g.score,x0,37,20,'#fff','left');txt('HIGH',VW/2+168,18,11,'#ff6ac1','right');txt(Math.max(best,demo?0:g.score),VW/2+168,37,20,'#ffd34d','right');if(!g.over)bar();
  if(demo&&!bench){txt('SUPER',VW/2,150,34,'#ffd34d');txt('SPIN OUT',VW/2,190,44,'#ff3ea5');if(perf%1<.65)txt('TAP TO PLAY',VW/2,226,21,'#fff')}
  if(bench)txt('SPEED TEST '+Math.ceil(bench.left),VW/2,130,21,'#ffd34d');
  if(!demo&&g.over&&since()>.9){txt('TOTALED',VW/2,190,46,'#ff4d52');txt(g.score,VW/2,240,40,'#ffd34d');txt(g.wrecks+' WRECKS',VW/2,272,20,'#fff');txt(Math.round(g.t)+' SECONDS',VW/2,294,15,'#8fe9ff');if(perf%1<.65)txt('TAP TO GO AGAIN',VW/2,330,20,'#fff')}}
function finish(){overAt=perf;if(demo)return;best=Math.max(best,g.score);runs.push(`${MODES[mode][0]}: ${Math.round(g.t)}s, ${g.score} points, ${g.wrecks} wrecks, biggest chain ${g.bestPile}, rushes ${g.rushes}, spins ${g.spins}. Power-ups: spill ${g.pows.spill} (${g.powW.spill} wrecks), cannon ${g.pows.cannon} (${g.powW.cannon}), gold ${g.pows.gold} (${g.powW.gold})`);$('runs').textContent=runs.slice(-12).reverse().join('\n')}
// One day takes 2 minutes: afternoon, sunset, night, then sunrise (which borrows the sunset's colours) and round again. Every change is a long, slow fade.
const DAY=[[0,0],[24,0],[50,1],[56,1],[80,2],[100,2],[111,1],[120,0]],dayAt=t=>{t%=120;let i=0;while(t>DAY[i+1][0])i++;const[a,x]=DAY[i],[b,y]=DAY[i+1],u=(t-a)/(b-a);return x+(y-x)*u*u*(3-2*u)};
let prev=performance.now(),acc=0,lastBulb=0;
function partStep(dt){for(const q of parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vh-=500*dt;q.h=Math.max(0,q.h+q.vh*dt);q.t-=dt}parts=parts.filter(q=>q.t>0).slice(-300)}
function frame(now){if(!$('panel').hidden){prev=now;requestAnimationFrame(frame);return}const raw=Math.max(0,now-prev);let dt=Math.min(.05,raw/1000);prev=now;if(gal)dt=galTime(dt);perf+=dt;const t0=performance.now();
  const want=time==='auto'||gal?.group==='Day and night'?(gal?.group==='Day and night'?dayAt(gal.t*6):demo&&!bench?dayAt(perf*3):dayAt(g.t)):TIMES.indexOf(time)-1,q=Math.round(want*128)/128;if(q!==tod||!frame.on){tod=q;pal=palette(tod);if(!frame.on){frame.on=1;warmUp()}}bakeLeft=2;
  if(gal&&!gal.s.start){bakeLeft=6;galStill(dt);requestAnimationFrame(frame);return}
  if(freeze>0)freeze-=dt;else{const sp=(slow>0?.35:1)*(slowmo==='on'?.3:1);slow-=dt;acc+=dt*sp;while(acc>=1/120){acc-=1/120;if(g.over)break;const k=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0);if(k&&!demo)tx=g.p.x+k*85;if(demo)botSteer();if(script)runScript(1/120);step(g,1/120,tx);
      for(const e of g.ev){react(e);slotEvent(e);if(['wreck','boom','smash','knock','end'].includes(e.e)){if(NL){wreckage(e,e.e==='end'?1.5:e.e==='wreck'?1.1:e.e==='boom'?1:e.e==='smash'?.8:.6);continue}const n=e.e==='end'?26:e.e==='wreck'?13:6;for(let i=0;i<n;i++)puff(e.x+(Math.random()-.5)*36,e.y+(Math.random()-.5)*30,8+Math.random()*24,4+Math.random()*(e.e==='knock'?5:8),.45+Math.random()*.6);if(e.e==='wreck')burst(e.x,e.y,14,260,['#ffd34d','#ffb91f','#fff27a'])}}g.ev=[];if(g.over)finish();if(freeze>0){acc=0;break}}
    if(g.over){if(since()<1.6)aftermath(dt*sp);const off=g.why==='RAMMED OFF THE ROAD'?(g.p.x<180?-75:75)*Math.min(1,since()/.9):0;if(since()>.3&&Math.random()<dt*(NL?16:38))NL?wisp(g.p.x+off+(Math.random()-.5)*26,g.p.y+(Math.random()-.5)*40,26,8,'grey',.9,0,60):puff(g.p.x+off+(Math.random()-.5)*26,g.p.y+(Math.random()-.5)*40,22,6+Math.random()*9,.9);if(demo&&since()>2.2)reset()}
    if(!g.over)for(const c of g.cars)if((c.kind==='rival'||c.kind==='car')&&c.stun>0&&Math.abs(c.vx)>90&&Math.random()<dt*70)parts.push({x:c.x+(Math.random()-.5)*c.w,y:c.y+c.h*.4,h:4,vh:40+Math.random()*50,vx:c.vx*.2,vy:60,t:.35+Math.random()*.3,r:4+Math.random()*5,c:['#f4f4f6','#cfd2dc','#a9adba'][Math.random()*3|0]});
    partStep(dt*sp);
    for(const q of smoke){q.x+=q.vx*dt*sp;q.y+=(q.vy+(g.over?0:road(g)*.3))*dt*sp;q.h+=q.vh*dt*sp;q.r+=14*dt*sp;q.t-=dt*sp}smoke=smoke.filter(q=>q.t>0&&q.y<PY+120).slice(-140)}
  if(NL&&freeze<=0)lookStep(dt*(slow>0?.35:1)*(slowmo==='on'?.3:1));
  for(const q of pops)q.t-=dt;pops=pops.filter(q=>q.t>0);for(const q of rings)q.t-=dt;rings=rings.filter(q=>q.t>0);shake=Math.max(0,shake-dt*38);flash=Math.max(0,flash-dt);shakeX=(Math.random()-.5)*shake*.8;shakeY=(Math.random()-.5)*shake*.8;
  machine(dt);
  aim(g);const list=sceneList();draw2d(list);if(gal)galShow();else drawHud();for(const end=performance.now()+(g.t<3||demo?7:2);warm.length&&performance.now()<end;){bakeLeft=1;const q=warm.pop();sprite(...q)}
  if(bench)benchStep(raw,performance.now()-t0,dt);requestAnimationFrame(frame)}
// Takes one picture a frame ahead of time, so the first hard turn does not stutter.
let warm=[];function warmUp(){warm=[];if(NL){const H_='head'+headSize;for(const fl of['rush','gold',''])for(let y=-12;y<=12;y++)for(const t of['wheels2','body2','torso2',H_,'slot2L','slot2M','slot2R'])if(!(fl==='rush'&&t.startsWith('slot')))warm.push([t,y*.05,0,0,fl]);for(let s=0;s<4;s++)for(let f=0;f<7;f++)boomPic(s,f)}else for(const t of['player','slotL','slotM','slotR'])for(let y=-4;y<=4;y++){warm.push([t,y*.14,0,0,'']);warm.push([t,y*.14,0,0,'gold']);if(t==='player')warm.push([t,y*.14,0,0,'rush'])}
  const R_=['gang','fbi','cop'];for(const t of[...R_,'hatch','sedan','van']){for(let i=0;i<12;i++)warm.unshift([t,i*Math.PI/6,0,0,'',0,1]);for(let i=0;i<8;i++)warm.unshift([t,.3,i*Math.PI/4,0,'',1])}}
// Everything the slot machine does: slide, spin, stop, pay out.
const GOLD=['#ffd34d','#fff27a','#ffb91f'],PARTY=['#ff3ea5','#ffe14d','#3dffb0','#6af0ff','#ff7a2e','#ffffff'];
function firework(x,y,n=22,v=70){const c=PARTY[Math.random()*6|0];for(let i=0;i<n;i++){const a=i/n*6.2832,k=v*(i%2?1:.6);sparks.push({x,y,vx:Math.cos(a)*k,vy:Math.sin(a)*k,t:0,T:.55+Math.random()*.3,r:3,c:i%3?c:'#fffbe0'})}}
function coins(n,up){for(let i=0;i<n;i++)parts.push({x:g.p.x+slide.x+(Math.random()-.5)*20,y:g.p.y+14,h:32,vh:up*(.7+Math.random()*.6),vx:(Math.random()-.5)*190,vy:30+Math.random()*90,t:.9,r:3+Math.random()*2.5,c:GOLD[i%3]})}
function machine(dt){const p=g.p,s=slide;if(Math.abs(p.vx)>90)s.side=Math.sign(p.vx);const go=g.rush>0?0:s.side*7.5;s.v+=((go-s.x)*110-s.v*9)*dt;s.x+=s.v*dt;if(Math.abs(s.x)>8.5){s.x=Math.sign(s.x)*8.5;s.v*=-.35}
  const on=g.rush>0&&!g.over;if(on&&!wasRush){pull=0;s.v*=.3}if(on){trail.push({x:p.x,d:g.dist,t:perf});for(let i=g.stops;i<3;i++)reelPos[i]+=dt*(13+i*2.5);fwT-=dt;if(party==='full'&&Math.random()<dt*34)coins(1,230);if(party==='full'&&fwT<=0){fwT=.24;const L_=Math.random()<.5;firework(VW/2+(L_?-1:1)*(40+Math.random()*120),128+Math.random()*(cam.hor-90))}music()}
  else mus=null;trail=trail.filter(q=>perf-q.t<(slowmo==='on'?3:.9));
  if(wasRush&&!on)sparks=[];wasRush=on;cele-=dt;if(g.settle>0)for(let i=g.stops;i<3;i++)reelPos[i]+=dt*9;
  if(g.pow){for(let i=0;i<3;i++)reelPos[i]=POWERS.indexOf(g.pow.k);if(g.pow.k==='gold'&&Math.random()<dt*26)parts.push({x:p.x+(Math.random()-.5)*50,y:p.y+(Math.random()-.5)*50,h:10+Math.random()*26,vh:40,vx:0,vy:0,t:.3,r:3,c:'#fffbe0'})}
  for(const q of sparks){q.t+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=60*dt;q.vx*=1-1.5*dt}sparks=sparks.filter(q=>q.t<q.T).slice(-260);
  U.uT.value=perf;U.uBulb.value=Math.floor(g.boost/C.seg+.001);U.uRush.value=on?1:0;drawReels(on||cele>0||g.settle>0||g.pow?3:Math.floor(g.boost/C.seg/2+.001))}
// A reel stops, or the power-up is paid out.
function slotEvent(e){if(e.e==='reel'){reelPos[e.n-1]=g.win;tone(520*e.n,540*e.n,.16,.12);noise(.3,.08,2400);shake=Math.max(shake,4);if(e.n===3){cele=.8;if(party==='full'){coins(40,300);for(let i=0;i<5;i++)firework(VW/2+(i-2)*66,150+(i%2)*36,26,95)}[0,4,7,12,16,19,24].forEach((k,i)=>note(523*2**(k/12),i*.065,.3,.09))}}
  if(e.e==='power'){rings.push({x:e.x,y:e.y,t:.5,m:150});say(e.x,e.y-34,PNAME[e.k]+'!',PCOL[e.k],22)}}
// Sets up one crash so it can be watched on demand. The flicks are real ones, made for you; the road is cleared first.
function stage(k){demo=false;reset();fx.sound=true;g.t=20;g.quiet=5;g.lastW=20;g.cars=[];g.p.x=180;const add=(x,y,off)=>{const c={kind:'rival',x,y,vx:0,vy:0,w:36*WIDE,h:58,st:'close',tm:9,side:x<180?-1:1,off:off,stun:0,touch:0,pack:1+g.cars.length,idx:0,wob:0,ox:0};g.cars.push(c);return c},car=(x,y)=>g.cars.push({kind:'car',x,y,vx:0,vy:0,w:36*WIDE,h:58,stun:0,hue:g.cars.length%3});
  let flick=0;if(k.startsWith('ped')){const[,who,how]=k.split('-');g.p.x=tx=115;add(185-116,PY,0);flick=-1;peds=[];nextPed=1e9;pedWant=[who,how]}if(k==='slalom')flick=9;if(k==='spill')return givePower('spill');if(k==='lever'){startRush();flick=9}if(k==='gang'||k==='fbi'||k==='cop'){const c=add(250,PY,0);c.skin=k;flick=1}if(k==='edge'){add(250,PY,0);flick=1}if(k==='spin'){add(245,PY-42,-42);flick=1}if(k==='chain'){g.p.x=tx=100;add(168,PY,0);add(226,PY-6,-6);add(284,PY+6,6);flick=1}
  if(k==='roof'||k==='burst'){g.force=k;startRush();for(let i=0;i<5;i++)car(172+(i%2)*16,PY-420-i*330)}
  script={t:0,flick}}
let pedWant=null;
function runScript(dt){const s=script;s.t+=dt;if(s.flick===9){tx=180+Math.sign(Math.sin(s.t*3.4))*92;if(s.t>6){script=null}return}if(s.flick<0){if(pedWant&&s.t>.75){addPed(pedWant[0],-1,g.dist+road(g)*.5,pedWant[1]);pedWant=null}if(s.t>.9&&s.t<1.12)tx=g.p.x-95;else if(s.t>=1.12&&s.t<1.2)tx=g.p.x;if(s.t>5)script=null;return}if(s.flick&&s.t>.9&&s.t<1.12)tx=g.p.x+95;else if(s.flick&&s.t>=1.12&&s.t<1.2)tx=g.p.x;if(s.t>5){script=null;g.force=null}}
function givePower(k){if(demo||g.over){demo=false;reset();g.t=g.lastW=25}fx.sound=true;g.rush=0;g.settle=0;g.boost=0;power(g,k)}
// Rush music: a made-up chiptune run that climbs a step every bar, like opening a treasure chest.
function note(f,at,len,vol,type='square'){if(!ac||!fx.sound)return;const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.value=f;v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+len)}
function music(){if(!ac||!fx.sound)return;if(!mus)mus={i:0,at:ac.currentTime+.02};const st=.083;while(mus.at<ac.currentTime+.12){const i=mus.i++,bar_=i>>3,root=392*2**([0,2,3,5,7,8,10,12][Math.min(7,bar_)]/12),k=[0,4,7,12,16,12,7,4][i&7],w=mus.at-ac.currentTime;note(root*2**(k/12),w,.11,.06);if(!(i&1))note(root*2*2**(k/12),w+st/2,.06,.025);if(!(i&3))note(root/4,w,.2,.17,'triangle');if((i&3)===2)note(root/2,w,.1,.1,'triangle');mus.at+=st}}
// Speed test: 8 seconds at night, half of it in a rush, the busiest the picture gets.
function benchStep(raw,work,dt){const b=bench;b.left-=dt;if(b.skip>0){b.skip-=dt;return}if(!b.r&&b.s<5){b.r=1;if(!g.over)startRush()}b.f.push(raw);b.w+=work;b.s-=dt;if(b.s>0)return;const a=[...b.f].sort((x,y)=>x-y),sum=a.reduce((x,y)=>x+y,0);bench=null;time=b.time;labels();
  $('result').textContent=`${(1000*a.length/sum).toFixed(0)} fps, slowest 1% ${(1000/a[Math.floor(a.length*.99)]).toFixed(0)} fps, ${(b.w/a.length).toFixed(1)} ms of work a frame\nScreen ${innerWidth}x${innerHeight} at ${devicePixelRatio}x, pixels ${grain}`;$('panel').hidden=false}
const startRush=()=>{if(g.over||g.rush>0)return;g.boost=99.9;fill(g,true);for(const e of g.ev)react(e);g.ev=[]};
const SET={mode:v=>mode=v,reels:v=>reels=v,len:v=>len=v,hurt:v=>hurt=v,safe:v=>safe=v},VAL=()=>({grain,look,mode,reels,len,hurt,safe,clear:clear_,party,nl:NL?'new':'old',head:headSize,wide:String(carW),debris,blood,font,slowmo,zoom});
const PICK={wide:v=>{carW=+v;sprites.clear();warmUp()},nl:v=>{NL=v==='new';warmUp();booms=[];bits=[];wisps=[];smoke=[]},head:v=>{headSize=v;warmUp()},debris:v=>debris=v,blood:v=>blood=v,font:v=>{font=v;TX.clear()},slowmo:v=>slowmo=v,zoom:v=>zoom=v,...Object.fromEntries(Object.entries(SET).map(([k,f])=>[k,v=>{f(v);reset()}])),clear:v=>clear_=v,party:v=>party=v,grain:v=>{if(v)grain=v;size();warmUp();return grain},look:v=>v?look=v:look};
function labels(){$('time').textContent=TN[time];for(const k in PICK)for(const b of document.querySelectorAll(`[data-${k}]`))b.className=b.dataset[k]===VAL()[k]?'on':'';$('mode').textContent=NL?'New look':'Old look';$('box').style.transform=zoom==='on'?'scale(2)':'';$('box').style.transformOrigin='50% 62%';try{history.replaceState(null,'','?variant='+(NL?'new':'old'))}catch{}}
const blurAll=fn=>e=>{e.currentTarget.blur();fn(e)};
$('time').onclick=blurAll(()=>{time=TIMES[(TIMES.indexOf(time)+1)%4];labels()});$('rush').onclick=blurAll(()=>{if(demo||g.over){play();if(g.over)reset()}startRush()});$('mode').onclick=blurAll(()=>{PICK.nl(NL?'old':'new');labels()});for(const b of document.querySelectorAll('[data-pow]'))b.onclick=()=>{ac||play();$('panel').hidden=true;givePower(b.dataset.pow);labels()};for(const b of document.querySelectorAll('[data-stage]'))b.onclick=()=>{ac||play();$('panel').hidden=true;stage(b.dataset.stage);labels()};
$('more').onclick=blurAll(()=>{$('panel').hidden=false});$('close').onclick=()=>{$('panel').hidden=true};
for(const k in PICK)for(const b of document.querySelectorAll(`[data-${k}]`))b.onclick=()=>{PICK[k](b.dataset[k]);labels()};$('watch').onclick=()=>{demo=true;fx.sound=false;reset();$('panel').hidden=true};
$('test').onclick=()=>{$('panel').hidden=true;demo=true;fx.sound=false;reset();bench={f:[],w:0,s:8,skip:1.5,left:9.5,time};time='night'};
size();labels();for(const k in FONTS)document.fonts?.load?.(FONTS[k][1].replace('"','16px "')).then(()=>TX.clear());
$('sheet').onclick=()=>{sheet=true;$('panel').hidden=true};$('hud').addEventListener('pointerdown',()=>sheet=false,true);requestAnimationFrame(frame);
