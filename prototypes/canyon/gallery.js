// PROTOTYPE, THROWAWAY. The viewer: watch any animation on a loop without playing. It uses the game's own drawing code.
// 'still' scenes stand on flat ground with the road stopped. 'live' scenes are the real game, driven by a script, seen close up.
let gSpeed=1,gPause=false,gStep=0;
const still=(len,ground,box,tick)=>({len,ground,box,tick}),inGame=(len,start,box)=>({len,start,box});
const pedScene=(k,how)=>still(4.6,'#e6cf9c',[0,-78,190,200],(t,was)=>{const at=x=>was<x&&t>=x;if(at(0)){addPed(k,1,-10,how);peds[0].x=180;peds[0].st='posed'}const q=peds[0];if(!q)return;if(at(.01))q.st='calm';if(at(1.5))q.st='panic';if(at(2.4)){boom(q.x+14,PY+4,.8);hitPed(q);q.vx=0}
  if(t>1.9&&t<3){const u=(t-1.9)/1.1;return{type:'cop',x:180+150-u*300,y:PY+14,w:45,h:58,up:Math.sin(Math.min(1,u)*3.14)*46,rot:.3,roll:-u*9,husk:1}}});
const wreckScene=k=>still(2.8,'#6b6b6b',[0,-38,200,200],(t,was)=>{const c={type:k,x:180,y:PY,w:45,h:58,up:0,rot:0,roll:0};if(was<.5&&t>=.5){g.cars=[{kind:'husk',skin:k,x:180,y:PY}];wreckage({e:'wreck',x:180,y:PY},1.1);g.cars=[]}if(t<.5)return c;const u=(t-.5)/1.1;return u<1?{...c,up:Math.sin(u*3.14)*60+6,rot:.3,roll:u*9+.01,husk:1}:null});
// All three by the real road, with a palm and a car.
const roadside=tm=>({...still(5,'',[0,-92,360,300],(t,was)=>{const at=x=>was<x&&t>=x;if(at(0)){g.dist=810;[['seller',R+40,170],['lady',L-26,200],['tourist',L-30,60]].forEach(([k,x,a])=>{addPed(k,x<180?-1:1,g.dist+a);Object.assign(peds.at(-1),{x,t:0})})}
  if(at(2))for(const q of peds)q.st='panic';if(at(3.2))for(const q of peds){const d=q.d;q.force='comic';hitPed(q);q.vx=0;q.d=d}}),world:1,tod:tm});
// A cop that does not look where it is going.
const intoTraffic=k=>inGame(2.6,()=>{stage('edge');script=null;g.p.x=tx=120;g.cars=[{kind:'rival',skin:k,blind:1,x:190,y:PY+50,vx:0,vy:0,w:45,h:58,st:'close',tm:9,side:1,off:0,stun:0,touch:0,pack:1,idx:0,wob:0,ox:0},{kind:'car',x:192,y:PY-430,vx:0,vy:400,w:45,h:58,stun:0,hue:0}]},[35,-60,260,240]);
const intoRival=()=>inGame(3.4,()=>{stage('edge');script=null;g.p.x=tx=180;g.o.safe=false;g.o.care=false;g.cars=[{kind:'rival',skin:'cop',blind:1,x:182,y:PY-430,vx:0,vy:1000,w:45,h:58,st:'close',tm:9,side:1,off:0,stun:9,touch:0,pack:1,idx:0,wob:0,ox:0}]},[0,-50,240,220]);
const TALL=[0,-60,360,480],CARBOX=[0,-20,200,150],SHOWS={
 'Canyon':{'Jump it':inGame(4.6,()=>stage('c-jump'),TALL),'Rush across: fly':inGame(4.4,()=>{stage('c-rush');g.o.cross='fly'},TALL),'Rush across: gold bridge':inGame(4.4,()=>{stage('c-rush');g.o.cross='bridge'},TALL),'Slam a rival in':inGame(4.6,()=>stage('c-slam'),TALL),'A rival jumps too':inGame(4.6,()=>stage('c-both'),TALL),'Miss the ramp':inGame(4.2,()=>stage('c-miss'),TALL)},
 'Oncoming traffic':{'In your way':inGame(3.2,()=>stage('o-path'),TALL),'Not in your way':inGame(3.2,()=>stage('o-side'),TALL),'Slam a rival into it':inGame(3,()=>stage('o-slam'),TALL)},
 'People by the road':{'By day':roadside(0),'At sunset':roadside(1),'At night':roadside(2)},
 'People being hit':{'Tourist':pedScene('tourist','comic'),'Old lady':pedScene('lady','comic'),'Ice cream seller':pedScene('seller','comic'),'Tourist, blood':pedScene('tourist','blood'),'Old lady, blood':pedScene('lady','blood'),'Seller, blood':pedScene('seller','blood')},
 'Wrecks':{'Cops':wreckScene('cop'),'Gang':wreckScene('gang'),'FBI':wreckScene('fbi'),'Cop drives into traffic':intoTraffic('cop'),'Explosion only':still(1.3,'#6b6b6b',[0,-30,120,110],(t,was)=>{if(was<.2&&t>=.2)boom(180,PY,1.1)})},
 'Your car':{'Turning':inGame(4,()=>stage('slalom'),CARBOX),'Lever pull':inGame(1.6,()=>{stage('lever');script=null;tx=180;party='calm'},[0,-20,130,110]),'Lever pull while turning':inGame(1.6,()=>{stage('lever');party='calm'},CARBOX),'Smoking':inGame(3,()=>{stage('lever');g.rush=0;g.boost=0;script=null;pull=-1;drag=.5},[0,-20,130,100]),'Crash into a cop':intoRival(),'Crash':inGame(3.6,()=>{stage('edge');script=null;g.p.x=tx=180;g.o.safe=false;g.cars=[{kind:'car',x:184,y:PY-430,vx:0,vy:400,w:45,h:58,stun:0,hue:1}]},[0,-50,240,220]),'Money spill':inGame(4,()=>{stage('slalom');givePower('spill')},[0,40,240,250])},
 'Day and night':{'A whole day in 20 seconds':inGame(20,()=>{stage('edge');g.cars=[];script=null;g.quiet=99},[0,-100,360,560])}
};
const gv=()=>$('view'),gx=()=>gv().getContext('2d');
function galOpen(group,name){const s=SHOWS[group][name];gal={group,name,s,t:-1,was:-1};gPause=false;$('gallery').hidden=false;$('panel').hidden=true;$('dock').hidden=true;galStart();galLabels()}
function galClose(){gal=null;party='full';$('gallery').hidden=true;$('dock').hidden=false;demo=true;fx.sound=false;reset()}
function galStart(){const s=gal.s;party='full';gal.t=gal.was=-1e-6;if(s.start)s.start();else{demo=false;reset();g.cars=[];g.p.x=tx=180;g.dist=0;g.t=20}nextPed=1e9;peds=[];fx.sound=false}
// Returns how much time the game should move this frame, after pausing, slowing and looping.
function galTime(dt){let d=dt*gSpeed;if(gPause){d=gStep?1/30:0;gStep=0}gal.was=gal.t;gal.t+=d;if(gal.t>=gal.s.len){galStart();d=1/120}return d}
function galStill(dt){const s=gal.s,was=gal.was;tod=s.tod||0;pal=palette(tod);aim(g);const extra=s.tick(gal.t,was);if(dt>0){lookStep(dt);partStep(dt)}
  if(s.world){aim(g);draw2d(sceneList());return galShow()}
  ax.setTransform(1,0,0,1,0,0);ax.fillStyle=s.ground;ax.fillRect(0,0,LW,LH);const L=[],add=(a,f,pool)=>L.push({a,f,pool});lookThings(add);if(extra)add(PY-extra.y-29,()=>car2(extra));for(const q of parts)add(PY-q.y,()=>dot(q));L.sort((m,n)=>!m.pool!==!n.pool?(m.pool?-1:1):n.a-m.a);for(const q of L)q.f();galShow()}
// Copies the interesting part of the picture into the viewer, enlarged in whole steps so the pixels stay square.
function galShow(){const[x,y,w,h]=gal.s.box,c=gv(),W_=Math.min(LW,Math.round(w*lowS)),H2=Math.min(LH,Math.round(h*lowS)),p=S(gal.s.start?g.p.x:180,0,0);if(c.width!==W_||c.height!==H2){c.width=W_;c.height=H2}const r=$('stage').getBoundingClientRect(),z=Math.min(r.width/W_,r.height/H2);c.style.width=W_*z+'px';c.style.height=H2*z+'px';
  gx().drawImage($('px'),-clamp(Math.round((p[0]+x)*lowS-W_/2),0,LW-W_),-clamp(Math.round((p[1]+y)*lowS-H2/2),0,LH-H2));$('seek').style.width=100*gal.t/gal.s.len+'%'}
function galLabels(){for(const b of document.querySelectorAll('[data-show]'))b.className=gal&&b.dataset.show===gal.group+'|'+gal.name?'on':'';$('gpause').textContent=gPause?'Play':'Pause';$('gslow').textContent=gSpeed<1?'Normal speed':'Slow motion'}
for(const G in SHOWS){const h=document.createElement('h3');h.textContent=G;$('shows').append(h);for(const n in SHOWS[G]){const b=document.createElement('button');b.textContent=n;b.dataset.show=G+'|'+n;b.onclick=()=>galOpen(G,n);$('shows').append(b)}}
$('gpause').onclick=()=>{gPause=!gPause;galLabels()};$('gstep').onclick=()=>{gPause=true;gStep=1;galLabels()};$('gslow').onclick=()=>{gSpeed=gSpeed<1?1:.25;galLabels()};$('gclose').onclick=galClose;
$('art').onclick=e=>{e.currentTarget.blur();if(!NL){PICK.nl('new');labels()}galOpen('Canyon','Jump it')};
