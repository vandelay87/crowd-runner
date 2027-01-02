// PROTOTYPE. Sound, sparks and shakes, copied from ../art-style, plus the slot machine's.
function noise(vol,len,freq){if(!ac||!fx.sound)return;const n=ac.sampleRate*len|0,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**2;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain();
  s.buffer=b;f.type='lowpass';f.frequency.value=freq;v.gain.value=vol;s.connect(f).connect(v).connect(ac.destination);s.start()}
function tone(a,b,len,vol,type='square'){if(!ac||!fx.sound)return;const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime;
  o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+len);v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(v).connect(ac.destination);o.start();o.stop(t+len)}
function burst(x,y,n,sp,cols){for(let i=0;i<n;i++){const a=Math.random()*7,v=sp*(.3+Math.random());parts.push({x,y,h:15,vh:60+Math.random()*sp*.7,vx:Math.cos(a)*v,vy:Math.sin(a)*v+60,t:.3+Math.random()*.5,r:2+Math.random()*4,c:cols[i%cols.length]})}}
const say=(x,y,s,c,z=18)=>pops.push({x:clamp(x,80,W-80),y,s,c,z,t:.9});
function react(e){const H1=['#ffd34d','#ff8a3d','#fff'];
  if(e.e==='slam'){const f=Math.min(1,e.f/600);freeze=.03+f*.05;shake=Math.max(shake,4+f*7);burst(e.x,e.y,8+f*14,180+f*200,['#fff','#ffd34d']);noise(.25+f*.35,.16,900);tone(130,45,.14,.3,'sine');navigator.vibrate?.(15+f*20)}
  if(e.e==='wreck'){const big=e.n>1;freeze=big?.13:.09;slow=fx.slow?(big?.5:.3):0;shake=big?20:13;if(big)rings.push({x:e.x,y:e.y,t:.5,m:150});burst(e.x,e.y,42,380,H1);rings.push({x:e.x,y:e.y,t:.35,m:90});if(big)pops=pops.filter(q=>!q.w);say(e.x,e.y-20,big?['','','DOUBLE','TRIPLE','QUAD'][e.n]||'PILE-UP '+e.n:e.how,big?'#ff7ae0':'#ffd34d',big?26+e.n*3:20);say(e.x,e.y+6,'+'+e.pts,'#fff',17);for(const q of pops.slice(-2))q.w=1;const st=Math.min(24,(g.mult-1)*2);for(let i=0;i<e.n&&i<4;i++)setTimeout(()=>tone(392*2**((st+i*4)/12),392*2**((st+i*4)/12)*1.01,.16,.1),i*70);
    noise(.7,.5,1400);tone(90,30,.4,.45,'sine');navigator.vibrate?.(50)}
  if(e.e==='spin'){noise(.16,.35,5000);tone(900,500,.25,.03,'sawtooth')}
  if(e.e==='shot'){tone(1500,1900,.05,.035);shake=Math.max(shake,1.5)}
  if(e.e==='coinhit'){burst(e.x,e.y,5,160,['#ffd34d','#fff27a']);tone(1900,2500,.07,.05)}
  if(e.e==='blast'){burst(e.x,e.y,34,360,['#ffd34d','#fff27a','#ff8a3d','#fff']);rings.push({x:e.x,y:e.y,t:.4,m:120});shake=Math.max(shake,13);freeze=Math.max(freeze,.04);noise(.6,.4,1200);tone(120,35,.3,.35,'sine');navigator.vibrate?.(35)}
  if(e.e==='clang'){burst(e.x,e.y,24,300,['#ffd34d','#fffbe0']);say(e.x,e.y-34,'CLANG!','#ffd34d',24);shake=Math.max(shake,10);tone(1250,1180,.5,.14,'triangle');tone(1870,1800,.4,.08,'triangle')}
  if(e.e==='ting'){burst(e.x,e.y,2,90,['#ffd34d']);tone(2600,2500,.04,.02)}
  if(e.e==='powend')tone(600,200,.25,.07)
  if(e.e==='boom'){burst(e.x,e.y,20,250,H1);noise(.2,.3,800)}
  if(e.e==='hurt'){freeze=.04;shake=9;burst(e.x,e.y,10,200,['#ff5a5f','#fff']);noise(.4,.2,600)}
  if(e.e==='ram'){tx=clamp(e.x+e.dir*(g.o.ram==='brutal'?150:110),L+20,R-20); // you stay where you were thrown until you steer back
    freeze=.08;shake=17;flash=.16;burst(e.x-e.dir*20,e.y,26,320,['#ff5a5f','#fff','#ff8a3d']);say(e.x,e.y-20,'RAMMED','#ff5a5f',22);noise(.75,.35,800);tone(140,35,.3,.4,'sawtooth');navigator.vibrate?.(80)}
  if(e.e==='walled'){freeze=.06;shake=20;burst(e.x,e.y,30,300,['#ffd34d','#ff8a3d','#fff']);noise(.7,.4,1800);navigator.vibrate?.(60)}
  if(e.e==='crash'){freeze=.12;shake=18;flash=.25;burst(e.x,e.y,34,320,['#ff5a5f','#ff8a3d','#999']);say(e.x,e.y-30,'CRASH','#ff5a5f',22);noise(.8,.5,700);tone(160,40,.4,.2,'sawtooth');navigator.vibrate?.(90)}
  if(e.e==='scrape'){shake=Math.max(shake,3);burst(e.x,e.y,8,150,['#ffd34d']);noise(.12,.1,3000)}
  if(e.e==='miss'){say(e.x,e.y,'CLOSE','#8fe3ff',13);tone(700,1000,.07,.05)}
  if(e.e==='mod'){say(e.x,e.y,{spikes:'SPIKES',heavy:'HEAVY',shock:'SHOCKWAVE'}[e.k],'#d08bff',22);tone(300,900,.25,.1)}
  if(e.e==='shock'){rings.push({x:e.x,y:e.y,t:.5,m:240});shake=16}
  if(e.e==='saved'){freeze=.12;shake=20;flash=.25;burst(e.x,e.y,40,340,['#8fe3ff','#fff']);say(e.x,e.y-30,'SAVED',"#8fe3ff",26);noise(.8,.4,900);tone(200,900,.3,.15);navigator.vibrate?.(90)}
  if(e.e==='lost'){say(e.x,e.y-30,'COMBO LOST','#aab',16);tone(300,120,.25,.08)}
  if(e.e==='knock'){shake=Math.max(shake,8);burst(e.x,e.y,14,280,['#8fe3ff','#fff','#ffd34d']);if(e.pts)say(e.x,e.y,'+'+e.pts,'#8fe3ff',16);noise(.35,.2,1300);tone(300,150,.09,.07)}
  if(e.e==='smash'){if(e.pts)say(e.x,e.y,'+'+e.pts,'#8fe3ff',14);freeze=Math.max(freeze,.018);shake=Math.max(shake,11);burst(e.x,e.y,16,340,H1);noise(.45,.22,1100);tone(120,40,.14,.25,'sine');navigator.vibrate?.(20)}
  if(e.e==='rush'){freeze=.08;shake=14;rings.push({x:e.x,y:e.y,t:.5,m:220});say(e.x,e.y-40,'RUSH','#8fe3ff',32);tone(200,1400,.5,.14,'sawtooth');noise(.5,.6,2500);navigator.vibrate?.(70)}
  if(e.e==='hunt'){say(e.x,e.y-50,'THEY SMELL FEAR','#ff5a5f',20);tone(160,110,.4,.14,'sawtooth')}
  if(e.e==='end'){freeze=.16;slow=.5;shake=26;flash=.3;burst(e.x,e.y,70,420,H1);noise(1,.9,900);tone(140,28,.7,.5,'sine');navigator.vibrate?.(160)}}
const since=()=>(performance.now()-overAt)/1000;
// After the crash: the car tumbles, the road slows to a stop and everyone else drives on.
function aftermath(dt){const V=road(g),u=Math.max(0,1-since()/1.1);g.dist+=V*u*dt;for(const c of g.cars){c.y-=V*.5*(1-u)*dt;c.x=clamp(c.x+c.vx*dt*.3,L+18,R-18)}}
