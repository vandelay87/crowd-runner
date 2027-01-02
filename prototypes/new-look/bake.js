// PROTOTYPE. Lights and materials for the 3D models. They are only used to take the small pictures that the game draws with.
THREE.ColorManagement.enabled=false;
const gl=new THREE.WebGLRenderer({antialias:false});gl.outputColorSpace=THREE.LinearSRGBColorSpace;gl.autoClear=false;gl.setSize(4,4,false);
const V3=a=>new THREE.Vector3(...a),U={uSun:{value:V3([1,1,1])},uUp:{value:V3([1,1,1])},uDown:{value:V3([1,1,1])},uDir:{value:V3([0,1,0])},uFog:{value:V3([1,1,1])},uNight:{value:0},uT:{value:0},uBulb:{value:0},uRush:{value:0},uShine:{value:0},uBake:{value:0},uFogOn:{value:1},uGloss:{value:0}};
const mat=(id,flash=0,col='#ffffff')=>new THREE.ShaderMaterial({uniforms:{...U,uId:{value:id},uFlash:{value:flash},uFlashC:{value:V3(rgb(col))}},side:THREE.DoubleSide,blending:THREE.NoBlending,
  vertexShader:`attribute vec3 color;attribute float glow;varying vec3 vC,vN,vP;varying float vG;void main(){vC=color;vG=glow;mat4 m=modelMatrix;
    #ifdef USE_INSTANCING
    m=m*instanceMatrix;
    #endif
    vN=mat3(m)*normal;vec4 p=m*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`uniform vec3 uSun,uUp,uDown,uDir,uFog,uFlashC;uniform float uGloss;uniform float uNight,uT,uBulb,uRush,uShine,uId,uFlash,uBake,uFogOn;varying vec3 vC,vN,vP;varying float vG;
    void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vP);vec3 c=vC*(mix(uDown,uUp,n.y*.5+.5)+uSun*max(0.,dot(n,uDir))*.75);
      c+=vC*uNight*(vec3(1.,.15,.6)*max(0.,-n.x)+vec3(.1,.8,1.)*max(0.,n.x))*.7;
      if(uShine>0.&&uId>.4){float s=pow(max(0.,dot(reflect(-uDir,n),v)),18.);c+=uSun*s*.55+uFog*pow(1.-max(0.,dot(n,v)),3.)*.45;}
      if(uGloss>0.){float s=max(0.,dot(reflect(-uDir,n),v));c+=(smoothstep(.80,.84,s)*.28+smoothstep(.93,.95,s)*.5)*(vec3(.5)+uSun*.5);}
      float G=0.;float b=step(.5,fract(uT*3.));if(vG>.5&&vG<1.5)G=mix(.75,1.,uNight);else if(vG>1.5&&vG<2.5)G=b;else if(vG>2.5&&vG<3.5)G=1.-b;else if(vG>3.5&&vG<4.5)G=uNight;
      else if(vG>9.5){float i=vG-10.;G=uRush>.5?step(.5,fract(uT*5.+i*.5)):step(i+.5,uBulb);c*=.45;}
      c=mix(c,vC*1.15,G);c=mix(c,uFlashC,uFlash);
      float d=length(vP-cameraPosition);c=mix(c,uFog,uFogOn*.92*smoothstep(900.,5200.,d)*(1.-G*.6));gl_FragColor=vec4(c,max(uId,uBake));}`});
const carMat=mat(.5),youMat=mat(.8),sceneMat=mat(.2),flashMat=mat(.5,.85),rushMat=mat(.8,.5,'#fff2a0'),goldMat=mat(.8,.68,'#ffc81e');
function light(){const p=pal;U.uSun.value.set(...p.sun);U.uUp.value.set(...p.up);U.uDown.value.set(...p.down);U.uDir.value.set(...p.dir).normalize();U.uFog.value.set(...p.fog);U.uNight.value=p.night}
// The reels on the car. A reel is dim until its third of the gauge is full.
const rc=document.createElement('canvas');rc.width=28;rc.height=13;const rx_=rc.getContext('2d');let reelPos=[0,1,2];
function drawReels(lit){for(let r=0;r<3;r++){const x=1+r*9,p=reelPos[r],b=Math.floor(p),f=p-b;rx_.fillStyle='#fffbe8';rx_.fillRect(x,0,8,13);for(let n=-1;n<2;n++)rx_.drawImage(SYMC[((b+n)%3+3)%3],x,Math.round(2+(n-f)*12));if(r>=lit){rx_.fillStyle='#1c10208c';rx_.fillRect(x,0,8,13)}}rx_.fillStyle='#1c1020';for(let r=0;r<4;r++)rx_.fillRect(r*9,0,1,13)}
