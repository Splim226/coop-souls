/* ============ БОС «ТЕРНІВКИ»: СЕРИЙ БІЛОБРОНИЙ ============
   Стоїть у дворі за «М'ясорубкою». Рахує бій головний (bossBrain), інші бачать результат подіями й знімками.
   Перша половина бою: кулаки й грудка силікону. Нижче BOSS.armorAt здоров'я — силіконова броня, після неї ще й яблучний сік зі шланга. */
const BOSS={name:'Серий Білоброний',hp:750,perPlayer:1,armorAt:400/750, // hp — для одного гравця; perPlayer — наскільки більше за кожного додаткового (1 = у сімох ×7)
  punch:{dmg:15,reach:2.1,arc:.95,up:.55,up2:.36,rest:1.05},lump:{dmg:20,cd:[2.6,4.2],up:.7,speed:14,g:9,r:.6},armor:{hp:150,time:1.3},
  juice:{dps:23,tick:.5,time:2,up:.95,range:10,wide:.55,turn:.75,slow:.5,slowT:1.1,cd:[3,5]},
  r:.75,h:3.35,scale:1.85,speed:2.9,stun:.4,stunCd:8,home:{x:197,z:32},drop:{wait:.7,crouch:.8,fly:1.35,y:26.4,z:15.2},yard:{x0:175.2,x1:218.4,z0:18.8,z1:46.6}};
let BS=null;const bShots=[],bFx=[],bossOn=()=>!!BS&&S.mode=='play'&&BS.aw&&here(BS)&&ES.includes(BS),
  gap=(e,p)=>e.dog?dogGap(e,p):d2(e.pos,p)-(e.boss?bossR(e):0), // відстань до тіла: бос товстіший за звичайного ворога
  bossHp=n=>hpFor(BOSS,n),bossR=e=>e.lady?LADY.r:e.kal?KAL.r:BOSS.r,rr=([a,b])=>a+Math.random()*(b-a);

/* ============ МОДЕЛЬ ============ */
const JN=22,JR=6; // струмінь: кілець уздовж і граней навколо
const lumpGeo=(()=>{const g=new T.IcosahedronGeometry(.3,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.28*sin(x*13)*sin(y*11+1)*sin(z*12+2)*8**.5;p.setXYZ(i,x*k*1.15,y*k*.85,z*k)}const f=g.index?g.toNonIndexed():g;f.computeVertexNormals();return f})(),lumpMat=mat(0xe3e9ec,{roughness:.3});
const makeBoss=(()=>{
/* --- лице (мультяшне, за фото): каштанове волосся на проділ, рівні густі брови, сіро-блакитні примружені очі, крива усмішка --- */
function shape(d){let x=d.x*.735,y=d.y,z=d.z*.87;const f=smooth(.05,.5,d.z);
  x*=1-.13*smooth(-.05,-.6,y)+.16*smooth(-.7,-.95,y);y*=y<0?1.1:1.03;
  const G=(cx,cy,sx,sy)=>exp(-(((x-cx)/sx)**2)-(((y-cy)/sy)**2)),G2=(cx,cy,sx,sy)=>G(cx,cy,sx,sy)+G(-cx,cy,sx,sy);
  z+=f*(-.05*exp(-((x/.55)**2))+.04*G2(.27,.21,.2,.06)-.065*G2(.265,.05,.14,.075)+.045*G2(.275,.035,.11,.05)
    +.06*G(0,.05,.07,.17)+.09*G(0,-.12,.08,.12)+.13*G(0,-.225,.095,.075)+.06*G2(.095,-.245,.05,.045)
    +.04*G2(.42,-.16,.17,.13)-.03*G2(.45,-.48,.15,.16)+.045*G(0,-.52,.22,.12)+.035*G(0,-.49,.16,.03)+.05*G(0,-.57,.12,.04)-.03*G(0,-.68,.15,.04)+.11*G(0,-.9,.3,.17));
  return [x,y,z]}
function paint(g){const {X,Y,blob,path}=faceKit(g);
  g.fillStyle='#e9bfa6';g.fillRect(0,0,1024,1024);
  for(const s of [-1,1]){blob(s*.42,-.2,.25,.18,'#dd8574','70');blob(s*.27,.09,.2,.12,'#a56a56','48');blob(s*.62,-.55,.2,.42,'#b97c60','58');blob(s*.36,-.42,.05,.15,'#b5735c','38')}
  blob(0,-.23,.13,.09,'#db8773','58');blob(0,-.32,.14,.03,'#935544','70');blob(0,-.69,.16,.04,'#ad7056','58');blob(0,-.14,.032,.13,'#fff0e2','58');blob(0,-.95,.2,.1,'#f3cfb8','58');blob(0,.5,.4,.2,'#f4d2bd','50');
  for(const s of [-1,1]){
    blob(s*.066,-.285,.043,.021,'#54281e','d8');
    // очі примружені: верхня повіка низько
    const eye=[[s*.155,.004],[s*.2,.044,s*.31,.052,s*.4,.014],[s*.35,-.026,s*.23,-.036,s*.155,.004]];
    g.save();path(eye,1);g.clip();g.fillStyle='#eee7e2';g.fillRect(0,0,1024,1024);const cx=X(s*.277),cy=Y(.022),q=g.createRadialGradient(cx,cy,3,cx,cy,27);q.addColorStop(0,'#11151a');q.addColorStop(.36,'#11151a');q.addColorStop(.44,'#7d97a6');q.addColorStop(.75,'#93aab5');q.addColorStop(1,'#3a4c58');g.fillStyle=q;g.beginPath();g.arc(cx,cy,27,0,7);g.fill();
    g.fillStyle='#38221c80';g.fillRect(cx-90,Y(.07),180,17);g.fillStyle='#fffffff0';g.beginPath();g.arc(cx-8,cy-3,4.5,0,7);g.fill();g.restore();
    g.fillStyle='#38241c';path([[s*.15,.002],[s*.2,.048,s*.31,.056,s*.415,.014],[s*.31,.076,s*.2,.066,s*.15,.002]],1);g.fill();
    g.strokeStyle='#965c4890';g.lineWidth=5;path([[s*.17,.062],[s*.22,.1,s*.32,.108,s*.41,.062]]);g.stroke();g.strokeStyle='#965c4870';g.lineWidth=3.5;path([[s*.39,.012],[s*.35,-.036,s*.23,-.046,s*.17,-.004]]);g.stroke();
    // брови: густі, майже рівні, зовнішній край опущений
    const br=[[s*.095,.166],[s*.18,.196,s*.29,.216,s*.37,.205],[s*.45,.188,s*.51,.128],[s*.43,.15,s*.36,.152],[s*.23,.146,s*.1,.106]];
    g.save();g.shadowColor='#4a3325';g.shadowBlur=8;g.fillStyle='#4a3325b8';path(br,1);g.fill();path(br,1);g.clip();g.lineWidth=2.4;for(let i=0;i<170;i++){const t=rnd(),x=lerp(.1,.5,t),y=lerp(.11,.23,rnd());g.strokeStyle=['#38261ad0','#573d2cd0'][i%2];path([[s*x,y],[s*(x+.034),y+lerp(.026,-.014,t)]]);g.stroke()}g.restore()}
  // стулені губи, один куточок вище — самовпевнена усмішка
  const up=[[-.205,-.482],[-.12,-.488,-.07,-.474,-.035,-.472],[-.012,-.472,0,-.48],[.012,-.472,.035,-.47],[.08,-.466,.14,-.462,.215,-.436],[.11,-.503,0,-.522],[-.1,-.522,-.205,-.482]],low=[[-.205,-.482],[-.1,-.522,0,-.522],[.11,-.503,.215,-.436],[.15,-.55,.07,-.594,0,-.596],[-.08,-.596,-.14,-.55,-.205,-.482]];
  g.save();g.shadowBlur=9;g.shadowColor='#d48f80';g.fillStyle='#cc8578';path(up,1);g.fill();g.fillStyle='#dc9c90';path(low,1);g.fill();g.restore();blob(.01,-.555,.08,.017,'#f7cdc4','88');
  g.strokeStyle='#7e3d36';g.lineWidth=4;path([[-.21,-.478],[-.1,-.522,0,-.522],[.11,-.503,.222,-.43]]);g.stroke();blob(-.222,-.474,.03,.026,'#935244','80');blob(.236,-.426,.034,.034,'#935244','98');g.strokeStyle='#a5695590';g.lineWidth=4;path([[.27,-.33],[.315,-.4,.29,-.48]]);g.stroke();
  for(const [x,y] of [[.04,.44],[-.33,-.36],[.4,-.3]])blob(x,y,.012,.012,'#8a4a3a','b0')}
const K={skin:0xe3b69c,w:.735,shape,build(){const H=paintedHead(shape,paint),sk=mat(0xdda890,{roughness:.6});for(const s of [-1,1]){const e=mesh(new T.SphereGeometry(1,20,16),sk,s*.765,-.04,-.05,H);e.scale.set(.065,.2,.125);e.rotation.set(0,s*.45,-s*.1);const i=mesh(new T.SphereGeometry(1,12,10),mat(0xb87a66),s*.795,-.03,-.005,H);i.scale.set(.04,.12,.07);i.rotation.copy(e.rotation)}return H}};
// «шторки»: пасма від проділу посередині дугою до скронь
function curtains(){const L=[],cs=[0x5d4231,0x4b3426,0x6e503b,0x3f2b1f],S=7,d=new T.Vector3(),A=new T.Vector3(),Bv=new T.Vector3(),up=new T.Vector3(0,1,0);
  for(const s of [-1,1])for(let n=0;n<62;n++){const q=n/62,j=rnd(-.03,.03),th=lerp(.72,-.35,q)+j; // q: від чола до маківки
    A.set(s*.045,cos(th),sin(th)).normalize();const a=s*lerp(.86,2.3,q**.8)+rnd(-.1,.1),y=lerp(.27,.16,q)+rnd(-.09,.12);Bv.set(sin(a)*Math.sqrt(1-y*y),y,cos(a)*Math.sqrt(1-y*y));
    const pts=[],lift=rnd(.09,.17)*(1-.25*q),w=rnd(.06,.1);for(let i=0;i<=S;i++){const t=i/S;d.copy(A).lerp(Bv,t).normalize();if(q<.3)d.z+=.16*(1-q/.3)*sin(PI*min(1,t*1.15));d.y+=.1*sin(PI*t);d.normalize();const h=shape(d),r=1.055+lift*sin(PI*min(1,.16+t*.8))+(q<.25?.03*t:0);pts.push(new T.Vector3(h[0]*r,h[1]*r,h[2]*r))}
    const P=[],I=[];for(let i=0;i<=S;i++){const t=i/S,p=pts[i],tn=pts[min(S,i+1)].clone().sub(pts[max(0,i-1)]).normalize(),nr=p.clone().normalize(),b=tn.clone().cross(nr).normalize(),nn=b.clone().cross(tn),ww=w*(t<.2?lerp(.6,1,t/.2):Math.sqrt(max(0,1-((t-.2)/.8)**2.4)))+.002;for(const [u,v] of STR)P.push(...p.clone().addScaledVector(b,u*ww).addScaledVector(nn,v*ww*.42).toArray())}
    for(let i=0;i<S;i++)for(let k=0;k<2;k++){const a=i*3+k;I.push(a,a+1,a+4,a,a+4,a+3)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();L.push([g,null,cs[n%4]])}
  return mesh(merge(L),new T.MeshStandardMaterial({vertexColors:true,roughness:.48,side:T.DoubleSide}))}
/* --- світшот зі звірами --- */
const beasts=(g,w,h)=>{g.fillStyle='#7b6253';g.fillRect(0,0,w,h);grain(g,w,h,9000,.04);
  const C='#262120',el=(x,y,a,b,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()},ln=(W,...P)=>{g.lineWidth=W;g.beginPath();g.moveTo(P[0],P[1]);for(let i=2;i<P.length;i+=2)g.lineTo(P[i],P[i+1]);g.stroke()},
  A={bear(){el(0,-4,34,18);el(-24,-12,16,13);el(32,-8,15,12);el(45,-3,9,5);el(27,-19,5,5);for(const x of [-26,-12,14,26])ln(10,x,4,x+(x<0?-2:3),27)},
    boar(){el(0,-2,32,17);el(26,0,17,12,.25);el(42,7,9,5,.3);ln(4,18,-14,24,-20,28,-12);for(const x of [-20,-10,14,22])ln(6,x,8,x,26);ln(3,-31,-6,-38,2);for(let i=0;i<7;i++)ln(3,-14+i*5,-16,-16+i*5,-24)},
    wolf(){el(-2,-4,27,10);el(-12,-3,12,10);el(27,-13,11,7,.2);el(38,-9,8,4,.25);ln(5,22,-18,20,-27,27,-19);ln(9,14,-6,24,-12);for(const [x,q] of [[-20,-6],[-12,4],[12,-3],[19,6]])ln(5,x,0,x+q,26);ln(7,-27,-7,-40,6)},
    deer(){el(0,-4,24,10);ln(9,18,-6,29,-24);el(33,-28,9,5,.3);for(const [x,q] of [[-17,-3],[-11,3],[12,-2],[18,4]])ln(4,x,0,x+q,29);ln(3,29,-32,24,-46,16,-50);ln(3,25,-44,27,-56);ln(3,31,-32,36,-46,45,-49);ln(3,35,-44,33,-57)},
    hare(){el(0,2,13,9,-.2);el(12,-6,7,6);ln(4,11,-11,7,-24);ln(4,14,-11,13,-25);ln(4,-7,8,-11,15,-2,15);ln(3,8,8,11,16);el(-13,1,4,4)},
    fox(){el(0,0,18,6);el(18,-5,8,5,.3);ln(3,15,-9,14,-16,19,-10);ln(8,-17,1,-33,-3);for(const x of [-10,-5,9,13])ln(3,x,3,x+1,17)}};
  g.fillStyle=g.strokeStyle=C;g.lineCap=g.lineJoin='round';
  [['bear',90,80,1,1],['deer',260,92,-1,.95],['hare',385,60,1,1],['boar',430,170,-1,1],['fox',185,185,1,1],['wolf',60,230,1,1],['hare',300,205,-1,.9],['bear',330,300,-1,1],['boar',150,320,1,1],['fox',455,300,-1,1],['deer',60,425,1,.9],['wolf',235,420,-1,1],['hare',150,455,1,1],['bear',400,440,1,.95]].forEach(([k,x,y,s,z])=>{g.save();g.translate(x,y);g.scale(s*z,z);A[k]();g.restore()})};
const shirtT=canvasTex(512,512,beasts,true),slT=shirtT.clone();slT.repeat.set(1/3,1);slT.needsUpdate=true;
const shirt=new T.MeshStandardMaterial({map:shirtT,roughness:.94}),sleeve=new T.MeshStandardMaterial({map:slT,roughness:.94}),trim=mat(0x6b5447,{roughness:.95});
/* --- шматок силіконової броні: гранчаста плита --- */
const plate=(sx,sy,sz,sd)=>{const g0=new T.IcosahedronGeometry(1,1),p=g0.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.13*sin(x*9.1+sd)*sin(y*7.7+sd*2)*sin(z*8.3+sd*3);p.setXYZ(i,Math.sign(x)*abs(x)**.72*sx*k,Math.sign(y)*abs(y)**.72*sy*k,Math.sign(z)*abs(z)**.8*sz*k)}const f=g0.index?g0.toNonIndexed():g0;f.computeVertexNormals();return f};
const wm=mat(0xe9eef0,{roughness:.3});
/* --- стиснутий кулак --- */
const fist=s=>{const L=[[new T.SphereGeometry(1,12,10),M4([0,-.045,0],[0,0,0],[.036,.05,.05])],[new T.SphereGeometry(1,12,10),M4([-s*.012,-.085,0],[0,0,0],[.042,.042,.052])]];for(let i=0;i<4;i++){const z=.036-i*.024;L.push([new T.CapsuleGeometry(.0145,.03,3,8),M4([-s*.006,-.118+abs(i-1.2)*.003,z],[0,0,PI/2])],[new T.CapsuleGeometry(.0135,.03,3,8),M4([-s*.038,-.1,z],[0,0,0])])}L.push([new T.CapsuleGeometry(.0155,.045,3,8),M4([-s*.042,-.078,.04],[-1,0,-s*.2])]);return merge(L)};
/* --- пожежний шланг: короткий шматок, що ні до чого не під'єднаний --- */
function hose(){const o=new T.Group(),br=mat(0xc79a3a,{roughness:.3,metalness:.75}),cl=mat(0xb9a98a,{roughness:.9}),dk=mat(0x26211d,{roughness:.8});
  const cy=(a,b,l,z,m)=>{const c=mesh(new T.CylinderGeometry(a,b,l,14),m,0,0,z,o);c.rotation.x=PI/2;return c};
  cy(.05,.085,.42,.42,br);cy(.066,.066,.05,.62,dk);cy(.105,.105,.09,.2,br);cy(.09,.09,.14,.08,dk); // ствол дивиться вперед (+z)
  const c=new T.CatmullRomCurve3([[0,0,.04],[0,.0,-.35],[-.04,-.12,-.72],[-.1,-.6,-.86],[-.05,-1.1,-.7],[.05,-1.45,-.85]].map(q=>new T.Vector3(...q)));mesh(new T.TubeGeometry(c,26,.082,9),cl,0,0,0,o);
  for(const t of [.3,.55,.8]){const p=c.getPoint(t),r=mesh(new T.TorusGeometry(.085,.012,6,14),mat(0xb8412f,{roughness:.8}),p.x,p.y,p.z,o);r.lookAt(p.clone().add(c.getTangent(t)))}
  const e=c.getPoint(1),n=mesh(new T.TorusGeometry(.07,.026,6,14),dk,e.x,e.y,e.z,o);n.lookAt(e.clone().add(c.getTangent(1))); // відрізаний кінець
  o.nz=new T.Object3D();o.nz.position.set(0,0,.66);o.add(o.nz);return o}
/* --- струмінь соку --- */
function stream(){const n=(JN+1)*(JR+1),g=new T.BufferGeometry(),I=[];g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(n*3),3));g.setAttribute('normal',new T.Float32BufferAttribute(new Float32Array(n*3),3));for(let j=0;j<JN;j++)for(let i=0;i<JR;i++){const a=j*(JR+1)+i;I.push(a,a+1,a+JR+2,a,a+JR+2,a+JR+1)}g.setIndex(I);
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0xf2b524,roughness:.12,transparent:true,opacity:.7,emissive:0xa86a00,emissiveIntensity:.4,side:T.DoubleSide}));m.frustumCulled=false;m.visible=false;return m}

return ()=>{
  const hair=messyHair(K,{cap:0x47311f,colors:[0x5d4231,0x4b3426,0x6e503b,0x3f2b1f],front:[.86,.94],side:[.3,.46],back:[-.35,-.05],lift:.35});hair.add(curtains());
  const G=(a,y,a0,y0,sa,sy)=>exp(-(((a-a0)/sa)**2)-(((y-y0)/sy)**2)),G2=(a,y,a0,y0,sa,sy)=>G(a,y,a0,y0,sa,sy)+G(a,y,-a0,y0,sa,sy);
  loftQ=.8;const h=human({k:K,hair,tile:.3,
    torso:[[-.085,.001,.001],[-.09,.252,.222],[-.065,.264,.234],[-.045,.254,.222],[0,.23,.185],[.09,.226,.166],[.18,.262,.178],[.27,.318,.2,.004],[.35,.36,.216,.008],[.42,.372,.212,.004],[.48,.35,.186,-.004],[.53,.26,.156,-.014],[.565,.18,.138,-.01],[.578,.15,.13,-.004]],
    fold:(t,a,y)=>.17*G2(a,y,.46,.375,.4,.08)-.07*G(a,y,0,.37,.1,.1)-.05*G2(a,y,.35,.285,.4,.02)+.035*(G2(a,y,.2,.2,.14,.03)+G2(a,y,.2,.12,.14,.03)+G2(a,y,.2,.04,.14,.03))-.03*G(a,y,0,.1,.05,.14)+.09*G2(a,y,2.3,.36,.5,.12)-.06*G(a,y,PI,.3,.2,.2)-.06*G(a,y,-PI,.3,.2,.2)+.012*sin(a*7+y*40),
    top:shirt,sleeve,trim,pants:mat(0x26282e,{roughness:.9}),
    pelvis:[[-.19,.001,.001],[-.18,.12,.11],[-.12,.205,.17],[-.07,.205,.165],[-.04,.18,.14],[-.03,.001,.001]],
    neck:[[.46,.2,.13,-.01],[.54,.168,.128,-.014],[.58,.132,.118,-.014],[.62,.108,.106,-.012],[.68,.098,.098,-.008],[.75,.09,.092,-.002],[.8,.08,.084,.004]],collar:[.578,.152,.002,.94],headY:.665,headS:.152,
    arm:[[.07,.001,.001],[.06,.07,.075],[.02,.125,.135],[-.06,.138,.148],[-.14,.134,.142,.014],[-.2,.118,.124,.012],[-.265,.092,.096],[-.32,.102,.104],[-.38,.1,.102],[-.45,.076,.078],[-.52,.056,.06],[-.548,.05,.054],[-.552,.03,.03]],
    leg:[[.0,.001,.001],[-.02,.065,.08],[-.08,.1,.118],[-.16,.138,.15],[-.24,.143,.157],[-.36,.114,.124],[-.45,.1,.108],[-.58,.108,.12,-.012],[-.72,.09,.1,-.006],[-.82,.082,.092],[-.862,.086,.097],[-.866,.06,.07]],
    shX:.358,shY:.465,legX:.122,armOut:.36,shoe:0x1b1b1d,sole:0x3a332d});loftQ=1;
  for(const [k,q] of [['aL',1],['aR',-1]]){h.J[k].h.geometry=fist(q);h.J[k].h.scale.setScalar(1.3);const c=mesh(new T.TorusGeometry(.055,.017,8,20),trim,0,-.25,0,h.J[k].b);c.rotation.x=PI/2}for(const k of ['lL','lR'])h.J[k].f.scale.set(1.35,1.2,1.2);
  // броня: 20 плит на кістках тіла; відпадають по черзі
  const pl=[],add=(par,x,y,z,sx,sy,sz,r=[0,0,0])=>{const m=mesh(plate(sx,sy,sz,pl.length+1),wm,x,y,z,par);m.rotation.set(...r);m.visible=false;pl.push(m)},J=h.J;
  for(const s of [1,-1]){const a=s>0?J.aL:J.aR,l=s>0?J.lL:J.lR;
    add(h.spine,s*.17,.38,.2,.165,.13,.06,[-.1,s*.35,0]);add(a.a,s*.03,.03,0,.17,.13,.18);add(a.a,s*.04,-.15,.02,.13,.1,.15);add(a.b,0,-.1,0,.125,.12,.125);add(l.a,0,-.2,.07,.14,.17,.12);add(l.b,0,-.16,.05,.115,.17,.1);add(h.spine,s*.19,.36,-.19,.17,.17,.06,[0,-s*.3,0]);add(h.spine,s*.11,.16,.17,.11,.09,.05,[0,s*.2,0]);add(h.neck,s*.115,.19,-.02,.045,.12,.1)}
  add(h.spine,0,.03,.17,.15,.08,.05);add(h.neck,0,.275,-.02,.115,.06,.12);
  const order=pl.map((_,i)=>i).sort((a,b)=>sin(a*12.9)-sin(b*12.9));
  h.root.scale.setScalar(BOSS.scale);squash(h);h.root.scale.setScalar(BOSS.scale);
  scene.add(h.root);const hs=hose();hs.scale.setScalar(1.5);hs.visible=false;hs.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(hs);const js=stream();scene.add(js);const lump=new T.Mesh(lumpGeo,lumpMat);lump.castShadow=true;lump.visible=false;scene.add(lump);
  return {...h,pl,order,hose:hs,js,lump}}})();
let SB=null;function getBoss(){if(SB)return SB;const body=makeBoss();const BS=SB={boss:true,i:0,body,pos:body.root.position,hp:0,max:BOSS.hp,ry:0,st:'chase',t:0,stun:0,hit:0,step:0,speed:0,side:1,db:0,target:null,think:0,stars:makeStars(),debuff:makeDebuff(),slowM:makeSlow(),slow:1,buf:new Smooth(),pt:0,pst:'',shown:-1};BS.debuff.geometry=BS.debuff.geometry.clone().scale(1.9,1.9,1);BS.slowM.geometry=BS.slowM.geometry.clone().scale(1.7,1.7,1);BS.stars.scale.setScalar(1.6);mkTag(BS);return BS}
function hideBoss(){hideDog();hideLady();hideKal();if(!SB)return;hideEnemy(SB);SB.body.hose.visible=SB.body.js.visible=SB.body.lump.visible=false;for(const s of bFx)scene.remove(s.o);bFx.length=bShots.length=0}
// ставимо боса останнім у списку ворогів
function placeBoss(pn){hideBoss();if(S.bossDone||!inTown()||S.map=='square')return;if(S.map=='village')return placeDog(pn);if(S.map=='campus')return placeKal(pn);const b=BS=getBoss(),H=bossHp(pn);Object.assign(b,{i:ES.length,hp:H,max:H,home:{...BOSS.home},g:99,aw:false,back:false,st:'chase',t:0,stun:0,hit:0,speed:0,db:0,gone:0,wasGone:false,target:null,think:0,ry:0,bar:0,ph:0,tC:1.5,hC:0,imm:0,lost:0,combo:0,shown:-1,pt:0});b.pos.set(b.home.x,0,b.home.z);b.buf.clear();ES.push(b);if(!S.bossMet){b.st='up';b.gone=1}}

/* ============ РОЗУМ (лише в головного) ============ */
const inYard=p=>p.x>BOSS.yard.x0-3&&p.x<BOSS.yard.x1+3&&p.z<BOSS.yard.z1+.8,bossPrey=()=>all().filter(p=>ground(p)&&inYard(p.pos));
// шкода босові: спершу броня. З-за меж двору його не дістати
function hurtBoss(e,d,big,by){if(e.dog)return hurtDog(e,d,big,by);if(e.lady)return hurtLady(e,d,big,by);if(e.kal)return hurtKal(e,d,big,by);if(!bossPrey().length)return;d=round2(d*(1+e.db));const a=min(e.bar||0,d);e.bar=round2((e.bar||0)-a);e.hp=max(0,round2(e.hp-(d-a)));emit({t:'hit',i:e.i,d,a,b:e.bar,big:!!big,by});
  if(e.hp<=0){e.st='dead';e.t=0;e.stun=0;e.bar=0;bShots.length=0;emit({t:'bdead'})}}
function stunBoss(e,s){if(e.dog)return stunDog(e,s);if(e.lady)return stunLady(e,s);if(e.kal)return stunKal(e,s);if(e.hp<=0||S.time<e.imm||e.st=='armor'||e.st=='land')return;e.stun=max(e.stun,s*BOSS.stun);e.imm=S.time+BOSS.stunCd;if(e.st=='juice'||e.st=='juiceup')e.hC=rr(BOSS.juice.cd);e.st='chase';e.t=0}
function bossBrain(e,dt){if(e.dog)return dogBrain(e,dt);if(e.lady)return ladyBrain(e,dt);if(e.kal)return kalBrain(e,dt);const B=BOSS,Y=B.yard,go=(s)=>{e.st=s;e.t=0;e.done=false};if(e.hp<=0||S.mode!='play')return;
  if(e.st=='up'){e.t=allArrived()?e.t+dt:0;if(e.t>B.drop.wait){go('drop');e.aw=true;emit({t:'bdrop'})}return}
  if(e.st=='drop'){e.t+=dt;if(e.t>=B.drop.crouch+B.drop.fly){go('land');e.gone=0;e.lost=0;e.tC=1.5;e.pos.set(e.home.x,0,e.home.z);emit({t:'bland'})}return}
  const L=bossPrey();
  if(!e.aw){const q=d2(e.home,e.pos);e.speed=lerp(e.speed,q>.6?2.6:0,FLT(dt,6));if(q>.6)e.ry+=angD(atan2(e.home.x-e.pos.x,e.home.z-e.pos.z),e.ry)*FLT(dt,5);else e.ry+=angD(0,e.ry)*FLT(dt,3);e.back=q>.6;e.pos.x+=sin(e.ry)*e.speed*dt;e.pos.z+=cos(e.ry)*e.speed*dt;
    if(L.length){e.aw=true;e.back=false;e.lost=0;e.tC=1.5;go('rest');emit({t:'bwake'})}return}
  if(!L.length){if((e.lost+=dt)>5){Object.assign(e,{aw:false,hp:e.max,bar:0,ph:0,stun:0});go('chase')}e.speed=lerp(e.speed,0,FLT(dt,8));return}e.lost=0;
  if(e.stun>0){e.stun=max(0,e.stun-dt);e.speed=lerp(e.speed,0,FLT(dt,10));e.t=0;return}
  const sdt=dt*e.slow;e.t+=sdt;e.think-=dt;e.tC-=sdt;if(e.st!='juice'&&e.st!='juiceup')e.hC-=sdt;
  let g=PLS.get(e.target);if(!g||!L.includes(g)||e.think<=0&&e.st=='chase'){e.think=2.2;g=[...L].sort((a,b)=>d2(a.pos,e.pos)-d2(b.pos,e.pos)+(Math.random()-.5)*5)[0];e.target=g.id}
  const d=gap(e,g.pos),a=atan2(g.pos.x-e.pos.x,g.pos.z-e.pos.z);let want=0,tr=7;
  if(!e.ph&&e.hp<e.max*B.armorAt&&e.st!='armor'&&e.st!='strike'){go('armor');emit({t:'barm'})}
  if(e.st=='chase'){if(e.ph&&e.hC<=0&&d<B.juice.range-1.5)go('juiceup');else if(d<B.punch.reach-.55){e.combo=0;e.side*=-1;go('windup')}else if(e.tC<=0&&d>2.6)go('aim');else want=B.speed}
  else if(e.st=='windup'){if(e.t>(e.combo?B.punch.up2:B.punch.up))go('strike')}
  else if(e.st=='strike'){tr=2;if(e.t>.1&&!e.done){e.done=true;for(const p of L)if(gap(e,p.pos)<B.punch.reach&&abs(angD(atan2(p.pos.x-e.pos.x,p.pos.z-e.pos.z),e.ry))<B.punch.arc)hurtPL(p,B.punch.dmg)}
    if(e.t>.34){if(!e.combo&&gap(e,g.pos)<B.punch.reach+.6){e.combo=1;e.side*=-1;go('windup')}else go('rest')}}
  else if(e.st=='aim'){if(e.t>B.lump.up){go('throw');e.tC=rr(B.lump.cd);throwLump(e,g)}}
  else if(e.st=='throw'){tr=2;if(e.t>.45)go('chase')}
  else if(e.st=='armor'){tr=2;if(e.t>B.armor.time*.65&&!e.done){e.done=true;e.ph=1;e.bar=B.armor.hp;e.hC=1.2;emit({t:'bbar',v:e.bar})}if(e.t>B.armor.time)go('chase')}
  else if(e.st=='juiceup'){tr=3.2;if(e.t>B.juice.up){go('juice');e.jt=B.juice.tick*.4}}
  else if(e.st=='juice'){tr=0;const m=B.juice.turn*dt;e.ry+=clamp(angD(a,e.ry),-m,m);if((e.jt-=sdt)<=0){e.jt+=B.juice.tick;for(const p of L)if(juiceHits(e,p)&&!(dodging(p)&&(dodged(p),true))){emit({t:'wet',id:p.id});hurtPL(p,B.juice.dps*B.juice.tick)}}if(e.t>B.juice.time){e.hC=rr(B.juice.cd);go('rest')}}
  else if(e.st=='land'){tr=e.t>.9?4:0;if(e.t>1.5)go('chase')}
  else if(e.st=='rest'){if(e.t>B.punch.rest)go('chase')}
  if(tr)e.ry+=angD(a,e.ry)*FLT(dt,tr);
  e.speed=lerp(e.speed,want,FLT(dt,9));
  // обходить бетонні блоки
  if(e.dvT>0)e.dvT-=dt;const dir=e.ry+(e.dvT>0?e.dv:0),ox=e.pos.x,oz=e.pos.z;e.pos.x+=sin(dir)*e.speed*dt;e.pos.z+=cos(dir)*e.speed*dt;pushOut(e.pos,.95);e.pos.x=clamp(e.pos.x,Y.x0,Y.x1);e.pos.z=clamp(e.pos.z,Y.z0,Y.z1);
  if(want){e.stk=hypot(e.pos.x-ox,e.pos.z-oz)<e.speed*dt*.5?(e.stk||0)+dt:max(0,(e.stk||0)-dt);if(e.stk>.25&&!(e.dvT>0)){e.dv=(e.dv>0?-1:1)*1.3;e.dvT=.9;e.stk=0}}}
function juiceHits(e,p){const J=BOSS.juice,q=d2(e.pos,p.pos),x=angD(atan2(p.pos.x-e.pos.x,p.pos.z-e.pos.z),e.ry);return ground(p)&&p.pos.y<1.6&&q<J.range&&abs(x)<1.2&&q*abs(sin(x))<J.wide+(p.id===P.id?0:.15)&&rayHit(e.pos.x,e.pos.z,p.pos.x,p.pos.z,1.2)>=1}
function throwLump(e,g){const L=BOSS.lump,f=e.ry,o=new T.Vector3(e.pos.x+sin(f)*.9-cos(f)*.6,3.1,e.pos.z+cos(f)*.9+sin(f)*.6),dx=g.pos.x-o.x,dz=g.pos.z-o.z,T_=max(.28,hypot(dx,dz)/L.speed),v=new T.Vector3(dx/T_,(.95-o.y+.5*L.g*T_*T_)/T_,dz/T_);bShots.push({p:o.clone(),v:v.clone(),t:0});emit({t:'bshot',o:vec(o),v:vec(v)})}
function bossShots(dt){if(S.map=='village')return dogShots(dt);if(S.map=='square')return ladyShots(dt);if(S.map=='campus')return BS?.kal&&kalShots(dt);const L=BOSS.lump;for(let i=bShots.length;i--;){const s=bShots[i],n=max(1,Math.ceil(s.v.length()*dt/.25));s.t+=dt;let hit=null;for(let j=0;j<n&&!hit;j++){s.v.y-=L.g*dt/n;s.p.addScaledVector(s.v,dt/n);hit=all().find(p=>ground(p)&&d2(p.pos,s.p)<L.r&&s.p.y<p.pos.y+1.9&&s.p.y>p.pos.y)||(s.p.y<.15||s.t>4||s.t>.12&&solidAt(s.p))}
    if(!hit)continue;bShots.splice(i,1);emit({t:'bpop',o:vec(s.p)});if(hit.pos)hurtPL(hit,L.dmg)}}

/* ============ ПОДІЇ ============ */
const bossV=()=>P&&BS?clamp(1.35-d2(P.pos,BS.pos)/26,.25,1.2):.5,bossAt=y=>({x:BS.pos.x,y:y+BS.pos.y,z:BS.pos.z});
function bossEvent(m){if(m.t=='lin'||BS?.lady)return ladyEvent(m);if(BS?.dog)return dogEvent(m);if(BS?.kal)return kalEvent(m);const p=PLS.get(m.id),e=BS;if(!e)return;const v=bossV();switch(m.t){
  case 'bdrop':S.bossMet=true;keepSave();e.st='drop';e.aw=true;e.gone=1;noise(1.6,160,1.1);tone(52,44,2,'sawtooth',.35);tone(420,120,1.3,'sine',.22,BOSS.drop.crouch);S.shake=max(S.shake,.2);break;
  case 'bland':e.st='land';e.gone=0;e.pos.set(e.home?.x??BOSS.home.x,0,e.home?.z??BOSS.home.z);ui.banner(BOSS.name,3);S.shake=max(S.shake,.95);tone(70,26,.9,'sine',1.2);tone(98,46,1.4,'sawtooth',.35,.1);noise(.7,240,1.5);wave(e.pos,0xe9dfcb,8);wave(e.pos,0xb7a98c,4.5);for(let i=0;i<10;i++){const a=i/10*2*PI;burst({x:e.pos.x+sin(a)*1.6,y:0,z:e.pos.z+cos(a)*1.6},.25,i%2?0xa99c80:0x8a7f68,7,4.6,1.7)}break;
  case 'bwake':ui.banner(BOSS.name,2.6);tone(98,46,1.6,'sawtooth',.4);tone(147,70,1.4,'square',.2,.1);noise(.8,300,.9);S.shake=max(S.shake,.35);break;
  case 'bshot':{const o=new T.Mesh(lumpGeo,lumpMat);o.castShadow=true;o.position.set(...m.o);scene.add(o);bFx.push({o,v:new T.Vector3(...m.v),t:0});noise(.22,700,v);tone(210,90,.2,'triangle',.5*v);break}
  case 'bpop':{const s=bFx.shift();if(s)scene.remove(s.o);const q={x:m.o[0],y:0,z:m.o[2]};burst(q,max(.15,m.o[1]),0xf1f3f2,20,4,1.7);noise(.16,480,1.1*v);tone(170,60,.16,'square',.3*v);break}
  case 'barm':tone(70,260,1.1,'sawtooth',.35*v);noise(1,420,.8*v);break;
  case 'bbar':e.bar=m.v;for(const y of [.8,1.7,2.6])burst(bossAt(0),y,0xf1f3f2,16,4.4,1.9);wave(e.pos,0xf1f3f2,4.5);tone(120,40,.6,'sine',v);noise(.3,900,1.2*v);S.shake=max(S.shake,.4*v);if(P&&inYard(P.pos))ui.toast('Силіконова броня: '+m.v);break;
  case 'wet':if(p){p.wet=BOSS.juice.slowT;burst(p.pos,1.1,0xf7c531,9,2.6,.8);if(p===P)noise(.25,1500,.8)}break;
  case 'bdead':e.st='dead';e.hp=0;e.bar=0;S.bossDone=true;keepSave();ui.banner('Боса переможено',4);for(const y of [.6,1.4,2.2,3])burst(bossAt(0),y,0xffcf5a,20,5,1.6);wave(e.pos,0xffcf5a,8);[262,330,392,523].forEach((f,i)=>tone(f,f,.7,'triangle',.45,i*.16));tone(90,30,1.6,'sine',.8);S.shake=max(S.shake,.6)}}
function bossHit(e,m){if(e.dog)return dogHit(e,m);if(e.lady)return ladyHit(e,m);if(e.kal)return kalHit(e,m);e.hit=.18;if(m.b!=null)e.bar=m.b;const c=m.a>=m.d?'#dfe8ee':m.big?'#ffb347':'#fff6ea';floatNum(bossAt(1.1+Math.random()*.7),'−'+num(m.d),c);burst(bossAt(0),1.9,m.a?0xf1f3f2:m.big?0xff8f1f:0xfff6ea,m.big?20:10,m.big?5.5:4.2,m.a?1.3:1);
  if(m.a&&!m.b){burst(bossAt(0),2,0xf1f3f2,34,6,2);noise(.4,1300,1.4);tone(700,80,.45,'square',.35);S.shake=max(S.shake,.35);ui.toast('Броню розбито')}
  tone(m.a?680:m.big?240:360,m.a?300:90,.14,'square',.32);noise(.1,m.a?2300:900,.9);if(m.big&&P&&m.by===P.id)S.shake=max(S.shake,.22)}

/* ============ ВИГЛЯД ============ */
// стрибок із даху будинку в центр двору
function dropPos(e,t){const D=BOSS.drop,u=clamp((t-D.crouch)/D.fly);e.ry=0;e.pos.set(BOSS.home.x,D.y*(1-u*u)+10*u*(1-u),lerp(D.z,BOSS.home.z,u))}
const jA=new T.Vector3(),jB=new T.Vector3(),jQ=new T.Vector3(),jN=new T.Vector3(),hP=new T.Vector3();
function bossPose(e,dt){if(e.dog)return dogPose(e,dt);if(e.lady)return ladyPose(e,dt);if(e.kal)return kalPose(e,dt);const b=e.body,on=e.hp>0,s=e.side,play=S.mode=='play';b.root.visible=true;e.tag.style.display='none';lodAt(b,e.pos,.7);
  if(e.pst!==e.st){e.pst=e.st;e.pt=0;if(play&&on){const v=bossV();if(e.st=='windup')tone(120,180,.3,'triangle',.3*v);if(e.st=='strike')noise(.16,900,v);if(e.st=='juiceup'){tone(140,520,.85,'sawtooth',.28*v);noise(.8,1100,.4*v)}if(e.st=='aim')noise(.3,500,.5*v)}}
  e.pt+=dt;e.hit-=dt;const t=e.pt,dr=e.st=='drop',vis=e.st=='up'?0:dr?2:seen(e.pos); // up — ще не зістрибнув
  if(dr)dropPos(e,t);else e.pos.y=0;
  if(!vis){b.root.visible=e.stars.visible=e.debuff.visible=e.slowM.visible=b.hose.visible=b.js.visible=b.lump.visible=false;return}castBody(b,vis>1);
  const br=sin(S.time*1.6),guard={aL:[-.5,0,.42],aR:[-.5,0,-.42],eL:[-1.35,0,0],eR:[-1.35,0,0]};let x={aL:[.08,0,.4+.02*br],aR:[.08,0,-.4-.02*br],eL:[-.4,0,0],eR:[-.4,0,0],sp:[.03+.015*br,0,0]},k=11,amt=clamp(e.speed/3),turn=0;
  if(!on){k=4;amt=0;x={bd:[-1.5,0,0],by:[0,-.72,0],aL:[.1,0,1.35],aR:[.1,0,-1.1],lL:[-.1,0,.3],lR:[.05,0,-.25],kL:[.35,0,0],hd:[.15,.4,0]}}
  else if(e.stun>0){k=8;x={sp:[.35+.05*sin(S.time*5),0,.14*sin(S.time*3.2)],hd:[.3,.2*sin(S.time*4),.2*sin(S.time*3)],aL:[.1,0,.3],aR:[.1,0,-.3],kL:[.4,0,0],kR:[.4,0,0],lL:[-.25,0,.12],lR:[-.25,0,-.12],by:[0,-.05,0]}}
  else if(S.duel){if(S.duel.e===e){const m=auraMove(dBeat(S.duel),3);k=24;x=m.x;turn=m.turn}else x=watching();amt=0}
  else if(dr){const D=BOSS.drop,q=t-D.crouch;k=14;x=q<0?{sp:[.55,0,0],hd:[-.35,0,0],aL:[.6,0,.5],aR:[.6,0,-.5],eL:[-.5,0,0],eR:[-.5,0,0],by:[0,-.28,0],lL:[-1.15,0,.2],lR:[-1.15,0,-.2],kL:[1.75,0,0],kR:[1.75,0,0]}
    :q<D.fly*.72?{sp:[.12,0,0],hd:[.25,0,0],aL:[-.6,0,1.5],aR:[-.6,0,-1.5],eL:[-.7,0,0],eR:[-.7,0,0],lL:[-.75,0,.2],lR:[-.1,0,-.2],kL:[1.2,0,0],kR:[.7,0,0]}:{sp:[.3,0,0],hd:[.2,0,0],aL:[-2.6,0,.35],aR:[-2.6,0,-.35],eL:[-.5,0,0],eR:[-.5,0,0],lL:[-.5,0,.2],lR:[-.5,0,-.2],kL:[.7,0,0],kR:[.7,0,0]}}
  else if(e.st=='land'){k=t<.12?40:t<.75?16:5;x=t<.75?{sp:[.75,0,0],hd:[-.5,0,0],aL:[-.95,0,.35],aR:[-.95,0,-.35],eL:[-.2,0,0],eR:[-.2,0,0],by:[0,-.36,0],lL:[-1.35,0,.3],lR:[-1.35,0,-.3],kL:[2,0,0],kR:[2,0,0]}:{sp:[-.2,0,0],hd:[-.25,0,0],aL:[-.35,0,1.15],aR:[-.35,0,-1.15],eL:[-1.3,0,0],eR:[-1.3,0,0]}}
  else if(!e.aw)x={...x,aL:[-.62,0,-.12],aR:[-.62,0,.12],eL:[-1.75,0,-.35],eR:[-1.7,0,.35],hd:[.06,.3*sin(S.time*.5),0]}; // чекає, склавши руки
  else if(e.st=='windup'){k=12;x={...guard,[s>0?'aR':'aL']:[.75,0,-s*.75],[s>0?'eR':'eL']:[-1.75,0,0],sp:[-.12,-s*.75,0],hd:[0,s*.5,0],by:[0,-.05,0],kL:[.25,0,0],kR:[.25,0,0]}}
  else if(e.st=='strike'){k=32;x={...guard,[s>0?'aR':'aL']:[-1.42,0,s*.18],[s>0?'eR':'eL']:[-.06,0,0],sp:[.24,s*.6,0],hd:[-.1,-s*.45,0]}}
  else if(e.st=='aim'){k=10;x={...guard,aR:[-2.75,0,-.4],eR:[-1.2,0,0],aL:[-1.2,0,.3],eL:[-.4,0,0],sp:[-.22,-.4,0],hd:[.12,.3,0]}}
  else if(e.st=='throw'){k=26;x={...guard,aR:[-.85,0,.1],eR:[-.15,0,0],aL:[.3,0,.4],sp:[.36,.45,0],hd:[-.15,-.25,0]}}
  else if(e.st=='armor'){k=9;const q=t<BOSS.armor.time*.6;x=q?{aL:[-1.35,0,-.55],aR:[-1.35,0,.55],eL:[-2,0,0],eR:[-2,0,0],sp:[.5+.03*sin(S.time*50),0,0],hd:[.4,0,0],by:[0,-.12,0],lL:[-.45,0,.15],lR:[-.45,0,-.15],kL:[.8,0,0],kR:[.8,0,0]}:{aL:[-.5,0,1.35],aR:[-.5,0,-1.35],eL:[-1.1,0,0],eR:[-1.1,0,0],sp:[-.28,0,0],hd:[-.35,0,0]}}
  else if(e.st=='juiceup'||e.st=='juice'){k=11;const j=e.st=='juice'?.02*sin(S.time*47):0;x={aR:[-1.05+j,0,.1],eR:[-.85,0,.1],aL:[-1.45+j,0,-.5],eL:[-.35,0,-.2],sp:[e.st=='juice'?.12:-.06,0,0],hd:[-.02,0,0],lL:[-.32,0,.1],kL:[.35,0,0],lR:[.25,0,-.12],kR:[.15,0,0]}}
  else x={...x,...guard};
  if(on&&e.hit>0&&e.st!='juice'&&e.st!='strike')x.sp=[(x.sp?.[0]||0)-.12,(x.sp?.[1]||0)+.1,0];
  e.step+=e.speed*dt*1.45;b.set(gait(b,{},play?amt:0,e.step,x),FLT(dt,k));b.root.rotation.y=e.ry+turn;
  // броня: що менше лишилось, то менше плит
  const n=on&&e.bar>0?Math.ceil(e.bar/BOSS.armor.hp*b.pl.length):0;if(n!==e.shown){e.shown=n;b.order.forEach((q,i)=>{b.pl[q].visible=i<n})}
  b.lump.visible=on&&play&&e.st=='aim'&&!(e.stun>0);if(b.lump.visible){b.root.updateMatrixWorld(true);b.J.aR.h.localToWorld(b.lump.position.set(0,-.24,0));b.lump.scale.setScalar(min(1,.3+t*2))}
  // шланг у руках після броні
  const hs=b.hose,use=e.st=='juiceup'||e.st=='juice';hs.visible=on&&(use||e.ph||e.bar>0)&&e.st!='armor'&&!S.duel;if(hs.visible){b.root.updateMatrixWorld(true);b.J.aR.h.localToWorld(hP.set(0,-.09,.02));hs.position.copy(hP);hs.rotation.set(0,0,0);hs.rotation.order='YXZ';hs.rotation.y=e.ry;hs.rotation.x=lerp(hs.userData.x??.3,use?.06:.3,FLT(dt,9));hs.userData.x=hs.rotation.x}
  juiceFx(e,dt,on&&play&&e.st=='juice'&&hs.visible&&!(e.stun>0),t);
  const up=on&&play;e.stars.visible=e.stun>0&&on;e.stars.position.set(e.pos.x,3.75,e.pos.z);e.stars.rotation.y=S.time*3.5;e.debuff.visible=e.db>0&&up;e.debuff.position.set(e.pos.x,.03,e.pos.z);e.slowM.visible=e.slow<1&&up;e.slowM.position.set(e.pos.x,.028,e.pos.z)}
// струмінь: дуга від ствола до землі або перешкоди
function juiceFx(e,dt,on,t){const m=e.body.js;m.visible=on;if(!on)return;const J=BOSS.juice;e.body.hose.updateMatrixWorld(true);e.body.hose.nz.getWorldPosition(jA);const c=cos(e.ry),q=sin(e.ry),R=J.range*rayHit(e.pos.x,e.pos.z,e.pos.x+q*J.range,e.pos.z+c*J.range,1.2),grow=clamp(t/.28),L=max(.5,R-1)*grow,p=m.geometry.attributes.position,nr=m.geometry.attributes.normal;
  const ex=e.pos.x+q*(L+1)-jA.x,ez=e.pos.z+c*(L+1)-jA.z,at=(u,o)=>{const w=.05*u*sin(S.time*23-u*11);return o.set(jA.x+ex*u+c*w,max(.06,jA.y*(1-(u*L/(J.range-1))**1.3)),jA.z+ez*u-q*w)}; // від ствола до груді, далі в землю
  for(let j=0,k=0;j<=JN;j++){const u=j/JN;at(u,jQ);const r=(.055+.08*u)*(1+.22*sin(S.time*31-u*38));for(let i=0;i<=JR;i++,k++){const a=i/JR*2*PI,ca=cos(a),sa=sin(a);jN.set(c*ca,sa,-q*ca);p.setXYZ(k,jQ.x+jN.x*r,jQ.y+jN.y*r,jQ.z+jN.z*r);nr.setXYZ(k,jN.x,jN.y,jN.z)}}p.needsUpdate=nr.needsUpdate=true;
  if((e.sp_=(e.sp_||0)-dt)<=0){e.sp_=.05;at(1,jB);burst({x:jB.x,y:0,z:jB.z},jB.y+.05,0xf7c531,4,2.8,.8);if((e.sn=(e.sn||0)+1)%3==0)noise(.17,1900,.45*bossV())}}
/* ============ БІЛА СТІНА НА ВХОДІ ============
   З'являється, щойно бос уперше зістрибнув, і стоїть, поки його не переможено. Ззовні крізь неї проходять на F, назад виходу немає. */
const FOGS={town:{x0:189.4,x1:204.6,z:49.2,h:8,near:2.4,to:46.9,len:5.4,hw:8},village:{x0:67.9,x1:72.1,z:-97.98,d:.12,h:6.4,near:2.4,to:-99.9,len:2.6,hw:2.3},
  campus:{x0:37.9,x1:44.6,z:237.4,h:7,near:2.4,to:239,len:4,hw:4.2,dir:1,y:CP.low[1]}},FOG={speed:2,o:0},fogF=()=>FOGS[S.map]||FOGS.town,fogG=()=>({town:townG,village:villageG,campus:campusG})[S.map]; // dir: 1 — заходять на південь; y — висота підлоги
for(const [m,F] of Object.entries(FOGS)){F.k=0;F.w=null;F.s={x:(F.x0+F.x1)/2,z:F.z,hw:F.hw,hd:.25,c:1,s:0,h:99,jump:false};const o=[SOL,cells];SOL=LOCS[m].sol;cells=LOCS[m].cells;addSolid(F.s);[SOL,cells]=o;F.s.hw=-9;F.s.h=-1}let fogW=null,fogS=FOGS.town.s;
const fogOn=()=>S.mode=='play'&&!!FOGS[S.map]&&S.bossMet&&!S.bossDone,
  fogNear=()=>fogOn()&&canAct()&&P.act!='bike'&&P.act!='leap'&&(F=>(P.pos.z-F.z)*(F.dir?-1:1)>0&&abs(P.pos.z-F.z)<F.near&&P.pos.x>F.x0-.5&&P.pos.x<F.x1+.5)(fogF());
function enterFog(){if(!fogNear())return;P.act=null;P.next=0;P.charge=-1;P.held=P.tap=false;P.fogT=.001;noise(1.5,380,.6);tone(180,320,1.4,'sine',.2)}
// прохід крізь стіну: герой іде сам, керування повертається за нею
function fogWalk(dt){P.fogT+=dt;const F=fogF(),A=F.dir?0:PI;S.yaw+=angD(A,S.yaw)*FLT(dt,5);S.pitch=lerp(S.pitch,0,FLT(dt,4));P.ry=S.yaw;P.dir=A;P.speed=lerp(P.speed,FOG.speed,FLT(dt,8));if((F.dir?P.pos.z>=F.to:P.pos.z<=F.to)||P.fogT>4||!fogOn()||P.down)P.fogT=0}
function fogTick(dt){const F=fogF(),on=fogOn(),G=fogG(),town=S.mode=='play'&&G;for(const X of Object.values(FOGS))if(X!==F){X.k=0;X.s.hw=-9;X.s.h=-1;if(X.w)X.w.visible=false}fogS=F.s;fogW=F.w;fogS.hw=on?F.hw:-9;fogS.h=on?99:-1;F.k=clamp(F.k+(on?dt:-dt)/1.2);
  if(on&&!fogW&&G){fogW=F.w=new T.Group();fogW.position.y=F.y||0;G.add(fogW);
    const vs='varying vec3 w;varying float d;uniform float H;void main(){vec4 p=modelMatrix*vec4(position,1.);w=vec3(p.x,position.y+H*.5,p.z);p=viewMatrix*p;d=-p.z;gl_Position=projectionMatrix*p;}',
      fs='varying vec3 w;varying float d;uniform float t,k,s,H,Z0,L;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}'
        +'void main(){float q,f;if(s<3.5){vec2 p=vec2(w.x*.62+s*7.,w.y*.26-t*(.22+.07*s));p.x+=.5*n(vec2(w.y*.5,t*.25+s));q=n(p)*.5+n(p*2.7+t*.05)*.32+n(p*6.3)*.18;float y=w.y/H;f=smoothstep(.08,.42,q+.12)*(1.-smoothstep(.62,.99,y+(q-.5)*.5))*smoothstep(.05,.8,d);}'
        +'else{q=n(w.xz*vec2(.7,1.1)+vec2(t*.1,t*.16))*.6+n(w.xz*2.1-t*.12)*.4;f=.85*smoothstep(0.,1.,1.-abs(w.z-Z0)/L-q*.55);}gl_FragColor=vec4(mix(vec3(.77,.81,.86),vec3(1.),smoothstep(.22,.66,q)),f*k*.93);}';
    [F.z-(F.d||.25),F.z,F.z+(F.d||.25),0].forEach((z,i)=>{const w=F.x1-F.x0,g=z?new T.PlaneGeometry(w,F.h):new T.PlaneGeometry(w,F.len).rotateX(-PI/2),m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:{value:0},k:{value:0},s:{value:i+1},H:{value:F.h},Z0:{value:F.z},L:{value:F.len*.48}},vertexShader:vs,fragmentShader:fs}));m.position.set((F.x0+F.x1)/2,z?F.h/2:.13,z||F.z);m.renderOrder=z?6:5;fogW.add(m)})}
  if(fogW){fogW.visible=F.k>0;for(const m of fogW.children){m.material.uniforms.t.value=S.time;m.material.uniforms.k.value=F.k}}
  // усередині стіни екран біліє
  const c=cam.position,o=town&&P.fogT>0?clamp(1.35-abs(c.z-F.z)*1.1)*.96*F.k:0;if(abs(o-FOG.o)>.004||!o&&FOG.o){FOG.o=o;$('fog').style.opacity=o.toFixed(3)}
  // поки бос летить, погляд сам повертається до нього
  if(town&&BS&&BS.st=='drop'&&canAct()&&ES.includes(BS)){const d=d2(BS.pos,P.pos),v=FLT(dt,5);if(d>1)S.yaw+=angD(atan2(BS.pos.x-P.pos.x,BS.pos.z-P.pos.z),S.yaw)*v;S.pitch=lerp(S.pitch,clamp(atan2(S.eye-BS.pos.y-1.6,max(d,1)),-1.2,.5),v)}}
// перша зустріч: чекаємо, доки у двір зайдуть усі
const arrived=()=>S.map=='campus'?all().filter(p=>!p.fl&&inArena4(p.pos)).length:S.map=='village'?all().filter(p=>!p.fl&&inCourt(p.pos)).length:all().filter(p=>!p.fl&&p.pos.z<46.6&&p.pos.x>BOSS.yard.x0-3&&p.pos.x<BOSS.yard.x1+3).length,allArrived=()=>arrived()==PLS.size&&all().some(ground);
const bossWait=()=>!!FOGS[S.map]&&!S.bossMet&&!S.bossDone&&PLS.size>1&&(S.map=='campus'?inArena4(P.pos):S.map=='village'?inCourt(P.pos):inYard(P.pos))&&!allArrived();
function bossFxTick(dt){fogTick(dt);dogFxTick(dt);ladyFxTick(dt);kalFxTick(dt);for(let i=bFx.length;i--;){const s=bFx[i];s.t+=dt;s.v.y-=BOSS.lump.g*dt;s.o.position.addScaledVector(s.v,dt);s.o.rotation.x+=dt*7;s.o.rotation.z+=dt*4;if(s.o.position.y<-1||s.t>4){scene.remove(s.o);bFx.splice(i,1)}}}
