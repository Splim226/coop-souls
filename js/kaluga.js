/* ============ БОС «УНІВЕРСИТЕТУ»: КАЛУГА ============
   Ширяє в позі лотоса біля входу в корпус №11 і морально душить. Кожен гравець має свою шкалу «Духота» 0–100: на 100 він 4 с не може атакувати.
   Перша стадія — «спокійна розмова», нижче половини здоров'я — «він усе знає»: кулі червоніють, починається конспірологія.
   Бій рахує головний (kalBrain), інші бачать результат подіями й знімками. Числа можна міняти тут. */
const KAL={name:'Калуга',hp:2300,perPlayer:1,stage:.5,r:.8,h:3.35,scale:1.25,speed:3.3,stun:.4,stunCd:8,gap:[.45,.95],y:[.16,.62], // y — висота ширяння в першій і другій стадії
  home:{x:83,z:253},drop:{wait:.6,y:21,fly:3.6,hello:1.5},turn:2.4, // home — місце перед входом; turn — скільки триває перехід у другу стадію
  duh:{slowAt:50,slow:.85,near:8,far:10,up:1.6,down:6,friend:4.5,fdown:5,smo:4,mash:.35,reach:2.8,after:30}, // «Духота»: росте поруч із ним, спадає далеко або біля друга
  note:{n:3,dmg:10,duh:8,up:.42,gap:.32,speed:13.5,r:.55,cd:[2.2,3.6]},
  sad:{dmg:15,duh:20,up:.95,speed:12,range:11,arc:.78,cd:[5.5,8.5]},
  lect:{up:.5,time:5,r:8,duh:13,need:.03,cd:[15,21]}, // need — яку частку здоров'я треба зняти, щоб він замовк
  bomb:{dmg:25,up:.5,hang:3.1,fall:.9,r:3.6,cd:[8.5,13]},
  eyes:{duh:35,up:1.5,range:34,look:.72,cd:[10,15]},
  fake:{duh:15,time:9,r:6.5,shot:1.5,cd:[19,26]},
  dish:{dmg:20,n:5,r:2.1,fall:1.2,gap:.24,cd:[6,9]},
  link:{dmg:5,dist:10,time:9,cd:[13,18]},
  press:{dmg:20,up:.9,n:3,orbs:9,gap:.85,speed:7,turn:.45,max:15,r:.55,cd:[13,18]},
  sit:{time:5,mult:1.5}};
// модель: готові сітки з js/kalmesh.js і один малюнок на все тіло — тож усе малюється одним викликом
const makeKal=(()=>{let G=null,M=null;const geo=q=>{const b=Uint8Array.from(atob(q.d),c=>c.charCodeAt(0)),v=new DataView(b.buffer),p=new Float32Array(q.n*3),n=new Float32Array(q.n*3),u=new Float32Array(q.n*2);
    for(let i=0;i<q.n;i++){const o=i*14;for(let k=0;k<3;k++){p[i*3+k]=q.lo[k]+v.getUint16(o+k*2,true)/65535*(q.hi[k]-q.lo[k]);n[i*3+k]=v.getInt8(o+6+k)/127}u[i*2]=v.getUint16(o+10,true)/65535;u[i*2+1]=v.getUint16(o+12,true)/65535}
    const I=new Uint16Array(q.i);for(let i=0;i<q.i;i++)I[i]=v.getUint16(q.n*14+i*2,true);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setIndex(new T.BufferAttribute(I,1));g.userData.whole=true;return g}; // whole: до 13 м не спрощувати, щоб не рвався малюнок
return function(){if(!G){G={};for(const k in KALM)G[k]=geo(KALM[k]);const t=new T.TextureLoader().load('img/kaluga.webp',t=>texQ.push(t));t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.anisotropy=8;M={t:new T.MeshStandardMaterial({map:t,emissive:0x404040,emissiveMap:t,roughness:.62}),eye:new T.MeshBasicMaterial({color:0x9ff4ff})}}
  const root=new T.Group(),B=new T.Group(),tor=new T.Group(),H=new T.Group(),hp=new T.Group(),cF=new T.Group(),cB=new T.Group(),put=(k,o,x=0,y=0,z=0)=>mesh(G[k],M.t,x,y,z,o);root.add(B);B.add(tor,cF,cB);tor.position.y=1.06;cF.position.set(0,.96,.2);cB.position.set(0,.96,-.2);H.position.y=.7;tor.add(H);hp.position.y=.26;hp.scale.set(1.07,1,1.02);H.add(hp);
  for(const k of ['legs','skirt','belts','feet'])put(k,B);put('cF',cF,0,-.96,-.2);put('cB',cB,0,-.96,.2);put('tor',tor,0,-1.06,0);put('head',hp);
  const eyes=[-1,1].map(s=>{const e=new T.Mesh(new T.SphereGeometry(.0135,10,8),M.eye);e.position.set(s*.056,.001,.226);hp.add(e);e.visible=false;return e});
  // руки: плече, передпліччя й кисть рахуються окремо, див. kalArm; ліва — дзеркало правої
  const arms=[-1,1].map(s=>{const [U,F,D]=['U','F','D'].map(k=>{const g=new T.Group();tor.add(g);put(k,g).scale.x=s;return g});return {s,U,F,D,S:new T.Vector3(s*.36,.507,0)}});
  root.scale.setScalar(KAL.scale);return {root,B,tor,H,hp,eyes,arms,cF,cB}}})();

/* ============ СВІТНІ КУЛІ ============
   Усі кулі одного набору малюються двома викликами: самі кульки й сяйво навколо. k: 0 — бірюзові, 1 — червоні; b — яскравість */
const orbSet=(()=>{let GS,GP;const vs=q=>'varying vec3 o;varying vec2 u;varying vec3 nv;void main(){o=position;u=uv;'+(q?'vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float s=length((modelMatrix*instanceMatrix*vec4(1.,0.,0.,0.)).xyz);p.xy+=position.xy*s;nv=vec3(0.);':'vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);nv=normalize((modelViewMatrix*instanceMatrix*vec4(normal,0.)).xyz);')+'gl_Position=projectionMatrix*p;}',
  C='uniform float k,b,t;\n#define L mix(vec3(.12,.74,.9),vec3(1.,.13,.08),k)\n#define W mix(vec3(.86,1.,1.),vec3(1.,.84,.66),k)\n',
  fs=[C+'varying vec3 o;varying vec3 nv;void main(){float f=max(0.,nv.z),e=1.-f;vec3 a=abs(o);float m=min(min(abs(a.x-a.y),abs(a.y-a.z)),abs(a.x-a.z)),g=1.-smoothstep(.03,.09,m);vec3 c=mix(L*.78,W,smoothstep(.5,.95,f));c=mix(c,L*.35,g*(1.-smoothstep(.75,1.,f))*.75);c+=L*pow(e,2.)*.5;gl_FragColor=vec4(c*b,1.);}',C+'varying vec2 u;void main(){float r=length(u-.5)*2.,a=pow(max(0.,1.-r),2.2)*(.75+.1*sin(t*4.));gl_FragColor=vec4(L*a*b*1.1,1.);}'];
  return n=>{GS??=new T.SphereGeometry(1,16,12);GP??=new T.PlaneGeometry(1,1);const U={k:{value:0},b:{value:1},t:{value:0}},g=new T.Group(),mk=(q,i)=>{const o=new T.InstancedMesh(q,new T.ShaderMaterial({uniforms:U,vertexShader:vs(i),fragmentShader:C?fs[i]:'',...(i?{transparent:true,depthWrite:false,blending:T.AdditiveBlending}:{})}),n);o.frustumCulled=false;o.renderOrder=i?7:0;g.add(o);return o},A=mk(GS,0),G=mk(GP,1),M=new T.Matrix4();
    return {g,U,n,set(i,x,y,z,s){A.setMatrixAt(i,M.makeScale(s,s,s).setPosition(x,y,z));G.setMatrixAt(i,M.makeScale(s*5.4,s*5.4,s*5.4).setPosition(x,y,z))},end(){A.instanceMatrix.needsUpdate=G.instanceMatrix.needsUpdate=true}}}})();

/* ============ СТАН ============ */
let KB=null,kCopy=null,kRings=null,kLinkM=null,kBombM=null,kBlob=null;const kNotes=[],kWaves=[],kPress=[],kDrops=[],kV={fake:null,link:null,bomb:null,rings:[],lec:null};let kBomb=null,kLink=null,kFake=null,kId=0;
const kalHp=n=>hpFor(KAL,n),kalPrey=()=>all().filter(p=>ground(p)&&inArena4(p.pos)),KHARD={up:1,drop:1,hello:1,turn:1}, // у цих станах його не поранити
  kalAt=y=>({x:BS.pos.x,y:BS.pos.y+y,z:BS.pos.z}),kalV=()=>P&&BS?clamp(1.4-d2(P.pos,BS.pos)/34,.35,1.2):.5,kalOn=()=>S.map=='campus'&&!!BS?.kal;
function getKal(){if(KB)return KB;const sd=seed,mk=tpl=>{seed=226;const b=makeKal();b.D=squash(b,tpl);b.lv=0;b.orb=orbSet(KAL.press.orbs);b.orb.g.scale.setScalar(1/KAL.scale);b.root.add(b.orb.g);b.ox=b.orb.g;b.root.visible=false;scene.add(b.root);return b},body=mk();kCopy=[mk(body.D),mk(body.D)];for(const c of kCopy)for(const m of c.sq)m.castShadow=false;
  kRings=orbSet(KAL.press.orbs*KAL.press.n);kRings.g.visible=false;scene.add(kRings.g);kBombM=orbSet(1);kBombM.g.visible=false;kBombM.U.k.value=.55;kBombM.set(0,0,0,0,.2);kBombM.end();scene.add(kBombM.g);
  kLinkM=new T.Mesh(new T.CylinderGeometry(1,1,1,7,1,true).rotateX(PI/2),new T.MeshBasicMaterial({color:0xff4a3a,transparent:true,opacity:.85,depthWrite:false,blending:T.AdditiveBlending}));kLinkM.visible=false;kLinkM.frustumCulled=false;scene.add(kLinkM);
  kBlob=new T.Mesh(markG,new T.MeshBasicMaterial({color:0,transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}));kBlob.visible=false;scene.add(kBlob);seed=sd;
  KB={boss:true,kal:true,i:0,body,pos:body.root.position,hp:0,max:KAL.hp,ry:0,st:'up',t:0,stun:0,hit:0,step:0,speed:0,side:1,db:0,target:null,think:0,stars:makeStars(),debuff:makeDebuff(),slowM:makeSlow(),slow:1,buf:new Smooth(),pt:0,pst:'',oa:0};KB.stars.scale.setScalar(1.3);KB.debuff.geometry=KB.debuff.geometry.clone().scale(1.6,1.6,1);KB.slowM.geometry=KB.slowM.geometry.clone().scale(1.5,1.5,1);mkTag(KB);return KB}
function kalStop(){kNotes.length=kWaves.length=kPress.length=kDrops.length=kV.rings.length=0;kBomb=kLink=kFake=null;Object.assign(kV,{fake:null,link:null,bomb:null,lec:null});if(!KB)return;for(const c of kCopy)c.root.visible=false;kRings.g.visible=kBombM.g.visible=kLinkM.visible=kBlob.visible=false}
function hideKal(){kalStop();if(KB)hideEnemy(KB)}
function placeKal(pn){const b=BS=getKal(),H=kalHp(pn),h=KAL.home;kalStop();Object.assign(b,{i:ES.length,hp:H,max:H,home:{...h},g:99,aw:false,back:false,st:'idle',t:0,stun:0,hit:0,speed:0,db:0,gone:0,wasGone:false,target:null,think:0,ry:PI,bar:0,ph:0,rage:0,side:1,imm:0,lost:0,pt:0,pst:'',done:0,nv:null,nvT:0,ld:0,last:'',gC:1,cd:{}});kalCd(b);b.pos.set(h.x,KAL.y[0],h.z);b.buf.clear();ES.push(b);if(!S.bossMet){b.st='up';b.gone=1;b.pos.y=KAL.drop.y}}
const kalCd=e=>{e.cd={note:.2,sad:3,lect:7,bomb:5,eyes:9,fake:6,dish:1.5,link:9,press:13}};

/* ============ РОЗУМ (лише в головного) ============ */
// «Духота»
function duh(p,v){if(!ground(p)||p.saf>0||p.smo>0||S.mode!='play')return;p.dh=min(100,(p.dh||0)+v);if(p.dh>=100)emit({t:'ksmo',id:p.id})}
function duhTick(dt){const D=KAL.duh,e=BS,on=e.aw&&here(e)&&!KHARD[e.st];for(const p of all()){if(p.smo>0){p.dh=100;p.smW=1;continue}if(p.smW){p.smW=0;p.dh=D.after}if(!ground(p)){p.dh=0;continue}
  const q=d2(p.pos,e.pos),sit=e.st=='sit'||e.stun>0;let v=0;if(!on||q>D.far)v-=D.down;else if(q<D.near&&!sit)v+=D.up;if(all().some(o=>o!==p&&ground(o)&&d2(o.pos,p.pos)<D.friend))v-=D.fdown;if(v<0)p.dh=max(0,(p.dh||0)+v*dt);else if(v)duh(p,v*dt)}}
const kHit=(p,d,v)=>{if(dodging(p)){dodged(p);return false}hurtPL(p,d);if(v)duh(p,v);return true};
// друг прибирає задуху клавішею F; сам гравець виривається частими натисками пробілу
function kalFree(p,m){const q=m.t=='mash'?p:PLS.get(m.id),now=S.time;if(!q||!(q.smo>0))return;if(m.t=='mash'){if(now<(p.msT||0))return;p.msT=now+.07;q.smo=max(0,q.smo-KAL.duh.mash);if(q.smo)return}else if(q===p||!ground(p)||d2(p.pos,q.pos)>KAL.duh.reach+.7)return;emit({t:'kfree',id:q.id,by:p.id})}
function hurtKal(e,d,big,by){if(KHARD[e.st]||!kalPrey().length)return;if(kFake)emit({t:'kfend'}),kFake=null,e.st=='fake'&&(e.st='rest',e.t=0);d=round2(d*(1+e.db)*(e.st=='sit'?KAL.sit.mult:1));const lo=e.ph?0:round2(e.max*KAL.stage),hp=max(lo,round2(e.hp-d));d=round2(e.hp-hp);e.hp=hp;if(d>0)emit({t:'hit',i:e.i,d,a:0,b:0,big:!!big,by});
  if(e.hp<=0){e.st='dead';e.t=0;e.stun=0;kalStop();emit({t:'bdead'});return}
  if(!e.ph&&e.hp<=lo){if(e.st=='lect')emit({t:'kstop'});kalStop();e.ph=1;e.st='turn';e.t=0;e.stun=0;emit({t:'kturn'});return}
  if(e.st=='lect'&&(e.ld+=d)>=e.max*KAL.lect.need){e.st='rest';e.t=-.6;emit({t:'kstop',w:1})}}
function stunKal(e,s){if(e.hp<=0||S.time<e.imm||KHARD[e.st]||e.st=='press'||e.st=='sit')return;if(e.st=='lect')emit({t:'kstop',w:1});e.stun=max(e.stun,s*KAL.stun);e.imm=S.time+KAL.stunCd;if(e.st!='fake'){e.st='rest';e.t=0}}
function kalNote(x,z,y,g,ry){const C=KAL.note,f=g?atan2(g.pos.x-x,g.pos.z-z):ry,o=new T.Vector3(x+sin(f)*.9,y+2.2,z+cos(f)*.9),q=max(1,g?hypot(g.pos.x-o.x,g.pos.z-o.z):6),t=q/C.speed,v=new T.Vector3(sin(f)*C.speed,(1.1-o.y)/max(t,.22),cos(f)*C.speed),s={p:o,v,t:0,n:++kId};kNotes.push(s);emit({t:'knote',n:s.n,o:vec(o),v:vec(v)})}
// три місця для копій навколо входу: без перешкод і не впритул до гравців
function kalSpots(){const h=KAL.home,R=KAL.fake.r;let b=null,bs=-1;for(let i=0;i<40;i++){const a=Math.random()*2*PI,cx=h.x+(Math.random()-.5)*8,cz=h.z+(Math.random()-.5)*2,A=[0,1,2].map(j=>({x:cx+sin(a+j*2.094)*R,z:cz+cos(a+j*2.094)*R}));let s=3;for(const p of A){const q={x:p.x,y:0,z:p.z};pushOut(q,.9);campusKeep(q);if(hypot(q.x-p.x,q.z-p.z)>.05||!inArena4(p))s-=1;if(all().some(o=>d2(o.pos,p)<2.2))s-=.3}if(s>bs){bs=s;b=A}if(s>=3)break}return b}
function kalBrain(e,dt){const B=KAL,go=s=>{e.st=s;e.t=0;e.done=0};duhTick(dt);if(e.hp<=0||S.mode!='play')return;
  if(e.st=='up'){e.t=allArrived()?e.t+dt:0;if(e.t>B.drop.wait){go('drop');e.aw=true;emit({t:'kdrop'})}return}
  if(e.st=='drop'){e.t+=dt;if(e.t>=B.drop.fly){go('hello');e.gone=0;e.lost=0;emit({t:'khi'})}return}
  if(e.st=='hello'){e.t+=dt;if(e.t>B.drop.hello)go('chase');return}
  const L=kalPrey(),yT=e.st=='sit'?-.3:e.st=='turn'?(e.t<1.7?1.9:B.y[1]):B.y[e.ph];e.pos.y=lerp(e.pos.y,yT,FLT(dt,e.st=='sit'?5:3));
  if(!e.aw){e.speed=0;e.pos.x=e.home.x;e.pos.z=e.home.z;e.ry+=angD(PI,e.ry)*FLT(dt,3);if(L.length){e.aw=true;e.lost=0;e.gC=.6;go('rest');emit({t:'kwake'})}return}
  if(!L.length){if((e.lost+=dt)>5){kalStop();emit({t:'kback'});Object.assign(e,{aw:false,hp:e.max,ph:0,stun:0});kalCd(e);go('idle')}e.speed=lerp(e.speed,0,FLT(dt,8));return}e.lost=0;
  const C=KAL,sdt=dt*e.slow;
  if(e.stun>0){e.stun=max(0,e.stun-dt);e.speed=lerp(e.speed,0,FLT(dt,10));return}
  e.t+=KHARD[e.st]?dt:sdt;e.think-=dt;e.gC-=sdt;for(const k in e.cd)e.cd[k]-=sdt;
  let g=PLS.get(e.target);if(!g||!L.includes(g)||e.think<=0&&e.st=='chase'){e.think=2;g=[...L].sort((a,b)=>d2(a.pos,e.pos)-d2(b.pos,e.pos)+(Math.random()-.5)*7)[0];e.target=g.id}
  const a=atan2(g.pos.x-e.pos.x,g.pos.z-e.pos.z),d=gap(e,g.pos),any=()=>L[Math.random()*L.length|0],end=k=>{go('chase');e.cd[k]=rr(C[k].cd);e.gC=rr(C.gap)};let want=0,tr=7;
  switch(e.st){
    case 'turn':tr=2;if(e.t>C.turn){go('chase');kalCd(e);e.gC=.3}break;
    case 'rest':if(e.t>.45)go('chase');break;
    case 'chase':if(e.gC<=0){const near=L.some(p=>d2(p.pos,e.pos)<C.lect.r),O=(e.ph?['note','sad','eyes','bomb','fake','dish','link','press']:['note','sad','lect','bomb','eyes']).filter(k=>e.cd[k]<=0&&!(k=='sad'&&d>C.sad.range-3)&&!(k=='lect'&&!near)&&!(k=='bomb'&&kBomb)&&!(k=='link'&&kLink)&&k!=e.last),k=O.length?O[Math.random()*O.length|0]:e.cd.note<=0?'note':null;
        if(k){e.last=k;e.ld=0;go({note:'noteup',sad:'sadup',lect:'lectup',bomb:'bombup',eyes:'eyes',fake:'fakeup',dish:'dish',link:'linkup',press:'pressup'}[k]);if(k=='eyes')emit({t:'keyes'});if(k=='fake')emit({t:'kfup'});break}}
      if(d>2){want=C.speed*(e.ph?1.12:1);const to=squareNav(e,g.pos,dt);e.ry+=angD(atan2(to.x-e.pos.x,to.z-e.pos.z),e.ry)*FLT(dt,6);tr=0}break;
    // «Зауваження»: кулі одна за одною
    case 'noteup':if(e.t>C.note.up)go('note');break;
    case 'note':if(e.done<C.note.n&&e.t>e.done*C.note.gap){kalNote(e.pos.x,e.pos.z,e.pos.y,g);e.done++}if(e.t>C.note.n*C.note.gap+.15)end('note');break;
    // «Я не злюсь, я розчарований»: хвиля широким конусом
    case 'sadup':tr=e.done?0:9;if(!e.done&&e.t>C.sad.up*.3){e.done=1;e.sa=e.ry;emit({t:'ksad',x:round2(e.pos.x),z:round2(e.pos.z),a:+e.ry.toFixed(3),s:round2(C.sad.up*.7)})}if(e.t>C.sad.up){go('sad');kWaves.push({x:e.pos.x,z:e.pos.z,a:e.sa,r:.5,h:new Set()})}break;
    case 'sad':tr=0;if(e.t>.6)end('sad');break;
    // «Лекція»
    case 'lectup':if(e.t>C.lect.up){go('lect');e.ld=0;emit({t:'klect',x:round2(e.pos.x),z:round2(e.pos.z)})}break;
    case 'lect':tr=2;for(const p of L)if(d2(p.pos,e.pos)<C.lect.r)duh(p,C.lect.duh*sdt);if(e.t>C.lect.time){emit({t:'kstop'});end('lect')}break;
    // «А от я у твої роки…»
    case 'bombup':if(e.t>C.bomb.up){const p=any();kBomb={p,t:C.bomb.hang};emit({t:'kbomb',id:p.id});end('bomb')}break;
    // «Подивись мені в очі»
    case 'eyes':tr=6;if(e.t>C.eyes.up&&!e.done){e.done=1;const H=[];for(const p of L){const q=atan2(e.pos.x-p.pos.x,e.pos.z-p.pos.z);if(d2(p.pos,e.pos)<C.eyes.range&&abs(angD(q,p.ry))<C.eyes.look&&rayHit(e.pos.x,e.pos.z,p.pos.x,p.pos.z,2)>=1){H.push(p.id);duh(p,C.eyes.duh)}}emit({t:'kflash',h:H})}if(e.t>C.eyes.up+.45)end('eyes');break;
    // «Вони всюди»
    case 'fakeup':tr=0;if(e.t>.5){const A=kalSpots(),r=Math.random()*3|0,q=A[r];go('fake');e.pos.x=q.x;e.pos.z=q.z;e.sT=.9;kFake={a:A.filter((_,i)=>i!=r).map(p=>({...p})),t:C.fake.time};e.buf.clear();emit({t:'kfake',a:kFake.a.map(p=>[round2(p.x),round2(p.z)]),x:round2(q.x),z:round2(q.z)})}break;
    case 'fake':{tr=0;const near=(x,z)=>[...L].sort((p,q)=>hypot(p.pos.x-x,p.pos.z-z)-hypot(q.pos.x-x,q.pos.z-z))[0],n=near(e.pos.x,e.pos.z);e.ry+=angD(atan2(n.pos.x-e.pos.x,n.pos.z-e.pos.z),e.ry)*FLT(dt,6);if(!kFake){end('fake');break}
      if((e.sT-=sdt)<=0){e.sT=C.fake.shot;kalNote(e.pos.x,e.pos.z,e.pos.y,any());for(const c of kFake.a)if(!c.x0)kalNote(c.x,c.z,e.pos.y,any())}
      if((kFake.t-=dt)<=0){kFake=null;emit({t:'kfend'});end('fake')}break}
    // «Вас підслуховують»
    case 'dish':if(e.done<C.dish.n&&e.t>.35+e.done*C.dish.gap){const p=e.done?any():g,k=e.done?2.6:0,q=bounded(p.pos.x+(Math.random()-.5)*2*k,p.pos.z+(Math.random()-.5)*2*k);kDrops.push({x:q.x,z:q.z,r:C.dish.r,t:C.dish.fall,dmg:C.dish.dmg});emit({t:'kdish',x:round2(q.x),z:round2(q.z),k:e.done});e.done++}if(e.t>.6+C.dish.n*C.dish.gap)end('dish');break;
    // «Хтось із вас зрадник»
    case 'linkup':if(e.t>.5){const A=[...L].sort(()=>Math.random()-.5);kLink={a:A[1]||null,b:A[0],t:C.link.time,k:.7};emit({t:'klink',a:A[1]?A[1].id:-1,b:A[0].id});end('link')}break;
    // «Моральний тиск», після нього він видихається
    case 'pressup':tr=3;if(e.t>C.press.up)go('press');break;
    case 'press':tr=0;if(e.done<C.press.n&&e.t>e.done*C.press.gap){const w=Math.random()*6.283;kPress.push({x:e.pos.x,z:e.pos.z,a:w,d:e.done%2?-1:1,r:1,h:new Set()});emit({t:'kring',x:round2(e.pos.x),z:round2(e.pos.z),a:round2(w),d:e.done%2?-1:1});e.done++}if(e.t>C.press.n*C.press.gap+.5){go('sit');emit({t:'ksit'})}break;
    case 'sit':tr=0;if(e.t>C.sit.time)end('press');break;
    default:go('chase')}
  if(tr)e.ry+=angD(a,e.ry)*FLT(dt,tr);e.speed=lerp(e.speed,want,FLT(dt,7));
  if(e.st!='fake'){const x=e.pos.x,z=e.pos.z,Y=e.pos.y;if(e.dvT>0)e.dvT-=dt;const q=e.ry+(e.dvT>0?e.dv:0);e.pos.x+=sin(q)*e.speed*dt;e.pos.z+=cos(q)*e.speed*dt;e.pos.y=0;pushOut(e.pos,.75);bound(e.pos);e.pos.y=Y;e.pos.z=max(e.pos.z,CP.arena.z0+3);
    if(want){e.stk=hypot(e.pos.x-x,e.pos.z-z)<e.speed*dt*.4?(e.stk||0)+dt:max(0,(e.stk||0)-dt);if(e.stk>.3&&!(e.dvT>0)){e.dv=(e.dv>0?-1:1)*1.2;e.dvT=.8;e.stk=0}}}}
// удар по копії: вона зникає, а тому, хто влучив, стає душно
function kalPop(c,by){c.x0=1;emit({t:'kcopy',i:kFake.a.indexOf(c),id:by??-1});const p=PLS.get(by);if(p)duh(p,KAL.fake.duh)}
function kalPunch(p,reach,arc,ry){if(!kFake)return;for(const c of kFake.a)if(!c.x0){const q=hypot(c.x-p.pos.x,c.z-p.pos.z)-KAL.r;if(q<reach&&(q<.6||abs(angD(atan2(c.x-p.pos.x,c.z-p.pos.z),ry))<arc))kalPop(c,p.id)}}
function kalShots(dt){const C=KAL;
  if(kFake)for(let i=hShots.length;i--;){const s=hShots[i],c=kFake.a.find(c=>!c.x0&&hypot(c.x-s.p.x,c.z-s.p.z)<C.r+.5&&s.p.y<BS.pos.y+C.h);if(c){hShots.splice(i,1);kalPop(c,s.by)}}
  for(let i=kNotes.length;i--;){const s=kNotes[i],n=max(1,Math.ceil(s.v.length()*dt/.25));s.t+=dt;let hit=null;for(let j=0;j<n&&!hit;j++){s.p.addScaledVector(s.v,dt/n);if(s.p.y<1.1&&s.v.y<0)s.v.y=0;hit=all().find(p=>ground(p)&&p.sk?.type!='leap'&&d2(p.pos,s.p)<C.note.r&&s.p.y<p.pos.y+1.9)||s.t>2.2||s.t>.1&&solidAt(s.p)}
    if(!hit)continue;if(hit.pos&&dodging(hit)){if(hit.dgS!==s){hit.dgS=s;dodged(hit)}continue}kNotes.splice(i,1);emit({t:'kpop',n:s.n,o:vec(s.p)});if(hit.pos)kHit(hit,C.note.dmg,C.note.duh)}
  for(let i=kWaves.length;i--;){const s=kWaves[i],o=s.r;s.r+=C.sad.speed*dt;for(const p of all())if(ground(p)&&!s.h.has(p)){const q=d2(p.pos,s);if(q<s.r+.25&&q>o-.5&&p.pos.y<.9&&(q<.3||abs(angD(atan2(p.pos.x-s.x,p.pos.z-s.z),s.a))<C.sad.arc)){s.h.add(p);kHit(p,C.sad.dmg,C.sad.duh)}}if(s.r>C.sad.range)kWaves.splice(i,1)}
  if(kBomb){const p=kBomb.p;kBomb.t-=dt;if(!ground(p)||PLS.get(p.id)!==p){kBomb=null;emit({t:'kbfall'})}else if(kBomb.t<=0){const x=p.pos.x,z=p.pos.z;kBomb=null;kDrops.push({x,z,r:C.bomb.r,t:C.bomb.fall,dmg:C.bomb.dmg});emit({t:'kbfall',x:round2(x),z:round2(z)})}}
  for(let i=kDrops.length;i--;){const s=kDrops[i];if((s.t-=dt)>0)continue;kDrops.splice(i,1);for(const p of all())if(ground(p)&&d2(p.pos,s)<s.r)kHit(p,s.dmg,0)}
  if(kLink){const l=kLink,ok=p=>PLS.get(p.id)===p&&ground(p),A=l.a?l.a.pos:BS.pos;l.t-=dt;if(!ok(l.b)||l.a&&!ok(l.a)||l.t<=0||d2(A,l.b.pos)>=C.link.dist){kLink=null;emit({t:'kcut',w:l.t>0?1:0})}else if((l.k-=dt)<=0){l.k=.5;for(const p of [l.a,l.b])if(p)hurtPL(p,C.link.dmg*.5)}}
  for(let i=kPress.length;i--;){const s=kPress[i],W=C.press;s.r+=W.speed*dt;s.a+=W.turn*s.d*dt;for(const p of all())if(ground(p)&&!s.h.has(p)&&p.pos.y<1.5&&abs(d2(p.pos,s)-s.r)<W.r)for(let j=0;j<W.orbs;j++){const a=s.a+j/W.orbs*2*PI;if(hypot(s.x+sin(a)*s.r-p.pos.x,s.z+cos(a)*s.r-p.pos.z)<W.r){s.h.add(p);kHit(p,W.dmg,0);break}}if(s.r>W.max)kPress.splice(i,1)}}

/* ============ ПОДІЇ ============ */
// негучна монотонна «проповідь»
const kSay=(v,n=6)=>{for(let i=0;i<n;i++){const f=104+Math.random()*34;tone(f,f*(.85+Math.random()*.3),.13,'sawtooth',.2*v,i*.15);tone(f*4,f*3.4,.11,'triangle',.07*v,i*.15)}};
const kMine=()=>P&&!P.down&&inArena4(P.pos);
let dishG=null;const dishM=()=>{if(dishG)return dishG;const g=new T.Group(),m=mat(0xd8dbdd,{roughness:.45,side:T.DoubleSide,metalness:.2}),b=new T.Mesh(new T.SphereGeometry(1,22,8,0,2*PI,0,.95),m);b.scale.y=.75;b.position.y=.62;b.rotation.x=PI;const p=mesh(merge([[new T.CylinderGeometry(.035,.035,.95,6),M4([0,.35,0]),0x6a6e73],[new T.BoxGeometry(.16,.2,.16),M4([0,.85,0]),0xb03a30],[new T.BoxGeometry(.4,.16,.4),M4([0,-.2,0]),0x55595e]]),new T.MeshStandardMaterial({vertexColors:true,roughness:.5}));g.add(b,p);return dishG=g};
const secG=new T.CircleGeometry(1,26,-PI/2-KAL.sad.arc,KAL.sad.arc*2).rotateX(-PI/2),arcG=new T.CylinderGeometry(1,.94,1,26,1,true,-KAL.sad.arc,KAL.sad.arc*2).translate(0,.5,0);
function kalEvent(m){const e=KB,p=PLS.get(m.id),v=e?kalV():.5;if(!e||!BS?.kal)return;switch(m.t){
  case 'kdrop':S.bossMet=true;keepSave();Object.assign(e,{st:'drop',aw:true,gone:1,pst:'',pt:0});noise(3.4,240,.6);tone(98,98,3.6,'sine',.4);tone(147,147,3.4,'sine',.26,.3);tone(196,196,3,'sine',.2,.7);tone(294,293,2.6,'sine',.12,1.1);break;
  case 'khi':e.st='hello';e.gone=0;ui.banner(KAL.name,3);wave(kalAt(0),0x6fe6f2,7);tone(392,392,1.6,'sine',.35);tone(587,587,1.4,'sine',.2,.12);kSay(1,8);break;
  case 'kwake':ui.banner(KAL.name,2.6);tone(392,392,1.4,'sine',.35);kSay(1,7);break;
  case 'kback':kalStop();break;
  case 'knote':{const o=orbSet(1);o.U.k.value=e.ph;o.set(0,0,0,0,.2);o.end();o.g.position.set(...m.o);const w=new T.Vector3(...m.v),s=lAdd(o.g,2.4,(s,dt)=>{o.g.position.addScaledVector(w,dt);if(o.g.position.y<1.1&&w.y<0)w.y=0});s.n=m.n;s.kn=1;tone(880,520,.16,'sine',.3*v);noise(.1,1500,.35*v);break}
  case 'kpop':{const i=lFx.findIndex(s=>s.kn&&s.n===m.n);if(i>=0){scene.remove(lFx[i].o);lFx.splice(i,1)}burst({x:m.o[0],y:0,z:m.o[2]},max(.1,m.o[1]),e.ph?0xff5a3c:0x7feaf5,9,3,.9);tone(620,240,.1,'triangle',.25*v);break}
  case 'ksad':{const g=new T.Group(),a=new T.Mesh(secG,redM(.16)),b=new T.Mesh(secG,redM(.28)),R=KAL.sad.range;g.add(a,b);g.position.set(m.x,.07,m.z);g.rotation.y=m.a;a.scale.setScalar(R);lAdd(g,m.s,s=>b.scale.setScalar(R*clamp(s.t/m.s)+.01),()=>{const o=new T.Group();for(let i=0;i<3;i++){const c=new T.Mesh(arcG,new T.MeshBasicMaterial({color:e.ph?0xff6a4a:0x8fd6e6,transparent:true,opacity:.5-.13*i,side:T.DoubleSide,depthWrite:false}));o.add(c)}o.position.set(m.x,.02,m.z);o.rotation.y=m.a;const T_=(R-.5)/KAL.sad.speed;lAdd(o,T_,s=>{const r=.5+KAL.sad.speed*s.t;o.children.forEach((c,i)=>{const q=max(.2,r-i*.55);c.scale.set(q,(1.15-.3*i)*clamp((T_-s.t)*5+.15),q)})});noise(.7,300,1.3*v);tone(130,48,.8,'sine',.9*v);S.shake=max(S.shake,.25*v)});tone(220,165,m.s,'triangle',.3*v);if(kMine())ui.toast('«Я не злюсь, я розчарований»');break}
  case 'klect':kV.lec={x:m.x,z:m.z,t:0};kSay(v,30);if(kMine())ui.toast('Лекція: відійди від нього або бий, щоб замовк');break;
  case 'kstop':kV.lec=null;if(m.w){tone(300,90,.4,'sawtooth',.4*v);floatNum(kalAt(1),'перебили','#8fe07a')}break;
  case 'kbomb':if(p){kV.bomb={p,t:0};tone(520,780,.3,'sine',.4);ui.toast(p===P?'«А от я у твої роки…» Відбіжи від друзів, а тоді з червоного кола':'Куля над гравцем '+p.name+': відійди')}break;
  case 'kbfall':{const b=kV.bomb;kV.bomb=null;if(m.x==null)break;const B=KAL.bomb,o=orbSet(1);o.U.k.value=1;o.set(0,0,0,0,.3);o.end();o.g.position.set(m.x,2.6,m.z);ladyMark(m.x,m.z,B.r,B.fall);lAdd(o.g,B.fall,s=>{const u=s.t/B.fall;o.g.position.y=2.6+.9*sin(u*PI*.8)-2.4*u*u*u;o.g.scale.setScalar(1+u*.8+.12*sin(s.t*40))},()=>{const q={x:m.x,y:0,z:m.z};burst(q,.5,0xff5a3c,24,7,2);burst(q,.5,0xffd9a0,14,5,1.5);wave(q,0xff6a4a,B.r);tone(140,28,.7,'sine',1.4*v);noise(.6,300,1.7*v);S.shake=max(S.shake,.5*v)});tone(900,300,B.fall,'sine',.25*v);break}
  case 'keyes':e.st='eyes';for(let i=0;i<6;i++)tone(600+i*90,600+i*90,.16,'sine',.2*v,i*.24);if(kMine())ui.toast('«Подивись мені в очі» — відвернись!');break;
  case 'kflash':wave(kalAt(0),e.ph?0xff6a4a:0x9ff4ff,10);tone(1400,180,.5,'sine',.4*v);if(P&&m.h.includes(P.id)){S.shake=max(S.shake,.35);tone(90,60,.7,'sawtooth',.4)}break;
  case 'kfup':for(const y of [.6,1.5,2.4])burst(kalAt(0),y,0xff6a4a,9,4,1.5);noise(.5,700,v);tone(700,140,.5,'sine',.4*v);break;
  case 'kfake':e.buf.clear();e.pos.x=m.x;e.pos.z=m.z;e.st='fake';e.pst='fake';e.pt=0;kV.fake={a:m.a.map(([x,z])=>({x,z,on:true,ry:0})),t:0};for(const c of kCopy){c.cur={...e.body.cur};c.arms.forEach((a,i)=>{const q=e.body.arms[i].c;if(q)a.c=q.map(v=>v.clone())})}for(const [x,z] of [...m.a,[m.x,m.z]])for(const y of [.6,1.8])burst({x,y:0,z},y,0xff6a4a,7,3.6,1.3);tone(140,700,.4,'sine',.4);if(kMine())ui.toast('«Вони всюди»: справжній той, у кого є тінь');break;
  case 'kcopy':{const c=kV.fake?.a[m.i];if(!c)break;c.on=false;for(const y of [.5,1.2,2,2.7])burst({x:c.x,y:0,z:c.z},y,y>1.5?0xff6a4a:0x6a3a3a,9,4,1.5);tone(420,110,.4,'sawtooth',.35*v);if(p===P)ui.toast('Це була копія: +'+KAL.fake.duh+' духоти');break}
  case 'kfend':if(kV.fake)for(const c of kV.fake.a)if(c.on)for(const y of [.6,1.8])burst({x:c.x,y:0,z:c.z},y,0xff6a4a,7,3.4,1.2);kV.fake=null;tone(300,900,.25,'sine',.3*v);break;
  case 'kdish':{const D=KAL.dish,o=dishM().clone(),a=Math.random()*6;ladyMark(m.x,m.z,D.r,D.fall);const g=new T.Group();g.add(o);g.position.set(m.x,0,m.z);o.scale.setScalar(.95);lAdd(g,D.fall,s=>{const u=s.t/D.fall;o.position.y=18*(1-u*u)+.25;o.visible=!(P&&hypot(P.pos.x-m.x,P.pos.z-m.z)<1.9&&o.position.y<5);o.rotation.set(.3*sin(a+s.t*5),a+s.t*3,.3*cos(a+s.t*4))},()=>{const q={x:m.x,y:0,z:m.z};burst(q,.3,0xcfd4d8,16,5.5,1.8);burst(q,.3,0xffb347,8,4,1);wave(q,0xff6a4a,D.r);tone(700,180,.3,'square',.3*v);noise(.25,1800,1.2*v);S.shake=max(S.shake,.25*v);const w=dishM().clone(),h=new T.Group();h.add(w);h.position.set(m.x,0,m.z);w.position.y=.1;w.rotation.set(.9,a,.5);w.scale.setScalar(.95);lAdd(h,2.6,s=>{w.position.y=.1-.9*clamp(s.t-1.6)})});if(!m.k&&kMine())ui.toast('«Вас підслуховують»: тікай із червоних кіл');tone(1700,900,.2,'sine',.1*v);break}
  case 'klink':{const A=m.a<0?null:PLS.get(m.a),b=PLS.get(m.b);if(!b)break;kV.link={a:A,b,boss:m.a<0};tone(180,360,.4,'sawtooth',.3);ui.toast(A&&(P===A||P===b)?`«Хтось із вас зрадник»: розійдіться з гравцем ${(P===A?b:A).name} на ${KAL.link.dist} м`:P===b?`«Хтось із вас зрадник»: відбіжи від нього на ${KAL.link.dist} м`:'«Хтось із вас зрадник»');break}
  case 'kcut':if(kV.link){const q=kV.link.b.pos;burst(q,1.1,0xff6a4a,12,4,1);kV.link=null;tone(900,200,.2,'square',.25)}break;
  case 'kring':kV.rings.push({x:m.x,z:m.z,a:m.a,d:m.d,r:1});noise(.5,420,1.1*v);tone(240,70,.6,'sine',.7*v);S.shake=max(S.shake,.15*v);break;
  case 'ksit':e.st='sit';tone(200,60,1.2,'sawtooth',.35*v);noise(1,500,.7*v);if(kMine())ui.toast('Калуга видихався: бий, +50% урону');break;
  case 'kturn':kalStop();kalFxClear();e.st='turn';e.ph=1;ui.banner('Він усе знає',3);S.shake=max(S.shake,.6);tone(70,210,2,'sawtooth',.4);tone(392,277,1.8,'sine',.4);noise(1.8,260,1.1);wave(kalAt(0),0xff4a3a,9);break;
  case 'ksmo':if(p){p.smo=KAL.duh.smo;if(p===P){P.held=P.tap=false;P.charge=-1;P.next=0;if(P.act=='block'){P.act=null;S.rh=false}S.shake=max(S.shake,.4);tone(70,50,1.2,'sawtooth',.5);noise(1,180,1.1)}else ui.toast(p.name+' задихається: підійди й натисни F')}break;
  case 'kfree':if(p){p.smo=0;burst(p.pos,1.6,0xbfeff5,14,3.4,1);tone(330,660,.3,'triangle',p===P?.5:.2);if(p===P&&m.by!==P.id)ui.toast('Тебе врятував '+(PLS.get(m.by)?.name||'друг'))}break;
  case 'bdead':kalStop();kalFxClear();e.st='dead';e.hp=0;e.pt=0;S.bossDone=true;keepSave();for(const q of all())q.smo=0;ui.banner('Калугу переможено',4);for(const y of [.5,1.2,1.9,2.6])burst(kalAt(0),y,y>1.5?0xffcf5a:0x7feaf5,20,5,1.6);wave(kalAt(0),0xffcf5a,8);[262,330,392,523].forEach((f,i)=>tone(f,f,.7,'triangle',.45,i*.16));tone(90,30,1.6,'sine',.8);S.shake=max(S.shake,.5);break}}
const kalFxClear=()=>{for(const s of lFx)scene.remove(s.o);lFx.length=0};
function kalHit(e,m){e.hit=.18;floatNum(kalAt(.6+Math.random()*.6),'−'+num(m.d),e.st=='sit'?'#ffd35a':m.big?'#ffb347':'#fff6ea');burst(kalAt(0),1.7,m.big?0xffb347:0xe9e4d8,m.big?18:9,m.big?5.5:4.2,1);tone(m.big?300:620,150,.1,'square',.26);tone(1500,900,.07,'triangle',.2);noise(.08,2200,.7);if(m.big&&P&&m.by===P.id)S.shake=max(S.shake,.22)}

/* ============ ВИГЛЯД ============ */
// пози рук: [плече→лікоть, лікоть→кисть, куди пальці]; дзеркальні для лівої й правої
const KP={lotus:[[.28,-.95,.15],[.42,-.54,.73],[.63,-.24,.74]],point:[[.25,-.25,.9],[-.05,.35,.95],[-.05,.2,1]],heart:[[.45,-.85,.35],[-.8,.45,.5],[-.9,.5,.2]],up:[[.7,-.1,.65],[.05,1,.15],[.1,1,.1]],high:[[.75,.65,.1],[.15,1,.2],[.1,1,.3]],wide:[[.97,.05,.1],[.95,.25,.3],[.8,.5,.4]],knees:[[.3,-.9,.35],[.3,-.75,.65],[.1,-.5,.85]],slack:[[.35,-.95,.05],[.15,-.98,.15],[0,-1,.1]],temple:[[.8,.15,.5],[-.5,.85,.05],[-.6,.75,0]]};
const kv=new T.Vector3(),kd=new T.Vector3(0,-1,0),kq=new T.Quaternion(),km=new T.Matrix4(),kx=new T.Vector3(),ky=new T.Vector3(),kz=new T.Vector3();
function kalArm(a,K,k){a.c??=KP.lotus.map(q=>new T.Vector3(q[0]*a.s,q[1],q[2]).normalize());K.forEach((q,i)=>a.c[i].lerp(kv.set(q[0]*a.s,q[1],q[2]).normalize(),k).normalize());const [u,f,h]=a.c;a.U.position.copy(a.S);a.U.quaternion.setFromUnitVectors(kd,u);a.F.position.copy(a.S).addScaledVector(u,.46);a.F.quaternion.setFromUnitVectors(kd,f);a.D.position.copy(a.F.position).addScaledVector(f,.46);
  kz.copy(h);ky.set(0,1,0);if(abs(h.y)>.9)ky.set(0,0,-1);kx.crossVectors(ky,kz).normalize();ky.crossVectors(kz,kx);a.D.quaternion.setFromRotationMatrix(km.makeBasis(kx,ky,kz))}
// одна поза для нього самого й для копій
function kalBody(b,e,dt,st,t){const on=e.hp>0,tm=S.time,br=sin(tm*1.6);let L=KP.lotus,Rr=KP.lotus,k=8,tx=.02*br,ty=0,tz=0,hx=.02,hy=0,hz=.03*sin(tm*.7),roll=0,pit=clamp(e.speed/4)*.16,eye=0,sh=1,Rk=1,ob=1;
  if(!on){k=4;L=Rr=KP.slack;tx=.5;hx=.55;roll=-.32;ob=max(0,1-t*.9);sh=.8}
  else if(e.stun>0){L=KP.slack;tx=.25+.05*sin(tm*5);tz=.16*sin(tm*3.3);hx=.25;hz=.2*sin(tm*4)}
  else if(S.duel){if(S.duel.e===e){const q=dBeat(S.duel)*PI;k=18;const s=sin(q);L=s>0?KP.high:KP.heart;Rr=s>0?KP.heart:KP.high;tz=.22*s;hz=-.25*s;ty=.3*sin(q/2);roll=.08*s}}
  else switch(st){
    case 'drop':k=3;hx=-.05;eye=.25;break;case 'hello':L=KP.heart;Rr=KP.heart;hx=t<.9?.28:0;tx=t<.9?.16:0;break;
    case 'noteup':Rr=KP.up;hx=.06;ty=.18;break;case 'note':{const q=(t%KAL.note.gap)/KAL.note.gap;k=20;Rr=q<.45?KP.point:KP.up;ty=q<.45?-.16:.12;tx=.06;break}
    case 'sadup':k=7;L=Rr=KP.heart;tx=-.12;hx=.3;hy=.35*sin(t*9)*clamp(t*3);break;case 'sad':k=20;L=Rr=KP.wide;tx=.3;hx=-.1;break;
    case 'lectup':case 'lect':Rr=KP.up;k=9;hy=.25*sin(tm*1.3);hx=.05*sin(tm*7);tx=.05*sin(tm*3.5);ty=.14*sin(tm*1.1);break;
    case 'bombup':case 'linkup':L=Rr=KP.high;k=10;tx=-.12;hx=-.2;break;case 'dish':L=Rr=KP.high;k=10;tx=-.16;hx=-.45;break;
    case 'eyes':{L=Rr=KP.temple;k=7;tx=.14;hx=-.06;eye=t<KAL.eyes.up?.35+1.1*clamp(t/KAL.eyes.up):t<KAL.eyes.up+.25?2.4:.5;break}
    case 'fakeup':L=Rr=KP.heart;hx=.3;break;
    case 'turn':k=6;L=Rr=t<1.4?KP.knees:KP.wide;tx=t<1.4?.3:-.18;hx=t<1.4?.4:-.25;eye=t<1.4?0:1.5;break;
    case 'pressup':L=Rr=KP.heart;k=8;tx=.1;hx=.2;sh=.85;Rk=.75;break;case 'press':L=Rr=KP.wide;k=16;tx=-.15;hx=-.2;ob=0;break;
    case 'sit':k=5;L=Rr=KP.knees;tx=.42+.05*sin(tm*5);hx=.35+.05*sin(tm*5);ob=.34;break}
  if(e.ph&&on&&!eye&&st!='sit')eye=.3;if(e.hit>0&&on)tx-=.1;
  const f=FLT(dt,k),c=b.cur??={tx:0,ty:0,tz:0,hx:0,hy:0,hz:0,roll:0,pit:0,eye:0,sh:1,Rk:1,ob:1};for(const [q,w] of Object.entries({tx,ty,tz,hx,hy,hz,roll,pit,eye,sh,Rk,ob}))c[q]=lerp(c[q],w,f);
  for(const a of b.arms)kalArm(a,a.s>0?L:Rr,f);const fl=on&&st!='sit'?.05*sin(tm*1.9):0;b.B.position.y=fl;b.B.rotation.set(c.pit,0,c.roll);b.tor.rotation.set(c.tx,c.ty,c.tz);b.H.rotation.set(c.hx,c.hy,c.hz);const low=st=='sit'||!on;b.cF.rotation.x=low?-.5:.05*sin(tm*1.3)-c.pit*1.4;b.cB.rotation.x=low?.9:.06*sin(tm*1.5+1)+c.pit*1.6;b.cF.scale.y=b.cB.scale.y=low?.62:1;
  for(const q of b.eyes){q.visible=c.eye>.12;q.scale.setScalar(.35+.55*c.eye)}
  // кулі: нахилене кільце навколо шиї й плечей
  const O=b.orb,N=KAL.press.orbs,sc=KAL.scale;O.g.visible=c.ob>.03;O.U.t.value=tm;O.U.k.value=kV.fake?e.ph:lerp(O.U.k.value,e.ph,FLT(dt,2));O.U.b.value=max(.25,c.ob);const thrown=st=='note'?min(KAL.note.n,(t/KAL.note.gap|0)+1):0;
  for(let i=0;i<N;i++){const a=i/N*2*PI+PI+.16*sin(e.oa*.8),q=low?1:0,r=.42*c.Rk*sc,x=sin(a)*r,z=cos(a)*r,y=low?.3+.12*sin(i*2):(1.77-.245*cos(a)+.015*sin(tm*2+i*1.7))*sc+fl,s=i<thrown&&t<1.4?.001:.09*c.sh*clamp(c.ob*3);O.set(i,x*(1+q*.9),y-(low?min(0,e.pos.y)*1:0),z*(1+q*.9),s)}O.end()}
function kalPose(e,dt){const b=e.body,on=e.hp>0,play=S.mode=='play',st=e.st,D=KAL.drop;e.tag.style.display='none';lodAt(b,e.pos,.75);if(e.pst!==st){e.pst=st;e.pt=0;if(play&&on){const v=kalV();if(st=='noteup')kSay(v,3);if(st=='lectup')kSay(v,4);if(st=='pressup'){tone(110,440,KAL.press.up,'sawtooth',.28*v);if(kMine())ui.toast('«Моральний тиск»: проходь між кулями')}if(st=='bombup'||st=='linkup'||st=='dish')kSay(v,4);if(st=='sadup')tone(165,150,.7,'triangle',.3*v)}}
  e.pt+=dt;e.hit-=dt;const t=e.pt,tm=S.time;e.oa=(e.oa+dt*(st=='pressup'?2+9*clamp(t):st=='sit'||!on?0:e.ph?1.1:.5))%(2*PI);
  if(st=='up'){b.root.visible=e.stars.visible=e.debuff.visible=e.slowM.visible=kBlob.visible=false;return}
  if(st=='drop'){const u=clamp(t/D.fly),h=KAL.home;e.ry=PI;e.pos.set(h.x,lerp(D.y,KAL.y[0],1-(1-u)**1.5),h.z)}
  if(!on)e.pos.y=lerp(e.pos.y,-.34,FLT(dt,3));
  const F=kV.fake,hid=F&&F.t<.3,vis=st=='drop'?2:seen(e.pos);b.root.visible=!!vis&&!hid;if(b.root.visible){castBody(b,vis>1||!!F);b.root.rotation.y=e.ry;kalBody(b,e,dt,st,t)}
  if(F)F.t+=dt;kCopy.forEach((c,i)=>{const q=F?.a[i],s=!!q?.on&&!hid&&play;c.root.visible=s&&seen(q)>0;if(!s)return;let n=P,m=1e9;for(const p of all())if(ground(p)){const w=hypot(p.pos.x-q.x,p.pos.z-q.z);if(w<m){m=w;n=p}}q.ry=atan2(n.pos.x-q.x,n.pos.z-q.z);c.root.position.set(q.x,e.pos.y,q.z);c.root.rotation.y=q.ry;c.lv=b.lv;kalBody(c,{...e,speed:0,hit:0},dt,st,t)});
  kBlob.visible=on&&play&&b.root.visible;if(kBlob.visible){kBlob.position.set(e.pos.x,.085,e.pos.z);kBlob.scale.setScalar(F?1.6:1);kBlob.material.opacity=(F?.72:.4)*clamp(1.2-e.pos.y/6)}
  const up=on&&play;e.stars.visible=e.stun>0&&up;e.stars.position.set(e.pos.x,e.pos.y+3.5,e.pos.z);e.stars.rotation.y=tm*3.5;e.debuff.visible=e.db>0&&up&&!F&&!e.gone;e.debuff.position.set(e.pos.x,.03,e.pos.z);e.slowM.visible=e.slow<1&&up&&!F&&!e.gone;e.slowM.position.set(e.pos.x,.028,e.pos.z)}

/* ============ ПОСТІЙНІ ЕФЕКТИ, «ДУХОТА» НА ЕКРАНІ ============ */
const duEl=(()=>{const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:0;background:radial-gradient(ellipse at 50% 50%,rgba(14,10,18,0) 34%,rgba(14,10,18,.62) 72%,rgba(8,5,10,.97))';$('hud').prepend(d);const b=document.createElement('div');b.id='duh';b.hidden=true;b.style.cssText='order:1;margin-top:8px';b.innerHTML='<div class="row"><span>Духота</span><span id="dxN"></span></div><div class="bar"><i id="dxB"></i></div>';$('me').append(b);return d})();let duO=0,lecM=null;const smoM=new Map();
const nearSmo=()=>P&&canAct()?all().find(q=>q!==P&&q.smo>0&&ground(q)&&d2(q.pos,P.pos)<KAL.duh.reach):null;
const kalSlow=()=>P.dh>=KAL.duh.slowAt?KAL.duh.slow:1,canHit=()=>canAct()&&!(P.smo>0);
function mash(){P.smo=max(0,P.smo-KAL.duh.mash);S.shake=max(S.shake,.12);tone(200+Math.random()*80,140,.08,'square',.2);Net.toHost({t:'mash'})}
function kalFxTick(dt){const play=S.mode=='play',on=play&&kalOn();if(!play&&KB){for(const c of kCopy)c.root.visible=false;kRings.g.visible=kBombM.g.visible=kLinkM.visible=kBlob.visible=false}
  if(!S.duel)for(const p of all()){if(p.smo>0)p.smo=max(0,p.smo-dt);if(p.dh>0&&!(on&&bossOn()))p.dh=max(0,p.dh-30*dt)}
  const d=play&&P&&!P.down?P.dh||0:0,w=P?.smo>0&&play,o=w?.96:d>=50?.34+.5*(d-50)/50+(calm?0:.05*sin(S.time*4)):d>25?(d-25)*.008:0;duO=lerp(duO,o,FLT(dt,6));const s=duO<.01?'0':duO.toFixed(2);if(duEl.style.opacity!=s)duEl.style.opacity=s;const h=!(on&&(d>0||w||bossOn()));if($('duh').hidden!=h)$('duh').hidden=h;if(!h){put('dxN',Math.round(d)+' / 100');$('dxB').style.width=d+'%';$('dxB').style.background=d>=50?'#e2553a':'#8f7bb5'}
  // темна хмара над головою того, хто задихається
  for(const p of all()){const a=play&&p.smo>0&&!p.down&&p!==P;let m=smoM.get(p);if(!m&&a){m=new T.Mesh(new T.IcosahedronGeometry(.34,2),new T.MeshBasicMaterial({color:0x1a1420,transparent:true,opacity:.62,depthWrite:false}));scene.add(m);smoM.set(p,m)}if(m){m.visible=a&&p.body.root.visible;m.position.set(p.pos.x,1.7*p.ch.scale,p.pos.z);m.scale.setScalar(1+.12*sin(S.time*7))}}for(const [p,m] of smoM)if(PLS.get(p.id)!==p){scene.remove(m);smoM.delete(p)}
  if(!on||!KB||S.duel)return;const tm=S.time,e=KB;
  // коло лекції
  if(kV.lec){lecM??=(()=>{const g=new T.Group();g.add(new T.Mesh(markG,new T.MeshBasicMaterial({color:0x3a2a55,transparent:true,opacity:.22,depthWrite:false})),new T.Mesh(markR,new T.MeshBasicMaterial({color:0xa98be0,transparent:true,opacity:.8,depthWrite:false,side:T.DoubleSide})),new T.Mesh(markR,new T.MeshBasicMaterial({color:0xa98be0,transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide})));scene.add(g);return g})();const l=kV.lec;l.t+=dt;lecM.visible=true;lecM.position.set(l.x,.065,l.z);lecM.scale.setScalar(KAL.lect.r);const u=l.t*.9%1;lecM.children[2].scale.setScalar(u+.01);lecM.children[2].material.opacity=.6*(1-u);if(l.t>KAL.lect.time+1.5)kV.lec=null}else if(lecM)lecM.visible=false;
  const b=kV.bomb;kBombM.g.visible=!!b;if(b){b.t+=dt;const u=clamp(b.t/KAL.bomb.hang),p=b.p;kBombM.U.t.value=tm*3;kBombM.U.k.value=.4+.6*u;kBombM.U.b.value=1+.35*sin(b.t*(6+22*u));kBombM.g.position.set(p.pos.x,2.45*(p===P?1:1)+.06*sin(tm*3),p.pos.z);kBombM.g.scale.setScalar(.8+.5*u);if((b.s=(b.s||0)-dt)<0){b.s=.6-.42*u;tone(700+300*u,700+300*u,.06,'sine',p===P?.3:.12)}}
  const l=kV.link;kLinkM.visible=!!l;if(l){const A=l.boss?e.pos:l.a?.pos,Q=l.b.pos,y0=l.boss?e.pos.y+1.9:1.1;if(!A||PLS.get(l.b.id)!==l.b)kV.link=null;else{const me=x=>x===P?-.25:0,ya=y0+(l.boss?0:me(l.a)),yb=1.1+me(l.b),q=max(.1,d2(A,Q)),k=clamp(q/KAL.link.dist);kLinkM.position.set((A.x+Q.x)/2,(ya+yb)/2,(A.z+Q.z)/2);kLinkM.lookAt(Q.x,yb,Q.z);const r=.05*(1.15-.8*k)*(1+.25*sin(tm*30));kLinkM.scale.set(r,r,hypot(q,ya-yb));kLinkM.material.opacity=.95-.45*k}}
  const V=kV.rings,W=KAL.press;kRings.g.visible=V.length>0;if(V.length){for(let i=V.length;i--;){const s=V[i];s.r+=W.speed*dt;s.a+=W.turn*s.d*dt;if(s.r>W.max)V.splice(i,1)}const c=V[0];if(c){kRings.g.position.set(c.x,0,c.z);kRings.U.k.value=1;kRings.U.t.value=tm;for(let j=0;j<kRings.n;j++){const s=V[j/W.orbs|0];if(!s){kRings.set(j,0,-5,0,.001);continue}const a=s.a+(j%W.orbs)/W.orbs*2*PI;kRings.set(j,s.x-c.x+sin(a)*s.r,.85+.3*clamp(1-s.r/5),s.z-c.z+cos(a)*s.r,.27*clamp((W.max-s.r)/1.5+.1))}kRings.end()}}}
const kalHelp=()=>{const e=BS;if(!e?.kal||S.mode!='play')return '';if(P.smo>0)return `Тебе задушило: тисни пробіл, щоб вирватися (${num(P.smo)} с)`;const q=nearSmo();if(q)return 'Натисни F, щоб допомогти: '+q.name;if(!bossOn()||!canAct())return '';return e.st=='eyes'&&e.pt<KAL.eyes.up?'Відвернись від нього!':e.st=='lect'&&d2(P.pos,e.pos)<KAL.lect.r?'Вийди з кола лекції або бий його':e.st=='sit'?'Видихався: бий, +50% урону':kV.fake?'Справжній той, у кого є тінь':kV.bomb?.p===P?'Відбіжи від друзів':''};
