/* ============ БОС «ПЛОЩІ»: МАРГАРІТА → СОЛОМІЯ ============
   Виходить із дверей «Дружби» після останньої хвилі. Перша стадія — Маргаріта: підбор, горошини, стрибучий горох, вихор сукні, спалах телефона.
   На половині здоров'я злітає над площею, ховається в кокон і вилазить із нього Соломією: вогняні крила й атаки вогнем.
   Бій рахує головний (ladyBrain), інші бачать результат подіями й знімками. Числа можна міняти тут. */
const LADY={names:['Маргаріта','Соломія'],hp:2000,perPlayer:1,stage:.5,rageAt:.15,rage:1.25, // stage — частка здоров'я, на якій починається перехід; rage — у скільки разів частіше атакує нижче rageAt
  r:.5,h:3,scale:1.5,speed:3.5,stun:.4,stunCd:8,enter:{walk:8.5,speed:2.3,pose:1.5},gap:[.5,.9], // gap — перерва між атаками здалеку
  kick:{dmg:15,up:.34,reach:2.1,arc:.8,rest:.55},
  peas:{dmg:10,n:5,step:.24,up:.4,speed:15.5,r:.48,cd:[2.6,4.2]},
  big:{dmg:20,n:3,up:.55,hop:.48,h:2,r:2.1,cd:[5.5,8.5]},
  whirl:{dmg:8,up:.45,time:3,speed:7.8,turn:4.8,r:.75,each:.6,tired:2,cd:[7,10]},
  phone:{up:1.1,stun:2,range:26,look:.72,cd:[9,13]}, // look — наскільки (у радіанах) треба відвернутися, щоб не засліпило
  cocoon:{y:4.5,rise:1.5,time:8,born:2.2,gap:.36,dmg:10,r:1.35,fall:1.05,blast:{dmg:20,r:4}},
  wing:{dmg:20,up:.5,reach:3.6,arc:1.35,rest:.65,cd:[1,1.8]},
  feather:{dmg:12,n:7,up:.5,gap:.17,speed:18,r:.55,cd:[3.2,5]},
  lane:{dmg:25,up:.8,speed:22,w:.95,min:9,max:21,fire:{time:5,dmg:5,tick:1,w:.9},cd:[5.5,8.5]},
  ring:{dmg:20,up:.65,speed:10,max:17,cd:[5.5,8.5]},
  phoenix:{dmg:35,y:7.5,up:.7,time:2.2,r:6.5,aim:1,fall:.22,zone:3.3,out:5,mult:1.5,cd:[14,19]}};
let LD=null;const lShots=[],lBig=[],lDrops=[],lRings=[],lFires=[],lFx=[];let lId=0;
const ladyHp=n=>hpFor(LADY,n),ladyPrey=()=>all().filter(ground),ladyFly={up:1,orbit:1,aim:1,fall:1,lane:1,rise:1,cocoon:1,born:1},
  LHARD={enter:1,pose:1,rise:1,cocoon:1,born:1}, // у цих станах її не поранити
  LBUSY={...LHARD,...ladyFly,laneup:1},ladyShut=e=>!!(e.lady&&LBUSY[e.st]||e.kal&&(KHARD[e.st]||e.st=='fake'||e.st=='press')), // і не зупинити оглушенням чи аура батлом
  ladyGate=()=>{const g=SQW.gates[0];return {x:g.p[0]*SQ.k,z:g.p[1]*SQ.k,a:atan2(...g.a)}};

/* ============ МОДЕЛЬ ============ */
const FIRET={t:{value:0}},FNOISE='uniform float t;float h2(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}float fb(vec2 p){return ns(p)*.6+ns(p*2.1+7.)*.28+ns(p*4.3)*.12;}',
  FVS='varying vec2 u;varying float s;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);s=fract(position.x*3.7+position.z*2.3);gl_Position=projectionMatrix*viewMatrix*w;}';
const fireMat=(fs,x={})=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:FIRET.t,k:{value:1}},vertexShader:FVS,fragmentShader:FNOISE+'varying vec2 u;varying float s;uniform float k;void main(){'+fs+'}',...x});
// полум'я на картках: знизу жовте, вгорі червоне
const FLAME=fireMat('float n=fb(vec2(u.x*3.+s*9.,u.y*1.7-t*1.9)),e=1.-pow(abs(u.x-.5)*2.,2.4),a=smoothstep(u.y*.92,u.y*.92+.22,n*e*1.15);if(a<.02)discard;vec3 c=mix(vec3(1.,.93,.55),vec3(1.,.5,.08),smoothstep(.0,.42,u.y));c=mix(c,vec3(.86,.14,.02),smoothstep(.38,.95,u.y));gl_FragColor=vec4(c,a*.94*k);'),
  // перо: u.x — від кореня до кінчика, u.y — упоперек
  PLUME=fireMat('float w=abs(u.y-.5)*2.,n=fb(vec2(u.x*3.2-t*2.1,u.y*2.6+s*5.)),e=smoothstep(1.,.45,w+.55*n*u.x),a=e*smoothstep(1.02,.55,u.x-.28*(n-.35))*smoothstep(0.,.1,u.x);if(a<.03)discard;float q=u.x*.85+w*.38-.3*n;vec3 c=mix(vec3(1.,.95,.62),vec3(1.,.6,.1),smoothstep(.0,.4,q));c=mix(c,vec3(.93,.22,.03),smoothstep(.34,.85,q));c=mix(c,vec3(.55,.05,.02),smoothstep(.85,1.25,q));gl_FragColor=vec4(c,a*k);'),
  GLOW=fireMat('float x=abs(u.x-.5)*2.,n=fb(vec2(u.x*5.,u.y*14.)+t*.5),a=smoothstep(1.,.25,x+.5*n-.2);gl_FragColor=vec4(mix(vec3(.16,.05,.03),vec3(1.,.42,.06),smoothstep(.42,.62,fb(vec2(u.x*7.,u.y*22.)-t*.35))),a*.85*k);',{polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}),
  SILK=new T.ShaderMaterial({uniforms:{t:FIRET.t,k:{value:0}},vertexShader:'varying vec3 p,n;void main(){p=position;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:FNOISE+'varying vec3 p,n;uniform float k;void main(){float a=atan(p.x,p.z),y=p.y;float w=sin(y*46.+sin(a*2.)*5.+3.*ns(vec2(a*3.,y*4.)))*.5+.5,v=sin((a*9.+y*13.)+4.*ns(vec2(a*2.,y*3.)))*.5+.5;float L=.56+.44*max(0.,dot(n,normalize(vec3(-.5,.65,.5))));vec3 c=mix(vec3(.80,.74,.70),vec3(.99,.96,.93),w*.6+v*.4)*L;float r=abs(fb(vec2(a*1.6,y*2.4)+3.)-.5),m=smoothstep(.012+.085*k,.0,r)*smoothstep(0.,.15,k);vec3 f=mix(vec3(1.,.3,.03),vec3(1.,.95,.6),smoothstep(.05*k,.0,r));c=mix(c,f,m);c+=vec3(1.,.36,.06)*k*(.16+.16*sin(t*(4.+7.*k)))*(.4+.6*fb(vec2(a*2.,y*2.-t*.6)));gl_FragColor=vec4(c,1.);}'});
// картки полум'я вздовж лінії чи по колу: pts — [x,z,кут,ширина,висота]
function flames(pts,both=true){const P=[],U=[],I=[];for(const [x,z,a,w,h] of pts)for(const q of both?[0,PI/2]:[0]){const c=cos(a+q)*w/2,s=sin(a+q)*w/2,b=P.length/3;P.push(x-c,0,z+s,x+c,0,z-s,x+c,h,z-s,x-c,h,z+s);U.push(0,0,1,0,1,1,0,1);I.push(b,b+1,b+2,b,b+2,b+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);return g}
const makeLady=(()=>{
/* --- обличчя: вузький овал, темні очі, повні губи — мальоване, у стилі гри --- */
function shape(d){let x=d.x*.69,y=d.y,z=d.z*.86;const f=smooth(.05,.5,d.z),lo=smooth(0,-1,y);x*=1-.1*lo;y*=y<0?1.1:1;
  const G=(cx,cy,sx,sy)=>exp(-(((x-cx)/sx)**2)-(((y-cy)/sy)**2)),G2=(cx,cy,sx,sy)=>G(cx,cy,sx,sy)+G(-cx,cy,sx,sy);
  z+=f*(-.045*exp(-((x/.6)**2))+.025*G2(.27,.2,.2,.07)-.07*G2(.25,.035,.14,.09)+.05*G2(.27,.015,.11,.055)+.05*G(0,.04,.065,.18)+.075*G(0,-.15,.07,.13)+.11*G(0,-.262,.08,.075)+.05*G2(.08,-.285,.045,.042)+.045*G2(.42,-.16,.16,.13)+.06*G(0,-.53,.2,.12)+.045*G(0,-.487,.12,.034)+.062*G(0,-.58,.11,.042)-.022*G(0,-.675,.13,.04)+.15*G(0,-.95,.18,.18));return [x,y,z]}
function paint(g){g.fillStyle='#dba887';g.fillRect(0,0,1024,1024);const {X,Y,blob,path}=faceKit(g);
  for(const s of [-1,1]){blob(s*.43,-.2,.25,.17,'#cf7d68','70');blob(s*.44,-.06,.15,.07,'#f6d3b4','70');blob(s*.25,.07,.2,.12,'#8c5544','60');blob(s*.085,-.02,.05,.22,'#a5694f','48');blob(s*.6,-.5,.22,.4,'#a8705a','58')}
  blob(0,-.27,.11,.08,'#d08b72','50');blob(0,-.345,.12,.03,'#8a5140','78');blob(0,-.69,.14,.04,'#a66a54','66');blob(0,-.22,.022,.1,'#ffe3cb','68');blob(0,.42,.4,.2,'#efc9a9','50');
  for(const s of [-1,1]){blob(s*.055,-.325,.035,.018,'#4f241b','d0');
    const eye=[[s*.15,-.014],[s*.19,.076,s*.32,.1,s*.415,.046],[s*.355,-.044,s*.225,-.06,s*.15,-.014]];
    g.save();path(eye,1);g.clip();g.fillStyle='#f1e9e3';g.fillRect(0,0,1024,1024);const cx=X(s*.277),cy=Y(.022),q=g.createRadialGradient(cx,cy,3,cx,cy,31);q.addColorStop(0,'#0e0907');q.addColorStop(.42,'#0e0907');q.addColorStop(.5,'#4a2c1a');q.addColorStop(.85,'#6b4327');q.addColorStop(1,'#2a170e');g.fillStyle=q;g.beginPath();g.arc(cx,cy,31,0,7);g.fill();
    const sh=g.createLinearGradient(0,Y(.09),0,Y(0));sh.addColorStop(0,'#2a1512d8');sh.addColorStop(1,'#2a151200');g.fillStyle=sh;g.fillRect(X(s*.27)-76,Y(.11),152,64);g.fillStyle='#ffffffee';g.beginPath();g.arc(cx-8,cy-9,4.6,0,7);g.fill();g.restore();
    g.lineCap='round';g.lineJoin='round';g.fillStyle='#170c0a';path([[s*.146,-.014],[s*.19,.078,s*.32,.102,s*.452,.078],[s*.33,.138,s*.19,.104,s*.146,-.014]],1);g.fill();
    g.strokeStyle='#170c0a';g.lineWidth=3;for(let i=0;i<7;i++){const t=.45+i*.085,x=s*lerp(.15,.43,t),y=.095-.1*(t-.62)**2;path([[x,y],[x+s*.02,y+.02,x+s*(.02+.04*t),y+.05]]);g.stroke()}
    blob(s*.31,.12,.14,.04,'#5d3226','80');g.strokeStyle='#8a503e80';g.lineWidth=3;path([[s*.385,.03],[s*.345,-.038,s*.225,-.054,s*.165,-.016]]);g.stroke();
    const brow=[[s*.112,.205],[s*.19,.245,s*.29,.285,s*.355,.27],[s*.42,.25,s*.485,.19],[s*.4,.226,s*.345,.228],[s*.22,.208,s*.108,.168]];g.save();g.shadowColor='#3a2118';g.shadowBlur=7;g.fillStyle='#3a2118c8';path(brow,1);g.fill();g.restore()}
  const up=[[-.18,-.535],[-.12,-.5,-.075,-.466,-.04,-.46],[-.02,-.458,0,-.474],[.02,-.458,.04,-.46],[.075,-.466,.12,-.5,.18,-.535],[.09,-.53,0,-.54],[-.09,-.53,-.18,-.535]],low=[[-.18,-.535],[-.09,-.53,0,-.54],[.09,-.53,.18,-.535],[.125,-.622,.07,-.652,0,-.652],[-.07,-.652,-.125,-.622,-.18,-.535]];
  g.save();g.shadowBlur=8;g.shadowColor='#b8605a';g.fillStyle='#b3544f';path(up,1);g.fill();g.fillStyle='#c76a63';path(low,1);g.fill();g.restore();blob(0,-.592,.075,.022,'#efb0a6','a0');g.strokeStyle='#6f2c2a';g.lineWidth=3.2;path([[-.174,-.535],[-.09,-.529,0,-.541],[.09,-.529,.174,-.535]]);g.stroke()}
const K={skin:0xd6a080,shape,build:()=>paintedHead(shape,paint)};
/* --- дуже довге пряме волосся, темно-руде, до пояса --- */
function hair(){const H=new T.Group(),list=[],cs=[0x4a1f16,0x3a1711,0x5b2a1c,0x31120e],d=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3();
  {const g=new T.SphereGeometry(1,28,22),p=g.attributes.position;for(let i=0;i<p.count;i++){d.fromBufferAttribute(p,i).normalize();const h=shape(d),az=abs(atan2(d.x,d.z)),ln=az<1.05?.72-.46*(az/1.05)**2.4:lerp(.26,-.6,smooth(1.05,1.9,az)),k=lerp(.9,1.05,smooth(ln-.03,ln+.06,d.y));p.setXYZ(i,h[0]*k,h[1]*k,h[2]*k)}g.computeVertexNormals();mesh(g,mat(0x3a1711,{roughness:.55}),0,0,0,H)}
  const N=190,A0=1.02;for(let n=0;n<N;n++){const s=n%2?1:-1,u=(n/N*7.3)%1,az=lerp(A0,PI,u),front=az<1.45,ph=lerp(.81,-1.1,(az-A0)/(PI-A0)),off=1.055+.075*(n/N)+rnd(0,.025),w=rnd(.09,.14),raw=[];
    a.set(s*rnd(0,.03),cos(ph),sin(ph)).normalize();b.set(s*sin(az),-.15,cos(az)).normalize();
    for(let j=0;j<=6;j++){const t=j/6;d.copy(a).lerp(b,t).normalize();const h=shape(d),o=off+.05*sin(t*PI*.8);raw.push(new T.Vector3(h[0]*o,h[1]*o,h[2]*o))}
    const e=raw[6].clone(),end=front?rnd(-4.5,-3.9):rnd(-5.5,-4.7),zt=front?rnd(.92,1.1):-rnd(1.05,1.3),xt=front?s*lerp(.62,1.04,(az-A0)/.43):e.x*1.25+rnd(-.1,.1);
    for(let j=1;j<=6;j++){const t=j/6,q=smooth(-.2,.6,t)-.1*(1-t);raw.push(new T.Vector3(lerp(e.x,xt,q)+.03*sin(t*5+n),lerp(e.y,end,t),lerp(e.z,zt,q)-(front?-.1:0)*smooth(.3,.8,t)))}
    const Sg=9,P=[],I=[],pts=new T.CatmullRomCurve3(raw).getPoints(Sg);
    for(let j=0;j<=Sg;j++){const t=j/Sg,c=pts[j],tan=pts[min(Sg,j+1)].clone().sub(pts[max(0,j-1)]).normalize(),nor=new T.Vector3(c.x*lerp(1,.6,t),max(0,c.y)+.001,c.z).normalize(),bi=tan.clone().cross(nor).normalize(),nn=bi.clone().cross(tan),ww=w*(t<.1?lerp(.75,1,t/.1):t>.85?lerp(1,.15,(t-.85)/.15):1);for(const [q,r] of STR)P.push(...c.clone().addScaledVector(bi,q*ww).addScaledVector(nn,r*ww*.34).toArray())}
    for(let j=0;j<Sg;j++)for(let i=0;i<2;i++){const A=j*3+i;I.push(A,A+1,A+4,A,A+4,A+3)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();list.push([g,null,cs[(n>>1)%4]])}
  mesh(merge(list),new T.MeshStandardMaterial({vertexColors:true,roughness:.42,side:T.DoubleSide}),0,0,0,H);return H}
// біла босоніжка на підборі з відкритим носком
function heel(f,gold){f.clear();const w=mat(0xf4f1ee,{roughness:.35}),sk=mat(K.skin,{roughness:.6});f.scale.setScalar(1);
  const ft=mesh(new T.SphereGeometry(1,16,12),sk,0,.062,.045,f);ft.scale.set(.036,.03,.118);ft.rotation.x=.42;const an=mesh(new T.SphereGeometry(1,12,10),sk,0,.118,-.035,f);an.scale.set(.034,.06,.04);
  const so=mesh(new T.BoxGeometry(.066,.012,.2,1,1,6),w,0,0,0,f),p=so.geometry.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i),q=clamp((z+.1)/.2);p.setX(i,p.getX(i)*(q>.8?.8:1));p.setY(i,p.getY(i)+.006+.082*(1-smooth(.1,.72,q)));p.setZ(i,z+.055)}so.geometry.computeVertexNormals();
  const up=mesh(new T.CylinderGeometry(.043,.046,.055,16,1,true,-PI/2,PI),new T.MeshStandardMaterial({color:0xf4f1ee,roughness:.35,side:T.DoubleSide}),0,.028,.098,f);up.rotation.x=-PI/2;up.scale.set(1,1,1.05);
  const st=mesh(new T.CylinderGeometry(.013,.007,.088,8),w,0,.044,-.04,f);st.rotation.x=.07;const c=mesh(new T.CylinderGeometry(.042,.038,.045,16,1,true,PI*.55,PI*.9),up.material,0,.108,-.036,f);
  if(gold){const r=mesh(new T.TorusGeometry(.04,.0035,5,18),gold,0,.155,-.032,f);r.rotation.x=PI/2}}
return ()=>{
  const dots=canvasTex(256,256,(g,w)=>{g.fillStyle='#f5f2ee';g.fillRect(0,0,w,w);grain(g,w,w,900,.025);g.fillStyle='#17151a';for(const [x,y] of [[64,64],[192,192]]){g.beginPath();g.arc(x,y,27,0,7);g.fill()}},true),dress=new T.MeshStandardMaterial({map:dots,roughness:.85}),white=mat(0xf5f2ee,{roughness:.8}),gold=mat(0xd9a842,{roughness:.25,metalness:.8});
  loftQ=.8;const h=human({k:K,hair:hair(),shortSleeve:true,tile:.15,
    torso:[[-.06,.001,.001],[-.06,.13,.105],[-.02,.14,.112],[.05,.131,.103],[.12,.128,.098],[.2,.143,.108],[.28,.157,.124,.006],[.345,.162,.126,.008],[.385,.158,.116,.005],[.39,.13,.09],[.385,.001,.001]],
    fold:(t,a,y)=>.006*sin(a*9+y*30),top:dress,trim:white,pants:white,
    pelvis:[[-.2,.001,.001],[-.19,.11,.1],[-.12,.165,.14],[-.04,.168,.138],[.02,.15,.118],[.04,.001,.001]],
    neck:[[.33,.15,.112,.003],[.4,.166,.108],[.45,.18,.1],[.485,.168,.088],[.515,.105,.07],[.545,.062,.056,.002],[.6,.046,.048,.006],[.68,.043,.046,.012],[.74,.043,.047,.014]],collar:[.5,.001,.004],headY:.615,headS:.132,
    arm:[[.03,.001,.001],[.025,.026,.03],[0,.041,.045],[-.08,.039,.042],[-.2,.034,.036],[-.285,.03,.032],[-.38,.031,.032],[-.48,.025,.026],[-.54,.021,.022],[-.552,.014,.014]],sleeveRings:[[0,.001,.001],[-.01,.002,.002],[-.02,.001,.001]],
    leg:[[.02,.001,.001],[0,.085,.095],[-.1,.092,.104],[-.26,.08,.092],[-.4,.058,.066],[-.46,.054,.06],[-.56,.055,.066,-.008],[-.68,.043,.05,-.004],[-.78,.031,.035,-.01],[-.835,.029,.033,-.018],[-.84,.02,.022,-.018]],legMat:mat(K.skin,{roughness:.55}),
    shX:.186,shY:.45,legX:.082,armOut:.16,shoe:0xffffff,sole:0xffffff});
  // пишна спідниця-балон: низ підігнутий усередину, складки глибшають донизу
  mesh(loft([[.045,.125,.1],[.03,.142,.117],[-.01,.22,.195],[-.08,.3,.27],[-.17,.355,.325],[-.26,.372,.342],[-.325,.345,.315],[-.345,.29,.262],[-.325,.235,.208],[-.24,.2,.17]],{seg:72,rows:36,tile:.23,tu:8,fold:(t,a,y)=>(.05*sin(a*11+.7*sin(a*3))+.03*sin(a*19+2)+.03*sin(a*5+1))*smooth(.03,-.14,y)}),dress,0,0,0,h.body.children[0]);
  const belt=mesh(new T.TorusGeometry(.128,.011,6,32),dress,0,.035,0,h.body.children[0]);belt.rotation.x=PI/2;belt.scale.y=.82;
  for(const s of [-1,1])mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[s*.105,.375,.095],[s*.1,.45,.088],[s*.07,.52,.055],[s*.052,.56,0],[s*.02,.575,-.05]].map(q=>new T.Vector3(...q))),14,.013,5),dress,0,0,0,h.spine).scale.z=1.05;
  loftQ=1;heel(h.J.lL.f,gold);heel(h.J.lR.f);const br=mesh(new T.TorusGeometry(.028,.0035,5,18),gold,0,-.24,0,h.J.aR.b);br.rotation.x=PI/2;
  // телефон
  const ph=new T.Group();mesh(new T.BoxGeometry(.078,.158,.011),mat(0x1b1e26,{roughness:.3,metalness:.4}),0,0,0,ph);mesh(new T.BoxGeometry(.036,.038,.006),mat(0x252a35,{roughness:.3}),-.016,.052,.008,ph);for(const [x,y] of [[-.025,.061],[-.025,.043],[-.007,.052]]){const l=mesh(new T.CylinderGeometry(.0068,.0068,.006,10),mat(0x0a0c12,{roughness:.15,metalness:.5}),x,y,.012,ph);l.rotation.x=PI/2}
  ph.position.set(-.004,-.125,.045);ph.rotation.set(-.35,PI,.1);ph.scale.setScalar(1.25);h.J.aR.h.add(ph);
  h.root.scale.setScalar(LADY.scale);squash(h);h.root.scale.setScalar(LADY.scale);scene.add(h.root);
  // крила: пера віялом від лопатки; кожне крило — дві частини, щоб згиналося
  h.wings=[1,-1].map(s=>{const W=new T.Group(),O=new T.Group(),fan=(L,par)=>{const P=[],U=[],I=[];for(const [x,y,a,l,w,z] of L){const c=cos(a),q=sin(a),b=P.length/3,n=5;for(let i=0;i<=n;i++){const t=i/n,ww=w*(.45+.9*t-.95*t*t),cx=x+c*l*t,cy=y+q*l*t-.12*l*t*t,zz=z-.16*t*t;P.push(s*(cx-q*ww),cy+c*ww,zz,s*(cx+q*ww),cy-c*ww,zz);U.push(t,0,t,1);if(i)I.push(b+i*2-2,b+i*2-1,b+i*2,b+i*2-1,b+i*2+1,b+i*2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);const m=new T.Mesh(g,PLUME);m.frustumCulled=false;m.renderOrder=6;par.add(m)};
    W.position.set(s*.06,.36,-.12);O.position.set(s*.5,.3,-.02);W.add(O);h.spine.add(W);
    fan([[0,0,.56,.78,.15,0],[.02,-.02,.2,.75,.15,-.01],[.05,-.02,-.12,.72,.15,-.02],[.06,-.04,-.48,.7,.15,-.03],[.05,-.06,-.85,.62,.13,-.035]],W);
    fan([[-.06,-.02,.85,.86,.15,0],[0,0,.55,1.02,.16,-.01],[0,-.03,.27,1.05,.16,-.02],[-.02,-.06,0,.98,.16,-.03],[-.06,-.09,-.3,.88,.15,-.035],[-.12,-.12,-.62,.76,.14,-.04]],O);
    W.visible=false;return {W,O,s}});
  // кокон і спалах
  const cg=new T.SphereGeometry(1,32,26),cp=cg.attributes.position;for(let i=0;i<cp.count;i++){const x=cp.getX(i),y=cp.getY(i),z=cp.getZ(i),a=atan2(x,z),q=1+.035*sin(a*7+y*9)+.02*sin(a*13-y*15);cp.setXYZ(i,x*q*(1-.22*y),y,z*q*(1-.22*y))}cg.computeVertexNormals();
  h.co=new T.Mesh(cg,SILK);h.co.castShadow=true;h.co.visible=false;scene.add(h.co);
  h.fl=new T.Sprite(new T.SpriteMaterial({map:canvasTex(128,128,g=>{const k=g.createRadialGradient(64,64,0,64,64,64);k.addColorStop(0,'rgba(255,255,255,1)');k.addColorStop(.25,'rgba(235,245,255,.85)');k.addColorStop(1,'rgba(210,230,255,0)');g.fillStyle=k;g.fillRect(0,0,128,128)}),transparent:true,depthWrite:false,fog:false}));h.fl.visible=false;scene.add(h.fl);return h}})();
function getLady(){if(LD)return LD;const sd=seed,body=makeLady();seed=sd;LD={boss:true,lady:true,i:0,body,pos:body.root.position,hp:0,max:LADY.hp,ry:0,st:'enter',t:0,stun:0,hit:0,step:0,speed:0,side:1,db:0,target:null,think:0,stars:makeStars(),debuff:makeDebuff(),slowM:makeSlow(),slow:1,buf:new Smooth(),pt:0,pst:'',wk:0,wa:0,tw:0};LD.debuff.geometry=LD.debuff.geometry.clone().scale(1.4,1.4,1);LD.slowM.geometry=LD.slowM.geometry.clone().scale(1.3,1.3,1);LD.stars.scale.setScalar(1.3);mkTag(LD);return LD}
function ladyClear(){for(const s of lFx)scene.remove(s.o);lFx.length=lShots.length=lBig.length=lDrops.length=lRings.length=lFires.length=0}
function hideLady(){ladyClear();if(LD){hideEnemy(LD);LD.body.co.visible=LD.body.fl.visible=false}}
// модель і шейдери готуємо разом із площею, щоб бій не почався з ривка
function warmLady(){if(LD||S.bossDone)return;const b=getLady();hideEnemy(b);const g=new T.Group(),q=new T.PlaneGeometry(.1,.1);for(const m of [FLAME,PLUME,GLOW,SILK,pMat,bigM])g.add(new T.Mesh(q,m));R.compile(g,cam,scene)}
// у списку ворогів лишається тільки вона
function placeLady(pn){setEnemies(1);hideEnemy(ES[0]);ES.length=0;const b=BS=getLady(),H=ladyHp(pn),g=ladyGate();Object.assign(b,{i:0,hp:H,max:H,home:null,g:-1,aw:true,back:false,st:'enter',t:0,stun:0,hit:0,speed:0,db:0,gone:0,wait:0,wasGone:false,target:null,think:0,ry:g.a,bar:0,ph:0,rage:0,side:1,imm:0,pt:0,pst:'',wk:0,wa:0,tw:0,nv:null,nvT:0,gC:1,hC:1.5,bC:4,vC:6,fC:8,wC:0,eC:3,lC:6,rC:9,xC:15,done:0});b.pos.set(g.x,0,g.z);b.buf.clear();ES.push(b);E=b;P.tgt=null}

/* ============ РОЗУМ (лише в головного) ============ */
function hurtLady(e,d,big,by){if(LHARD[e.st])return;d=round2(d*(1+e.db)*(e.st=='out'?LADY.phoenix.mult:1));const lo=e.ph?0:round2(e.max*LADY.stage),hp=max(lo,round2(e.hp-d));d=round2(e.hp-hp);e.hp=hp;if(d>0)emit({t:'hit',i:e.i,d,a:0,b:0,big:!!big,by});
  if(e.hp<=0){e.st='dead';e.t=0;e.stun=0;lShots.length=lBig.length=lDrops.length=lRings.length=lFires.length=0;emit({t:'bdead'});return}
  if(!e.ph&&e.hp<=lo){e.st='rise';e.t=0;e.stun=0;e.j={x:e.pos.x,y:e.pos.y,z:e.pos.z};lBig.length=lShots.length=0;emit({t:'lrise'})}}
function stunLady(e,s){if(e.hp<=0||S.time<e.imm||LBUSY[e.st])return;e.stun=max(e.stun,s*LADY.stun);e.imm=S.time+LADY.stunCd;if(e.st!='out'&&e.st!='tired'){e.st='chase';e.t=0}}
const ladyPick=(L,i)=>L[i%L.length],bounded=(x,z)=>{const p={x,y:0,z};bound(p);return p};
function ladyBrain(e,dt){const B=LADY,C=SQ.center,go=s=>{e.st=s;e.t=0;e.done=0};if(e.hp<=0||S.mode!='play')return;
  if(e.st=='enter'){e.t+=dt;const g=ladyGate(),q=hypot(e.pos.x-g.x,e.pos.z-g.z);e.ry=g.a;e.speed=lerp(e.speed,q<B.enter.walk?B.enter.speed:0,FLT(dt,6));e.pos.x+=sin(g.a)*e.speed*dt;e.pos.z+=cos(g.a)*e.speed*dt;if(q>=B.enter.walk||e.t>8)go('pose');return}
  const L=ladyPrey();if(!L.length){e.speed=lerp(e.speed,0,FLT(dt,8));if(!ladyFly[e.st])return}
  if(e.stun>0){e.stun=max(0,e.stun-dt);e.speed=lerp(e.speed,0,FLT(dt,10));e.pos.y=lerp(e.pos.y,0,FLT(dt,8));if(e.st!='out'&&e.st!='tired')e.t=0;return}
  const rg=e.ph&&e.hp<e.max*B.rageAt;e.rage=rg?1:0;const mul=rg?B.rage:1,sdt=dt*e.slow;e.t+=sdt*(LHARD[e.st]?1/e.slow:1);e.think-=dt;for(const k of ['gC','hC','bC','vC','fC','wC','eC','lC','rC','xC'])e[k]-=sdt*mul;
  let g=PLS.get(e.target);if(!g||!L.includes(g)||e.think<=0&&e.st=='chase'){e.think=2.2;g=[...L].sort((a,b)=>d2(a.pos,e.pos)-d2(b.pos,e.pos)+(Math.random()-.5)*6)[0]||P;e.target=g.id}
  const a=atan2(g.pos.x-e.pos.x,g.pos.z-e.pos.z),d=gap(e,g.pos),far=()=>{e.gC=rr(B.gap)};let want=0,tr=7,dir=null,y=e.ph&&e.st!='out'?.14:0,yk=6,free=false;
  switch(e.st){
    case 'pose':if(e.t>B.enter.pose)go('chase');break;
    case 'chase':
      if(!e.ph){if(e.gC<=0&&e.fC<=0&&d<14){go('phone');e.fC=rr(B.phone.cd);far()}
        else if(e.gC<=0&&e.vC<=0&&d<11){go('whirlup');e.vC=rr(B.whirl.cd)}
        else if(e.gC<=0&&e.bC<=0){go('bigup');e.bC=rr(B.big.cd)}
        else if(e.gC<=0&&e.hC<=0&&d>1.8){go('peasup');e.hC=rr(B.peas.cd)}
        else if(d<B.kick.reach-.75)go('kickup');
        else want=B.speed}
      else if(e.gC<=0&&e.xC<=0){go('up');e.xC=rr(B.phoenix.cd)+10;e.j={x:e.pos.x,y:e.pos.y,z:e.pos.z}}
      else if(e.gC<=0&&e.rC<=0&&d<9){go('ringup');e.rC=rr(B.ring.cd)}
      else if(e.gC<=0&&e.lC<=0&&d>.8){go('laneup');e.lC=rr(B.lane.cd);ladyLane(e,g)}
      else if(e.gC<=0&&e.eC<=0&&d>1.2){go('feaup');e.eC=rr(B.feather.cd)}
      else if(e.wC<=0&&d<B.wing.reach-1.3){go('wingup')}
      else want=B.speed*(d<1?.2:1.1);
      if(want&&d>1.6){const to=squareNav(e,g.pos,dt);e.ry+=angD(atan2(to.x-e.pos.x,to.z-e.pos.z),e.ry)*FLT(dt,6);tr=0}break;
    // Маргаріта
    case 'kickup':tr=e.t<B.kick.up*.7?8:1;if(e.t>B.kick.up){go('kick')}break;
    case 'kick':tr=0;want=e.t<.14?3:0;if(e.t>.09&&!e.done){e.done=1;ladyArc(e,L,B.kick)}if(e.t>.4)go('rest');break;
    case 'rest':if(e.t>(e.ph?B.wing.rest:B.kick.rest)/mul)go('chase');break;
    case 'peasup':if(e.t>B.peas.up){go('peas');const o=[],n=B.peas.n;for(let i=0;i<n;i++)o.push(e.ry+(i-(n-1)/2)*B.peas.step);ladyShoot(e,0,o,1.5,g);far()}break;
    case 'peas':case 'big':tr=1;if(e.t>.55)go('chase');break;
    case 'bigup':if(e.t>B.big.up){go('big');ladyBig(e,L,g);far()}break;
    case 'whirlup':tr=5;if(e.t>B.whirl.up){go('whirl');e.dir=a}break;
    case 'whirl':tr=0;want=B.whirl.speed*min(1,e.t*2.5);if(d<1.5)want*=.45;{const to=d>2?squareNav(e,g.pos,dt):g.pos,k=B.whirl.turn*dt;e.dir+=clamp(angD(atan2(to.x-e.pos.x,to.z-e.pos.z),e.dir),-k,k)}dir=e.dir;
      for(const p of L)if(gap(e,p.pos)<B.whirl.r&&S.time>(p.spI||0)){p.spI=S.time+B.whirl.each;hurtPL(p,B.whirl.dmg)}if(e.t>B.whirl.time){go('tired');far()}break;
    case 'tired':tr=0;if(e.t>B.whirl.tired)go('chase');break;
    case 'phone':tr=5;if(e.t>B.phone.up&&!e.done){e.done=1;emit({t:'lflash'});for(const p of L){const q=atan2(e.pos.x-p.pos.x,e.pos.z-p.pos.z);if(d2(p.pos,e.pos)<B.phone.range&&abs(angD(q,p.ry))<B.phone.look&&rayHit(e.pos.x,e.pos.z,p.pos.x,p.pos.z,2)>=1)dazePL(p,0,B.phone.stun)}}if(e.t>B.phone.up+.6)go('chase');break;
    // перехід
    case 'rise':{const u=smooth(0,1,min(1,e.t/B.cocoon.rise));e.pos.set(lerp(e.j.x,C.x,u),lerp(e.j.y,B.cocoon.y,u),lerp(e.j.z,C.z,u));yk=0;tr=0;free=true;e.ry+=dt*2;if(e.t>B.cocoon.rise){go('cocoon');e.sT=.8}break}
    case 'cocoon':yk=0;tr=0;free=true;e.pos.y=B.cocoon.y+.12*sin(e.t*2);if((e.sT-=dt)<=0&&e.t<B.cocoon.time-1.2){e.sT=B.cocoon.gap/(1+.25*(L.length-1));const p=L[Math.random()*L.length|0],k=Math.random()<.45?0:3.2;if(p){const q=bounded(p.pos.x+(Math.random()-.5)*2*k,p.pos.z+(Math.random()-.5)*2*k);ladyDrop('lspark',q,B.cocoon.r,B.cocoon.fall,B.cocoon.dmg)}}
      if(e.t>B.cocoon.time){go('born');e.ph=1;e.stun=0;emit({t:'lborn'});for(const p of L)if(d2(p.pos,C)<B.cocoon.blast.r)hurtPL(p,B.cocoon.blast.dmg)}break;
    case 'born':free=true;tr=e.t>1.2?4:0;y=e.t>1.1?.14:B.cocoon.y;yk=e.t>1.1?3.2:0;if(e.t>B.cocoon.born){go('chase');Object.assign(e,{gC:.4,eC:1,rC:4,lC:2.5,xC:10,wC:0})}break;
    // Соломія
    case 'wingup':tr=e.t<B.wing.up*.7?7:1;if(e.t>B.wing.up)go('wing');break;
    case 'wing':tr=0;if(e.t>.1&&!e.done){e.done=1;ladyArc(e,L,B.wing)}if(e.t>.5){go('rest');e.wC=rr(B.wing.cd)}break;
    case 'feaup':if(e.t>B.feather.up){go('fea');e.q=[g,...L.filter(p=>p!==g).sort(()=>Math.random()-.5)]}break;
    case 'fea':{tr=0;const p=ladyPick(e.q,e.done);if(e.done<B.feather.n&&L.includes(p))e.ry+=angD(atan2(p.pos.x-e.pos.x,p.pos.z-e.pos.z),e.ry)*FLT(dt,14);if(e.done<B.feather.n&&e.t>.1+e.done*B.feather.gap){if(L.includes(p))ladyShoot(e,1,[atan2(p.pos.x-e.pos.x,p.pos.z-e.pos.z)],2.2,p);e.done++}if(e.t>.5+B.feather.n*B.feather.gap){go('chase');far()}break}
    case 'laneup':tr=0;y=.9;yk=4;e.ry+=angD(e.ln.a,e.ry)*FLT(dt,10);if(e.t>B.lane.up){go('lane');e.ht=new Set();e.pos.x=e.ln.x0;e.pos.z=e.ln.z0}break;
    case 'lane':{tr=0;y=.9;free=true;const l=e.ln,s=min(l.len,e.t*B.lane.speed);e.pos.x=l.x0+sin(l.a)*s;e.pos.z=l.z0+cos(l.a)*s;e.ry=l.a;for(const p of L){const x=p.pos.x-l.x0,z=p.pos.z-l.z0,u=x*sin(l.a)+z*cos(l.a),w=abs(x*cos(l.a)-z*sin(l.a));if(!e.ht.has(p)&&w<B.lane.w&&u<s+.9&&u>s-2){e.ht.add(p);hurtPL(p,B.lane.dmg)}}
      if(s>=l.len){const f={x0:l.x0,z0:l.z0,a:l.a,len:l.len};lFires.push({...f,t:B.lane.fire.time});go('rest');far();bound(e.pos)}break}
    case 'ringup':y=.5;tr=3;if(e.t>B.ring.up){go('ring');lRings.push({x:e.pos.x,z:e.pos.z,r:.6,h:new Set()});emit({t:'lring',x:round2(e.pos.x),z:round2(e.pos.z)})}break;
    case 'ring':tr=0;if(e.t>.8){go('chase');far()}break;
    case 'up':{tr=0;yk=0;free=true;const u=smooth(0,1,min(1,e.t/B.phoenix.up)),q=e.oa??=atan2(e.pos.x-C.x,e.pos.z-C.z);e.pos.set(lerp(e.j.x,C.x+sin(q)*B.phoenix.r,u),lerp(e.j.y,B.phoenix.y,u),lerp(e.j.z,C.z+cos(q)*B.phoenix.r,u));if(u>=1)go('orbit');break}
    case 'orbit':{tr=0;yk=0;free=true;e.oa+=dt*2.9;e.pos.set(C.x+sin(e.oa)*B.phoenix.r,B.phoenix.y+.3*sin(e.t*3),C.z+cos(e.oa)*B.phoenix.r);e.ry=e.oa+PI/2;if(e.t>B.phoenix.time&&L.length){go('aim');const q=bounded(g.pos.x,g.pos.z);e.oa=null;e.j={x:e.pos.x,y:e.pos.y,z:e.pos.z,x1:q.x,z1:q.z};emit({t:'lmark',x:round2(q.x),z:round2(q.z),r:B.phoenix.zone,s:B.phoenix.aim+B.phoenix.fall})}break}
    case 'aim':{tr=0;yk=0;free=true;const u=smooth(0,.55,e.t);e.pos.set(lerp(e.j.x,e.j.x1,u),B.phoenix.y+u,lerp(e.j.z,e.j.z1,u));e.ry+=dt*3;if(e.t>B.phoenix.aim)go('fall');break}
    case 'fall':{tr=0;yk=0;free=true;const u=min(1,e.t/B.phoenix.fall);e.pos.y=(B.phoenix.y+1)*(1-u*u);if(u>=1){go('out');e.pos.y=0;emit({t:'lfall',x:round2(e.pos.x),z:round2(e.pos.z)});for(const p of L)if(d2(p.pos,e.pos)<B.phoenix.zone)hurtPL(p,B.phoenix.dmg)}break}
    case 'out':tr=0;if(e.t>B.phoenix.out){go('lit');e.xC=rr(B.phoenix.cd)}break; // крила погасли: стоїть і отримує більше
    case 'lit':if(e.t>.8){go('chase');far()}break;
    default:go('chase')}
  if(tr)e.ry+=angD(a,e.ry)*FLT(dt,tr);if(yk)e.pos.y=lerp(e.pos.y,y,FLT(dt,yk));e.speed=lerp(e.speed,want,FLT(dt,9));
  if(!free){const f=dir??e.ry,x=e.pos.x,z=e.pos.z,w=e.speed;if(e.dvT>0)e.dvT-=dt;const q=f+(e.dvT>0?e.dv:0);e.pos.x+=sin(q)*w*dt;e.pos.z+=cos(q)*w*dt;const Y=e.pos.y;e.pos.y=0;pushOut(e.pos,.45);bound(e.pos);e.pos.y=Y;
    if(want){e.stk=hypot(e.pos.x-x,e.pos.z-z)<w*dt*.4?(e.stk||0)+dt:max(0,(e.stk||0)-dt);if(e.stk>.3&&!(e.dvT>0)){e.dv=(e.dv>0?-1:1)*1.2;e.dvT=.7;e.stk=0}}}}
function ladyArc(e,L,A){for(const p of L)if(gap(e,p.pos)<A.reach&&(gap(e,p.pos)<.1||abs(angD(atan2(p.pos.x-e.pos.x,p.pos.z-e.pos.z),e.ry))<A.arc))hurtPL(p,A.dmg)}
// k: 0 — горошини віялом, 1 — вогняне перо
function ladyShoot(e,k,A,y,g){const C=k?LADY.feather:LADY.peas,q=max(1.5,d2(e.pos,g.pos)),o=[],a=[];for(const f of A){const p=new T.Vector3(e.pos.x+sin(f)*.55,e.pos.y+y,e.pos.z+cos(f)*.55),t=max(.1,(q-.55)/C.speed),v=new T.Vector3(sin(f)*C.speed,k?(1.05-p.y)/t:max(-2.2,(1-p.y)/max(t,.35)),cos(f)*C.speed);if(!k)v.y=-.35;const s={k,p,v,t:0,n:++lId};lShots.push(s);a.push([s.n,...vec(p),...vec(v)])}emit({t:'lshot',k,a})}
function ladyBig(e,L,g){const B=LADY.big,a=[];for(let i=0;i<B.n;i++){const p=i?L[Math.random()*L.length|0]:g,k=i?2.6:0,q=bounded(p.pos.x+(Math.random()-.5)*2*k,p.pos.z+(Math.random()-.5)*2*k),x0=e.pos.x+sin(e.ry)*.6,z0=e.pos.z+cos(e.ry)*.6,n=clamp(Math.round(hypot(q.x-x0,q.z-z0)/3.6)+(i==1?1:0),2,5);a.push([x0,z0,q.x,q.z,n].map(round2));lBig.push({x:q.x,z:q.z,t:n*B.hop})}emit({t:'lbig',a})}
function ladyDrop(t,q,r,s,dmg){lDrops.push({x:q.x,z:q.z,r,t:s,dmg});emit({t,x:round2(q.x),z:round2(q.z),r,s})}
// смуга польоту: крізь гравця й далі, але не за край площі
function ladyLane(e,g){const B=LADY.lane,a=atan2(g.pos.x-e.pos.x,g.pos.z-e.pos.z),want=clamp(d2(e.pos,g.pos)+5.5,B.min,B.max);let len=0;for(let s=.5;s<=want;s+=.5){const x=e.pos.x+sin(a)*s,z=e.pos.z+cos(a)*s,p={x,y:0,z};squareKeep(p);if(hypot(p.x-x,p.z-z)>.05)break;if(rayHit(e.pos.x,e.pos.z,x,z,5)<1)break;len=s}len=max(3,len-.5);e.ln={x0:e.pos.x,z0:e.pos.z,a,len};emit({t:'llane',x:round2(e.pos.x),z:round2(e.pos.z),a:+a.toFixed(4),l:len,s:B.up,d:len/B.speed})}
function ladyShots(dt){
  for(let i=lShots.length;i--;){const s=lShots[i],C=s.k?LADY.feather:LADY.peas,n=max(1,Math.ceil(s.v.length()*dt/.25));s.t+=dt;let hit=null;for(let j=0;j<n&&!hit;j++){s.p.addScaledVector(s.v,dt/n);hit=all().find(p=>ground(p)&&p.sk?.type!='leap'&&d2(p.pos,s.p)<C.r&&s.p.y<p.pos.y+1.9)||s.p.y<.08||s.t>2.6||s.t>.1&&solidAt(s.p)}
    if(!hit)continue;if(hit.pos&&dodging(hit)){if(hit.dgS!==s){hit.dgS=s;dodged(hit)}if(s.p.y>.1)continue}lShots.splice(i,1);emit({t:'lpop',n:s.n,o:vec(s.p)});if(hit.pos)hurtPL(hit,C.dmg)}
  const boom=(L,r,dmg)=>{for(let i=L.length;i--;){const s=L[i];if((s.t-=dt)>0)continue;L.splice(i,1);for(const p of all())if(ground(p)&&d2(p.pos,s)<(r??s.r))hurtPL(p,dmg??s.dmg)}};boom(lBig,LADY.big.r,LADY.big.dmg);boom(lDrops);
  for(let i=lRings.length;i--;){const s=lRings[i],o=s.r;s.r+=LADY.ring.speed*dt;for(const p of all())if(ground(p)&&!s.h.has(p)){const q=d2(p.pos,s);if(q<s.r+.25&&q>o-.45&&p.pos.y<.9){s.h.add(p);hurtPL(p,LADY.ring.dmg)}}if(s.r>LADY.ring.max)lRings.splice(i,1)}
  const F=LADY.lane.fire;for(let i=lFires.length;i--;)if((lFires[i].t-=dt)<=0)lFires.splice(i,1);
  if(lFires.length)for(const p of all())if(ground(p)&&p.pos.y<.5&&S.time>(p.fsT||0)&&lFires.some(f=>{const x=p.pos.x-f.x0,z=p.pos.z-f.z0,u=x*sin(f.a)+z*cos(f.a);return u>.3&&u<f.len+.3&&abs(x*cos(f.a)-z*sin(f.a))<F.w})){p.fsT=S.time+F.tick;hurtPL(p,F.dmg)}}

/* ============ ПОДІЇ ============ */
const rrnd=(a=0,b=1)=>a+(b-a)*Math.random(),ladyV=()=>P&&BS?clamp(1.4-d2(P.pos,BS.pos)/34,.35,1.2):.5,ladyAt=y=>({x:BS.pos.x,y:BS.pos.y+y,z:BS.pos.z}),whoosh=(v,f=700)=>{noise(.35,f,v);tone(f*.4,f*.15,.3,'sine',.25*v)},
  lAdd=(o,T_,f,end)=>{scene.add(o);const s={o,t:0,T:T_,f,end};lFx.push(s);return s};
const markG=new T.CircleGeometry(1,40).rotateX(-PI/2),markR=new T.RingGeometry(.9,1,44).rotateX(-PI/2),laneG=new T.PlaneGeometry(1,1).rotateX(-PI/2).translate(0,0,.5),pMat=mat(0x17151a,{roughness:.35}),peaG=new T.SphereGeometry(.17,12,9),bigG=new T.IcosahedronGeometry(.48,3),
  bigM=new T.MeshStandardMaterial({color:0x1a171d,roughness:.3}),plumeG=(()=>{const g=new T.PlaneGeometry(1.5,.42,4,1);g.rotateY(PI/2);const q=g.clone().rotateZ(PI/2),P=[...g.attributes.position.array,...q.attributes.position.array],U=[...g.attributes.uv.array,...q.attributes.uv.array],n=g.attributes.position.count,o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('uv',new T.Float32BufferAttribute(U,2));o.setIndex([...g.index.array,...[...g.index.array].map(i=>i+n)]);return o})();
const redM=o=>new T.MeshBasicMaterial({color:0xff3b20,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide});
// червоне коло на землі: сюди впаде; усередині росте менше — коли дійде до краю, буде удар
function ladyMark(x,z,r,t){const g=new T.Group(),i=new T.Mesh(markG,redM(.3));g.add(new T.Mesh(markR,redM(.9)),new T.Mesh(markG,redM(.14)),i);g.position.set(x,.07,z);g.scale.setScalar(r);lAdd(g,t,s=>{i.scale.setScalar(clamp(s.t/t)+.001)})}
const fireAt=(x,z,n,sp,k)=>{const q={x,y:0,z};burst(q,.3,0xffd35a,n,sp,k);burst(q,.3,0xff7a1c,n,sp*.8,k*1.3);burst(q,.2,0xd9340a,n>>1,sp*.6,k)};
function ladyEvent(m){const e=LD,p=PLS.get(m.id),v=e?ladyV():.5;if(!['lin'].includes(m.t)&&!e)return;switch(m.t){
  case 'lin':if(S.map!='square')return;S.wv={n:WAVES.length,pn:m.pn,br:0,boss:1};S.pn=m.pn;placeLady(m.pn);if(!m.j){S.bossMet=true;keepSave();ui.banner(LADY.names[0],3);tone(196,185,1.4,'triangle',.4);tone(294,277,1.4,'triangle',.3,.25);tone(98,92,2,'sawtooth',.2,.1)}break;
  case 'lshot':for(const q of m.a){const o=new T.Mesh(m.k?plumeG:peaG,m.k?PLUME:pMat);o.castShadow=!m.k;o.position.set(q[1],q[2],q[3]);const w=new T.Vector3(q[4],q[5],q[6]);if(m.k){o.lookAt(o.position.clone().sub(w));o.renderOrder=6}const s=lAdd(o,2.7,(s,dt)=>{o.position.addScaledVector(w,dt);if(m.k&&(s.e=(s.e||0)-dt)<0){s.e=.05;burst({x:o.position.x,y:0,z:o.position.z},o.position.y,0xff8a24,1,.8,.8)}});s.n=q[0]}m.k?whoosh(.7*v,1100):(noise(.1,1700,.7*v),[0,1,2,3,4].forEach(i=>tone(520-i*40,300,.06,'square',.12*v,i*.03)));break;
  case 'lpop':{const i=lFx.findIndex(s=>s.n===m.n);if(i>=0){const k=lFx[i].o.material===PLUME;scene.remove(lFx[i].o);lFx.splice(i,1);const q={x:m.o[0],y:0,z:m.o[2]};burst(q,max(.1,m.o[1]),k?0xff8a24:0x2a262c,8,2.8,.9);noise(.08,k?900:1500,.5*v)}break}
  case 'lbig':for(const [x0,z0,x1,z1,n] of m.a){const B=LADY.big,D=n*B.hop,o=new T.Mesh(bigG,bigM),sh=new T.Mesh(markG,new T.MeshBasicMaterial({color:0,transparent:true,opacity:.4,depthWrite:false}));o.castShadow=false;const g=new T.Group();g.add(o,sh);let h=0;ladyMark(x1,z1,B.r,D);
      lAdd(g,D,s=>{const u=min(1,s.t/D),f=s.t/B.hop,i=min(n-1,f|0),q=f-i,y=i?4*B.h*q*(1-q):B.h*(1-q*q)*.8+1.2*q*(1-q),x=lerp(x0,x1,u),z=lerp(z0,z1,u);o.position.set(x,.48+y,z);const k=1-.25*clamp(1-y/.35)*(i>0||q>.5?1:0);o.scale.set(2-k,k,2-k);o.rotation.x=s.t*5;sh.position.set(x,.05,z);sh.scale.setScalar(.5-.06*y);if(i>h){h=i;tone(150,70,.16,'sine',.7*v);noise(.07,420,.6*v);S.shake=max(S.shake,.08*v)}},
        ()=>{const q={x:x1,y:0,z:z1};burst(q,.4,0x17151a,18,5.5,2.2);burst(q,.4,0xf5f2ee,14,5,1.7);wave(q,0x2a262c,B.r);tone(120,34,.35,'sine',1.1*v);noise(.3,420,1.3*v);S.shake=max(S.shake,.3*v)})}noise(.2,600,.8*v);break;
  case 'lspark':{const C=SQ.center,o=new T.Mesh(plumeG,PLUME),y0=LADY.cocoon.y+.6,a=new T.Vector3(C.x,y0,C.z),pv=new T.Vector3();o.renderOrder=6;o.scale.setScalar(.9);ladyMark(m.x,m.z,m.r,m.s);lAdd(o,m.s,s=>{const u=s.t/m.s;pv.copy(o.position);o.position.set(lerp(a.x,m.x,u),y0*(1-u)+14*u*(1-u),lerp(a.z,m.z,u));if(s.t>.02)o.lookAt(pv)},()=>{fireAt(m.x,m.z,8,3.2,1.2);wave({x:m.x,z:m.z},0xff8a24,m.r);noise(.18,700,.8*v)});o.position.copy(a);tone(900,500,.15,'sine',.12*v);break}
  case 'lmark':ladyMark(m.x,m.z,m.r,m.s);tone(1200,420,m.s,'sine',.3);break;
  case 'lflash':e.fk=1;noise(.05,5200,1.2*v);tone(2600,2400,.08,'square',.25*v);if(P&&!(P.down)){const q=atan2(e.pos.x-P.pos.x,e.pos.z-P.pos.z);if(abs(angD(q,S.yaw))>=LADY.phone.look&&d2(P.pos,e.pos)<LADY.phone.range)tone(880,1320,.12,'triangle',.2)}break;
  case 'llane':{const g=new T.Group(),a=new T.Mesh(laneG,redM(.2)),b=new T.Mesh(laneG,redM(.34));g.add(a,b);g.position.set(m.x,.07,m.z);g.rotation.y=m.a;a.scale.set(LADY.lane.w*2,1,m.l);lAdd(g,m.s+m.d,s=>{b.scale.set(LADY.lane.w*2,1,max(.01,m.l*clamp(s.t/m.s)))});
      // вогонь росте слідом за польотом
      const pts=[],n=Math.round(m.l/.62);for(let i=0;i<=n;i++)for(const q of [-.5,.45])pts.push([q+((i*7)%5-2)*.07,(i+.5*(q>0))*m.l/(n+.5),i*1.3+q,.85,.95+((i*3)%4)*.14]);const f=new T.Group(),c=new T.Mesh(flames(pts),FLAME),k=new T.Mesh(laneG,GLOW);f.add(k,c);k.position.y=.055;k.scale.set(LADY.lane.fire.w*2.3,1,m.l);c.renderOrder=6;c.frustumCulled=false;c.geometry.setDrawRange(0,0);f.position.set(m.x,0,m.z);f.rotation.y=m.a;const T0=m.s,T1=m.s+m.d,T2=T1+LADY.lane.fire.time,tot=c.geometry.index.count;k.visible=false;let snd=0;
      lAdd(f,T2,s=>{const u=clamp((s.t-T0)/m.d);if(u<=0)return;c.geometry.setDrawRange(0,Math.ceil(tot*u/12)*12);k.visible=true;k.scale.z=m.l*u+.01;c.scale.y=min(1,(s.t-T0)*3)*clamp((T2-s.t)/.7)+.001;if(s.t>T2-.5)k.visible=c.scale.y>.25;if((snd-=1/60)<0&&P){snd=.3;noise(.35,500,.25*clamp(1.2-d2(P.pos,{x:m.x+sin(m.a)*m.l/2,z:m.z+cos(m.a)*m.l/2})/12))}},()=>c.geometry.dispose());tone(300,700,m.s,'sawtooth',.16*v);break}
  case 'lring':{const n=40,pts=[];for(let i=0;i<n;i++){const a=i/n*2*PI;pts.push([sin(a),cos(a),a+((i%2)-.5)*.5,.27,1])}const o=new T.Mesh(ladyEvent.rg??=flames(pts,false),FLAME);o.frustumCulled=false;o.renderOrder=6;o.position.set(m.x,0,m.z);const gl=new T.Mesh(ladyEvent.rr??=new T.RingGeometry(.9,1.02,64).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xff7a1c,transparent:true,opacity:.75,depthWrite:false}));gl.position.y=.06;const g=new T.Group();g.position.copy(o.position);o.position.set(0,0,0);g.add(o,gl);const R=LADY.ring;
      lAdd(g,(R.max-.6)/R.speed,s=>{const r=.6+R.speed*s.t,h=1.15*clamp((R.max-r)/3);o.scale.set(r,h+.01,r);gl.scale.set(r,1,r);gl.material.opacity=.75*clamp((R.max-r)/3)});whoosh(1.2*v,420);tone(90,40,.6,'sine',.9*v);S.shake=max(S.shake,.25*v);break}
  case 'lrise':ladyClearFx();e.st='rise';ui.toast(LADY.names[0]+' ховається в кокон');tone(260,780,1.4,'sine',.35);tone(390,1170,1.4,'triangle',.2,.1);noise(1.3,900,.5);break;
  case 'lborn':{e.st='born';e.ph=1;const C=SQ.center;ui.banner(LADY.names[1],3.2);S.shake=max(S.shake,.9);tone(80,26,1.2,'sine',1.3);tone(120,520,1.1,'sawtooth',.3,.05);noise(.9,300,1.8);noise(1.4,1200,.8);wave(C,0xff8a24,8);wave(C,0xffd35a,LADY.cocoon.blast.r);for(let i=0;i<14;i++){const a=i/14*2*PI;burst({x:C.x+sin(a)*1,y:0,z:C.z+cos(a)*1},LADY.cocoon.y,[0xf3ece6,0xff8a24,0xffd35a][i%3],6,5.5,2)}
      if(P&&ground(P)){const q=d2(P.pos,C);if(q<LADY.cocoon.blast.r+1&&!dodging(P)){const a=q>.1?atan2(P.pos.x-C.x,P.pos.z-C.z):P.ry+PI;S.psh={x:sin(a)*9,z:cos(a)*9}}}break}
  case 'lfall':fireAt(m.x,m.z,26,7.5,2.3);wave({x:m.x,z:m.z},0xff8a24,LADY.phoenix.zone);wave({x:m.x,z:m.z},0xffe08a,LADY.phoenix.zone*.6);tone(110,24,1,'sine',1.5*v);noise(.9,260,1.9*v);S.shake=max(S.shake,.8*v);ui.toast('Крила погасли: бий!');break;
  case 'bdead':ladyClearFx();e.st='dead';e.hp=0;e.pt=0;S.bossDone=true;S.wv=null;keepSave();ui.banner('Площу захищено',4);for(const y of [.5,1.2,1.9,2.6])burst(ladyAt(0),y,y>1.5?0xffcf5a:0xff8a24,20,5,1.6);wave(e.pos,0xffcf5a,8);[262,330,392,523].forEach((f,i)=>tone(f,f,.7,'triangle',.45,i*.16));tone(90,30,1.6,'sine',.8);S.shake=max(S.shake,.5);break;
  default:dogEvent(m)}}
const ladyClearFx=()=>{for(const s of lFx)scene.remove(s.o);lFx.length=0};
function ladyHit(e,m){e.hit=.18;floatNum(ladyAt(.6+Math.random()*.6),'−'+num(m.d),e.st=='out'?'#ffd35a':m.big?'#ffb347':'#fff6ea');burst(ladyAt(0),1.6,e.ph?0xff8f1f:m.big?0xff8f1f:0xfff6ea,m.big?20:10,m.big?5.5:4.2,1);tone(m.big?240:400,90,.14,'square',.32);noise(.1,900,.9);if(m.big&&P&&m.by===P.id)S.shake=max(S.shake,.22)}

// вогняна дуга від помаху крилом: показує, куди дістає удар
let swG=null;function ladySweep(e){const W=LADY.wing,n=22,pts=[];if(!swG){for(let i=0;i<n;i++){const a=lerp(-W.arc,W.arc,(i+.5)/n);pts.push([sin(a),cos(a),a,.17,1])}swG=flames(pts,false)}const o=new T.Mesh(swG,FLAME),m=swG.index.count;o.renderOrder=6;o.frustumCulled=false;o.position.set(e.pos.x,0,e.pos.z);o.rotation.y=e.ry;lAdd(o,.5,s=>{const u=s.t/.5,r=lerp(1.3,W.reach,smooth(0,.6,u));swG.setDrawRange(0,Math.ceil(m*min(1,u*3)/6)*6);o.scale.set(r,1.5*(1-u*u)+.01,r)})}
/* ============ ВИГЛЯД ============ */
function ladyPose(e,dt){const b=e.body,on=e.hp>0,play=S.mode=='play',st=e.st;e.tag.style.display='none';lodAt(b,e.pos,.75);
  if(e.pst!==st){e.pst=st;e.pt=0;if(play&&on){const v=ladyV();
    if(st=='kickup')tone(420,620,.25,'triangle',.22*v);if(st=='kick')whoosh(.8*v,900);if(st=='peasup')tone(300,520,.5,'triangle',.25*v);if(st=='bigup')tone(160,300,.7,'triangle',.3*v);if(st=='whirlup')tone(200,500,.65,'sine',.3*v);
    if(st=='phone'){for(let i=0;i<5;i++)tone(1400+i*120,1400+i*120,.05,'square',.14*v,i*.28);if(P&&!P.down&&d2(P.pos,e.pos)<LADY.phone.range)ui.toast('Відвернись від телефона!')}
    if(st=='tired')tone(300,180,.5,'triangle',.3*v);if(st=='wingup'||st=='feaup')whoosh(.5*v,500);if(st=='wing'){whoosh(1.3*v,360);ladySweep(e)}if(st=='ringup')tone(70,210,.9,'sawtooth',.25*v);if(st=='lane')whoosh(1.5*v,620);if(st=='up')whoosh(1.1*v,300);if(st=='fall')tone(900,120,.3,'sawtooth',.35*v);if(st=='lit')whoosh(v,700);if(st=='cocoon')noise(.5,500,.7*v)}}
  e.pt+=dt;e.hit-=dt;const t=e.pt,tm=S.time,vis=ladyFly[st]?2:seen(e.pos);FIRET.t.value=tm%1000;
  // кокон затягується наприкінці підйому й тріскається перед народженням
  const C=LADY.cocoon,co=b.co,ck=!on||!play?0:st=='rise'?smooth(C.rise*.45,C.rise,t):st=='cocoon'?1:st=='born'?(t<.18?1:0):0;co.visible=ck>0;if(ck>0){const h=st=='cocoon'?clamp(t/C.time):st=='born'?1:0,q=1+.02*sin(tm*3)+(st=='born'?t*2.2:.045*h*sin(tm*(6+10*h)));co.position.set(e.pos.x,e.pos.y+1.3,e.pos.z);co.scale.set(.98*q*lerp(.55,1,ck),1.95*q*lerp(.6,1,ck),.98*q*lerp(.55,1,ck));co.rotation.y=tm*.5+(1-ck)*6;co.rotation.z=.05*sin(tm*2.2)*(1+h);SILK.uniforms.k.value=h*h;
    if(st=='cocoon'&&(e.cS=(e.cS||0)-dt)<0){e.cS=.9-.55*h;const v=ladyV();tone(60,44,.16,'sine',.7*v);tone(56,40,.18,'sine',.5*v,.17);burst({x:e.pos.x,y:0,z:e.pos.z},e.pos.y+.2,h>.4?0xff8a24:0xf3ece6,4,1.8,1)}}
  const hid=st=='cocoon'||st=='rise'&&ck>.3||st=='born'&&t<.1;
  e.fk=max(0,(e.fk||0)-dt*2.6);b.fl.visible=e.fk>0&&on;
  if(!vis||hid){b.root.visible=e.stars.visible=e.debuff.visible=e.slowM.visible=false;if(hid)b.root.visible=false;return}b.root.visible=true;castBody(b,vis>1);
  const br=sin(tm*1.7),hip={aL:[.25,0,.8],eL:[-.35,0,-1.55]},low={aR:[-.1,0,-.2],eR:[-.55,0,0]},cat={aL:[-.15,0,.35],eL:[-.5,0,0],aR:[-.15,0,-.35],eR:[-.5,0,0]};let x,k=11,amt=clamp(e.speed/3.2),turn=0,wf=0,wa=.15,ws=1; // wf — помах, wa — наскільки розкриті
  if(amt<.25)x={...hip,...low,sp:[.01+.012*br,0,-.05],bd:[0,0,.05],lR:[-.12,0,-.1],kR:[.22,0,0],hd:[-.03,.06*br,.05]};else x={aL:[.5*sin(e.step)*amt,0,.3],aR:[-.5*sin(e.step)*amt,0,-.3],eL:[-.45,0,0],eR:[-.45,0,0],sp:[.02,.14*sin(e.step)*amt,-.05*cos(e.step)],bd:[0,-.1*sin(e.step)*amt,.05*cos(e.step)]};
  if(e.ph&&amt>=.25){amt*=.35;x={...cat,sp:[.16,0,0],hd:[-.1,0,0],lL:[.15,0,.08],lR:[.3,0,-.06],kL:[.35,0,0],kR:[.55,0,0]}} // Соломія майже ковзає над землею
  if(!on){k=4;amt=0;x={bd:[-1.5,0,0],by:[0,-.8,0],aL:[.1,0,1.2],aR:[.1,0,-1],lL:[-.1,0,.15],lR:[.1,0,-.12],kL:[.4,0,0],hd:[.1,.5,0]};ws=0}
  else if(e.stun>0){k=8;x={sp:[.35+.05*sin(tm*5),0,.14*sin(tm*3.2)],hd:[.3,.2*sin(tm*4),.2*sin(tm*3)],aL:[.1,0,.3],aR:[.1,0,-.3],kL:[.4,0,0],kR:[.4,0,0],lL:[-.25,0,.12],lR:[-.25,0,-.12],by:[0,-.05,0]};wa=-.7}
  else if(S.duel){if(S.duel.e===e){const m=auraMove(dBeat(S.duel),3);k=24;x=m.x;turn=m.turn}else x=watching();amt=0}
  else switch(st){
    case 'pose':{k=9;const q=t>.25&&t<1.2;x={...hip,aR:q?[-1.5,0,.15]:[-.2,0,-.2],eR:q?[-1.35,0,0]:[-.5,0,0],sp:[-.03,.12,-.1],bd:[0,0,.09],lR:[-.25,0,-.12],kR:[.4,0,0],hd:[.04,-.14,.1]};if(t>.72&&!e.sf){e.sf=1;e.fk=.5;if(play)tone(2400,2200,.06,'square',.12)}if(t<.1)e.sf=0;break}
    case 'kickup':k=13;x={...cat,lR:[.7,0,-.1],kR:[1.5,0,0],sp:[.1,-.3,0],aL:[-.6,0,.7],aR:[.3,0,-.9],kL:[.2,0,0]};break;
    case 'kick':k=34;x={...cat,lR:[-1.5,0,-.02],kR:[.02,0,0],sp:[-.28,.3,0],hd:[.2,-.2,0],aL:[.3,0,1],aR:[-.4,0,-.9],bd:[-.1,0,0]};break;
    case 'peasup':k=10;x={aL:[.35,0,.35],eL:[-.5,0,-.6],aR:[.35,0,-.35],eR:[-.5,0,.6],sp:[.22,-.6,0],hd:[-.1,.5,0],kL:[.3,0,0],kR:[.3,0,0],lL:[-.2,0,.08],lR:[-.2,0,-.08],by:[0,-.05,0]};break;
    case 'peas':k=26;x={aL:[-.7,0,1.3],aR:[-.7,0,-1.3],eL:[-.2,0,0],eR:[-.2,0,0],sp:[-.08,.6,0],hd:[0,-.4,0],lR:[-.25,0,-.1]};turn=t<.3?2*PI*smooth(0,.3,t):0;break;
    case 'bigup':k=9;x={aL:[-2.6,0,.25],aR:[-2.6,0,-.25],eL:[-.6,0,0],eR:[-.6,0,0],sp:[-.25,0,0],hd:[-.2,0,0],by:[0,.02,0]};break;
    case 'big':k=26;x={aL:[-.9,0,.2],aR:[-.9,0,-.2],eL:[-.1,0,0],eR:[-.1,0,0],sp:[.5,0,0],hd:[-.3,0,0],kL:[.4,0,0],lL:[-.35,0,.06]};break;
    case 'whirlup':k=9;x={aL:[-.5,0,-.3],aR:[-.5,0,.3],eL:[-1.2,0,-.6],eR:[-1.2,0,.6],sp:[.2,-.8,0],hd:[0,.6,0],kL:[.5,0,0],kR:[.5,0,0],lL:[-.35,0,.08],lR:[-.35,0,-.08],by:[0,-.12,0]};break;
    case 'whirl':k=16;amt=0;x={aL:[-.15,0,1.45],aR:[-.15,0,-1.45],eL:[-.1,0,0],eR:[-.1,0,0],sp:[.04,0,.07*sin(tm*9)],lR:[-.5,0,-.15],kR:[1.1,0,0],hd:[-.1,0,0]};if((e.wS=(e.wS||0)-dt)<0){e.wS=.2;noise(.2,650,.55*ladyV());burst({x:e.pos.x+rrnd(-.6,.6),y:0,z:e.pos.z+rrnd(-.6,.6)},.1,0xcfc4b6,3,2.6,1)}break;
    case 'tired':k=6;x={sp:[.75+.06*sin(tm*6),0,0],hd:[.15,0,0],aL:[-.75,0,.12],aR:[-.75,0,-.12],eL:[-.35,0,0],eR:[-.35,0,0],kL:[.45,0,0],kR:[.45,0,0],lL:[-.35,0,.12],lR:[-.35,0,-.12],by:[0,-.08,0]};break;
    case 'phone':k=10;x={...hip,aR:[-1.62,0,.16],eR:[-.55,0,0],sp:[-.04,-.1,-.05],bd:[0,0,.06],hd:[.02,.1,.06],lR:[-.15,0,-.1],kR:[.25,0,0]};break;
    case 'rise':k=7;amt=0;x=t<.7?{aL:[-.3,0,1.1],aR:[-.3,0,-1.1],hd:[-.4,0,0],sp:[-.15,0,0],lL:[.1,0,.04],lR:[.25,0,-.04],kR:[.4,0,0]}:{aL:[-1.1,0,-.5],aR:[-1.1,0,.5],eL:[-1.9,0,0],eR:[-1.9,0,0],sp:[.55,0,0],hd:[.5,0,0],lL:[-1.5,0,.05],lR:[-1.5,0,-.05],kL:[2,0,0],kR:[2,0,0]};break;
    case 'born':k=t<.3?30:7;amt=0;x={aL:[-.3,0,1.5],aR:[-.3,0,-1.5],eL:[-.3,0,0],eR:[-.3,0,0],sp:[-.3,0,0],hd:[-.4,0,0],lL:[.1,0,.06],lR:[.35,0,-.05],kL:[.2,0,0],kR:[.7,0,0]};wa=.5;wf=.25*sin(t*7);break;
    case 'wingup':k=10;x={...cat,sp:[-.08,-.75,0],hd:[0,.6,0],aL:[.4,0,.9],aR:[.2,0,-.5],by:[0,-.05,0],kL:[.25,0,0],kR:[.25,0,0]};wa=-.45;wf=.5;break;
    case 'wing':k=26;x={...cat,sp:[.18,.8,0],hd:[-.1,-.5,0],aL:[-1.1,0,.7],aR:[-.3,0,-1.1]};wa=-1.25;wf=-.25;break;
    case 'feaup':k=9;x={aL:[-.6,0,1.35],aR:[-.6,0,-1.35],eL:[-.9,0,0],eR:[-.9,0,0],sp:[-.18,0,0],hd:[-.15,0,0]};wa=.55;wf=.4;break;
    case 'fea':{k=22;const q=e.pt/LADY.feather.gap,l=(q|0)%2,u=sin((q%1)*PI);x={aL:l?[-1.5*u,0,.4]:[-.5,0,1],aR:l?[-.5,0,-1]:[-1.5*u,0,-.4],eL:[-.3,0,0],eR:[-.3,0,0],sp:[.1,l?-.35*u:.35*u,0]};wa=.2;wf=.35*u-.15;break}
    case 'laneup':k=8;amt=0;x={aL:[.5,0,.7],aR:[.5,0,-.7],eL:[-.2,0,0],eR:[-.2,0,0],bd:[.35,0,0],hd:[-.4,0,0],lL:[-.5,0,.05],kL:[1.2,0,0],lR:[.3,0,-.05],kR:[.5,0,0]};wa=.5;wf=.45;break;
    case 'lane':k=24;amt=0;x={bd:[1.3,0,0],hd:[-.9,0,0],aL:[.35,0,.4],aR:[.35,0,-.4],eL:[-.05,0,0],eR:[-.05,0,0],lL:[.15,0,.03],lR:[.25,0,-.03],kL:[.1,0,0],kR:[.25,0,0]};wa=.1;wf=-.15+.15*sin(t*30);break;
    case 'ringup':k=9;x={aL:[-2.7,0,.5],aR:[-2.7,0,-.5],eL:[-.3,0,0],eR:[-.3,0,0],sp:[-.3,0,0],hd:[-.3,0,0],lR:[-.5,0,-.05],kR:[1.1,0,0]};wa=.45;wf=.75;break;
    case 'ring':k=30;x={aL:[-.5,0,.7],aR:[-.5,0,-.7],sp:[.6,0,0],hd:[-.3,0,0],lL:[-.9,0,.1],kL:[1.3,0,0],lR:[.1,0,-.1],kR:[1,0,0],by:[0,-.28,0]};wa=.2;wf=-.7;break;
    case 'up':case 'orbit':case 'aim':k=8;amt=0;x={bd:[st=='orbit'?.8:.15,0,st=='orbit'?-.35:0],hd:[st=='orbit'?-.5:.2,0,0],aL:[-.2,0,1.2],aR:[-.2,0,-1.2],eL:[-.25,0,0],eR:[-.25,0,0],lL:[.1,0,.04],lR:[.3,0,-.04],kL:[.2,0,0],kR:[.55,0,0]};wa=st=='aim'?.5:.25;wf=(st=='orbit'?.3:.6)*sin(tm*(st=='orbit'?5:10));break;
    case 'fall':k=40;amt=0;x={bd:[2.6,0,0],by:[0,.4,0],aL:[.3,0,.3],aR:[.3,0,-.3],lL:[.05,0,.02],lR:[.05,0,-.02]};wa=-1.1;wf=.5;break;
    case 'out':k=t<.35?26:6;amt=0;x=t<1?{sp:[.7,0,0],hd:[-.1,0,0],aL:[-.9,0,.3],aR:[-.9,0,-.3],eL:[-.1,0,0],eR:[-.1,0,0],by:[0,-.42,0],lL:[-1.3,0,.12],kL:[1.5,0,0],lR:[.15,0,-.1],kR:[1.7,0,0]}:{sp:[.5+.06*sin(tm*6),.1*sin(tm*1.6),0],hd:[.35,.25*sin(tm*1.6),0],aL:[-.25,0,.2],aR:[-.25,0,-.2],eL:[-.3,0,0],eR:[-.3,0,0],kL:[.35,0,0],kR:[.35,0,0],lL:[-.25,0,.14],lR:[-.25,0,-.14],by:[0,-.06,0]};ws=0;break;
    case 'lit':k=10;x={aL:[-.3,0,1.3],aR:[-.3,0,-1.3],sp:[-.25,0,0],hd:[-.3,0,0]};wa=.5;wf=.3;break}
  if(on&&e.hit>0&&!ladyFly[st]&&st!='kick'&&st!='whirl')x.sp=[(x.sp?.[0]||0)-.14,(x.sp?.[1]||0)+.12,x.sp?.[2]||0];
  e.step+=e.speed*dt*2.05;e.tw=st=='whirl'?e.tw+dt*17*min(1,t*3+.2):e.tw%(2*PI)>.25&&st=='tired'?min(2*PI,e.tw%(2*PI)+dt*9)%(2*PI):0;b.set(gait(b,{},play?amt*.8:0,e.step,x),FLT(dt,k));b.root.rotation.y=e.ry+turn+e.tw;
  // крила
  const W=e.ph&&on&&!S.duel?ws*(st=='born'?smooth(.15,1.1,t):1):0;e.wk=lerp(e.wk,W,FLT(dt,st=='born'?30:5));e.wa=lerp(e.wa,wa,FLT(dt,st=='wing'||st=='fall'?22:8));e.wf=lerp(e.wf||0,wf+.1*sin(tm*2.6),FLT(dt,st=='wing'||st=='ring'?24:10));
  for(const w of b.wings){w.W.visible=e.wk>.03;if(!w.W.visible)continue;const q=e.wk*1.15;w.W.scale.setScalar(q);const sw=st=='wing'?(w.s>0?-1.15:.35)*smooth(0,.16,t):0;w.W.rotation.set(0,w.s*(.35-e.wa*.75)+sw*1,w.s*(e.wf+.12));w.O.rotation.set(0,w.s*(.15-e.wa*.35),w.s*(e.wf*.8-.1))}
  if(e.wk>.3&&on&&play&&vis&&(e.em=(e.em||0)-dt)<0){e.em=.09;const s=rrnd()<.5?-1:1,q=rrnd(.5,1.9),f=b.root.rotation.y;burst({x:e.pos.x+cos(f)*s*q-sin(f)*.4,y:0,z:e.pos.z-sin(f)*s*q-cos(f)*.4},e.pos.y+rrnd(1.2,2.9),rrnd()<.5?0xffb02e:0xff6a1c,1,.8,.7)}
  if(b.fl.visible){b.root.updateMatrixWorld(true);b.J.aR.h.localToWorld(b.fl.position.set(0,-.16,.12));b.fl.scale.setScalar(.4+5*e.fk);b.fl.material.opacity=min(1,e.fk*1.6)}
  const up=on&&play,gy=e.pos.y<.6;e.stars.visible=e.stun>0&&on;e.stars.position.set(e.pos.x,2.85,e.pos.z);e.stars.rotation.y=tm*3.5;e.debuff.visible=e.db>0&&up&&gy;e.debuff.position.set(e.pos.x,.03,e.pos.z);e.slowM.visible=e.slow<1&&up&&gy;e.slowM.position.set(e.pos.x,.028,e.pos.z)}
function ladyFxTick(dt){if(!lFx.length&&!S.psh)return;FIRET.t.value=S.time%1000;if(S.duel)return; // під час аура батлу все завмирає
  for(let i=lFx.length;i--;){const s=lFx[i];if(!s)continue;s.t+=dt;if(s.t>=s.T){scene.remove(s.o);lFx.splice(i,1);s.end?.()}else s.f?.(s,dt)}
  const q=S.psh;if(q){if(!P||P.down||P.fl||S.mode!='play'){S.psh=null;return}P.pos.x+=q.x*dt;P.pos.z+=q.z*dt;bound(P.pos);const f=exp(-5*dt);q.x*=f;q.z*=f;if(hypot(q.x,q.z)<.6)S.psh=null}}
const ladyHelp=()=>{const e=BS;if(!e?.lady||!bossOn())return '';return e.st=='phone'&&e.pt<LADY.phone.up?'Відвернись від телефона!':e.st=='cocoon'?'Кокон не пробити: ухиляйся від іскор':e.st=='out'?'Крила погасли: бий, +50% урону':''};
