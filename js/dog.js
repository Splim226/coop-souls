/* ============ БОС «СЕЛА»: ГРОМАДНИЙ ПЕС ============
   Підіймається круглою плитою з глибини, щойно всі живі зайшли в двір храму.
   Перша стадія: кусає, стрибає (приземлення оглушує), підгинає лапи, падає на бік і котиться по двору.
   Коли знято 60% здоров'я, падає на бік: рахуються лише удари по животу. Потім — гвинт на спині, політ, блювотина, какашки, гавкіт.
   Бій рахує головний (dogBrain), інші бачать результат подіями й знімками. Числа можна міняти тут. */
const DOG={name:'Муся',hp:1500,perPlayer:1,stage:.5, // stage — частка здоров'я, на якій починається перехід
  scale:2.7,r:1.14,h:3.4,mouth:2.05,speed:3.7,home:{x:70,z:-119},yard:{x0:49.9,x1:90.1,z0:-131.2,z1:-101.5},
  bite:{dmg:20,dmg2:30,up:.34,reach:1.75,rest:.65},
  jump:{cd:[3.5,5.5],up:.52,fly:.82,h:4.2,r:3.6,stun:3,rest:.85},
  spin:{cd:[6.5,10],up:.62,time:5,speed:12,dmg:[25,30],r:.5,each:1.1,rest:1.9},
  belly:{hp:.1,time:14,mult:1.5,back:.1}, // hp — скільки зняти по животу (частка повного здоров'я); back — скільки повернеться, якщо не встигли
  fly:{y:3.7,speed:7.6},spew:{dmg:35,cd:[2.4,3.7],up:.55,gap:.27,speed:19,g:9,r:.62},puddle:{r:1.75,time:5,dmg:10,tick:1,slowT:.7},
  poo:{cd:[1.1,1.9],g:9,r:.9,freeze:7},dive:{cd:[4.2,6.4],up:.52,speed:14.5,time:1.5,rest:2.7},bark:{cd:[9,13.5],add:.1,max:5,len:1.2},
  rise:{sink:1.7,up:2.9,deep:7,r:3.3},stun:.4,stunCd:8};
const dogHp=n=>hpFor(DOG,n),inCourt=p=>p.z<-98.45&&p.x>43&&p.x<97,dogPrey=()=>all().filter(p=>ground(p)&&inCourt(p.pos)),dogMul=e=>1+DOG.bark.add*(e.rage||0),
  // відстань до тулуба: він довгий, тож міряємо до відрізка від крижів до голови
  dogGap=(e,p)=>{const s=sin(e.ry),c=cos(e.ry),x=p.x-e.pos.x,z=p.z-e.pos.z,t=clamp(x*s+z*c,-1.05,1.5);return hypot(x-s*t,z-c*t)-DOG.r},
  dogMouth=(e,p)=>hypot(p.x-e.pos.x-sin(e.ry)*DOG.mouth,p.z-e.pos.z-cos(e.ry)*DOG.mouth),
  bellyDir=e=>({x:cos(e.ry)*e.side,z:-sin(e.ry)*e.side}),atBelly=(e,p)=>{const b=bellyDir(e);return (p.x-e.pos.x)*b.x+(p.z-e.pos.z)*b.z>.3};
let DB=null;const dShots=[],puddles=[],dFx=[]; // dShots, puddles — у головного; dFx — те, що видно

/* ============ МОДЕЛЬ ============ */
// шерсть: сіра карта пасом, накладається з трьох боків за місцем точки в спокійній позі
const furTex=()=>{const t=canvasTex(256,256,g=>{g.fillStyle='#8a8a8a';g.fillRect(0,0,256,256);for(let i=0;i<2600;i++){const x=rnd(0,256),y=rnd(0,256),l=rnd(14,40),v=i%3?rnd(40,140):rnd(150,255);g.strokeStyle=`rgba(${v|0},${v|0},${v|0},.5)`;g.lineWidth=rnd(.8,2.6);const b=rnd(-5,5);for(const ox of [0,-256,256])for(const oy of [0,-256]){g.beginPath();g.moveTo(x+ox,y+oy);g.quadraticCurveTo(x+ox+b,y+oy+l*.5,x+ox+b*.4,y+oy+l);g.stroke()}}},true);t.colorSpace=T.NoColorSpace;return t};
const makeDog=()=>{const D=DOGM,raw=Uint8Array.from(atob(D.d),c=>c.charCodeAt(0)),v=new DataView(raw.buffer),n=D.n,P=new Float32Array(n*3),N=new Float32Array(n*3),K=new Float32Array(n*3),J=new Uint16Array(n*4),W=new Float32Array(n*4);
  for(let i=0,o=0;i<n;i++,o+=17){for(let a=0;a<3;a++){P[i*3+a]=lerp(D.lo[a],D.hi[a],v.getUint16(o+a*2,true)/65535);N[i*3+a]=v.getInt8(o+6+a)/127;K[i*3+a]=(v.getUint8(o+9+a)/255)**2;J[i*4+a]=v.getUint8(o+12+a)}const a=v.getUint8(o+15)/255,b=v.getUint8(o+16)/255;W[i*4]=a;W[i*4+1]=b;W[i*4+2]=max(0,1-a-b)}
  const I=new Uint16Array(D.i);for(let i=0,o=n*17;i<D.i;i++,o+=2)I[i]=v.getUint16(o,true);
  const g=new T.BufferGeometry();for(const [k,a,s] of [['position',P,3],['normal',N,3],['color',K,3],['skinIndex',J,4],['skinWeight',W,4]])g.setAttribute(k,new T.BufferAttribute(a,s));g.setIndex(new T.BufferAttribute(I,1));
  const ft=furTex(),m=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,side:T.DoubleSide});
  m.onBeforeCompile=s=>{s.uniforms.fur={value:ft};s.vertexShader='varying vec3 vR,vQ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position;vQ=abs(normal);');
    s.fragmentShader='varying vec3 vR,vQ;uniform sampler2D fur;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <color_fragment>','#include <color_fragment>\n{vec3 w=pow(vQ,vec3(4.));w/=w.x+w.y+w.z+1e-4;float a=.75*vR.z,f=texture2D(fur,vec2(vR.y*.6+a,vR.y*.55-vR.z)*2.6).r*w.x+texture2D(fur,vec2(vR.x,vR.z)*2.6).r*w.y+texture2D(fur,vec2(vR.x,vR.y)*2.6).r*w.z;float k=smoothstep(.0,.02,vR.y-.0);diffuseColor.rgb*=mix(1.,.45+1.05*f,k);}')};
  const bones=D.b.map(([k,p,q])=>{const b=new T.Bone(),r=p<0?[0,0,0]:D.b[p][2];b.name=k;b.r0=new T.Vector3(q[0]-r[0],q[1]-r[1],q[2]-r[2]);b.position.copy(b.r0);b.a=[0,0,0];return b});D.b.forEach(([,p],i)=>p>=0&&bones[p].add(bones[i]));
  const sk=new T.SkinnedMesh(g,m);sk.add(bones[0]);sk.updateMatrixWorld(true);sk.bind(new T.Skeleton(bones));sk.castShadow=sk.receiveShadow=true;sk.frustumCulled=false;
  const root=new T.Group(),tilt=new T.Group();tilt.add(sk);root.add(tilt);root.scale.setScalar(DOG.scale);scene.add(root);const B=Object.fromEntries(bones.map(b=>[b.name,b]));
  // гвинт: щогла за лопатками й чотири лопаті з жовтими кінцями
  const ro=new T.Group(),iron=new T.MeshStandardMaterial({color:0x4b4f54,roughness:.35,metalness:.8}),dk=new T.MeshStandardMaterial({color:0x25282b,roughness:.5,metalness:.35}),ye=new T.MeshStandardMaterial({color:0xe9b417,roughness:.5});
  mesh(new T.CylinderGeometry(.052,.062,.03,10),dk,0,.005,0,ro);mesh(new T.CylinderGeometry(.018,.022,.36,8),iron,0,.18,0,ro);mesh(new T.CylinderGeometry(.03,.03,.03,8),dk,0,.29,0,ro);const hub=new T.Group();hub.position.y=.36;ro.add(hub);mesh(new T.CylinderGeometry(.045,.055,.04,10),dk,0,0,0,hub);mesh(new T.SphereGeometry(.032,8,6),iron,0,.03,0,hub);
  for(let i=0;i<4;i++){const q=new T.Group();q.rotation.y=i*PI/2;hub.add(q);mesh(new T.BoxGeometry(.03,.022,.12),iron,0,0,.09,q);const b=mesh(new T.BoxGeometry(.062,.008,.56),dk,0,0,.40,q);b.rotation.z=.16;const e=mesh(new T.BoxGeometry(.063,.0085,.065),ye,0,0,.705,q);e.rotation.z=.16}
  const disc=new T.Mesh(new T.CircleGeometry(.74,40),new T.MeshBasicMaterial({color:0x2c3035,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));disc.rotation.x=-PI/2;hub.add(disc);ro.position.set(0,.205,.10);B.chest.add(ro);ro.visible=false;
  return {root,tilt,sk,bones,B,ro,hub,disc}};
function getDog(){if(DB)return DB;const body=makeDog();DB={boss:true,dog:true,i:0,body,pos:body.root.position,hp:0,max:DOG.hp,ry:0,st:'up',t:0,stun:0,hit:0,step:0,speed:0,side:1,db:0,target:null,think:0,stars:makeStars(),debuff:makeDebuff(),slowM:makeSlow(),slow:1,buf:new Smooth(),pt:0,pst:'',spA:0,roK:0,roA:0};DB.debuff.geometry=DB.debuff.geometry.clone().scale(2.6,2.6,1);DB.slowM.geometry=DB.slowM.geometry.clone().scale(2.4,2.4,1);DB.stars.scale.setScalar(2);mkTag(DB);return DB}
function hideDog(){if(DB)hideEnemy(DB);for(const s of dFx)scene.remove(s.o);dFx.length=dShots.length=puddles.length=0;if(aim_)aim_.visible=false}
function placeDog(pn){const b=BS=getDog(),H=dogHp(pn);Object.assign(b,{i:ES.length,hp:H,max:H,home:{...DOG.home},g:99,aw:false,back:false,st:'idle',t:0,stun:0,hit:0,speed:0,db:0,gone:0,wasGone:false,target:null,think:0,ry:0,bar:0,ph:0,rage:0,side:1,imm:0,lost:0,pt:0,pst:'',spA:0,roK:0,tC:2,sC:5.5,pC:1.5,vC:1.8,bC:5,kC:8});b.body.ro.visible=false;b.pos.set(b.home.x,0,b.home.z);b.buf.clear();ES.push(b);if(!S.bossMet){b.st='up';b.gone=1}}

/* ============ РОЗУМ (лише в головного) ============ */
// шкода: поки пес лежить на боці, зараховуємо лише удари з боку живота
function hurtDog(e,d,big,by){if(!dogPrey().length||e.gone>0||e.st=='rise'||e.st=='roar')return;d=round2(d*(1+e.db));
  if(e.st=='down'){const p=PLS.get(by);if(p&&!atBelly(e,p.pos)){if(S.time>(p.noT||0)){p.noT=S.time+1.2;emit({t:'dno',id:by})}return}
    d=round2(d*DOG.belly.mult);e.bar=max(0,round2(e.bar-d));emit({t:'hit',i:e.i,d,a:d,b:e.bar,big:!!big,by});if(e.bar<=0){e.st='grow';e.t=0;e.ph=1;e.stun=0;emit({t:'dgrow'})}return}
  const lo=e.ph?0:round2(e.max*DOG.stage),hp=max(lo,round2(e.hp-d));d=round2(e.hp-hp);e.hp=hp;if(d>0)emit({t:'hit',i:e.i,d,a:0,b:e.bar||0,big:!!big,by});
  if(e.hp<=0){e.st='dead';e.t=0;e.stun=0;dShots.length=puddles.length=0;emit({t:'bdead'})}}
const DSOLID={up:1,rise:1,roar:1,jump:1,spin:1,down:1,grow:1,getup:1};
function stunDog(e,s){if(e.hp<=0||S.time<e.imm||DSOLID[e.st])return;e.stun=max(e.stun,s*DOG.stun);e.imm=S.time+DOG.stunCd;e.st=e.ph?'fly':'chase';e.t=0}
// оглушує (k=0) або заморожує (k=1) гравця; стрибок «Туша» й неуразливість рятують, одразу вдруге не чіпляється
function dazePL(p,k,s){if(!ground(p)||p.saf>0||p.sk?.type=='leap'||S.time<(p.dzI||0)||S.mode!='play')return false;if(dodging(p)){dodged(p);return false}p.dzI=S.time+s+(k?5:2);p.sk=null;emit({t:'daze',id:p.id,k,s});return true}
const dogSpot=()=>{const Y=DOG.yard;return {x:lerp(Y.x0+3,Y.x1-3,Math.random()),z:lerp(Y.z0+2,Y.z1-2,Math.random())}};
function dogBrain(e,dt){const B=DOG,Y=B.yard,go=s=>{e.st=s;e.t=0;e.done=0};if(e.hp<=0||S.mode!='play')return;
  if(e.st=='up'){e.t=allArrived()?e.t+dt:0;if(e.t>.6){go('rise');e.aw=true;emit({t:'drise'})}return}
  if(e.st=='rise'){e.t+=dt;if(e.t>B.rise.sink+B.rise.up){go('roar');e.pos.y=0;e.gone=0;e.lost=0;emit({t:'droar'})}return}
  if(e.st=='roar'){if((e.t+=dt)>1.6)go('chase');return}
  const L=dogPrey();
  if(!e.aw){const q=d2(e.home,e.pos);e.pos.y=lerp(e.pos.y,0,FLT(dt,3));e.speed=lerp(e.speed,q>.6?2.6:0,FLT(dt,6));e.ry+=angD(q>.6?atan2(e.home.x-e.pos.x,e.home.z-e.pos.z):0,e.ry)*FLT(dt,q>.6?5:3);e.back=q>.6;e.pos.x+=sin(e.ry)*e.speed*dt;e.pos.z+=cos(e.ry)*e.speed*dt;
    if(L.length){e.aw=true;e.back=false;e.lost=0;e.tC=3;e.sC=8;go('roar');emit({t:'bwake'})}return}
  if(!L.length){if((e.lost+=dt)>5){Object.assign(e,{aw:false,hp:e.max,bar:0,ph:0,rage:0,stun:0});puddles.length=0;go('idle')}e.speed=lerp(e.speed,0,FLT(dt,8));return}e.lost=0;
  if(e.stun>0){e.stun=max(0,e.stun-dt);e.speed=lerp(e.speed,0,FLT(dt,10));e.pos.y=lerp(e.pos.y,0,FLT(dt,6));e.t=0;return} // у польоті оглушений падає на землю
  const sdt=dt*e.slow;e.t+=sdt;e.think-=dt;for(const k of ['tC','sC','pC','vC','bC','kC'])e[k]-=sdt;
  let g=PLS.get(e.target);if(!g||!L.includes(g)||e.think<=0&&(e.st=='chase'||e.st=='fly')){e.think=2.4;g=[...L].sort((a,b)=>d2(a.pos,e.pos)-d2(b.pos,e.pos)+(Math.random()-.5)*7)[0];e.target=g.id}
  const a=atan2(g.pos.x-e.pos.x,g.pos.z-e.pos.z),d=d2(g.pos,e.pos),M=dogMul(e),bite=dmg=>{for(const p of L)if(e.pos.y<1.3&&(dogMouth(e,p.pos)<B.bite.reach||dogGap(e,p.pos)<.95&&abs(angD(atan2(p.pos.x-e.pos.x,p.pos.z-e.pos.z),e.ry))<.8))hurtPL(p,round2(dmg*M))};
  let want=0,tr=5,dir=null,y=0,yk=5;
  if(!e.ph&&e.hp<=e.max*B.stage&&!DSOLID[e.st]||e.st=='spin'&&!e.ph&&e.hp<=e.max*B.stage){const c=atan2(B.home.x-e.pos.x,B.home.z-e.pos.z);go('down');e.side=angD(c,e.ry)>0?1:-1;e.bar=round2(e.max*B.belly.hp);emit({t:'ddown',v:e.bar,s:e.side})}
  switch(e.st){
    case 'idle':go('chase');break;
    case 'chase':if(e.sC<=0){go('curl');e.sC=rr(B.spin.cd)}else if(e.tC<=0&&d>2.6){go('crouch');e.tC=rr(B.jump.cd)}else if(dogMouth(e,g.pos)<B.bite.reach-.35||dogGap(e,g.pos)<.75&&abs(angD(a,e.ry))<.7)go('windup');else{want=B.speed;tr=dogGap(e,g.pos)<1.2?7:4}break;
    case 'windup':if(e.t>B.bite.up)go('strike');break;
    case 'strike':tr=1;want=e.t<.16?5:0;if(e.t>.13&&!e.done){e.done=1;bite(B.bite.dmg)}if(e.t>.45)go('rest');break;
    case 'rest':if(e.t>B.bite.rest)go(e.ph?'fly':'chase');break;
    case 'crouch':tr=8;if(e.t>B.jump.up){go('jump');e.j={x0:e.pos.x,z0:e.pos.z,x1:clamp(g.pos.x,Y.x0,Y.x1),z1:clamp(g.pos.z,Y.z0,Y.z1)};emit({t:'djump',x:round2(e.j.x1),z:round2(e.j.z1)})}break;
    case 'jump':{tr=0;e.speed=0;const j=e.j,u=min(1,e.t/B.jump.fly);e.pos.set(lerp(j.x0,j.x1,u),4*B.jump.h*u*(1-u),lerp(j.z0,j.z1,u));yk=0;
      if(u>=1){e.pos.y=0;go('land');emit({t:'dland'});for(const p of L)if(d2(p.pos,e.pos)<B.jump.r)dazePL(p,0,B.jump.stun)}break}
    case 'land':tr=0;if(e.t>B.jump.rest)go('chase');break;
    case 'curl':tr=0;e.ry+=angD(a-PI/2,e.ry)*FLT(dt,7);if(e.t>B.spin.up){go('spin');e.dir=a}break;
    case 'spin':{tr=0;want=B.spin.speed*min(1,e.t*2)*(e.t>B.spin.time-.5?.4:1);e.dir+=clamp(angD(a,e.dir),-.7*dt,.7*dt);dir=e.dir;e.ry+=angD(e.dir-(cos(angD(e.dir-PI/2,e.ry))<0?-1:1)*PI/2,e.ry)*FLT(dt,6); // тіло — поперек руху, котиться як колода
      for(const p of L)if(dogGap(e,p.pos)<B.spin.r&&S.time>(p.spI||0)){p.spI=S.time+B.spin.each;hurtPL(p,Math.round(rr(B.spin.dmg)*M))}
      if(e.t>B.spin.time){go('dizzy')}break}
    case 'dizzy':tr=0;if(e.t>B.spin.rest)go('chase');break;
    case 'down':tr=0;if(e.t>B.belly.time){e.bar=0;const h=round2(min(e.max,e.hp+e.max*B.belly.back));emit({t:'dback',v:round2(h-e.hp)});e.hp=h;go('getup')}break; // не встигли: встає, і все спочатку
    case 'getup':tr=0;if(e.t>1)go('chase');break;
    case 'grow':tr=0;y=e.t>1.9?B.fly.y:0;yk=1.6;if(e.t>3.1){go('fly');e.wp=null;e.vC=1.5;e.bC=6;e.kC=rr(B.bark.cd);e.pC=1}break;
    // друга стадія
    case 'fly':{y=B.fly.y+.25*sin(S.time*1.7);yk=2.2;if(!e.wp||d2(e.wp,e.pos)<1.6||e.t>6&&!e.wp){e.wp=Math.random()<.62?{x:clamp(L[Math.random()*L.length|0].pos.x,Y.x0,Y.x1),z:clamp(L[Math.random()*L.length|0].pos.z,Y.z0,Y.z1)}:dogSpot()}
      const w=atan2(e.wp.x-e.pos.x,e.wp.z-e.pos.z);e.ry+=angD(w,e.ry)*FLT(dt,2.4);tr=0;want=B.fly.speed*(abs(angD(w,e.ry))>1.2?.45:1);
      const ok=e.pos.y>B.fly.y-.9;if(ok&&(e.pC<=0||e.pC<rr(B.poo.cd)-1.3&&L.some(p=>hypot(p.pos.x-e.pos.x-sin(e.ry)*(want*.8-1.2),p.pos.z-e.pos.z-cos(e.ry)*(want*.8-1.2))<.8))){e.pC=rr(B.poo.cd);dropPoo(e)}
      if(ok&&e.t>.8){if(e.kC<=0&&(e.rage||0)<B.bark.max){go('bark');e.kC=rr(B.bark.cd)}else if(e.bC<=0){go('diveup');e.bC=rr(B.dive.cd)}else if(e.vC<=0){go('spewup');e.vC=rr(B.spew.cd)}}break}
    case 'spewup':y=B.fly.y;tr=6;if(e.t>B.spew.up){go('spew');e.n=min(3,1+(L.length>1)+(L.length>4));e.q=[...L].sort(()=>Math.random()-.5);e.q=[g,...e.q.filter(p=>p!==g)]}break;
    case 'spew':{y=B.fly.y;const p=e.q[e.done%e.q.length];tr=0;if(L.includes(p))e.ry+=angD(atan2(p.pos.x-e.pos.x,p.pos.z-e.pos.z),e.ry)*FLT(dt,12);if(e.done<e.n&&e.t>.08+e.done*B.spew.gap){if(L.includes(p))spewAt(e,p);e.done++}if(e.t>.5+e.n*B.spew.gap)go('fly');break}
    case 'diveup':y=B.fly.y+.5;tr=9;if(e.t>B.dive.up)go('dive');break;
    case 'dive':{y=.05;yk=0;const m=dogMouth(e,g.pos);e.pos.y=max(.05,e.pos.y-dt*(e.pos.y>.3?B.dive.speed*clamp(e.pos.y/max(1,m),.35,1.2):1));tr=2.6;want=B.dive.speed;if(m<1.15&&e.pos.y<1.2||e.t>B.dive.time)go('dbite');break}
    case 'dbite':y=.05;yk=12;tr=1;want=e.t<.14?4:0;if(e.t>.2&&!e.done){e.done=1;bite(B.bite.dmg2)}if(e.t>.5)go('low');break;
    case 'low':y=.12;tr=1.1;if(e.t>B.dive.rest){go('fly');e.wp=dogSpot()}break; // висить низько й відсапується: час бити зблизька
    case 'bark':y=.9;yk=2.6;tr=3;if(e.t>.5&&!e.done){e.done=1;e.rage=min(B.bark.max,(e.rage||0)+1);emit({t:'dbark',n:e.rage})}if(e.t>B.bark.len)go('fly');break;
    default:go(e.ph?'fly':'chase')}
  if(tr)e.ry+=angD(a,e.ry)*FLT(dt,tr);if(yk)e.pos.y=e.ph?lerp(e.pos.y,y,FLT(dt,yk)):0;
  e.speed=lerp(e.speed,want,FLT(dt,e.st=='spin'?4:e.st=='dive'?7:8));if(e.st!='jump'){const f=dir??e.ry;e.pos.x+=sin(f)*e.speed*dt;e.pos.z+=cos(f)*e.speed*dt}
  const X=clamp(e.pos.x,Y.x0,Y.x1),Z=clamp(e.pos.z,Y.z0,Y.z1);if(e.st=='spin'&&(X!=e.pos.x||Z!=e.pos.z)){if(X!=e.pos.x)e.dir=-e.dir;if(Z!=e.pos.z)e.dir=PI-e.dir;emit({t:'dbump'})}e.pos.x=X;e.pos.z=Z}
// комок блювотини: летить туди, де гравець стоїть зараз
function spewAt(e,g){const W=DOG.spew,f=e.ry,o=new T.Vector3(e.pos.x+sin(f)*2.3,e.pos.y+2.6,e.pos.z+cos(f)*2.3),dx=g.pos.x-o.x,dz=g.pos.z-o.z,t=max(.35,hypot(dx,dz,o.y-1)/W.speed),v=new T.Vector3(dx/t,(.5-o.y+.5*W.g*t*t)/t,dz/t);dShots.push({k:0,p:o.clone(),v:v.clone(),t:0});emit({t:'dspew',o:vec(o),v:vec(v)})}
function dropPoo(e){const o=new T.Vector3(e.pos.x-sin(e.ry)*1.5,e.pos.y+1.35,e.pos.z-cos(e.ry)*1.5),v=new T.Vector3(sin(e.ry)*e.speed*.35,0,cos(e.ry)*e.speed*.35);dShots.push({k:1,p:o.clone(),v:v.clone(),t:0});emit({t:'dpoo',o:vec(o),v:vec(v)})}
function dogShots(dt){const M=BS?.dog?dogMul(BS):1;for(let i=dShots.length;i--;){const s=dShots[i],C=s.k?DOG.poo:DOG.spew,n=max(1,Math.ceil(s.v.length()*dt/.25));s.t+=dt;let hit=null;for(let j=0;j<n&&!hit;j++){s.v.y-=C.g*dt/n;s.p.addScaledVector(s.v,dt/n);hit=all().find(p=>ground(p)&&p.sk?.type!='leap'&&d2(p.pos,s.p)<C.r&&s.p.y<p.pos.y+1.9)||s.p.y<.1||s.t>5||!s.k&&s.t>.15&&solidAt(s.p)&&'wall'}
    if(!hit)continue;dShots.splice(i,1);const pl=hit.pos?hit:null,fl=!pl&&hit!='wall';emit({t:'dpop',k:s.k,o:vec(s.p),f:fl&&!s.k?1:0,...(pl?{id:pl.id}:{})});
    if(pl){if(s.k)dazePL(pl,1,DOG.poo.freeze);else hurtPL(pl,round2(C.dmg*M))}else if(fl&&!s.k)puddles.push({x:s.p.x,z:s.p.z,t:DOG.puddle.time})}
  const Q=DOG.puddle;for(let i=puddles.length;i--;)if((puddles[i].t-=dt)<=0)puddles.splice(i,1);
  if(puddles.length)for(const p of all())if(ground(p)&&p.pos.y<.4&&puddles.some(q=>d2(q,p.pos)<Q.r)){if(S.time>(p.pdW||0)){p.pdW=S.time+.35;emit({t:'dwet',id:p.id})}if(S.time>(p.pdT||0)){p.pdT=S.time+Q.tick;hurtPL(p,round2(Q.dmg*M))}}}

/* ============ ПОДІЇ ============ */
const PUKE=[0xa8a04a,0x8c8a3a,0xc2b45c,0x7c6a34],PUKEM=mat(0xa39a46,{roughness:.35}),POOM=mat(0x5b3a22,{roughness:.55});
const pukeGeo=(()=>{const g=new T.IcosahedronGeometry(.36,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.3*sin(x*11+1)*sin(y*13)*sin(z*12+2)*2.4;p.setXYZ(i,x*k,y*k*.9,z*k)}g.computeVertexNormals();return g})(),
  pooGeo=(()=>{const L=[];for(const [r,t,y] of [[.17,.095,.08],[.115,.085,.2],[.055,.07,.31]])L.push(new T.TorusGeometry(r,t,6,10).rotateX(PI/2).translate(0,y,0));L.push(new T.ConeGeometry(.07,.16,7).rotateZ(-.25).translate(.01,.42,0));let P=[],N=[];for(const g0 of L){const g=g0.index?g0.toNonIndexed():g0;P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));return g})();
let pudT=null,aim_=null;const pudTex=()=>pudT??=canvasTex(256,256,g=>{const B=(r,c,n,s)=>{g.fillStyle=c;for(let i=0;i<n;i++){const a=i/n*6.283+Math.random()*.3,q=r*(.55+Math.random()*.45);g.beginPath();g.ellipse(128+cos(a)*q,128+sin(a)*q,s*(.6+Math.random()*.7),s*(.5+Math.random()*.6),a,0,7);g.fill()}};B(78,'#7f7a30',26,26);B(66,'#9d9440',24,28);g.fillStyle='#a8a04a';g.beginPath();g.arc(128,128,76,0,7);g.fill();B(50,'#b8ad58',16,16);for(let i=0;i<60;i++){const a=Math.random()*6.3,r=Math.random()*84;g.fillStyle=['#c98a4a','#d8cf8a','#6e5a28','#8f4a2a'][i%4];g.beginPath();g.ellipse(128+cos(a)*r,128+sin(a)*r,3+Math.random()*6,2+Math.random()*4,a,0,7);g.fill()}g.fillStyle='rgba(255,255,230,.35)';for(let i=0;i<9;i++){g.beginPath();g.ellipse(128+(Math.random()-.5)*120,128+(Math.random()-.5)*110,9,3,-.5,0,7);g.fill()}});
function bark(v,n=1,w=.24){for(let i=0;i<n;i++){const t=i*w;tone(260,95,.17,'sawtooth',.55*v,t);tone(150,70,.2,'square',.35*v,t);noise(.14,620,.9*v,t)}}
const growl=(v,t=.7)=>{for(let i=0;i<t*16;i++)tone(62+Math.random()*16,50,.07,'sawtooth',.3*v,i/16)},dogV=()=>P&&BS?clamp(1.4-d2(P.pos,BS.pos)/34,.35,1.2):.5;
// позначка, куди пес приземлиться
function aimRing(x,z,r,t){aim_??=(()=>{const o=new T.Mesh(new T.RingGeometry(.9,1,48),new T.MeshBasicMaterial({color:0xff3b20,transparent:true,depthWrite:false,side:T.DoubleSide}));o.rotation.x=-PI/2;const i=new T.Mesh(new T.CircleGeometry(1,40),new T.MeshBasicMaterial({color:0xff3b20,transparent:true,opacity:.2,depthWrite:false}));o.add(i);o.i=i;scene.add(o);return o})();aim_.position.set(x,.06,z);aim_.scale.setScalar(r);aim_.t=aim_.T=t;aim_.visible=true}
const dogY=y=>({x:BS.pos.x,y:BS.pos.y+y,z:BS.pos.z});
function dogEvent(m){const e=BS,p=PLS.get(m.id),v=dogV();switch(m.t){
  case 'drise':S.bossMet=true;keepSave();e.st='rise';e.aw=true;e.gone=1;noise(4.2,95,1.5);tone(44,38,4.3,'sawtooth',.4);tone(66,30,1.4,'sine',.8);S.shake=max(S.shake,.5);break;
  case 'droar':e.st='roar';e.gone=0;ui.banner(DOG.name,3);growl(v,.5);setTimeout(()=>S.mode=='play'&&bark(v*1.2,2,.34),420);S.shake=max(S.shake,.45);wave(e.pos,0xcfc3a4,7);break;
  case 'bwake':ui.banner(DOG.name,2.6);growl(v,.5);setTimeout(()=>S.mode=='play'&&bark(v*1.2,2,.34),420);S.shake=max(S.shake,.3);break;
  case 'djump':aimRing(m.x,m.z,DOG.jump.r,DOG.jump.fly);bark(v,1);noise(.3,400,v);break;
  case 'dland':if(aim_)aim_.visible=false;S.shake=max(S.shake,1*v);tone(62,24,.8,'sine',1.3*v);noise(.6,230,1.5*v);wave(e.pos,0xffb04a,DOG.jump.r);wave(e.pos,0xd8cba8,DOG.jump.r*1.5);for(let i=0;i<9;i++){const a=i/9*2*PI;burst({x:e.pos.x+sin(a)*2,y:0,z:e.pos.z+cos(a)*2},.2,i%2?0xa99c80:0x8a7f68,5,4.4,1.5)}break;
  case 'dbump':S.shake=max(S.shake,.35*v);tone(80,34,.3,'sine',v);noise(.2,300,v);break;
  case 'daze':if(p){const o=p.act;if(p===P)S.wh=null;Object.assign(p,{act:null,charge:-1,tap:false,next:0,dance:0,mgT:0,mgW:0,fist:0,[m.k?'frz':'stn']:m.s});if(o=='leap')p.pos.y=0;
    if(m.k){burst(p.pos,1.7,0x5b3a22,16,2.6,1);noise(.2,420,p===P?1:.5);if(p===P)tone(300,70,.5,'triangle',.5)}else{burst(p.pos,1.7,0xffd23a,8,2,.6);if(p===P){tone(1200,500,1.1,'sine',.25);S.shake=max(S.shake,.6)}}}break;
  case 'ddown':e.st='down';e.bar=m.v;e.side=m.s;if(aim_)aim_.visible=false;tone(240,60,1.1,'sawtooth',.5*v);tone(70,28,.7,'sine',1.2*v,.35);noise(.5,260,1.3*v);S.shake=max(S.shake,.6*v);if(P&&inCourt(P.pos))ui.banner('Бийте по животу!',2.6);break;
  case 'dno':if(p===P){ui.toast('Спина міцна. Бий по животу!');tone(180,120,.1,'square',.2)}break;
  case 'dback':floatNum(dogY(1.6),'+'+num(m.v),'#8fe07a');growl(v,.8);if(P&&inCourt(P.pos))ui.toast('Не встигли: пес підвівся');break;
  case 'dgrow':e.st='grow';e.bar=0;e.ph=1;tone(330,70,.6,'sawtooth',.6*v);growl(v,1);tone(40,160,2.6,'sawtooth',.35*v,.5);noise(2.4,300,.7*v,.6);S.shake=max(S.shake,.5*v);burst(dogY(0),1.2,0xfff0c0,24,5,1.6);break;
  case 'dspew':{const o=new T.Mesh(pukeGeo,PUKEM);o.castShadow=true;o.position.set(...m.o);scene.add(o);dFx.push({o,v:new T.Vector3(...m.v),g:DOG.spew.g,k:0,t:0});burst({x:m.o[0],y:m.o[1],z:m.o[2]},0,PUKE[0],6,2,.9);tone(150,60,.3,'sawtooth',.5*v);noise(.35,520,v);break}
  case 'dpoo':{const o=new T.Mesh(pooGeo,POOM);o.castShadow=true;o.position.set(...m.o);o.scale.setScalar(1.25);scene.add(o);const s=new T.Mesh(shGeo(),new T.MeshBasicMaterial({color:0x2a1608,transparent:true,opacity:.15,depthWrite:false}));s.rotation.x=-PI/2;scene.add(s);const t=(Math.sqrt(2*DOG.poo.g*m.o[1]))/DOG.poo.g;s.position.set(m.o[0]+m.v[0]*t,.05,m.o[2]+m.v[2]*t);dFx.push({o,v:new T.Vector3(...m.v),g:DOG.poo.g,k:1,t:0,s,T:t});tone(190,110,.14,'sine',.35*v);break}
  case 'dpop':{const i=dFx.findIndex(s=>s.v&&s.k==m.k);if(i>=0){const s=dFx[i];scene.remove(s.o);if(s.s)scene.remove(s.s);dFx.splice(i,1)}const q={x:m.o[0],y:0,z:m.o[2]},h=max(.1,m.o[1]),d=P?clamp(1.3-d2(P.pos,q)/18,.2,1):.5;
    if(m.k){burst(q,h,0x5b3a22,12,2.6,1.1);noise(.14,330,d);tone(120,50,.16,'sine',.5*d);if(m.id==null){const o=new T.Mesh(pooGeo,POOM);o.position.set(q.x,0,q.z);o.scale.set(1.5,.7,1.5);scene.add(o);dFx.push({o,stay:3,t:0})}}
    else{burst(q,h,PUKE[0],14,3.4,1.5);burst(q,h,PUKE[3],6,3,1.2);noise(.3,480,1.1*d);tone(140,50,.2,'square',.25*d);if(m.f){const o=new T.Mesh(shGeo(),new T.MeshStandardMaterial({map:pudTex(),transparent:true,roughness:.25,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));o.rotation.set(-PI/2,0,Math.random()*6);o.position.set(q.x,.05+Math.random()*.01,q.z);o.receiveShadow=true;o.scale.setScalar(.1);scene.add(o);dFx.push({o,pud:1,t:0})}}break}
  case 'dwet':if(p){p.wet=DOG.puddle.slowT;if(p===P&&S.time>(P.pdS||0)){P.pdS=S.time+.5;noise(.15,600,.5)}}break;
  case 'dbark':e.rage=m.n;bark(v*1.5,3,.2);S.shake=max(S.shake,.25*v);for(const r of [3,5.5,8])wave({x:e.pos.x,y:0,z:e.pos.z},0xff6a3a,r);if(P&&inCourt(P.pos))ui.toast(`Муся розлютилася: +${m.n*10}% урону`);break;
  case 'bdead':e.st='dead';e.hp=0;e.bar=0;e.pt=0;S.bossDone=true;keepSave();for(const s of dFx){scene.remove(s.o);if(s.s)scene.remove(s.s)}dFx.length=0;if(aim_)aim_.visible=false;ui.banner('Боса переможено',4);for(const y of [.6,1.4,2.2])burst(dogY(0),y,0xffcf5a,20,5,1.6);wave(e.pos,0xffcf5a,8);[262,330,392,523].forEach((f,i)=>tone(f,f,.7,'triangle',.45,i*.16));tone(300,80,1.3,'sawtooth',.4);S.shake=max(S.shake,.6)}}
let shG=null;const shGeo=()=>shG??=new T.CircleGeometry(1,24);
function dogHit(e,m){e.hit=.18;if(m.b!=null)e.bar=m.b;const b=e.st=='down'||m.a>0;floatNum(dogY(b?.9:1.3+Math.random()*.7),'−'+num(m.d),b?'#ffd76a':m.big?'#ffb347':'#fff6ea');const q=dogY(0);if(b){const k=bellyDir(e);q.x+=k.x;q.z+=k.z}burst(q,b?.8:1.6,b?0xffd76a:m.big?0xff8f1f:0xfff6ea,m.big?18:9,m.big?5.5:4,1);tone(b?520:m.big?240:360,b?160:90,.14,'square',.32);noise(.1,900,.9);if(b&&Math.random()<.4)tone(700,420,.18,'triangle',.3);if(m.big&&P&&m.by===P.id)S.shake=max(S.shake,.22)}

/* ============ ВИГЛЯД ============ */
const DLEG=(a,b,c,d,e,f,g)=>({fLa:[a,0,0],fRa:[a,0,0],fLb:[b,0,0],fRb:[b,0,0],fLc:[c,0,0],fRc:[c,0,0],hLa:[d,0,0],hRa:[d,0,0],hLb:[e,0,0],hRb:[e,0,0],hLc:[f,0,0],hRc:[f,0,0],hLd:[g,0,0],hRd:[g,0,0]}),DTUCK=DLEG(-1.25,2.3,-.9,-1.35,1.9,-2.1,1.3);
const slabY=t=>{const R=DOG.rise;return t<R.sink?-R.deep*smooth(.15,1,t/R.sink):-R.deep*(1-smooth(0,1,(t-R.sink)/R.up))};
function dogPose(e,dt){const b=e.body,B=b.B,on=e.hp>0,play=S.mode=='play',w=S.time;b.root.visible=true;e.tag.style.display='none';
  if(e.pst!==e.st){e.pst=e.st;e.pt=0;if(play&&on){const v=dogV();if(e.st=='windup'||e.st=='diveup')growl(v,.45);if(e.st=='strike'||e.st=='dbite'){noise(.12,1500,v);tone(420,120,.1,'square',.35*v,.1)}if(e.st=='curl')growl(v*.8,.55);if(e.st=='spin')noise(DOG.spin.time,260,.55*v);if(e.st=='spewup'){for(let i=0;i<3;i++)tone(95,62,.2,'sawtooth',.4*v,i*.24)}}}
  e.pt+=dt;e.hit-=dt;const t=e.pt,ri=e.st=='rise';
  const vis=e.st=='up'?0:ri?(t>DOG.rise.sink-.1?2:0):seen(e.pos);if(ri)e.pos.y=slabY(t);else if(!on)e.pos.y=max(0,e.pos.y-dt*5);
  if(!vis){b.root.visible=e.stars.visible=e.debuff.visible=e.slowM.visible=false;return}
  const amt=clamp(e.speed/3.4),ph=e.step,s=sin(ph),c=cos(ph),br=sin(w*1.9),wag=sin(w*(on&&e.aw?7:3));
  // спокійна стійка й хода: лапи навхрест
  const g=.62*amt;let y=-.012*amt*abs(s)+.006*br,pit=0,k=12,tz=0,x={chest:[.015*br,0,0],neck:[.06*br*.3,0,0],head:[.02*br,.12*sin(w*.6),0],jaw:[.06+.05*max(0,br),0,0],t1:[-.25,.25*wag,0],t2:[-.1,.3*wag,0],t3:[-.15,.3*wag,0],earL:[0,0,.05*br],earR:[0,0,-.05*br],
    fLa:[-s*g,0,0],fRa:[s*g,0,0],fLb:[max(0,c)*.9*amt,0,0],fRb:[max(0,-c)*.9*amt,0,0],fLc:[0,0,0],fRc:[0,0,0],hLa:[s*g,0,0],hRa:[-s*g,0,0],hLb:[max(0,-c)*.6*amt,0,0],hRb:[max(0,c)*.6*amt,0,0],hLc:[-max(0,-c)*.6*amt,0,0],hRc:[-max(0,c)*.6*amt,0,0],hLd:[0,0,0],hRd:[0,0,0]};
  const P_=(...o)=>{x=Object.assign(x,...o)},mad={neck:[-.08,0,0],jaw:[.16+.05*sin(w*9),0,0],earL:[0,0,-.25],earR:[0,0,.25]};let fly=e.ph&&on&&e.st!='down'&&e.st!='grow';
  if(e.aw&&on)P_(mad);
  const hang={...DLEG(.5+.08*sin(w*2.3),.5,.4,.72+.08*sin(w*2.1),.3,-.25,.4)};
  if(!on){k=3.5;const l=e.side;tz=l*PI/2;P_(DLEG(-.15,.2,0,.1,.2,-.1,.1),{neck:[.25,0,0],head:[.1,0,l*-.12],jaw:[.38,0,0],t1:[.3,0,0],t2:[0,0,0],t3:[0,0,0]})}
  else if(e.stun>0){k=8;pit=.1;y=-.10;P_(DLEG(-.35,.5,-.1,-.3,.5,-.5,.2),{neck:[.35,.2*sin(w*3),0],head:[.25,.25*sin(w*4),.2*sin(w*3.1)],jaw:[.4,0,0]})}
  else if(S.duel){if(S.duel.e===e){const q=dBeat(S.duel),u=abs(cos(q*PI)),z=sin(q*PI);k=22;y=-.07*u;pit=(q/8|0)%2?-.5*max(0,z):0;P_({fLa:[(q/8|0)%2?-1.1:-.5*max(0,z),0,0],fRa:[(q/8|0)%2?-1.1:-.5*max(0,-z),0,0],fLb:[.7*max(0,z),0,0],fRb:[.7*max(0,-z),0,0],hLb:[.3*u,0,0],hRb:[.3*u,0,0],hLa:[-.2*u,0,0],hRa:[-.2*u,0,0],neck:[-.2+.25*u,.3*z,0],head:[0,.2*z,.25*z],jaw:[.3,0,0],t1:[-.4,.7*z,0],t2:[0,.6*z,0],chest:[0,.15*z,0]})}}
  else if(ri){k=20;P_({neck:[.25,0,0],head:[.35,0,0],jaw:[0,0,0]})}
  else if(e.st=='roar'){k=10;const o=t>.42&&t<1.15&&(t-.42)%.34<.2;pit=-.06;P_({neck:[o?-.35:-.15,0,0],head:[o?-.3:.05,0,0],jaw:[o?.75:.15,0,0],fLa:[.15,0,0],fRa:[.15,0,0]})}
  else if(e.st=='windup'){k=10;y=-.10;pit=.05;P_(DLEG(-.55,1,-.3,-.35,.6,-.5,.2),{neck:[-.38,0,0],head:[.42,0,0],jaw:[.75,0,0],chest:[-.06,0,0]})}
  else if(e.st=='strike'||e.st=='dbite'){k=30;const a=t<.17;pit=a?.1:.03;y=-.04;P_({neck:[a?.55:.3,0,0],head:[a?-.45:-.1,0,a?0:.15*sin(w*30)],jaw:[t<.13?.8:0,0,0]},fly?hang:{fLa:[-.55,0,0],fRa:[-.35,0,0],hLa:[.45,0,0],hRa:[.45,0,0]})}
  else if(e.st=='crouch'){k=10;y=-.26;pit=-.04;P_(DLEG(-.95,1.75,-.7,-.75,1.35,-1.25,.6),{neck:[-.1,0,0],head:[.1,0,0],jaw:[.3,0,0],t1:[-.7,.3*wag,0]})}
  else if(e.st=='jump'){k=14;const u=t/DOG.jump.fly;pit=lerp(-.42,.42,clamp(u));P_(DLEG(-1.1,.35,.2,.95-u*1.4,.2,.1,.2),{neck:[-.1,0,0],jaw:[.7,0,0],t1:[-.9,0,0]})}
  else if(e.st=='land'){k=t<.15?40:7;const q=t<.5;y=q?-.28:-.05;P_(q?DLEG(-.95,1.8,-.7,-.8,1.4,-1.25,.6):{},{neck:[q?.3:0,0,0],jaw:[.3,0,0]})}
  else if(e.st=='curl'||e.st=='spin'){k=11;y=0;pit=0;if(e.st=='curl')tz=-PI/2*smooth(.12,.58,t);P_(DTUCK,{neck:[.85,0,0],head:[.1,0,0],jaw:[0,0,0],t1:[.35,.3,0],t2:[.5,.3,0],t3:[.5,0,0],chest:[.08,0,0]})}
  else if(e.st=='dizzy'){k=6;y=-.05;P_({hip:[0,0,.06*sin(w*4)],neck:[.15,.3*sin(w*5),0],head:[.1,.3*sin(w*5+1),.25*sin(w*4)],jaw:[.5,0,0],fLa:[-.1,0,.12],fRa:[.1,0,-.12]})}
  else if(e.st=='down'){k=9;const l=e.side,q=sin(w*9);tz=l*PI/2;P_(DLEG(-.5+.16*q,.7,.1,-.25-.14*q,.45,-.4,.2),{fRa:[-.3-.16*q,0,0],hRa:[-.05+.14*q,0,0],neck:[-.1+.12*sin(w*5),0,0],head:[-.1,0,0],jaw:[.5+.12*sin(w*8),0,0],t1:[-.1,.5*wag,0]})}
  else if(e.st=='getup'){k=5}
  else if(e.st=='grow'){k=t<.5?5:8;const j=.03*sin(w*45)*(t<2?1:0);P_({chest:[.1+j,j,0],neck:[.4*(t<1.9?1:0)-.1,0,0],jaw:[.3+j*3,0,0]},t>2?hang:DLEG(-.15,.35,-.1,-.15,.3,-.3,.1));if(t>2)fly=1}
  else if(e.st=='spewup'){k=8;pit=-.18;P_(hang,{neck:[-.35-.1*sin(w*14),0,0],head:[-.05,0,0],jaw:[.35,0,0],chest:[.08*sin(w*14),0,0]})}
  else if(e.st=='spew'){k=18;const o=(t-.08)%DOG.spew.gap<.14;pit=o?.16:-.05;P_(hang,{neck:[o?.35:-.25,0,0],head:[o?-.05:0,0,0],jaw:[.95,0,0]})}
  else if(e.st=='diveup'){k=8;pit=.22;P_(hang,{neck:[-.25,0,0],jaw:[.7,0,0]})}
  else if(e.st=='dive'){k=12;pit=.3*clamp(e.pos.y/2)+.05;P_({fLa:[-.7,0,0],fRa:[-.7,0,0],fLb:[.5,0,0],fRb:[.5,0,0],hLa:[.9,0,0],hRa:[.9,0,0],hLb:[.2,0,0],hRb:[.2,0,0],neck:[-.3,0,0],jaw:[.85,0,0]})}
  else if(e.st=='low'){k=7;y=-.04;P_(DLEG(-.1,.4,0,0,.35,-.35,.1),{neck:[.3+.05*sin(w*6),0,0],head:[.1,0,0],jaw:[.5+.08*sin(w*10),0,0]})}
  else if(e.st=='bark'){k=24;const o=t>.45&&t<1.05&&(t-.45)%.2<.12;pit=o?-.14:0;P_(hang,{neck:[o?-.4:-.15,0,0],head:[o?-.25:.05,0,0],jaw:[o?.85:.15,0,0]})}
  else if(fly){pit=.16*clamp(e.speed/5);P_(hang,{neck:[-.12,0,0],head:[.05,.15*sin(w*1.3),0]})}
  if(on&&e.hit>0&&e.st!='strike')x.chest=[(x.chest?.[0]||0)-.05,.06,0];
  const f=FLT(dt,k);e.step+=e.speed*dt*2.15;for(const o of b.bones){const q=x[o.name]||[0,0,0];for(let i=0;i<3;i++)o.a[i]=lerp(o.a[i],q[i],f);o.rotation.set(o.a[0],o.a[1],o.a[2])}
  const h=B.hip;h.position.y=h.r0.y+(e.hy=lerp(e.hy||0,y,f));b.sk.rotation.x=e.pi=lerp(e.pi||0,pit,f);b.sk.position.y=.7*(1-cos(e.pi));
  // на бік валиться довкола середини тулуба
  // котиться на боці: кут — від пройденого шляху, тому не ковзає
  const sp=e.st=='spin'&&on&&!(e.stun>0),RR=.41;{const dx=e.pos.x-(e.lx??e.pos.x),dz=e.pos.z-(e.lz??e.pos.z),go=dx*cos(e.ry)-dz*sin(e.ry);e.lx=e.pos.x;e.lz=e.pos.z;
    if(sp){if(abs(go)<2){e.tz=(e.tz||0)-go/(RR*DOG.scale);const n=e.spA;e.spA+=abs(go)/(RR*DOG.scale);if(play&&Math.floor(n/PI)!=Math.floor(e.spA/PI)){tone(74,36,.16,'sine',.8*dogV());S.shake=max(S.shake,.1*dogV())}}}
    else{e.spA=0;e.tz=angD(e.tz||0,0);e.tz=lerp(e.tz,tz,FLT(dt,e.st=='curl'?14:on?6:4))}
    e.rw=lerp(e.rw||0,sp||e.st=='curl'&&on?1:0,FLT(dt,7));const r=.69,H=lerp(lerp(r,RR,clamp(abs(e.tz)/(PI/2))),RR+.05*max(0,cos(e.tz)),e.rw);b.tilt.rotation.z=e.tz;b.tilt.position.set(sin(e.tz)*r,H-cos(e.tz)*r,0)}
  b.root.rotation.y=e.ry;
  if(sp&&play&&(e.dst=(e.dst||0)-dt)<=0){e.dst=.04;const a=rr([-1.3,1.7]);burst({x:e.pos.x+sin(e.ry)*a,y:0,z:e.pos.z+cos(e.ry)*a},.1,0xb3a78c,2,3,1)}
  // гвинт виростає, а розкручений — зливається в диск
  const want=e.ph?(e.st=='grow'?smooth(.5,1.5,t):1):0;e.roK=lerp(e.roK||0,want,FLT(dt,on?8:2));b.ro.visible=e.roK>.02;if(b.ro.visible){b.ro.scale.set(min(1,e.roK*1.4),e.roK,min(1,e.roK*1.4));const sp=on?(e.stun>0?5:e.st=='grow'?34*smooth(1.2,2.2,t):34):0;e.roV=lerp(e.roV||0,sp,FLT(dt,on?3:1));e.roA+=e.roV*dt;b.hub.rotation.y=e.roA;b.disc.material.opacity=.32*clamp((e.roV-12)/16);
    if(on&&play&&(e.rs=(e.rs||0)-dt)<=0&&e.roV>10){e.rs=.085;const v=dogV();noise(.06,170,.5*v);tone(58,44,.06,'sine',.35*v)}
    if(on&&play&&e.roV>20&&e.pos.y<2.2&&(e.dst=(e.dst||0)-dt)<=0){e.dst=.09;const a=Math.random()*6.28;burst({x:e.pos.x+sin(a)*2.8,y:0,z:e.pos.z+cos(a)*2.8},.06,0xb8ad92,1,2.4,.9)}}
  const u=on&&play,l=!ri;e.stars.visible=e.stun>0&&on;e.stars.position.set(e.pos.x+sin(e.ry)*1.7,e.pos.y+3.65,e.pos.z+cos(e.ry)*1.7);e.stars.rotation.y=w*3.5;e.debuff.visible=e.db>0&&u&&l;e.debuff.position.set(e.pos.x,.045,e.pos.z);e.slowM.visible=e.slow<1&&u&&l;e.slowM.position.set(e.pos.x,.043,e.pos.z)}

/* ============ ПЛИТА В ЦЕНТРІ ДВОРУ ============ */
let slab=null,pit=null,bel=null;const hole={value:0};
function buildSlab(){const H=DOG.home,R_=DOG.rise.r;
  // у підлозі справжня діра: точки всередині кола не малюються, поки плита рухається
  villageG.updateMatrixWorld(true);const ray=new T.Raycaster(new T.Vector3(H.x+.3,3,H.z+.3),new T.Vector3(0,-1,0)),ms=new Set();for(const h of ray.intersectObject(villageG,true))if(h.point.y<.3&&h.object.material)ms.add(h.object.material);
  for(const m of ms){const o=m.onBeforeCompile;const ck=(o?.toString()||'')+'hole';m.customProgramCacheKey=()=>ck; // інакше матеріали поділять одну програму
    m.onBeforeCompile=(s,r)=>{o?.call(m,s,r);s.uniforms.hole=hole;s.vertexShader='varying vec3 vHw;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHw=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader='varying vec3 vHw;uniform float hole;\n'+s.fragmentShader.replace('void main() {',`void main() {if(hole>.5&&abs(vHw.y)<3.&&distance(vHw.xz,vec2(${H.x}.,${H.z}.))<${R_.toFixed(2)})discard;`)};const key=m.customProgramCacheKey();m.customProgramCacheKey=()=>key+'hole';m.needsUpdate=true}
  const top=canvasTex(1024,1024,g=>{let sd=5;const q=(a=0,b=1)=>{sd=sd*16807%2147483647;return a+(b-a)*sd/2147483647};g.fillStyle='#8f8871';g.fillRect(0,0,1024,1024);for(let i=0;i<120;i++){const x=q(0,1024),y=q(0,1024),r=q(30,170),k=g.createRadialGradient(x,y,0,x,y,r),c=['92,104,62','150,142,118','70,66,54'][i%3];k.addColorStop(0,`rgba(${c},.35)`);k.addColorStop(1,`rgba(${c},0)`);g.fillStyle=k;g.fillRect(x-r,y-r,2*r,2*r)}for(let i=0;i<9000;i++){const v=q(60,190)|0;g.fillStyle=`rgba(${v},${v},${v-12},.25)`;g.fillRect(q(0,1024),q(0,1024),q(1,4),q(1,4))}
    const cut=(f)=>{for(const [c,d,w] of [['rgba(214,206,176,.5)',4,16],['#2b271d',0,15]]){g.save();g.translate(d,d);g.strokeStyle=g.fillStyle=c;g.lineWidth=w;f(w);g.restore()}};g.translate(512,512);
    cut(()=>{for(const r of [492,400,386]){g.beginPath();g.arc(0,0,r,0,7);g.stroke()}});cut(()=>{for(let i=0;i<24;i++){g.save();g.rotate(i/24*6.2832);g.beginPath();g.moveTo(0,-476);g.lineTo(0,-416);g.stroke();g.restore()}});
    cut(()=>{g.beginPath();g.ellipse(0,92,128,104,0,0,7);g.fill();for(const [x,y,a] of [[-168,-34,-.45],[-62,-138,-.14],[62,-138,.14],[168,-34,.45]]){g.beginPath();g.ellipse(x,y,48,74,a,0,7);g.fill()}})});
  const side=new T.MeshLambertMaterial({color:0x7b745f}),tm=new T.MeshLambertMaterial({map:top});slab=new T.Mesh(new T.CylinderGeometry(R_-.03,R_-.03,.7,48),[side,tm,side]);slab.rotation.y=PI;slab.position.set(H.x,-.315,H.z);slab.receiveShadow=true;villageG.add(slab);
  const pg=new T.CylinderGeometry(R_,R_,DOG.rise.deep+1,40,6,true),p=pg.attributes.position,K=[];for(let i=0;i<p.count;i++){const k=smooth(0,1,p.getY(i)/(DOG.rise.deep+1)+.5)**2.4;{const b=(i/41|0)%2?.8:1;K.push((.17*k+.002)*b,(.155*k+.002)*b,(.115*k+.002)*b)}}pg.setAttribute('color',new T.Float32BufferAttribute(K,3));pit=new T.Mesh(pg,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,map:canvasTex(1024,512,g=>{g.fillStyle='#3a352a';g.fillRect(0,0,1024,512);for(let j=0;j<10;j++)for(let i=-1;i<14;i++){const v=150+((i*37+j*61)%70+70)%70;g.fillStyle=`rgb(${v+18},${v+12},${v-4})`;g.fillRect(i*73+(j%2)*36+2,j*51+2,69,47)}})}));pit.position.set(H.x,-(DOG.rise.deep+1)/2+.01,H.z);pit.visible=false;villageG.add(pit)}
/* ============ ПОСТІЙНІ ЕФЕКТИ ============ */
const dz=new Map(),dzEl=(()=>{const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:0;z-index:1';document.body.append(d);return d})();let dzK='';
function dogFxTick(dt){const v=S.map=='village'&&villageG;if(v&&!slab)buildSlab();
  if(slab){const e=BS?.dog&&ES.includes(BS)?BS:null,r=e&&e.st=='rise'&&S.mode=='play'&&v,y=r?slabY(e.pst=='rise'?e.pt:0):0;hole.value=r?1:0;pit.visible=!!r;slab.position.y=-.315+y;
    if(r){S.shake=max(S.shake,.10);const q=d2(DOG.home,P.pos);if(q<DOG.rise.r+.5&&!P.down&&P.act!='leap'&&!P.fl){const a=q>.05?atan2(P.pos.x-DOG.home.x,P.pos.z-DOG.home.z):0,k=min(DOG.rise.r+.5-q,7*dt);P.pos.x+=sin(a)*k;P.pos.z+=cos(a)*k} // зсуваємо тих, хто стоїть на плиті
      if((e.dst=(e.dst||0)-dt)<=0){e.dst=.07;const a=Math.random()*6.28,R1=DOG.rise.r;burst({x:DOG.home.x+sin(a)*R1,y:0,z:DOG.home.z+cos(a)*R1},.08,0x9c917a,2,2.4,1.1)}
      if(canAct()&&e.pt<2.2){const q=d2(DOG.home,P.pos);if(q>1){S.yaw+=angD(atan2(DOG.home.x-P.pos.x,DOG.home.z-P.pos.z),S.yaw)*FLT(dt,3);S.pitch=lerp(S.pitch,clamp(atan2(S.eye-.4,q),0,.6),FLT(dt,3))}}}
    // світла пляма підказує, де живіт
    const dn=e&&e.st=='down'&&S.mode=='play'&&e.hp>0;if(dn&&!bel){bel=new T.Mesh(new T.RingGeometry(.72,1,40),new T.MeshBasicMaterial({color:0xffc83a,transparent:true,depthWrite:false,side:T.DoubleSide}));bel.rotation.x=-PI/2;scene.add(bel)}if(bel){bel.visible=!!dn;if(dn){const b=bellyDir(e),u=S.time*1.3%1;bel.position.set(e.pos.x+b.x*2.45,.07,e.pos.z+b.z*2.45);bel.scale.setScalar(1.7-.9*u);bel.material.opacity=.25+.75*u}}}
  if(aim_&&aim_.visible){aim_.t-=dt;const u=1-clamp(aim_.t/aim_.T);aim_.material.opacity=.55+.4*sin(S.time*22);aim_.i.scale.setScalar(max(.01,u));if(aim_.t<-.4||S.mode!='play')aim_.visible=false}
  for(let i=dFx.length;i--;){const s=dFx[i];s.t+=dt;let end=false;
    if(s.v){s.v.y-=s.g*dt;s.o.position.addScaledVector(s.v,dt);if(!s.k){s.o.rotation.x+=dt*7;s.o.rotation.z+=dt*4}if(s.s){const u=clamp(s.t/s.T);s.s.scale.setScalar(DOG.poo.r*(.35+.65*u));s.s.material.opacity=.18+.5*u}end=s.o.position.y<-1.5||s.t>5}
    else if(s.pud){const T_=DOG.puddle.time;s.o.scale.setScalar(DOG.puddle.r*1.28*min(1,.25+s.t*5));s.o.material.opacity=clamp((T_-s.t)/.7);end=s.t>T_}
    else{s.o.scale.y=.7*clamp((s.stay-s.t)*2);end=s.t>s.stay}
    if(end){scene.remove(s.o);if(s.s)scene.remove(s.s);dFx.splice(i,1)}}
  // зірочки над оглушеними, купка на голові в тих, хто застиг
  const pl=S.mode=='play';for(const p of all()){const a=pl&&p.stn>0&&!p.down,f=pl&&p.frz>0&&!p.down;let m=dz.get(p);if(!m&&(a||f)){m={s:makeStars(),h:new T.Mesh(pooGeo,POOM)};m.h.scale.setScalar(1.15);m.h.castShadow=true;scene.add(m.h);dz.set(p,m)}if(m){const sh=p!==P&&p.body.root.visible;m.s.visible=a&&sh;m.h.visible=f&&sh;const H=1.83*p.ch.scale;m.s.position.set(p.pos.x,H+.12,p.pos.z);m.s.rotation.y=S.time*3.5;m.h.position.set(p.pos.x,H-.06,p.pos.z);m.h.rotation.y=p.ry}}
  for(const [p,m] of dz)if(PLS.get(p.id)!==p){scene.remove(m.s);scene.remove(m.h);dz.delete(p)}
  const f=pl&&P?.frz>0&&!P.down,a=pl&&P?.stn>0&&!P.down,k=f?'f':a?'s':'';if(k!==dzK){dzK=k;dzEl.style.background=f?'radial-gradient(circle at 50% 50%,rgba(70,42,20,.05) 22%,rgba(70,42,20,.62) 62%,rgba(46,26,12,.93))':'radial-gradient(circle at 50% 50%,rgba(255,244,200,.05) 20%,rgba(255,226,140,.38) 70%,rgba(255,206,90,.7))'}
  dzEl.style.opacity=k?min(1,(f?P.frz:P.stn)*2.5)*(f?1:.75+.25*sin(S.time*9)):0;if(a){S.yaw+=.006*sin(S.time*2.3);S.pitch+=.003*sin(S.time*3.1)}}
// підказка на екрані: що зараз заважає рухатись і що робити
const dazeText=()=>P.frz>0?`Ти застиг: ${num(P.frz)} с`:P.stn>0?`Тебе оглушено: ${num(P.stn)} с`:'';
