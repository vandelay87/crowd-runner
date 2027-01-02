// PROTOTYPE. The slot machine's power-ups and the chain reactions (issue #18) are marked NEW. The rest is from ../art-style, which was ../combos except: cars thrown at an edge now go over it, gold rivals are off, cars are wider, and a rush takes 6 wrecks, 2 for each reel.
let WIDE=1.24; // how much wider every car is than in ../combos
const W=360,H=640,L=28,R=332,PY=455,FAR=1400;
const T={k:130,c:17,drain:3,drainUp:.05,wreck:18,crash:26,miss:2,slam:220,wallKill:260,mass:2.4,
  road0:360,roadUp:1.6,roadMax:640,traffic0:1.25,trafficMin:.6,combo:3,mod:8,gold:.14,respawn:1.2,hot:.35,pin:260};
// Changed after the owner's first play: "needs to be faster", "rivals need to attack faster". 'first' settings are the original rules.
const SPEED={first:[360,1.6,640],fast:[520,2.2,900],faster:[680,2.8,1150],chosen:[740,3,1250],flatout:[900,3.6,1500]};
const RIVAL={first:{open:6,wait:1,waitR:1.2,wind:.5,re:1.1,reR:1.3,respawn:1.2,chase:330,pull:9,ramp:1},
  eager:{open:2,wait:.3,waitR:.5,wind:.42,re:.5,reR:.7,respawn:.6,chase:560,pull:14,ramp:.5},
  fierce:{open:1,wait:.1,waitR:.25,wind:.34,re:.25,reR:.4,respawn:.3,chase:700,pull:18,ramp:.3}};
// Being rammed: boost lost, sideways speed given to the player, seconds of weak steering, extra boost lost if it ends in the wall.
const RAM={first:{hurt:3,shove:0,stun:0,wall:0},hard:{hurt:14,shove:560,stun:.32,wall:8},brutal:{hurt:22,shove:760,stun:.4,wall:14}};
let A=RIVAL.first,B=RAM.first;function tune(o){[T.road0,T.roadUp,T.roadMax]=SPEED[o.speed];A=RIVAL[o.rivals];B=RAM[o.ram];T.respawn=A.respawn}
// How a run ends. 'bar' is the old rule. The others end on one crash; they differ in what the meter under the car does.
const ENDS={bar:{crash:false,meter:'health'},crash:{crash:true,meter:null},rush:{crash:true,meter:'rush'},save:{crash:true,meter:'save'}};
const E={throwEnds:460,rushLen:5,rushSpeed:1.35,rushWreck:14,rushMiss:4,saveWreck:20,saveMiss:4,huntAfter:7,huntFull:20};
// How wrecks multiply. 'old': +1 per wreck, capped at 10, leaks away slowly. 'pile': only wrecks from the same slam multiply.
// 'streak': each wreck before the timer runs out adds 1. 'both': same timer, but the Nth wreck of one slam adds N. Losing the timer loses it all.
const COMBO=['both','pile','streak','old'];
const C={win:{short:3,mid:4.5,long:6.5},shrink:.96,minWin:2,missAdd:1,seg:100/6,smash:50};
const windowOf=g=>Math.max(C.minWin,C.win[g.o.win]*C.shrink**(g.mult-1));
const DEF={oncoming:'sparse',canyons:'normal',ramp:'medium',arrow:'normal',side:'any',cross:'fly',risk:false,rearEnd:true,unseen:false,headOn:true,care:true,power:true,chain:true,reels:'before',powLen:1,hurt:false,safe:false,end:'rush',combo:'both',win:'mid',packs:'drift',pileFill:true,smash:'score',missKeeps:true,wallEnds:true,hunt:true,ease:true,swarm:true,attack:true,mods:false,traffic:true,speed:'chosen',rivals:'eager',ram:'hard'};
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// NEW. Power-ups: seconds each lasts, before the length setting.
const POWERS=['spill','cannon','gold'],POW={spill:6,cannon:5,gold:6};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// ---- NEW (issue #29). The canyon and oncoming traffic.
// wait: seconds from one canyon to planning the next. arrow: seconds of warning. see: how far ahead a canyon is planned, so the road near it can be kept clear.
const CY={wait:{often:5,normal:14},ramp:{narrow:105,medium:150,wide:200},arrow:{late:1.4,normal:2.2,early:3.2},up:160,h:44,see:4700,clear:700,air:.8,over:60};
// Oncoming cars close in at 1.35 x your speed. Seconds between them, at the start and after 3 minutes.
const ON={far:3100,v:1.35,gap:{sparse:[6,3.2],normal:[4.2,1.9],busy:[2.4,1.1]}};
const own=(g,c)=>g.dist+PY-c.y,inGap=(g,d,m=0)=>!!g.canyon&&d>g.canyon.d-m&&d<g.canyon.d+g.canyon.len+m;
const onRamp=(c,x)=>Math.abs(x-c.x)<c.w/2+8;
// How high a car is: climbing the ramp, or flying. Flight is measured in distance, not time, so every landing is safe.
function elev(g,x,d,fly){const c=g.canyon;if(!c)return 0;if(d<c.d){const u=(d-c.d+CY.up)/CY.up;return u>0&&onRamp(c,x)?u*CY.h:0}const u=(d-c.d)/(c.len+CY.over);return fly&&u<1?fly.h0*(1-u)+4*fly.A*u*(1-u):0}
function makeCanyon(g,ahead=CY.see,x){const w=CY.ramp[g.o.ramp],lo=L+w/2+6,hi=R-w/2-6,i0=Math.round((g.dist+ahead)/40),n=Math.round(road(g)/g.rv*CY.air/40),s=g.o.side;
  g.canyon={i0,i1:i0+n,d:i0*40,len:n*40,w,x:clamp(x??(s==='right'?256:s==='left'?104:lo+g.fr()*(hi-lo)),lo,hi),born:g.t};g.canyonN=(g.canyonN||0)+1}
// Nothing may be beside you within CY.clear of a canyon. Each kind of traffic is stopped early enough, and only comes back beyond it.
const clearFor=(g,on)=>{const c=g.canyon;if(!c)return false;const end=c.d+c.len+CY.clear;return on?g.dist+ON.far>c.d-100&&g.dist+ON.far/ON.v<end:g.dist+2*(PY+80+FAR)>c.d-CY.clear&&g.dist+PY+80+FAR<end};
// A rush never runs out just before a canyon or over it: that would be a crash nobody could avoid.
const holdRush=(g,V)=>{const c=g.canyon;return c&&g.dist<c.d+c.len+CY.over&&(c.d-g.dist)/V<1.3};
function fall(g,c,V){if(c.kind==='rival'){const mine=c.touch>0||g.t-(c.slamT??-9)<2.2;c.touch=mine?1:0;if(mine){g.canyonW=(g.canyonW||0)+1}else g.canyonSelf=(g.canyonSelf||0)+1;wreck(g,c,'canyon')}
  else{if(c.kind!=='husk')g.strays=(g.strays||0)+1;c.kind='husk';c.dead=1;c.life=1.1;c.spin=3}
  c.hot=0;c.over=0;c.fl=0;c.life=1.1;c.fell=g.t;c.vx*=.5;c.vy=-V*.22}
function canyons(g,dt,V,was){const p=g.p;if(!g.canyon){if(g.o.canyons!=='off'&&(g.nextC-=dt)<=0)makeCanyon(g);else return}
  const c=g.canyon,eta=(c.d-g.dist)/V;
  if(!c.arrow&&eta<CY.arrow[g.o.arrow]){c.arrow=1;g.ev.push({e:'arrow'})}
  if(!c.called&&eta<3.4){c.called=1;if(g.quiet<=0&&!g.cars.some(q=>q.kind==='rival'))spawnRival(g)}
  if(was<c.d&&g.dist>=c.d){const on=onRamp(c,p.x),rush=g.rush>0;p.flung=0;
    if(on)p.fly={h0:CY.h,A:rush?115:85,on};else if(rush||g.o.safe)p.fly={h0:0,A:rush&&g.o.cross==='bridge'?0:115,bridge:rush&&g.o.cross==='bridge'};
    else{die(g,'FELL INTO THE CANYON');return}
    g.jumps=(g.jumps||0)+1;if(!on)g.rushOver=(g.rushOver||0)+1;g.ev.push({e:'jump',rush,on})}
  if(p.fly&&g.dist>=c.d+c.len+CY.over){p.fly=null;g.ev.push({e:'land',x:p.x,y:p.y})}
  for(const q of g.cars){const d=own(g,q),b=q.ow;q.ow=d;if(q.fell)continue;if(b!==undefined&&b<c.d&&d>=c.d){if(q.kind==='rival'&&onRamp(c,q.x)){q.fly={h0:CY.h,A:78};g.rivalJumps=(g.rivalJumps||0)+1}else if(!(q.kind==='husk'&&(q.over||q.fl)))fall(g,q,V)}
    if(q.fly&&d>=c.d+c.len+CY.over)q.fly=null}
  if(g.dist>c.d+c.len+1300){g.canyon=null;g.nextC=CY.wait[g.o.canyons]??1e9;for(const q of g.cars)q.ow=undefined}}
function oncoming(g,dt,V){if(g.o.oncoming==='off')return;const p=g.p;g.nextO-=dt;if(g.nextO<=0){const[a,b]=ON.gap[g.o.oncoming];g.nextO+=(a+(b-a)*clamp(g.t/180,0,1))*(.7+g.r()*.6);const tr=g.r()<.2,x=66+76*Math.floor(g.r()*2);
    if(g.quiet<=0&&!clearFor(g,1)){g.cars.push({kind:tr?'truck':'car',on:1,x,y:PY-ON.far,vx:0,vy:V*ON.v,w:(tr?48:36)*WIDE,h:tr?116:58,stun:0,hue:Math.floor(g.fr()*3)});g.onN=(g.onN||0)+1}}
  // Headlights flash only when you are in the way.
  for(const c of g.cars)if(c.on&&c.kind!=='husk'){const t=(p.y-c.y-60)/(V*ON.v);c.beam=!p.fly&&t>0&&t<1.5&&Math.abs(c.x-p.x)<(c.w+p.w)/2+6;if(c.beam&&!c.horn){c.horn=1;g.ev.push({e:'horn',x:c.x})}}}
const o_=o=>({...DEF,...o});
function newGame(seed,opt){tune({...DEF,...opt});const g={seed,o:{...DEF,...opt},r:rng(seed),fr:rng(seed+9e6),t:0,dist:0,M:ENDS[o_(opt).end],boost:ENDS[o_(opt).end].crash?0:70,rush:0,rv:1,lastW:0,heat:0,saves:0,rushes:0,why:'',
  p:{x:180,y:PY,vx:0,w:40*WIDE,h:64,inv:0,stun:0},cars:[],drops:[],ev:[],mult:1,multT:0,multMax:1,combo:0,bestMult:1,piles:{},bestPile:0,smashPts:0,nextPack:1,mods:{spikes:0,heavy:0},
  pow:null,bills:[],coins:[],stops:0,settle:0,win:0,quiet:0,pows:{spill:0,cannon:0,gold:0},powW:{spill:0,cannon:0,gold:0},kinds:{},spins:0,
  nextT:1.5,nextR:.3,score:0,s:{wreck:0,miss:0,bait:0},wrecks:0,crashes:0,nextC:5,nextO:1.5,how:{canyon:0,wall:0,traffic:0,pinball:0,spikes:0,shock:0,rear:0},over:false};
  g.nextT=1.5-FAR/(T.road0*.5);while(g.o.traffic&&g.nextT<=0){const n=g.cars.length,y=-g.nextT*T.road0*.5;spawnTraffic(g);for(const c of g.cars.slice(n)){c.y+=y;c.vy=T.road0*.5}g.nextT+=gap(g)}
  return g}
const road=g=>Math.min(T.roadMax,T.road0+g.t*T.roadUp)*(g.rv||1);
function die(g,why){if(g.over)return;if(g.o.safe){g.p.inv=1.1;g.ev.push({e:'crash',x:g.p.x,y:g.p.y-30});return}g.over=true;g.why=why;g.ev.push({e:'end',x:g.p.x,y:g.p.y,why})}
// One crash ends it, unless a full 'save' meter is spent instead. Returns true if the run goes on.
function survive(g,why){if(g.M.meter==='save'&&g.boost>=100){g.boost=0;g.saves++;g.ev.push({e:'saved',x:g.p.x,y:g.p.y});return true}die(g,why);return false}
// Traffic thickens at the horizon while the rush bar is over half full, so the road is already busy when the rush starts.
// It stops thickening a second into the rush: what is on the road then takes about one rush to drive through.
const busy=g=>g.o.swarm&&g.M.meter==='rush'&&(g.rush<=0?clamp((g.boost-30)/40,0,1):g.rush>E.rushLen-1?1:0);
function fill(g,wreck,n=1){const m=g.M.meter;if(m==='health')g.boost+=wreck?T.wreck:T.miss;else if(m==='save')g.boost+=wreck?E.saveWreck:E.saveMiss;else if(m==='rush'&&g.rush<=0)g.boost+=wreck?C.seg*(g.o.pileFill&&n>1?2:1)+.01:E.rushMiss;
  g.boost=Math.min(100,g.boost);if(m==='rush'&&g.boost>=100&&g.rush<=0){g.rush=E.rushLen;g.stops=0;g.settle=0;g.win=Math.floor(g.fr()*3);g.pow=null;g.rushes++;g.ev.push({e:'rush',x:g.p.x,y:g.p.y})}}
// NEW. One reel stops. The third one pays out.
function reel(g){g.stops++;g.ev.push({e:'reel',n:g.stops});if(g.stops===3&&g.o.power)power(g,POWERS[g.win])}
function power(g,k){const T_=POW[k]*g.o.powLen;g.pow={k,t:T_,T:T_,n:0};g.pows[k]++;g.ev.push({e:'power',k,x:g.p.x,y:g.p.y})}
// A car that loses its grip: it turns all the way round while it slides. It is only a wreck if it then hits something or leaves the road.
const SPIN=1.2;
function spinOut(g,c,s,v,chain,vy=-40){c.spinT=SPIN;c.spinD=s;c.stun=SPIN;c.touch=SPIN+.4;c.chain=chain;c.vx=s*v;c.vy=vy;c.st='close';c.tm=1+g.fr();g.spins++;g.ev.push({e:'spin',x:c.x,y:c.y,weak:chain.weak})}
function powers(g,dt,V){const p=g.p,w=g.pow;
  if(w){w.t-=dt;w.n-=dt;
    if(w.k==='spill')while(w.n<=0){w.n+=.009;g.bills.push({x:p.x+(g.fr()-.5)*64,y:p.y+22,vx:(g.fr()-.5)*640,r:g.fr()*6,t:0})}
    if(w.k==='cannon')while(w.n<=0){w.n+=.09;g.shots=(g.shots||0)+1;g.coins.push({x:p.x+(g.shots%2?-7:7),y:p.y-34});g.ev.push({e:'shot'})}
    if(w.t<=0){g.pow=null;g.ev.push({e:'powend',k:w.k})}}
  // Cash lies on the road and slides away behind. Anyone who drives over it spins.
  for(const b of g.bills){b.y+=V*dt;b.x+=b.vx*dt;b.t+=dt;if(b.y<p.y+95)for(const c of g.cars)if((c.kind==='rival'||c.kind==='car')&&!(c.spinT>0)&&c.y>p.y-14&&Math.abs(b.x-c.x)<c.w/2+4&&Math.abs(b.y-c.y)<30){
      const s=Math.abs(c.x-p.x)>8?(c.x<p.x?-1:1):g.fr()<.5?-1:1;if(w)w.hits=(w.hits||0)+1;spinOut(g,c,s,300+g.fr()*160,{n:0,weak:'spill'},c.kind==='car'?V*.3:-40)}}
  g.bills=g.bills.filter(b=>b.y<H+60);
  // Three coins blow a car up, six a truck. Coins lean a little towards whoever is ahead.
  for(const b of g.coins){b.y-=1150*dt;let aim=null;for(const c of g.cars)if(c.kind!=='husk'&&c.y<b.y&&b.y-c.y<520&&Math.abs(c.x-b.x)<62&&(!aim||c.y>aim.y))aim=c;if(aim)b.x+=clamp(aim.x-b.x,-260*dt,260*dt);for(const c of g.cars){if(c.kind==='husk'||Math.abs(b.x-c.x)>c.w/2+6||Math.abs(b.y-c.y)>c.h/2+12)continue;b.hit=1;
      const s=Math.abs(c.x-p.x)>10?(c.x<p.x?-1:1):c.x<180?-1:1;c.hits=(c.hits||0)+1;c.lit=.07;c.vx+=s*25;
      if(c.hits>=(c.kind==='truck'?6:3)){const truck=c.kind==='truck';if(truck){c.kind='car';c.skin='truck'}c.chain={n:0,weak:'cannon'};c.touch=1;g.ev.push({e:'blast',x:c.x,y:c.y});if(c.kind==='rival'){c.vx=s*200;wreck(g,c,'blast')}else{knock(g,c,c,s);if(g.pow)g.pow.hits=(g.pow.hits||0)+1}c.lift=truck?45:95}
      g.ev.push({e:'coinhit',x:b.x,y:b.y});break}}
  g.coins=g.coins.filter(b=>!b.hit&&b.y>p.y-430)}
// How a car flies when a rush hits it: over your roof, or burst aside. Trucks always burst, as they would cover the whole road.
function fling(g,c,s){const roof=g.force?g.force==='roof':c.kind!=='truck'&&g.fr()<.4;c.fl=roof?'roof':'burst';g.kinds[c.fl]=(g.kinds[c.fl]||0)+1;if(roof){c.vx=s*g.fr()*50;c.vy=road(g)*.35;c.lift=170+g.fr()*40}else{c.vx=s*(300+g.fr()*240);c.vy=road(g)*.2;c.lift=45+g.fr()*40}}
const goOver=c=>{c.over=1;c.life=1.1;c.hot=0;c.vx=(c.x<180?-1:1)*Math.max(280,Math.abs(c.vx))};
// Gentler start, only when one crash ends the run: traffic starts sparse and thickens over about 3 minutes.
const soft=g=>g.M.crash&&g.o.ease,gap=g=>soft(g)?Math.max(.7,2.1-g.t*.0078):Math.max(T.trafficMin,T.traffic0-g.t*.005);
const want=g=>{const t=g.t/A.ramp;return (soft(g)?(t<30?1:t<80?2:t<160?3:4):t<12?1:t<35?2:t<80?3:4)+Math.round(g.heat*2)};
function spawnTraffic(g){if(g.o.oncoming!=='off'){
    // With oncoming traffic, your side has two lanes. They are never blocked side by side, so there is always a way through.
    const r=g.r,a=2+Math.floor(r()*2),tr=r()<.22,y=-80-FAR;g.cars.push({kind:tr?'truck':'car',x:L+38*(2*a+1),y,vx:0,vy:0,w:(tr?48:36)*WIDE,h:tr?116:58,stun:0,hue:Math.floor(g.fr()*3)});return}
  const r=g.r,a=Math.floor(r()*4),two=r()<Math.min(.5,soft(g)?g.t/360:g.t/150)+.5*busy(g),b=(a+1+Math.floor(r()*3))%4,tr=r()<.25,x=i=>L+38*(2*i+1);
  const mk=(i,truck,y)=>g.cars.push({kind:truck?'truck':'car',x:x(i),y,vx:0,vy:0,w:(truck?48:36)*WIDE,h:truck?116:58,stun:0,hue:Math.floor(g.fr()*3)});
  mk(a,tr,-80-FAR);if(two)mk(b,false,-80-FAR-r()*60)}
// 'drift': rivals still arrive one at a time, at uneven moments, but usually pick the side where another already is.
function spawnRival(g){const r=g.fr,near=g.o.packs==='drift'&&r()<.75&&g.cars.find(c=>c.kind==='rival'),side=near?near.side:r()<.5?-1:1,top=r()<.35&&g.pow?.k!=='spill'&&!g.canyon,n=g.o.packs==='pack'?clamp(want(g),2,3):1,pack=g.nextPack++,off=(r()-.5)*(g.o.packs==='pack'?20:36);
  for(let i=0;i<n;i++)g.cars.push({kind:'rival',gold:g.o.mods&&r()<T.gold,x:clamp(g.p.x+side*(90+i*44),L+25,R-25),y:(top?-80-FAR:H+50)+(top?-1:1)*i*66,vx:0,vy:0,w:36*WIDE,h:58,
    st:'close',tm:A.wait+r()*A.waitR,side,off,stun:0,touch:0,pack,idx:i,wob:r()*7,ox:r()*16-4})}
// A slam starts a chain. Everything that slam goes on to wreck shares it, however many cars it passes through.
const link=(to,from)=>{if(from.chain)to.chain=from.chain};
function score(g,c,x=1){const n=++c.chain.n,o=g.o.combo;g.piles[n]=(g.piles[n]||0)+1;g.bestPile=Math.max(g.bestPile,n);let pts;
  if(o==='old'){pts=100*g.mult;g.mult=Math.min(10,g.mult+1);g.multT=g.multMax=T.combo}
  else{g.combo=o==='pile'?n:g.combo+(o==='both'?n:1);g.mult=g.combo;pts=100*g.mult;g.multT=g.multMax=o==='pile'?1.2:windowOf(g)}
  pts*=x;g.bestMult=Math.max(g.bestMult,g.mult);return{pts,n}}
function wreck(g,c,how,x=c.x){if(c.dead)return;const mine=c.touch>0||how==='spikes'||how==='shock'||how==='rear'||how==='gold',bait=!mine&&c.st==='lunge';
  c.dead=1;c.kind='husk';c.life=1.1;c.spin=(g.fr()-.5)*14;c.hot=g.o.chain?1:T.hot;if(how==='wall'){c.over=1;c.vx=(x<180?-1:1)*Math.max(280,Math.abs(c.vx)*.8)}else c.vx*=1.1;
  if(!mine||!c.chain)c.chain={n:0};c.mine=mine||bait;if(c.mine){g.wrecks++;const weak=c.chain.weak;
    // Wrecks made by cash or coins score and keep a combo going, but never build it or light the reels.
    if(weak){const n=++c.chain.n,pts=100*g.mult;g.powW[weak]++;if(g.pow&&weak==='cannon')g.pow.hits=(g.pow.hits||0)+1;g.score+=pts;g.lastW=g.t;if(g.combo>0)g.multT=g.multMax=windowOf(g);g.ev.push({e:'wreck',x,y:c.y,pts,n,mult:g.mult,weak,fell:how==='canyon',how:how==='canyon'?'INTO THE CANYON':how==='blast'?'BLASTED':c.spinT>0?'SPUN OUT':how==='wall'?'OVER THE EDGE':how==='traffic'?'INTO TRAFFIC':'PINBALL'});return}
    if(g.pow?.k==='gold'){g.powW.gold++;g.pow.hits=(g.pow.hits||0)+1}const{pts,n}=score(g,c,how==='canyon'?2:1);g.score+=pts;g.s[bait?'bait':'wreck']+=pts;g.lastW=g.t;fill(g,true,n);
    if(how in g.how)g.how[how]++;
    if(c.gold){const k=['spikes','heavy','shock'][Math.floor(g.fr()*3)];g.drops.push({x:clamp(c.x,L+30,R-30),y:Math.min(c.y,PY-70),k})}
    g.ev.push({e:'wreck',x,y:c.y,pts,n,mult:g.mult,fell:how==='canyon',how:how==='canyon'?'INTO THE CANYON':how==='traffic'&&c.head?'HEAD ON':bait?'BAITED':g.o.chain&&c.spinT>0?'SPUN OUT':g.o.chain&&how==='wall'?'OVER THE EDGE':c.fl==='roof'?'OVER THE ROOF':c.fl==='burst'?'BURST':{wall:'WRECKED',traffic:'INTO TRAFFIC',pinball:'PINBALL',spikes:'SHREDDED',shock:'BLASTED',rear:'SMASHED'}[how]})}
  else g.ev.push({e:'boom',x,y:c.y,fell:how==='canyon'})}
function crash(g,c){const p=g.p;
  if(g.rush>0){const s=c.x<p.x?-1:1;c.kind='husk';c.life=1.1;c.hot=T.hot;c.mine=1;c.spin=s*(4+g.fr()*6);c.vx=s*(60+g.fr()*260);c.vy=road(g)*.25;c.lift=110+g.fr()*90;if(g.o.chain){const truck=c.h>100;c.kind=truck?'truck':'car';fling(g,c,s);c.kind='husk'}g.smashed=(g.smashed||0)+1;c.chain={n:0};const pts=cash(g);g.ev.push({e:'smash',x:c.x,y:c.y+20,pts});return}
  if(p.inv>0)return;
  if(g.mods.heavy>0&&c.kind==='car'){c.stun=1;c.vx=(c.x<p.x?-1:1)*420;c.vy=-260;g.ev.push({e:'slam',x:c.x,y:c.y+20,f:400});return}
  if(g.M.crash){if(!survive(g,'HEAD ON INTO TRAFFIC'))return}else g.boost-=T.crash;g.crashes++;g.mult=1;p.inv=1.1;p.stun=.3;p.vx=(p.x<c.x?-1:1)*190;c.vy=-170;c.stun=.5;g.ev.push({e:'crash',x:p.x,y:p.y-30})}
// Traffic taken out by your slam, or smashed in a rush. Red cars raise the multiplier; traffic scores 50 x the multiplier and refills its timer, without raising it.
function cash(g){const o=g.o.smash,old=g.o.combo==='old';if(o==='none')return 0;
  if(o==='combo'&&g.o.combo!=='pile'){g.combo++;g.mult=old?Math.min(10,g.mult+1):g.combo;g.bestMult=Math.max(g.bestMult,g.mult)}
  const pts=C.smash*g.mult;g.score+=pts;g.smashPts+=pts;if(g.mult>1||g.combo>0)g.multT=g.multMax=old?T.combo:g.o.combo==='pile'?1.2:windowOf(g);return pts}
// A light traffic car hit by something you threw goes flying too, and can carry the chain on to the next car. Trucks are too heavy.
function knock(g,b,from,s){if(b.kind!=='car')return;const pts=cash(g);b.kind='husk';b.life=1.1;b.hot=g.o.chain?1:T.hot;b.mine=1;b.chain=from.chain||{n:0};b.spin=s*(5+g.fr()*6);b.vx=s*(180+Math.min(300,Math.abs(from.vx)*.6));b.lift=g.o.chain?45:80;
  g.knocked=(g.knocked||0)+1;g.ev.push({e:'knock',x:b.x,y:b.y,pts})}
function shock(g){const chain={n:0};g.ev.push({e:'shock',x:g.p.x,y:g.p.y});for(const c of g.cars)if(c.kind==='rival'&&Math.hypot(c.x-g.p.x,c.y-g.p.y)<230){c.vx=(c.x<g.p.x?-1:1)*500;c.touch=1;c.chain=chain;wreck(g,c,'shock')}}
// Returns overlap as {side:true} for a door-to-door hit or {side:false} for nose-to-tail.
function hit(a,b){const ox=(a.w+b.w)/2-Math.abs(a.x-b.x),oy=(a.h+b.h)/2-Math.abs(a.y-b.y);return ox>0&&oy>0?{ox,oy,side:ox<oy*1.1}:null}
function step(g,dt,tx){if(g.over)return;g.t+=dt;const p=g.p;
  if(g.rush>0){if(!(g.rush<.35&&holdRush(g,road(g))))g.rush-=dt;g.boost=Math.max(0,100*g.rush/E.rushLen);if(g.o.reels==='before')while(g.stops<3&&g.rush<=[1.7,.85,0][g.stops])reel(g);
    if(g.rush<=0){g.rush=0;g.boost=0;p.inv=Math.max(p.inv,.7);if(g.stops<3)g.settle=1.1}}
  else if(g.settle>0){g.settle-=dt;while(g.stops<3&&g.settle<=[.8,.4,0][g.stops])reel(g)}
  g.quiet-=dt;
  g.rv+=((g.rush>0?E.rushSpeed:1)-g.rv)*Math.min(1,4*dt);
  // Avoiding everyone: with no wreck for a while, rivals attack more often, in bigger packs, and throw you further.
  const was=g.heat;g.heat=g.o.hunt&&g.M.crash?clamp((g.t-g.lastW-E.huntAfter)/(E.huntFull-E.huntAfter),0,1):0;if(was===0&&g.heat>0)g.ev.push({e:'hunt',x:p.x,y:p.y});
  const V=road(g),was_=g.dist;g.dist+=V*dt;canyons(g,dt,V,was_);if(g.over)return;oncoming(g,dt,V);
  powers(g,dt,V);const chain=g.o.chain,gold=g.pow?.k==='gold',heavy=g.mods.heavy>0||gold,spikes=g.mods.spikes>0;
  p.stun-=dt;p.inv-=dt;p.ramT=(p.ramT||0)-dt;p.flung=(p.flung||0)-dt;const a=clamp((clamp(tx,L+20,R-20)-p.x)*T.k-p.vx*T.c,-7000,7000);p.vx+=p.fly?-p.vx*2.5*dt:a*(p.stun>0?.15:1)*dt;p.x+=p.vx*dt;
  if(p.x<L+20||p.x>R-20){p.x=clamp(p.x,L+20,R-20);if(p.flung>0&&Math.abs(p.vx)>(g.M.crash?E.throwEnds:120)){p.flung=0;if(!g.M.crash)g.boost-=B.wall;else if(g.o.wallEnds){if(!survive(g,'RAMMED OFF THE ROAD'))return;p.inv=1.1}g.walled=(g.walled||0)+1;g.ev.push({e:'walled',x:p.x+(p.x<180?-20:20),y:p.y})}else if(Math.abs(p.vx)>260)g.ev.push({e:'scrape',x:p.x+(p.x<180?-20:20),y:p.y});p.vx*=-.2}
  const two_=g.o.oncoming!=='off';g.nextT-=dt*(1+(two_?.5:2)*busy(g));if(g.nextT<=0){if(g.o.traffic&&g.quiet<=0&&!clearFor(g))spawnTraffic(g);g.nextT+=gap(g)*(two_?1.25:1)}
  g.nextR-=dt;if(g.nextR<=0&&g.quiet<=0&&g.cars.filter(c=>c.kind==='rival').length<(g.o.packs==='pack'?Math.max(1,want(g)-1):want(g)+(g.o.packs==='drift'&&g.t>8?1:0))){spawnRival(g);g.nextR=T.respawn*(g.o.packs==='pack'?1.6:g.o.packs==='drift'?.7+g.fr()*2:1)}
  for(const c of g.cars){c.stun-=dt;c.lit=(c.lit||0)-dt;if(c.spinT>0&&c.kind!=='husk'){c.spinT-=dt;c.yaw=c.spinD*(1-c.spinT/SPIN)*12.566}c.touch=(c.touch||0)-dt;
    if(c.kind==='car'||c.kind==='truck'){if(c.stun<=0){c.vy+=(V*(c.on?ON.v:.5)-c.vy)*4*dt;c.vx*=1-3*dt}
      if(!c.passed&&c.y>p.y+50){c.passed=1;const gap=Math.abs(c.x-p.x)-(c.w+p.w)/2;
        if(gap<16&&p.inv<=0&&!p.fly){const x3=c.on&&g.o.risk?3:1,q=10*g.mult*x3;if(c.on)g.onMiss=(g.onMiss||0)+1;g.score+=q;g.s.miss+=q;for(let i=0;i<x3;i++)fill(g,false);if(g.o.missKeeps&&g.combo>0&&g.o.combo!=='pile')g.multT=Math.min(g.multMax,g.multT+C.missAdd);g.ev.push({e:'miss',x:(c.x+p.x)/2,y:p.y+10})}}}
    else if(c.kind==='husk'){c.life-=dt;c.hot-=dt;c.vy+=c.fell?0:(V*.8-c.vy)*1.6*dt;c.rot=(c.rot||0)+c.spin*dt}
    else if(c.fly){c.vy-=c.vy*6*dt;c.vx*=1-2*dt}
    else if(c.stun>0){c.vx*=1-1.1*dt;c.vy*=1-2*dt}
    else{ // rival brain
      // Packs: only the leader attacks. The others line up on its far side, or behind it if the wall is in the way,
      // so making room for them is how you set up a pile-up.
      let lead=null,rank=0;if(g.o.packs==='pack')for(const o of g.cars)if(o.kind==='rival'&&o.pack===c.pack&&o.idx<c.idx){rank++;if(!lead||o.idx<lead.idx)lead=o}
      let gx=p.x+c.side*(p.w/2+c.w/2+20),gy=p.y+c.off,k=26,d=9;
      // Drifting rivals: whoever is nearest on a side attacks; later ones hover loosely outside it, each at its own wandering distance.
      if(g.o.packs==='drift'){for(const o of g.cars)if(o!==c&&o.kind==='rival'&&o.side===c.side&&o.stun<=0&&Math.abs(o.y-p.y)<130&&(Math.abs(o.x-p.x)-Math.abs(c.x-p.x)||o.pack-c.pack)<0)rank++;
        if(rank&&c.st==='close'){gx=p.x+c.side*(58+46*rank+c.ox+6*Math.sin(g.t*1.3+c.wob));const q=clamp(gx,L+19,R-19);if(Math.abs(q-gx)>24)gy+=58*rank;gx=q;gy+=16*Math.sin(g.t*.9+c.wob*2)}else rank=0}
      else if(rank){c.side=lead.side;c.st='close';const o=gx+c.side*44*rank;gx=clamp(o,L+19,R-19);if(Math.abs(o-gx)>16)gy+=64*rank}
      if(!rank&&(gx<L+18||gx>R-18)){c.side*=-1;gx=p.x+c.side*58}
      if(g.o.care&&c.y<p.y-50&&Math.abs(c.x-p.x)<(c.w+p.w)/2+6)gy=p.y-170;
      // NEW (issue #29). Rivals want the ramp too. They take the free half of it beside you, or queue behind you, and stop attacking just before the edge.
      const cy=g.canyon,er=cy?(cy.d-own(g,c))/V:9,edge=er>0&&er<1.9;if(edge){const lo=cy.x-cy.w/2+10,hi=cy.x+cy.w/2-10,q=p.w/2+c.w/2+8,ok=x=>x>lo-10&&x<hi+10;let x=p.x+c.side*q;k=50;if(!ok(x))x=p.x-c.side*q;
        if(Math.abs(p.x-cy.x)>cy.w/2+34)x=cy.x+(rank?0:c.side*20);else if(rank||!ok(x)){x=p.x;gy=p.y+100+rank*75}gx=clamp(x,lo,hi);if(c.st==='wind')c.st='close'}
      const near=Math.abs(c.y-p.y)<50&&Math.abs(c.x-p.x)<110;
      if(c.st==='close'){if(near&&!rank)c.tm-=dt*(1+2*g.heat);if(c.tm<=0&&g.o.attack&&!edge&&g.quiet<=0&&g.t>A.open+(soft(g)?2:0)){c.st='wind';c.tm=A.wind}}
      else if(c.st==='wind'){gx+=c.side*16;c.tm-=dt;if(c.tm<=0){c.st='lunge';g.lunges=(g.lunges||0)+1;g.first??=g.t;c.tm=.38;c.side=c.x<p.x?-1:1}}
      else{c.tm-=dt;c.vx+=-c.side*2600*dt;c.vx=clamp(c.vx,-430,430);if(c.tm<=0){c.st='close';c.tm=A.re+g.fr()*A.reR}}
      if(c.st!=='lunge'){if(!c.blind)for(const o of g.cars)if((o.kind==='car'||o.kind==='truck')&&o.y<c.y&&c.y-o.y<(o.on?V*.95:g.o.speed==='first'?190:Math.max(190,V*.4))&&Math.abs(o.x-c.x)<46){gx=o.x+(c.x<o.x?-1:1)*62;if(gx<L+18||gx>R-18)gx=o.x-(c.x<o.x?-1:1)*62;k=60}
        c.vx+=((gx-c.x)*k-c.vx*d)*dt;c.vx=clamp(c.vx,-300,300)}
      c.vy+=((gy-c.y)*A.pull-c.vy*5)*dt;const far=c.y<-200?1.5:1;c.vy=clamp(c.vy,-A.chase,A.chase*far)}
    c.x+=c.vx*dt;c.y+=c.vy*dt;
    const e=c.w/2;if(!c.over&&!c.fell&&(c.x<L+e||c.x>R-e)){const v=Math.abs(c.vx);c.x=clamp(c.x,L+e,R-e);
      if(chain&&c.kind==='husk'){if(v>70)goOver(c);else c.vx*=-.35;continue}
      if(chain&&c.kind==='car'&&c.touch>0&&v>130){const s=c.x<180?-1:1;knock(g,c,c,s);goOver(c);continue}
      // NEW (issue #29). Just before a canyon the barrier holds, so a rival you slam slides along it and falls in, for double points.
      if(c.kind==='rival'&&c.touch>0&&c.stun>0&&g.canyon&&own(g,c)<g.canyon.d&&g.canyon.d-own(g,c)<V*.9){c.vx*=-.08;c.stun=Math.max(c.stun,.95);if(v>120)g.ev.push({e:'scrape',x:c.x,y:c.y});continue}
      if(chain&&c.kind==='rival'&&c.stun>0&&v>(c.spinT>0?110:210)){wreck(g,c,'wall',c.x<180?L:R);continue}
      if(c.kind==='rival'&&v>T.wallKill&&(c.stun>0||c.st==='lunge'))wreck(g,c,'wall',c.x<180?L:R);else c.vx*=-.35}}
  for(const c of g.cars){if(c.kind==='husk'){if(g.o.hurt&&c.life<.75&&!c.over&&!c.fl&&g.rush<=0&&p.inv<=0&&c.y<p.y&&hit(p,c)){if(!survive(g,'HIT BY A WRECK')&&g.over)return}continue}if(p.fly||c.fly)continue;const h=hit(p,c);if(!h)continue;const s=c.x<p.x?-1:1;
    if(c.kind==='rival'){if(spikes){c.touch=1;c.chain={n:0};c.vx=s*420;wreck(g,c,'spikes');continue}
      if(h.side){const rel=(p.vx-c.vx)*s;c.x=clamp(c.x+s*h.ox,L+c.w/2,R-c.w/2);if(rel<=0)continue;const mine=p.vx*s>=-c.vx*s;if(rel>T.slam&&(mine||c.st==='wind')){c.touch=1.4;c.slamT=g.t;c.chain={n:0};if(gold)c.touch=1.8}
        const M=T.mass*(heavy?2.5:1),J=1.45*rel/(1+1/M);c.vx+=s*J;p.vx-=s*J/M*(mine?.6:1.5);
        if(rel>T.slam){if(mine||c.st==='wind'){c.vx*=c.st==='wind'?1.3:1.1;c.stun=.6;c.st='close';c.tm=1+g.fr();c.vy+=(g.fr()-.5)*120;
            // A flick into the back corner spins it. Anywhere else it slides, further in a faster run.
            if(chain){if(p.y-c.y>22)spinOut(g,c,s,Math.max(280,Math.abs(c.vx)*.75),c.chain);else{c.stun=.95;c.vx*=(.85+.3*V/1250)*(gold?1.25:1)}}}
          else if(gold){g.ev.push({e:'clang',x:(p.x+c.x)/2,y:p.y});c.touch=1.8;c.chain={n:0};c.vx=s*520;c.stun=1;c.st='close';c.tm=1.5;g.ev.push({e:'slam',x:p.x+s*20,y:(p.y+c.y)/2,f:500});p.vx=-s*60}
          else{c.stun=.15;c.st='close';c.tm=1.2;if(!(p.ramT>0)){if(g.rush>0){c.touch=1;c.chain={n:0};wreck(g,c,'shock');continue}if(!g.M.crash)g.boost-=B.hurt;p.ramT=.6;g.rams=(g.rams||0)+1;if(B.shove){p.vx=-s*B.shove*(heavy?.5:1)*(1+.35*g.heat);p.stun=B.stun;p.flung=.5;g.ev.push({e:'ram',dir:-s,x:p.x,y:p.y})}}}
          g.ev.push({e:mine?'slam':'hurt',x:p.x+s*20,y:(p.y+c.y)/2,f:rel})}}
      else if(g.rush>0&&c.y<p.y){c.touch=1;c.chain={n:0};c.vx=s*(120+g.fr()*260);c.lift=110+g.fr()*90;if(chain)fling(g,c,s);const v=c.vx;wreck(g,c,'rear');if(chain)c.vx=v}
      // NEW (issue #26). Driving into the back of a rival ends the run, just like traffic. One you have only just slammed does not count.
      else if(g.o.headOn&&g.M.crash&&c.y<p.y&&c.vy>40&&!(c.touch>0)&&p.inv<=0){g.headOns=(g.headOns||0)+1;if(!survive(g,'HEAD ON INTO A RIVAL')&&g.over)return;c.touch=0;wreck(g,c,'traffic')}
      else{const q=c.y<p.y?-1:1;c.y+=q*h.oy;c.vy=q*90}}
    else if(h.side){const rel=(p.vx-c.vx)*s;
      if(c.kind==='truck'){p.x-=s*h.ox;if(rel>0)p.vx=-s*rel*.35;if(rel>200){g.ev.push({e:'scrape',x:p.x+s*20,y:p.y});if(!g.M.crash)g.boost-=2}}
      else{c.x+=s*h.ox;if(rel>0){c.vx+=s*rel*1.2;p.vx-=s*rel*.3;if(rel>T.slam){c.stun=.8;c.touch=1.5;c.chain={n:0};g.ev.push({e:'slam',x:p.x+s*20,y:p.y,f:rel})}}}}
    else if(c.y<p.y){crash(g,c);if(g.over)return}}
  // Everyone else: traffic and flying wrecks take rivals out.
  for(const a of g.cars)if(a.kind==='rival')for(const b of g.cars){if(a===b||a.dead||!a.fly!==!b.fly)continue;if(b.kind==='husk'&&b.hot<=0)continue;const h=hit(a,b);if(!h)continue;
    // Just below the screen, rivals pass through traffic, so that no crash is wasted where nobody can see it.
    if(!g.o.unseen&&a.y>PY+115&&b.kind!=='husk'&&b.kind!=='rival')continue;
    const s=a.x<b.x?-1:1;
    if(b.kind==='husk'){if(Math.abs(a.vx-b.vx)>(chain?150:T.pin)){if(b.mine){a.touch=1;link(a,b)}wreck(g,a,'pinball')}}
    else if(b.kind==='rival'){const rel=(a.vx-b.vx)*-s;a.x+=s*h.ox/2;b.x-=s*h.ox/2;
      if(rel>(chain?(a.spinT>0||b.spinT>0?90:170):T.pin)&&(a.stun>0||b.stun>0)){const t=Math.max(a.touch,b.touch);if(t>0)a.touch>=b.touch?link(b,a):link(a,b);a.touch=b.touch=t;wreck(g,a,'pinball');wreck(g,b,'pinball')}
      else if(rel>0){const v=a.vx;a.vx=b.vx*.7;b.vx=v*.7}}
    else if(a.stun>0||b.stun>0||a.st==='lunge'){if(b.touch>0){if(!(a.touch>0))link(a,b);a.touch=1}a.head=b.on;b.vx+=a.vx*.4;b.stun=.5;const yours=a.touch>0;wreck(g,a,'traffic');if(yours)knock(g,b,a,s)}
    else if(h.side)a.x+=s*h.ox;
    // NEW (issue #26). A rival that drives into the back of traffic wrecks itself. You get nothing for it, unless your slam sent it there.
    else if(g.o.rearEnd&&a.y>b.y&&a.y<H+20&&b.vy-a.vy>60){a.vx+=s*(70+g.fr()*90);a.lift=85;b.stun=.5;b.vy-=120;g.rearEnds=(g.rearEnds||0)+1;wreck(g,a,'traffic')}
    else{a.y+=(a.y<b.y?-1:1)*h.oy;a.vy=b.vy}}
  for(const a of g.cars)if(a.kind==='husk'&&a.mine&&a.hot>0)for(const b of g.cars)if(b.kind==='car'&&Math.abs(a.vx-b.vx)>150&&hit(a,b))knock(g,b,a,a.x<b.x?1:-1);
  for(const d of g.drops){d.y+=V*.28*dt;if(Math.abs(d.x-p.x)<42&&Math.abs(d.y-p.y)<48){d.got=1;g.ev.push({e:'mod',k:d.k,x:p.x,y:p.y-60});if(d.k==='shock')shock(g);else g.mods[d.k]=T.mod}}
  g.drops=g.drops.filter(d=>!d.got&&d.y<H+30);
  g.cars=g.cars.filter(c=>c.y<H+130&&c.y>(c.on?-2900:-240-FAR)&&!(c.kind==='husk'&&c.life<=0));
  for(const k in g.mods)g.mods[k]=Math.max(0,g.mods[k]-dt);
  if(g.o.combo==='old'){if(g.mult>1){g.multT-=dt;if(g.multT<=0){g.mult--;g.multT=g.multMax=1.2}}}
  else if(g.combo>0){g.multT-=dt;if(g.multT<=0){if(g.mult>3&&g.o.combo!=='pile')g.ev.push({e:'lost',x:p.x,y:p.y,m:g.mult});g.combo=0;g.mult=1}}
  if(!g.M.crash){g.boost-=(T.drain+g.t*T.drainUp)*dt;if(g.boost<=0){g.boost=0;die(g,'OUT OF BOOST')}}}

// NEW (issue #29). The bot: takes the ramp, keeps out of the way of both kinds of traffic, and slams whoever is beside it when that is safe.
function botAim(g,tx){const p=g.p,V=road(g),c=g.canyon,eta=c?(c.d-g.dist)/V:9;if(p.fly)return p.x;
  const bad=x=>g.cars.some(c=>(c.kind==='car'||c.kind==='truck')&&c.y<p.y+20&&(p.y-c.y-c.h/2)/(V*(c.on?ON.v:.5))<(c.on?.95:1.1)&&Math.abs(c.x-x)<(c.w+p.w)/2+6);
  const v=g.cars.find(c=>c.kind==='rival'&&Math.abs(c.y-p.y)<35&&Math.abs(c.x-p.x)<95);
  if(eta>0&&eta<1.3&&g.rush<=0){if(v&&eta<.55&&onRamp(c,p.x+(v.x<p.x?-26:26)))return v.x+(v.x<p.x?-30:30);return clamp(p.x,c.x-c.w/2+14,c.x+c.w/2-14)}
  if(v&&!bad(v.x))return v.x+(v.x<p.x?-50:50);
  if(bad(p.x)){const o=[66,142,218,294].filter(x=>!bad(x)).sort((a,b)=>Math.abs(a-p.x)-Math.abs(b-p.x));if(o.length)return o[0]}return tx}
