/* ============ СВІТ ============
   Перемикання локацій, зіткнення зі стінами й машинами, групи ворогів, костри та збереження.
   Вигляд і координати «Тернівки» — у js/town.js. Координати збігаються з планом: x — праворуч (схід), z — вниз (південь), у метрах. */
const inTown=()=>isLoc(S.map); // велика локація з кострами, а не тестова площа
// що своє в кожної локації: костри, вороги, перешкоди, старт, межі (keep). Голосків-Сіті — у js/village.js, Площа — у js/square.js, Університет — у js/campus.js
const LOCS={town:{name:'Тернівка',sol:[],cells:new Map()}};
const isLoc=m=>Object.hasOwn(LOCS,m);
// ходити можна лише всередині ламаної W: хто вийшов — стає на найближчий край
function polyKeep(W,p){let inn=false,b=1e9,bx=0,bz=0;for(let i=0,j=W.length-1;i<W.length;j=i++){const [ax,az]=W[i],[cx,cz]=W[j];if(az>p.z!==cz>p.z&&p.x<(cx-ax)*(p.z-az)/(cz-az)+ax)inn=!inn;const vx=cx-ax,vz=cz-az,t=clamp(((p.x-ax)*vx+(p.z-az)*vz)/(vx*vx+vz*vz)),x=ax+vx*t,z=az+vz*t,q=(x-p.x)**2+(z-p.z)**2;if(q<b){b=q;bx=x;bz=z}}if(!inn){p.x=bx;p.z=bz}}
// обхід великих перешкод: які локації його мають — див. NAVS.square і NAVS.campus
const NAVS={};

/* --- перешкоди ---  коробка: {x,z,hw,hd,c,s} — центр, півширини, поворот; коло: {x,z,rad}. h — висота (кулі й погляд), jump:false — не перестрибнути */
const CELL=8;let SOL=LOCS.town.sol,cells=LOCS.town.cells;
function addSolid(s){SOL.push(s);const r=(s.rad??hypot(s.hw,s.hd))+.7;for(let i=Math.floor((s.x-r)/CELL);i<=Math.floor((s.x+r)/CELL);i++)for(let j=Math.floor((s.z-r)/CELL);j<=Math.floor((s.z+r)/CELL);j++){const k=i*1000+j;let a=cells.get(k);if(!a)cells.set(k,a=[]);a.push(s)}return s}
const solidBox=(x,z,w,d,h=99,a=0,jump=h<2)=>addSolid({x,z,hw:w/2,hd:d/2,c:cos(a),s:sin(a),h,jump}),solidRound=(x,z,rad,h=99,jump=h<2)=>addSolid({x,z,rad,h,jump});
const near=(x,z)=>cells.get(Math.floor(x/CELL)*1000+Math.floor(z/CELL))||[];
// виштовхує з перешкод; r — радіус того, хто йде
function pushOut(p,r=.35,foe){for(let n=0;n<3;n++){let hit=false;for(const s of near(p.x,p.z)){if(s.jump&&p.y>s.h||foe&&s.pl)continue;const dx=p.x-s.x,dz=p.z-s.z;
    if(s.rad){const q=hypot(dx,dz),m=s.rad+r;if(q<m){const k=q>.001?m/q:0;p.x=s.x+(k?dx*k:m);p.z=s.z+(k?dz*k:0);hit=true}continue}
    let u=dx*s.c-dz*s.s,v=dx*s.s+dz*s.c;const au=abs(u),av=abs(v);if(au>=s.hw+r||av>=s.hd+r)continue;
    if(au<=s.hw||av<=s.hd){if(av>s.hd||au<=s.hw&&s.hd-av<s.hw-au)v=(v<0?-1:1)*(s.hd+r);else u=(u<0?-1:1)*(s.hw+r)}
    else{const cu=(u<0?-1:1)*s.hw,cv=(v<0?-1:1)*s.hd,q=hypot(u-cu,v-cv);if(q>=r)continue;u=cu+(u-cu)*r/q;v=cv+(v-cv)*r/q}
    p.x=s.x+u*s.c+v*s.s;p.z=s.z-u*s.s+v*s.c;hit=true}if(!hit)return}}
// чи впирається точка (куля) у щось
function solidAt(p){for(const s of near(p.x,p.z)){if(p.y>s.h)continue;const dx=p.x-s.x,dz=p.z-s.z;if(s.rad?hypot(dx,dz)<s.rad:abs(dx*s.c-dz*s.s)<s.hw&&abs(dx*s.s+dz*s.c)<s.hd)return true}return false}
// частка шляху (0–1) до першої перешкоди, вищої за h; 1 — шлях вільний. jump — рахувати й те, що не можна перестрибнути
function rayHit(x0,z0,x1,z1,h,jump,list=SOL){let best=1;const X=x1-x0,Z=z1-z0;for(const s of list){if(!(s.h>h||jump&&!s.jump))continue;const ox=x0-s.x,oz=z0-s.z;let a,b;
    if(s.rad){const A=X*X+Z*Z,B=ox*X+oz*Z,D=B*B-A*(ox*ox+oz*oz-s.rad*s.rad);if(D<0||A<1e-9)continue;a=(-B-Math.sqrt(D))/A;b=(-B+Math.sqrt(D))/A}
    else{const ou=ox*s.c-oz*s.s,ov=ox*s.s+oz*s.c,du=X*s.c-Z*s.s,dv=X*s.s+Z*s.c;a=-1e9;b=1e9;for(const [o,d,m] of [[ou,du,s.hw],[ov,dv,s.hd]]){if(abs(d)<1e-9){if(abs(o)>m){b=-1e9;break}continue}const p=(-m-o)/d,q=(m-o)/d;a=max(a,min(p,q));b=min(b,max(p,q))}}
    if(a<b&&b>0&&a<best)best=max(0,a)}return best}
const bound=(p,foe)=>{if(inTown()){pushOut(p,.35,foe);LOCS[S.map].keep?.(p);return}p.x=clamp(p.x,-CFG.field.x,CFG.field.x);p.z=clamp(p.z,-CFG.field.z,CFG.field.z)};
const shotOut=p=>inTown()?solidAt(p):abs(p.x)>14.4||abs(p.z)>8.9;
// чи варто малювати бійця: 0 — ні (збоку від екрана, задалеко або за будинком), 1 — без тіні (далеко), 2 — повністю
let housesN=-1,houses=[];
function seen(o){const x=o.x-cam.position.x,z=o.z-cam.position.z,q=hypot(x,z);if(q>(LOCS[S.map]?.view?.()??95))return 0;
  if(q>9&&S.mode=='play'&&!P.down&&!S.duel&&!P.fl){const f=x*sin(S.yaw)+z*cos(S.yaw),r=abs(x*cos(S.yaw)-z*sin(S.yaw));if(f<-2||q>16&&r>f*Math.tan(cam.fov*PI/360)*cam.aspect*1.08+3)return 0;
    if(housesN!=SOL.length){housesN=SOL.length;houses=SOL.filter(s=>!s.rad&&s.h>6&&s.hw>3&&s.hd>3)}
    const nx=z/q*1.3,nz=-x/q*1.3;let v=false;for(const k of [0,1,-1])if(rayHit(cam.position.x,cam.position.z,o.x+nx*k,o.z+nz*k,6,false,houses)>=1){v=true;break}if(!v)return 0}
  return q>32?1:2}
// тінь далекого бійця не видно, а малювати її так само важко
function castBody(b,on){if((b.cast??true)===on)return;b.cast=on;b.root.traverse(m=>{if(m.isMesh){m.cs??=m.castShadow;m.castShadow=on&&m.cs}})}
// камера збоку не повинна дивитися крізь стіну
function clipCam(x,z,q){if(!inTown())return q;const t=rayHit(x,z,q.x,q.z,q.y-.2);if(t<1){const d=hypot(q.x-x,q.z-z),k=max(.25,t-.35/max(d,.1));q.x=lerp(x,q.x,k);q.z=lerp(z,q.z,k)}return q}

/* --- костри --- r — безпечна зона: вороги туди не заходять */
LOCS.town.fires=[{name:'Костьор біля хреста',x:80.5,z:229.6,r:9,a:-PI/2},{name:'Костьор біля «М’ясорубки»',x:187.5,z:84.6,r:12,a:PI}];let FIRES=LOCS.town.fires;
const safe=p=>inTown()&&FIRES.some(f=>d2(f,p)<f.r),fireNear=p=>inTown()?FIRES.findIndex(f=>d2(f,p)<3.2):-1;
LOCS.town.start={x:55,z:231,a:PI};
const START=()=>LOCS[S.map]?.start||LOCS.town.start;
// місце появи гравця номер i: на дорозі біля в'їзду або навколо костра
function spawnAt(k,i){const f=FIRES[k];if(!f){const s=START(),u=((i%4)-1.5)*1.5,v=(i/4|0)*1.7;return [round2(s.x-cos(s.a)*u-sin(s.a)*v),round2(s.z+sin(s.a)*u-cos(s.a)*v)]}const a=f.a+(i-3)*.62;return [round2(f.x+sin(a)*2.9),round2(f.z+cos(a)*2.9)]}

/* --- групи ворогів --- n — скільки їх для 1–2, 3–4, 5–6 і 7 гравців; at — місця, де вони стоять */
LOCS.town.squads=[
  {n:[2,2,3,4],at:[[54,194],[58.2,197],[54.4,200.6],[57.6,204]]},
  {n:[2,4,5,6],at:[[54,157],[57.6,159],[54,163.5],[56,167],[54.4,170.5],[57.4,172]]},
  {n:[3,4,6,7],at:[[97,138.6],[101.6,142],[107,138],[111.4,141.4],[116,137.8],[120.4,141.6],[124.5,138.4]]},
  {n:[3,5,7,8],at:[[89.5,114.4],[81,103],[98,103],[80.5,112],[98.5,112],[89.5,99.6],[84,107],[95,107]]},
  {n:[3,5,7,8],at:[[148,91.5],[151.4,95],[147.6,99],[151.6,103],[148.4,107],[152,111],[147.8,114],[151.6,118]]},
  {n:[2,3,4,5],at:[[159,70],[162,73.4],[166.4,69.6],[169.6,73.8],[173,70.4]]},
  {n:[2,3,4,5],at:[[105,74],[111,69.8],[99,70],[118,73.6],[124.6,70.6]]}, // вулиця над парком
  {n:[2,3,4,5],at:[[57.4,89.6],[53.6,95.8],[53,86],[57.6,100],[53.4,103.6]]} // вулиця ліворуч від парку
];let SQUADS=LOCS.town.squads;
// робить локацію поточною: костри, вороги, перешкоди
function useLoc(m){const L=LOCS[m];if(!L||FIRES===L.fires)return;FIRES=L.fires;SQUADS=L.squads;SOL=L.sol;cells=L.cells;housesN=-1}
const AGGRO=13,LEASH=34; // з якої відстані помічають; як далеко від свого місця женуться
function squadList(pn){const c=pn<=2?0:pn<=4?1:pn<=6?2:3;return SQUADS.flatMap((s,g)=>s.at.slice(0,s.n[c]).map(([x,z])=>({x,z,g})))}
function placeSquads(pn){if(S.map=='square')return placeCalm(pn);S.pn=pn;const L=squadList(pn);setEnemies(L.length);ES.forEach((e,i)=>{const h=L[i],H=hpFor(CFG.enemy,pn);Object.assign(e,{hp:H,max:H,home:h,g:h.g,aw:false,look:i%5*.07,dv:0,dvT:0,stk:0,st:'chase',t:0,stun:0,hit:0,speed:0,db:0,kx:0,kz:0,gone:0,wasGone:false,vis:1,target:null,think:0,hot:1,ry:(i*2.4)%6.28});e.pos.set(h.x,0,h.z);e.buf.clear()});E=ES[0];placeBoss(pn)}
// на кого ворог може полювати
const prey=e=>e.home?all().filter(p=>ground(p)&&!safe(p.pos)&&d2(p.pos,e.home)<LEASH):all().filter(ground);
function wake(g){for(const o of ES)if(o.g===g&&live(o)&&!o.aw){o.aw=true;o.think=0;o.st='chase';o.t=-Math.random()*.4}}
// спокійний ворог стоїть на місці або повертається туди; true — він у бою, далі працює brain()
function squadTick(e,dt){const L=prey(e);
  if(e.aw&&!L.length){e.aw=false;e.target=null;e.st='chase';e.look=1}
  if(!e.aw&&(e.look-=dt)<=0){e.look=.3;if(L.some(p=>{const d=d2(p.pos,e.pos);return d<4.5||d<AGGRO&&rayHit(e.pos.x,e.pos.z,p.pos.x,p.pos.z,1.7)==1}))wake(e.g)}
  if(e.aw)return true;const q=d2(e.home,e.pos);e.hp=min(e.max,round2(e.hp+e.max*.25*dt));let w=0;
  if(q>.5){w=2.4;e.ry+=angD(atan2(e.home.x-e.pos.x,e.home.z-e.pos.z),e.ry)*FLT(dt,6);if(e.stk>4&&!all().some(p=>d2(p.pos,e.pos)<25||d2(p.pos,e.home)<25)){e.pos.set(e.home.x,0,e.home.z);e.stk=0}}
  e.back=q>.5;e.speed=lerp(e.speed,w,FLT(dt,8));stepEnemy(e,dt);bound(e.pos);return false}
// крок ворога; якщо він уперся в машину — обходить збоку
function stepEnemy(e,dt){const a=e.ry+(e.dvT>0?e.dv:0);e.dvT-=dt;if(inTown()&&e.speed>1){const m=hypot(e.pos.x-(e.ox??e.pos.x),e.pos.z-(e.oz??e.pos.z));e.stk=m<e.speed*dt*.45?(e.stk||0)+dt:max(0,(e.stk||0)-dt*.5);if(e.stk>.3&&e.dvT<=0){e.dv=(e.dv>0?-1:1)*1.25;e.dvT=1.1}}
  e.ox=e.pos.x;e.oz=e.pos.z;e.pos.x+=sin(a)*e.speed*dt;e.pos.z+=cos(a)*e.speed*dt}
function keepOut(e){if(e.home)for(const f of FIRES){const q=d2(f,e.pos);if(q<f.r+.3){const k=(f.r+.3)/max(q,.01);e.pos.x=f.x+(e.pos.x-f.x)*k;e.pos.z=f.z+(e.pos.z-f.z)*k}}}

/* --- перемоги й поразки --- */
const foesDown=()=>{if(!inTown()&&!ES.some(live))emit({t:'over',win:true})};
const teamDown=()=>{if(all().some(alive))return;if(!inTown())emit({t:'over',win:false});else if(!(S.wipe>0)){S.wipe=4;emit({t:'wipe'})}};
// відпочинок: лише головний вирішує, чи можна
function hostRest(p){const k=fireNear(p.pos);if(S.wipe>0)return;if(k<0){if(gateNear(p.pos))travel(p);return}if(!S.lit[k]){emit({t:'lit',k,id:p.id});return}
  const say=x=>emit({t:'say',id:p.id,x});if(S.wv&&!(S.wv.br>0)||ES.some(e=>e.aw&&here(e)))return say('Поки вороги нападають, відпочити не можна');
  if(all().some(q=>alive(q)&&(q.fl||d2(q.pos,FIRES[k])>FIRES[k].r)))return say('Усі живі гравці мають підійти до костра');emit({t:'rest',k,pn:PLS.size})}
function doRest(m){S.fire=m.k;keepSave();all().forEach((p,i)=>{const d=p.down,q={ry:p.ry,sh:p.sh,shT:p.shT,step:p.step};if(p.act=='block'&&p===P)S.rh=false;freshPL(p);Object.assign(p,q);if(d){const [x,z]=spawnAt(m.k,i);p.pos.set(x,0,z);p.hx=p.hz=null;p.ry=FIRES[m.k].a;if(p===P){S.yaw=p.ry;S.pitch=.04;S.eyeY=null}}});
  hShots.length=heals.length=0;if(!S.wv)placeSquads(m.pn);ui.fade('Відпочинок');tone(196,294,.9,'sine',.35);tone(294,392,1.2,'sine',.3,.35)}

/* --- збереження: у браузері того, хто створив гру --- */
const readSave=(m='town')=>{try{const s=JSON.parse(store.get(m)||'null'),F=LOCS[m].fires;if(s&&Array.isArray(s.lit)&&(F[s.k]||s.boss||s.met))return {k:F[s.k]?s.k:-1,lit:F.map((_,i)=>!!s.lit[i]),boss:!!s.boss,met:!!s.met}}catch{}return null};
const keepSave=()=>{if(S.host&&isLoc(S.map))store.set(S.map,JSON.stringify({k:S.fire,lit:S.lit,boss:S.bossDone,met:S.bossMet}))};
const pickedMap=()=>{const m=store.get('map');return m=='arena'||isLoc(m)?m:'town'};
// подія «старт» для локації; sp — місця гравців
function townStart(k,lit){const sp={};useLoc(S.map);all().forEach((p,i)=>{sp[p.id]=spawnAt(k,i)});return {t:'start',map:S.map,round:S.round,sp,pn:PLS.size,k,lit,b:S.bossDone?1:0,f:S.bossMet?1:0,a:round2((FIRES[k]||START()).a)}}
// головний починає локацію m з останнього збереження
function startLoc(m,s=readSave(m)||{k:-1,lit:LOCS[m].fires.map(()=>false)}){S.map=m;S.bossDone=!!s.boss;S.bossMet=!!s.met;emit(townStart(s.k,s.lit))}

/* --- прохід далі: відкривається у дворі, коли боса переможено --- */
const GATES={town:{x:197,z:18.75,w:3.6,h:4.3,to:'village'},village:{x:70,z:-136.9,w:4.2,h:4.6,to:'square'},square:{x:65.3,z:69.9,w:5.2,h:3.6,y:.45,ry:.854,to:'campus'}},gate=()=>GATES[S.map]||GATES.town,gateOn=()=>S.mode=='play'&&!!GATES[S.map]&&S.bossDone,gateNear=p=>gateOn()&&(gate().ry?d2(p,gate())<5:abs(p.x-gate().x)<3&&p.z-gate().z<4.2);
function travel(p){const GATE=gate();const say=x=>emit({t:'say',id:p.id,x});if(ES.some(e=>e.aw&&here(e)))return say('Поки вороги нападають, далі не пройти');if(all().some(q=>alive(q)&&(q.fl||d2(q.pos,GATE)>9)))return say('Усі живі гравці мають підійти до проходу');
  store.set('map',GATE.to);S.round=(S.round||0)+1;startLoc(GATE.to)}
function gateTick(){const on=gateOn(),GATE=gate(),G=S.map=='village'?villageG:S.map=='square'?squareG:townG;let gateM=GATE.m;if(on&&!gateM&&G){const g=new T.PlaneGeometry(GATE.w,GATE.h),m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 u;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec2 p=vec2(u.x*2.6,u.y*1.6-t*.3);float q=n(p+n(p+t*.2))*.6+n(p*3.1)*.4;vec2 c=vec2((u.x-.5)*2.,max(0.,u.y-.55)/.45);float e=1.-smoothstep(.72,1.,length(c)+(q-.5)*.35);gl_FragColor=vec4(mix(vec3(.72,.80,.80),vec3(1.),smoothstep(.2,.7,q)),e*.95);}'});
    gateM=GATE.m=new T.Mesh(g,m);gateM.position.set(GATE.x,GATE.h/2+(GATE.y||0),GATE.z);gateM.rotation.y=GATE.ry||0;gateM.renderOrder=5;G.add(gateM)}if(gateM){gateM.visible=on;gateM.material.uniforms.t.value=S.time}}

/* --- вигляд: арена чи місто --- */
const SUN={arena:[-15,16,13],yard:[-14,21,15],town:[-19,62,36]};let skyDome=null;const sunAt=new T.Vector3();
function setWorld(m){S.map=m;useLoc(m);const v=m=='village',z=m=='square',u=m=='campus',t=isLoc(m);const y=m=='yard';if(m=='town')buildTown();if(v)buildVillage();if(z)buildSquare();if(u)buildCampus();if(y)buildYard();if(yardG)yardG.visible=y;arenaG.visible=!t&&!y;if(townG)townG.visible=m=='town';if(squareG)squareG.visible=z;if(campusG)campusG.visible=u;if(villageG)villageG.visible=v;if(skyDome)skyDome.visible=t;
  scene.fog.color.set(t?0xc4d6e6:y?0xcce6f5:0xc3ccd6);scene.fog.near=t?70:y?30:34;scene.fog.far=t?235:y?190:120;scene.background.set(t?0xc4d6e6:0xc3ccd6);cam.far=t?420:220;cam.updateProjectionMatrix();
  sun.intensity=t?3.3:2.7;const c=sun.shadow.camera,w=t?46:y?22:18,h=t?46:y?17:14;Object.assign(c,{left:-w,right:w,top:h,bottom:-h,near:1,far:t?170:60});c.updateProjectionMatrix();sun.shadow.normalBias=t?.06:.02;sun.target.position.set(0,0,0);sun.position.set(...SUN[t?'town':m]);if(!sun.target.parent)scene.add(sun.target)}
// тіні лише навколо гравця: сонце їде за ним кроками в один тексель, щоб тіні не мерехтіли
function worldTick(dt){if(S.map=='yard')yardTick(dt);if(!inTown())return;const F=S.mode=='menu'||S.mode=='lobby'?0:18,c=sun.shadow.camera,q=(c.right-c.left)/sun.shadow.mapSize.x*8;sunAt.set(Math.round((P.pos.x+sin(S.yaw)*F)/q)*q,0,Math.round((P.pos.z+cos(S.yaw)*F)/q)*q);sun.target.position.copy(sunAt);sun.position.set(...SUN.town).add(sunAt);
  skyDome.position.copy(cam.position);if(S.map=='campus')campusTick(dt);else if(S.map=='square'){squareTick(dt);gateTick()}else{if(S.map=='village')villageTick(dt);else townTick(dt);gateTick()}}
// літачок: обираємо напрям, де найменше будинків на шляху
function clearHeading(p){if(!inTown())return round2(Math.random()*2*PI);let b=0,m=-1;for(let i=0;i<16;i++){const a=i/16*2*PI,f=k=>rayHit(p.x,p.z,p.x+sin(a)*k*46,p.z+cos(a)*k*46,6),v=min(f(1),f(-1))+f(1)*.3+Math.random()*.05;if(v>m){m=v;b=a}}return round2(b)}
