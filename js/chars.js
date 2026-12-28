/* ============ РЕЄСТР ПЕРСОНАЖІВ ============
   Щоб додати персонажа: скопіюй файл із js/chars/, зміни id, вигляд і числа
   та підключи новий файл в index.html. Меню, кооператив і кнопки підхоплять його самі.

   Готові типи скілів (нові додаються в js/game.js: skillTick — результат, actTick — рух, pose і handsTick — анімація):
     leap   стрибок на ворога (dmg, stun, range, radius)
     rap    ворог отримує більше урону (bonus, time)
     fists  на time секунд звичайна атака стає ударами кулаків по всіх ворогах перед тобою (dmg, rate — пауза між ударами, reach, arc)
     shield щит собі й усім союзникам (shield, time)
   attack.style:'throw' — кидок рукою; без нього — постріл пальцями з шайби. charged можна не вказувати. */
const CHARS=[],addChar=c=>CHARS.push(c),charById=id=>CHARS.find(c=>c.id===id)||CHARS[0];

// тіла з уже зіграних матчів використовуються повторно, щоб не будувати їх знову
const bodyPool={};
function getBody(ch){let b=bodyPool[ch.id]?.pop();if(!b){b=ch.body();b.root.scale.setScalar(ch.scale);b.chId=ch.id}ghost(b,false);b.root.visible=true;scene.add(b.root);return b}
function freeBody(b){scene.remove(b.root);(bodyPool[b.chId]??=[]).push(b)}
// у грі власне тіло невидиме, але його тінь лишається
const GHOST=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false});
function ghost(b,on){if(b.ghosted===on)return;b.ghosted=on;b.root.traverse(o=>{if(o.isMesh){o.userData.mat??=o.material;o.material=on?GHOST:o.userData.mat}})}

/* --- предмети, які кидають --- */
const toastTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#f3e3c4';g.fillRect(0,0,w,h);const q=g.createRadialGradient(140,120,10,128,128,120);q.addColorStop(0,'#c98d47');q.addColorStop(.55,'#dfb273cc');q.addColorStop(1,'#f3e3c400');g.fillStyle=q;g.fillRect(0,0,w,h);g.strokeStyle='#a9692d55';g.lineWidth=7;for(let i=0;i<6;i++){g.beginPath();g.moveTo(50,60+i*26);g.lineTo(205,48+i*26);g.stroke()}grain(g,w,h,2600,.05)});
toastTex.wrapS=toastTex.wrapT=T.RepeatWrapping;toastTex.repeat.set(10,10);toastTex.offset.set(.5,.5);
const stewTex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#8a5238';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.fillStyle=['#b9776a','#a8604f','#c98f80','#7a4430','#d9b48a','#96573f'][i%6];g.beginPath();g.ellipse(rnd(0,w),rnd(34,h),rnd(9,32),rnd(5,14),rnd(0,3),0,7);g.fill()}for(let i=0;i<120;i++){g.strokeStyle='rgba(235,190,170,.35)';g.lineWidth=rnd(1,3);const x=rnd(0,w),y=rnd(34,h);g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-26,26),y+rnd(-8,8));g.stroke()}g.fillStyle='#e3c98d';g.fillRect(0,0,w,30);for(let i=0;i<40;i++){g.beginPath();g.ellipse(rnd(0,w),rnd(20,42),rnd(10,26),rnd(4,11),0,0,7);g.fill()}g.fillStyle='#2c2a1c';for(let i=0;i<5;i++){g.beginPath();g.ellipse(50+i*102,rnd(80,200),22,9,rnd(-1,1),0,7);g.fill()}for(let i=0;i<50;i++)g.fillRect(rnd(0,w),rnd(40,h),4,4)});
const lidMat=mat(0xd6ab3c,{metalness:.65,roughness:.32}),glassMat=mat(0xeaf4f2,{roughness:.06,transparent:true,opacity:.24});
const ITEMS={
  pouch:()=>new T.Mesh(pouchGeo,pouchMat),
  // сендвіч: два тости, помідори, салат
  sandwich(){const G=new T.Group(),s=new T.Shape(),w=.048;s.moveTo(-w*.86,-w);s.lineTo(w*.86,-w);s.quadraticCurveTo(w*.98,-w,w*.98,-w*.85);s.lineTo(w*.93,w*.45);s.bezierCurveTo(w*1.18,w*.62,w*1.05,w*1.04,w*.7,w*1.02);s.quadraticCurveTo(0,w*.93,-w*.7,w*1.02);s.bezierCurveTo(-w*1.05,w*1.04,-w*1.18,w*.62,-w*.93,w*.45);s.lineTo(-w*.98,-w*.85);s.quadraticCurveTo(-w*.98,-w,-w*.86,-w);
    const g=new T.ExtrudeGeometry(s,{depth:.009,bevelEnabled:true,bevelThickness:.002,bevelSize:.002,bevelSegments:2,curveSegments:8}),m=[new T.MeshStandardMaterial({map:toastTex,roughness:.9}),mat(0xcf9a56,{roughness:.9})];
    for(const y of [-.024,.012]){const t=mesh(g,m,0,y,0,G);t.rotation.x=-PI/2}
    const L=[];for(const [x,z] of [[-.022,.02],[.024,.018],[0,-.022]])L.push([new T.CylinderGeometry(.027,.027,.007,24),M4([x,.0035,z],[rnd(-.05,.05),0,rnd(-.05,.05)]),0xe2552c]);mesh(merge(L),new T.MeshStandardMaterial({vertexColors:true,roughness:.35}),0,0,0,G);
    const lf=new T.CylinderGeometry(.057,.057,.002,48,1),p=lf.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=hypot(x,z)/.057,a=atan2(x,z);p.setXYZ(i,x*(1+.06*sin(a*7)*r),p.getY(i)+.006*sin(a*11)*r*r,z*(1+.06*sin(a*7)*r))}lf.computeVertexNormals();mesh(lf,mat(0xa9cf62,{side:T.DoubleSide,roughness:.6}),0,-.006,0,G);return G},
  // банка тушонки; кришка — окремо, щоб її можна було відкрутити
  stew(){const G=new T.Group();mesh(new T.CylinderGeometry(.043,.043,.09,32),[new T.MeshStandardMaterial({map:stewTex,roughness:.45}),mat(0xe3c98d),mat(0x8a5238)],0,-.004,0,G);
    mesh(loft([[-.054,.001,.001],[-.054,.042,.042],[-.048,.048,.048],[.034,.048,.048],[.046,.041,.041],[.056,.04,.04]],{seg:32,rows:24}),glassMat,0,0,0,G).castShadow=false;const l=G.lid=new T.Group();l.position.y=.058;G.add(l);mesh(new T.CylinderGeometry(.044,.044,.013,32),lidMat,0,0,0,l);mesh(new T.TorusGeometry(.044,.0035,8,32),lidMat,0,-.005,0,l).rotation.x=PI/2;return G}
};
const plain=o=>{o.traverse(x=>{x.castShadow=x.receiveShadow=false;x.frustumCulled=false});return o};

/* --- руки від першої особи --- */
const VMS={};let V=null;scene.add(cam);
function useVM(ch){
  if(V)V.g.visible=false;
  if(!VMS[ch.id]){const g=new T.Group();cam.add(g);const vR=vmHand(1,g,ch.hands),vL=vmHand(-1,g,ch.hands),v={g,vR,vL,ch,left:null};
    vR.to({p:[0,0,0],r:[0,0,0],f:HF.pinch},1);v.pin=vR.pinch().clone();
    v.props=ch.props?.(vR,vL)||{};
    v.item=plain(ITEMS[ch.attack.item]());vR.G.add(v.item);
    v.item.visible=false;if(ch.attack.style=='throw'){v.item.position.set(0,-.05,-.092);v.item.rotation.set(.1,.2,.15)}
    if(ch.e.type=='shield'){v.jar=ITEMS.stew();plain(v.jar);v.jar.visible=false;g.add(v.jar)}
    g.visible=false;VMS[ch.id]=v}
  V=VMS[ch.id]}
const qv=new T.Vector3(),qe=new T.Euler(),pinAt=(x,y,z,r)=>{qv.copy(V.pin).applyEuler(qe.set(...r));return [x-qv.x,y-qv.y,z-qv.z]};
