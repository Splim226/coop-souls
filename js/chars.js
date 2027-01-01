/* ============ РЕЄСТР ПЕРСОНАЖІВ ============
   Щоб додати персонажа: скопіюй файл із js/chars/, зміни id, вигляд і числа
   та підключи новий файл в index.html. Меню, кооператив і кнопки підхоплять його самі.

   Готові типи скілів (нові додаються в js/game.js: skillTick — результат, actTick — рух, pose і handsTick — анімація):
     leap   стрибок на ворога (dmg, stun, range, radius)
     rap    ворог отримує більше урону (bonus, time)
     fists  на time секунд звичайна атака стає ударами кулаків по всіх ворогах перед тобою (dmg, rate — пауза між ударами, reach, arc)
     rolls  кидає союзнику їжу й лікує (count штук, heal за кожну, cd — після останньої)
     dance  союзник танцює time секунд: не атакує, але повністю лікується
     lick   облизує тарілку: time секунд атакує в mult разів швидше
     beer   випиває одну з count пляшок і time секунд бурмоче: вороги в radius атакують повільніше (slow), cd — після останньої
     bike   time секунд їде на пітбайку зі швидкістю speed; ворогів на шляху оглушує на stun секунд
   r — захист на правій кнопці миші (необов'язковий): block — поки тримаєш, блокує урон, доки не вичерпається запас hp; повне відновлення — rest секунд; бити не можна
   role — клас: tank, dmg або support (назви — у ROLES)
     wheel  забирає ворога поруч (він зникає назавжди) і крутить колесо: з імовірністю chance наступні hits ударів отримують +bonus, інакше урон собі з lose (range)
     rpg    ракета (або снаряд із ручної гармати: shell): вибух завдає dmg усім ворогам у radius
     ward   аура на time секунд: щосекунди +heal здоров'я собі й союзникам у radius, кожен удар по них слабший на armor
     duel   аура батл (js/duel.js): ритм-гра з ворогом; виграш — win урону йому, програш — lose собі (не вбиває)
     shield щит собі й усім союзникам (shield, time; time:0 — без обмеження в часі)
   attack.style:'throw' — кидок рукою, 'plate' — тарілка з правої руки (лівою протирає її губкою), 'sword' — ближній удар (reach, arc), 'gun' — пістолет, 'mini' — мініган (spin — розкручування); без нього — постріл пальцями з шайби. charged можна не вказувати. */
const ROLES={tank:'Танк',dmg:'Урон',support:'Сапорт'};
const CHARS=[],addChar=c=>CHARS.push(c),charById=id=>CHARS.find(c=>c.id===id)||CHARS[0];

// тіла з уже зіграних матчів використовуються повторно, щоб не будувати їх знову
const bodyPool={};
function getBody(ch){let b=bodyPool[ch.id]?.pop();if(!b){loftQ=.6;b=ch.body();loftQ=1;b.root.scale.setScalar(ch.scale);b.chId=ch.id;squash(b);lodify(b)}b.lv=0;ghost(b,false);b.root.visible=true;castBody(b,true);scene.add(b.root);return b}
function freeBody(b){scene.remove(b.root);(bodyPool[b.chId]??=[]).push(b)}
// у грі власне тіло невидиме, але його тінь лишається
const GHOST=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false});
function ghost(b,on){if(b.ghosted===on)return;b.ghosted=on;b.sq?.forEach((o,i)=>{o.visible=!on||!i});b.root.traverse(o=>{if(o.isMesh&&!o.isSquash&&o.layers.mask){o.userData.mat??=o.material;o.material=on?GHOST:o.userData.mat}})}

/* --- предмети, які кидають --- */
const toastTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#f3e3c4';g.fillRect(0,0,w,h);const q=g.createRadialGradient(140,120,10,128,128,120);q.addColorStop(0,'#c98d47');q.addColorStop(.55,'#dfb273cc');q.addColorStop(1,'#f3e3c400');g.fillStyle=q;g.fillRect(0,0,w,h);g.strokeStyle='#a9692d55';g.lineWidth=7;for(let i=0;i<6;i++){g.beginPath();g.moveTo(50,60+i*26);g.lineTo(205,48+i*26);g.stroke()}grain(g,w,h,2600,.05)});
toastTex.wrapS=toastTex.wrapT=T.RepeatWrapping;toastTex.repeat.set(10,10);toastTex.offset.set(.5,.5);
const stewTex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#8a5238';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.fillStyle=['#b9776a','#a8604f','#c98f80','#7a4430','#d9b48a','#96573f'][i%6];g.beginPath();g.ellipse(rnd(0,w),rnd(34,h),rnd(9,32),rnd(5,14),rnd(0,3),0,7);g.fill()}for(let i=0;i<120;i++){g.strokeStyle='rgba(235,190,170,.35)';g.lineWidth=rnd(1,3);const x=rnd(0,w),y=rnd(34,h);g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-26,26),y+rnd(-8,8));g.stroke()}g.fillStyle='#e3c98d';g.fillRect(0,0,w,30);for(let i=0;i<40;i++){g.beginPath();g.ellipse(rnd(0,w),rnd(20,42),rnd(10,26),rnd(4,11),0,0,7);g.fill()}g.fillStyle='#2c2a1c';for(let i=0;i<5;i++){g.beginPath();g.ellipse(50+i*102,rnd(80,200),22,9,rnd(-1,1),0,7);g.fill()}for(let i=0;i<50;i++)g.fillRect(rnd(0,w),rnd(40,h),4,4)});
const lidMat=mat(0xd6ab3c,{metalness:.65,roughness:.32}),glassMat=mat(0xeaf4f2,{roughness:.06,transparent:true,opacity:.24});
const stainTex=canvasTex(512,512,(g,w)=>{g.clearRect(0,0,w,w);const c=w/2;for(let i=0;i<620;i++){const a=rnd(0,7),r=c*Math.sqrt(rnd())*.66;g.save();g.translate(c+sin(a)*r,c+cos(a)*r);g.rotate(rnd(-1,1)+.7);g.fillStyle=['#b4622a','#c98042','#9a4c1e','#d79a5c'][i%4]+['50','78','38'][i%3];g.beginPath();g.ellipse(0,0,rnd(4,34),rnd(1.5,7),0,0,7);g.fill();g.restore()}for(let i=0;i<90;i++){const a=rnd(0,7),r=c*rnd(.05,.93);g.fillStyle=['#6e2f14','#8a3b18','#2f4a22','#4d2210'][i%4];g.beginPath();g.ellipse(c+sin(a)*r,c+cos(a)*r,rnd(2,8),rnd(2,6),rnd(0,3),0,7);g.fill()}});
const beerTex=canvasTex(1024,384,(g,w,h)=>{g.fillStyle='#f4f3ee';g.fillRect(0,0,w,h);g.fillStyle='#157a38';g.fillRect(0,0,w,34);g.fillRect(0,h-40,w,40);for(let k=0;k<2;k++){const x=256+k*512;g.fillStyle='#157a38';g.fillRect(x-170,120,340,88);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='900 78px Arial Black,Arial,sans-serif';g.fillText('ПИВО',x,167);g.fillStyle='#157a38';g.font='800 56px Arial,sans-serif';g.fillText('СВІТЛЕ',x,262);g.fillStyle='#d9a520';g.beginPath();g.moveTo(x-38,104);g.lineTo(x-32,56);g.lineTo(x+20,56);g.lineTo(x+24,104);g.fill();g.fillStyle='#fff8e2';g.beginPath();g.ellipse(x-6,56,32,13,0,0,7);g.fill();g.strokeStyle='#d9a520';g.lineWidth=7;g.beginPath();g.arc(x+26,80,14,-1.4,1.4);g.stroke()}g.fillStyle='#c9cdd2';for(let x=0;x<w;x+=26){const q=rnd(12,44);g.fillRect(x,h-40-q,20,q)}});
// меч і щит: малюнки з img/, контури знято з них же
const ARTS={shield:{asp:0.763,L:[[0.505,0.0],[0.389,0.046],[0.247,0.092],[0.015,0.139],[0.009,0.186],[0.004,0.232],[0.001,0.278],[0.0,0.324],[0.003,0.372],[0.009,0.418],[0.019,0.464],[0.034,0.51],[0.052,0.558],[0.075,0.604],[0.102,0.65],[0.134,0.696],[0.173,0.743],[0.218,0.79],[0.269,0.836],[0.326,0.882],[0.393,0.929],[0.464,0.975],[0.505,0.999]],R:[[0.506,0.0],[0.62,0.046],[0.759,0.092],[0.985,0.139],[0.99,0.186],[0.995,0.232],[0.997,0.278],[0.997,0.324],[0.995,0.372],[0.99,0.418],[0.979,0.464],[0.966,0.51],[0.948,0.558],[0.927,0.604],[0.901,0.65],[0.869,0.696],[0.83,0.743],[0.787,0.79],[0.738,0.836],[0.682,0.882],[0.619,0.929],[0.548,0.975],[0.508,0.999]]},sword:{asp:0.2845,L:[[0.493,0.0],[0.373,0.046],[0.403,0.092],[0.403,0.139],[0.401,0.186],[0.384,0.232],[0.008,0.278],[0.297,0.325],[0.364,0.371],[0.373,0.418],[0.375,0.465],[0.378,0.511],[0.378,0.557],[0.381,0.604],[0.384,0.65],[0.387,0.696],[0.387,0.743],[0.389,0.79],[0.392,0.836],[0.395,0.883],[0.423,0.929],[0.468,0.975],[0.499,0.999]],R:[[0.501,0.0],[0.622,0.046],[0.594,0.092],[0.594,0.139],[0.599,0.186],[0.611,0.232],[0.989,0.278],[0.703,0.325],[0.633,0.371],[0.625,0.418],[0.619,0.465],[0.616,0.511],[0.613,0.557],[0.611,0.604],[0.611,0.65],[0.608,0.696],[0.605,0.743],[0.602,0.79],[0.599,0.836],[0.597,0.883],[0.569,0.929],[0.529,0.975],[0.499,0.999]]}};
ARTS.sword_down=ARTS.sword; // той самий меч, фото розвернуте: для меню, де лезо дивиться вниз
const artMat={};
// внутрішній бік щита: просто метал з обідком і заклепками
let backMat;const shieldBack=()=>backMat??=new T.MeshStandardMaterial({roughness:.45,metalness:.1,map:canvasTex(512,672,(g,w,h)=>{
  const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#a9a7a6');q.addColorStop(.45,'#827f7e');q.addColorStop(.6,'#969392');q.addColorStop(1,'#6b6867');g.fillStyle=q;g.fillRect(0,0,w,h);
  for(let i=0;i<900;i++){g.fillStyle=i%2?'#ffffff0c':'#0000000e';g.fillRect(rnd(-80,w),rnd(0,h),rnd(60,260),1.5)}
  const A=ARTS.shield,P=[...A.L,...A.R.slice().reverse()],line=k=>{g.beginPath();P.forEach(([x,y],i)=>g[i?'lineTo':'moveTo']((.5+(x-.5)*k)*w,(.46+(y-.46)*k)*h));g.closePath()};
  g.lineJoin='round';line(1);g.strokeStyle='#bab6b3';g.lineWidth=66;g.stroke();line(.87);g.strokeStyle='#3d3a39';g.lineWidth=5;g.stroke();line(.855);g.strokeStyle='#d3cfcc80';g.lineWidth=2.5;g.stroke();
  P.forEach(([x,y],i)=>{if(i%4!=1)return;const X=(.5+(x-.5)*.935)*w,Y=(.46+(y-.46)*.935)*h;g.fillStyle='#45413f';g.beginPath();g.arc(X+1.5,Y+2,9,0,7);g.fill();g.fillStyle='#d5d1ce';g.beginPath();g.arc(X,Y,7.5,0,7);g.fill();g.fillStyle='#ffffffb0';g.beginPath();g.arc(X-2,Y-2.5,2.6,0,7);g.fill()})})});
function artItem(name,H,dx,dep){const A=ARTS[name],W=H*A.asp,G=new T.Group();
  const m=artMat[name]??=(()=>{const t=new T.TextureLoader().load('img/'+name+'.webp',t=>texQ.push(t));t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.MeshStandardMaterial({map:t,alphaTest:.5,roughness:.42,metalness:0})})();
  const s=new T.Shape(),P=[...A.L,...A.R.slice().reverse()];P.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](clamp(x-.5,-dx,dx)*W*.97,(.5-y)*H*.985));
  mesh(new T.ExtrudeGeometry(s,{depth:dep,bevelEnabled:false}),mat(0x9a938e,{metalness:.1,roughness:.4}),0,0,-dep/2,G);
  const g=new T.PlaneGeometry(W,H);mesh(g,m,0,0,dep/2+.0012,G);mesh(g,m,0,0,-dep/2-.0012,G).rotation.y=PI;
  if(name=='shield'){const b=G.children[2],f=new T.ShapeGeometry(s),p=f.attributes.position,u=f.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,.5-p.getX(i)/W,.5+p.getY(i)/H);b.geometry=f;b.material=shieldBack();b.rotation.y=0;b.scale.z=-1;b.material.side=T.DoubleSide}
  return G}
const spongeTex=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#e02a26';g.fillRect(0,0,w,h);for(let i=0;i<170;i++){g.fillStyle=['#a51613','#b81b18','#f04a42'][i%3];g.beginPath();g.ellipse(rnd(0,w),rnd(0,h),rnd(1.5,5),rnd(1.5,4),0,0,7);g.fill()}});spongeTex.wrapS=spongeTex.wrapT=T.RepeatWrapping;spongeTex.repeat.set(14,14);
// булочка: спіраль із корицею, глазур і патьоки — усе кольором вершин
const rollGeo=(()=>{const A=40,N=16,P=[],C=[],I=[],c=new T.Color(),dough=new T.Color(0xd9923f),cin=new T.Color(0x6e3418),ice=new T.Color(0xfff3dc);
  for(let j=0;j<=N;j++)for(let i=0;i<=A;i++){const a=i/A*2*PI,t=j/N,top=min(1,t/.62),q=clamp((t-.62)/.38),R=.043,r=top*R*(1+.09*sin(q*PI))*(1+.02*sin(a*5));
    const sp=.5+.5*cos(2*PI*(top*3.1)-a),edge=smooth(.86,1,top),y=.03+.012*(1-top*top)+.0035*sp*(1-edge)-.006*edge*edge-q*.033;P.push(sin(a)*r,y,cos(a)*r);
    const drip=.32+.26*sin(a*3+1)+.2*sin(a*7);c.copy(ice).lerp(cin,(1-q)*(1-edge)*smooth(.34,.06,sp)*.92);if(q>0)c.lerp(dough,smooth(drip-.1,drip+.06,q));C.push(c.r,c.g,c.b)}
  for(let j=0;j<N;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i,b=a+1,d=a+A+1,e=d+1;I.push(a,d,e,a,e,b)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g})(),rollMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.32,side:T.DoubleSide});
const ITEMS={
  sponge(){const G=new T.Group(),s=new T.Shape(),w=.033,h=.021,r=.007;s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,-h+r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(-w+r,h);s.quadraticCurveTo(-w,h,-w,h-r);s.lineTo(-w,-h+r);s.quadraticCurveTo(-w,-h,-w+r,-h);
    const b=(d,m,y)=>{const o=mesh(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:.002,bevelSize:.002,bevelSegments:2}),m,0,y,0,G);o.rotation.x=-PI/2};
    b(.017,new T.MeshStandardMaterial({map:spongeTex,roughness:.95}),-.008);b(.004,mat(0x8f1512,{roughness:1}),-.015);return G},
  // зірка-сюрикен: два переплетені трикутники
  star(){const G=new T.Group(),m=mat(0x1541c4,{metalness:.55,roughness:.28}),R=.046,L=[];for(const k of [0,1]){const s=new T.Shape(),h=new T.Path();for(let i=0;i<3;i++){const a=i*2*PI/3+k*PI,q=(o,r)=>o[i?'lineTo':'moveTo'](sin(a)*r,cos(a)*r);q(s,R);q(h,R*.62)}s.holes.push(h);L.push([new T.ExtrudeGeometry(s,{depth:.0035,bevelEnabled:true,bevelThickness:.0012,bevelSize:.0012,bevelSegments:2}),M4([0,k*.0012,0],[-PI/2,0,0])])}mesh(merge(L),m,0,0,0,G);return G},
  // брудна тарілка; stain — матеріал плям, щоб вони зникали
  dish(){const G=new T.Group(),v=[[0,0],[.045,0],[.05,.003],[.082,.013],[.087,.0145],[.086,.0175],[.05,.007],[.044,.004],[0,.004]].map(p=>new T.Vector2(...p));mesh(new T.LatheGeometry(v,48),mat(0xf4f2ee,{roughness:.2,side:T.DoubleSide}),0,0,0,G);
    const g=new T.RingGeometry(.0005,.08,40,10),p=g.attributes.position;for(let i=0;i<p.count;i++){const r=hypot(p.getX(i),p.getY(i));p.setZ(i,(r<.044?.004:r<.05?lerp(.004,.007,(r-.044)/.006):lerp(.007,.0163,(r-.05)/.034))+.0008)}g.computeVertexNormals();
    G.stain=new T.MeshStandardMaterial({map:stainTex,transparent:true,roughness:.5,depthWrite:false});mesh(g,G.stain,0,0,0,G).rotation.x=-PI/2;return G},
  // велика коричнева пляшка пива із зеленою кришкою
  beer(){const G=new T.Group(),g=loft([[-.165,.001,.001],[-.163,.03,.03],[-.155,.046,.046],[-.13,.053,.053],[-.11,.052,.052],[-.105,.054,.054],[.04,.054,.054],[.046,.05,.05],[.055,.055,.055],[.078,.053,.053],[.1,.044,.044],[.125,.028,.028],[.142,.0155,.0155],[.16,.0145,.0145]],{seg:40,rows:70,fold:(t,a,y)=>y<-.12?.1*sin(a*5)*smooth(-.12,-.15,y):0});mesh(g,mat(0x7a3410,{roughness:.12,transparent:true,opacity:.93}),0,0,0,G);
    mesh(new T.CylinderGeometry(.0553,.0553,.13,44,1,true),new T.MeshStandardMaterial({map:beerTex,roughness:.45}),0,-.034,0,G);G.cap=mesh(new T.CylinderGeometry(.0185,.0185,.022,24),mat(0x15803a,{roughness:.4}),0,.168,0,G);return G},
  shield:(h=.4)=>artItem('shield',h,.6,h*.03),
  // початок координат — у руків'ї, лезо вгору
  sword(h=.8,art='sword'){const G=new T.Group(),a=artItem(art,h,.115,h*.009);a.rotation.z=PI;a.position.y=h*.36;G.add(a);return G},
  // пістолет за фото: дуло вздовж -z, початок координат — у руків'ї
  glock(){const G=new T.Group(),k=.186/502,sh=P=>{const s=new T.Shape();P.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](-(x-478)*k,-(y-235)*k));return s},ex=(s,w,m)=>{const g=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:true,bevelThickness:.0016,bevelSize:.0014,bevelSegments:2});g.translate(0,0,-w/2);g.rotateY(PI/2);return mesh(g,m,0,0,0,G)};
    const sl=mat(0x2a2b2e,{roughness:.38,metalness:.35}),fr=mat(0x1f2227,{roughness:.75}),dk=mat(0x0e0f11,{roughness:.6});
    const s=sh([[47,92],[47,133],[222,138],[231,150],[228,212],[238,219],[352,217],[372,206],[392,232],[436,372],[440,382],[592,380],[596,340],[560,262],[513,185],[516,140],[553,120],[550,96]]),h=new T.Path();[[247,150],[243,203],[330,204],[352,190],[360,165],[345,143]].forEach(([x,y],i)=>h[i?'lineTo':'moveTo'](-(x-478)*k,-(y-235)*k));s.holes.push(h);ex(s,.022,fr);
    ex(sh([[50,37],[47,60],[47,92],[550,94],[551,40],[546,36]]),.0225,sl);ex(sh([[440,383],[440,391],[556,391],[557,383]]),.019,dk);
    const b=(x,y,w,hh,d,m)=>mesh(new T.BoxGeometry(w,hh,d),m,0,-(y-235)*k,(x-478)*k,G);b(68,32,.004,.004,.006,dk);b(518,31,.013,.005,.006,dk);for(let i=0;i<7;i++)b(438+i*15,66,.0265,.017,.0016,dk);b(335,172,.006,.02,.005,dk).rotation.x=.25;b(405,103,.027,.004,.012,dk);
    const m=mesh(new T.CylinderGeometry(.0062,.0062,.003,16),dk,0,(235-62)*k,(46-478)*k,G);m.rotation.x=PI/2;return G},
  bullet(){if(!ITEMS.bg){ITEMS.bg=new T.CapsuleGeometry(.009,.3,4,8);ITEMS.bg.rotateX(PI/2);ITEMS.bm=new T.MeshBasicMaterial({color:0xffd98a})}const G=new T.Group();G.add(new T.Mesh(ITEMS.bg,ITEMS.bm));return G},
  // снаряд: сталевий корпус, латунний ніс, мідний поясок; ніс уздовж -z, дно — на початку координат
  shell(){const G=new T.Group(),L=(v,m)=>{const g=new T.LatheGeometry(v.map(q=>new T.Vector2(...q)),36);g.rotateX(-PI/2);mesh(g,m,0,0,0,G)};
    L([[0,0],[.045,0],[.047,.004],[.047,.05],[.0475,.2],[.044,.26],[.037,.3]],mat(0x45474b,{roughness:.34,metalness:.35}));L([[.047,.04],[.0505,.043],[.0505,.062],[.047,.065]],mat(0xc46a45,{roughness:.3,metalness:.3}));L([[.0372,.299],[.031,.327],[.021,.352],[.009,.366],[0,.369]],mat(0xd0a245,{roughness:.25,metalness:.3}));return G},
  // ручна гармата з кременевим замком: дуло вздовж -z, початок координат — у руків'ї
  cannon(){const G=new T.Group(),br=mat(0xb08a3c,{roughness:.36,metalness:.3}),wd=mat(0x6b3a1e,{roughness:.55}),ir=mat(0x55585e,{roughness:.42,metalness:.3});
    const v=[[0,-.17],[.012,-.168],[.02,-.155],[.02,-.145],[.011,-.13],[.03,-.122],[.046,-.115],[.05,-.1],[.044,-.09],[.048,-.075],[.048,.0],[.052,.008],[.052,.02],[.046,.028],[.043,.2],[.047,.21],[.047,.222],[.042,.232],[.043,.28],[.055,.3],[.057,.315],[.05,.325],[.04,.325],[.04,.2],[0,.2]],g=new T.LatheGeometry(v.map(q=>new T.Vector2(...q)),36);g.rotateX(-PI/2);mesh(g,br,0,.075,0,G);
    const s=new T.Shape();[[-.09,.055],[-.2,.05],[-.225,.03],[-.2,.012],[-.08,.0],[-.03,-.02],[.0,-.06],[.022,-.115],[.055,-.125],[.062,-.1],[.05,-.03],[.07,.03],[.06,.055]].forEach(([z,y],i)=>s[i?'lineTo':'moveTo'](-z,y));const e=new T.ExtrudeGeometry(s,{depth:.034,bevelEnabled:true,bevelThickness:.007,bevelSize:.006,bevelSegments:3});e.translate(0,0,-.017);e.rotateY(PI/2);mesh(e,wd,0,0,0,G);
    const t=(R1,r,x,y,z,p=G,a=2*PI)=>mesh(new T.TorusGeometry(R1,r,8,32,a),ir,x,y,z,p);t(.056,.006,0,.07,-.17).scale.set(1,1.1,2.2);const gd=t(.03,.0045,0,-.012,-.07);gd.rotation.y=PI/2;const kb=new T.CatmullRomCurve3([[0,.01,-.1],[0,-.04,-.115],[0,-.11,-.06],[0,-.13,.03]].map(q=>new T.Vector3(...q)));mesh(new T.TubeGeometry(kb,20,.0055,6),ir,0,0,0,G);
    const pl=mesh(new T.SphereGeometry(1,20,14),ir,.027,.03,-.03,G);pl.scale.set(.006,.024,.06);const hm=mesh(new T.CapsuleGeometry(.008,.05,4,8),ir,.036,.065,.01,G);hm.rotation.x=.6;const fz=mesh(new T.BoxGeometry(.012,.045,.01),ir,.036,.085,-.05,G);fz.rotation.x=.5;const bl=mesh(new T.SphereGeometry(.012,12,10),ir,.036,.1,.022,G);
    G.rocket=ITEMS.shell();G.rocket.position.set(0,.075,-.2);G.add(G.rocket);return G},
  // мініган: шість стовбурів уздовж -z, стрічка з набоями; початок координат — у коробці
  minigun(){const G=new T.Group(),ir=mat(0x4b4e53,{roughness:.42,metalness:.3}),dk=mat(0x292b2f,{roughness:.5,metalness:.25}),bs=mat(0xc09a48,{roughness:.32,metalness:.35}),cp=mat(0xb8683f,{roughness:.35,metalness:.3});
    const cyl=(r0,r1,z0,z1,m,x,y,p=G)=>{const g=new T.CylinderGeometry(r1,r0,abs(z1-z0),24);g.rotateX(-PI/2);return mesh(g,m,x,y,(z0+z1)/2,p)},box=(w,h,d,m,x,y,z,rx=0)=>{const o=mesh(new T.BoxGeometry(w,h,d),m,x,y,z,G);o.rotation.x=rx;return o};
    const B=G.barrels=new T.Group();B.position.set(0,0,0);G.add(B);for(let i=0;i<6;i++){const a=i/6*2*PI;cyl(.0135,.0135,-.12,-.62,ir,sin(a)*.036,cos(a)*.036,B);cyl(.017,.017,-.6,-.645,dk,sin(a)*.036,cos(a)*.036,B)}for(const z of [-.24,-.4,-.55])cyl(.057,.057,z,z-.022,dk,0,0,B);cyl(.018,.018,-.1,-.56,dk,0,0,B);
    cyl(.068,.062,-.02,-.15,ir,0,0);box(.115,.12,.2,ir,0,.002,.08);box(.09,.09,.14,dk,0,.005,.24);cyl(.035,.03,.31,.36,ir,0,.005);cyl(.05,.05,.02,.17,dk,-.02,-.095);box(.13,.03,.05,dk,0,.055,.0);for(const z of [.01,.15])box(.122,.128,.014,dk,0,.002,z);
    // ручки: задня дугою зверху й передня збоку
    for(const x of [-.03,.03])box(.012,.09,.014,dk,x,.1,.2);const h=mesh(new T.CylinderGeometry(.014,.014,.085,14),dk,0,.145,.2,G);h.rotation.z=PI/2;box(.014,.014,.17,dk,-.04,.075,-.05);box(.012,.05,.014,dk,-.05,.09,-.13);const f=mesh(new T.CylinderGeometry(.014,.014,.09,14),dk,-.075,.115,-.13,G);f.rotation.z=PI/2;box(.014,.02,.42,dk,-.055,-.065,-.26);
    const c=new T.CatmullRomCurve3([[.05,-.03,.07],[.12,-.03,.07],[.19,-.12,.08],[.21,-.26,.12],[.16,-.36,.2],[.1,-.36,.3],[.06,-.24,.36]].map(q=>new T.Vector3(...q))),L=[],n=36,ca=new T.CylinderGeometry(.0085,.0085,.07,10),ti=new T.ConeGeometry(.0085,.026,10);ti.translate(0,.048,0);const y=new T.Vector3(0,0,-1);for(let i=0;i<n;i++){const p=c.getPoint(i/(n-1)),tn=c.getTangent(i/(n-1)),x=tn.clone().addScaledVector(y,-tn.dot(y)).normalize(),z=x.clone().cross(y),M=new T.Matrix4().makeBasis(x,y,z).setPosition(p);L.push([ca,M,0xc09a48],[ti,M,0xb8683f])}
    mesh(merge(L),new T.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.25}),0,0,0,G);
    G.flash=new T.Mesh(new T.IcosahedronGeometry(.06,0),new T.MeshBasicMaterial({color:0xffdf8a}));G.flash.position.z=-.69;G.flash.scale.z=1.8;G.flash.visible=false;G.add(G.flash);return G},
  // граната РПГ: ніс уздовж -z, початок — біля дула
  rocket(){const G=new T.Group(),o=mat(0x767d42,{roughness:.55}),v=[[0,.35],[.009,.345],[.011,.31],[.017,.3],[.037,.21],[.0425,.165],[.04,.13],[.026,.06],[.017,.02],[.017,0],[0,0]].map(p=>new T.Vector2(...p)),g=new T.LatheGeometry(v,28);g.rotateX(-PI/2);mesh(g,o,0,0,0,G);return G},
  rpg(){const G=new T.Group(),bl=mat(0x2b2d31,{roughness:.45,metalness:.3}),wd=mat(0x8a4a22,{roughness:.5}),cyl=(z0,z1,r0,r1,m)=>{const g=new T.CylinderGeometry(r1,r0,z1-z0,26);g.rotateX(PI/2);return mesh(g,m,0,0,(z0+z1)/2,G)};
    cyl(-.42,.02,.0205,.0205,bl);cyl(.0,.05,.024,.031,bl);cyl(.05,.36,.032,.032,wd);cyl(.36,.4,.031,.024,wd);cyl(.4,.5,.022,.046,bl);cyl(.5,.512,.052,.052,bl);for(const z of [.06,.24,.35])cyl(z,z+.008,.0335,.0335,bl);cyl(-.42,-.4,.024,.024,bl);
    const b=(w,h,d,m,y,z,rx=0)=>{const q=mesh(new T.BoxGeometry(w,h,d),m,0,y,z,G);q.rotation.x=rx;return q};b(.022,.035,.1,bl,-.034,-.16);b(.024,.075,.034,wd,-.085,-.14,.12);b(.026,.085,.036,wd,-.066,.01);b(.018,.02,.07,bl,.028,-.33);G.sight=b(.018,.022,.075,bl,.03,-.02);
    const t=mesh(new T.TorusGeometry(.02,.003,6,16,PI),bl,0,-.052,-.19,G);t.rotation.set(0,PI/2,PI);
    G.rocket=ITEMS.rocket();G.rocket.position.z=-.42;G.add(G.rocket);return G},
  plate(){const G=new T.Group(),v=[[0,0],[.045,0],[.05,.003],[.082,.013],[.085,.014],[.084,.017],[.05,.007],[.044,.004],[0,.004]].map(p=>new T.Vector2(...p));mesh(new T.LatheGeometry(v,48),mat(0xf6f5f1,{roughness:.16,side:T.DoubleSide}),0,0,0,G);const r=mesh(new T.TorusGeometry(.074,.0014,6,48),mat(0x3b66b8,{roughness:.3}),0,.0135,0,G);r.rotation.x=PI/2;return G},
  roll(){const G=new T.Group();mesh(rollGeo,rollMat,0,-.018,0,G);return G},
  // деко з булочками; show(n) — скільки лишилось
  tray(n){const G=new T.Group(),L=[],m=mat(0x1b1c1f,{roughness:.45,metalness:.35}),w=.155,d=.155;L.push([new T.BoxGeometry(w*2,.004,d*2),null]);for(const s of [-1,1])L.push([new T.BoxGeometry(w*2,.016,.006),M4([0,.007,s*d])],[new T.BoxGeometry(.006,.016,d*2),M4([s*w,.007,0])],[new T.BoxGeometry(.004,.004,d*2),M4([s*(w+.028),.014,0])],[new T.BoxGeometry(.03,.004,.006),M4([s*(w+.014),.014,d*.98])],[new T.BoxGeometry(.03,.004,.006),M4([s*(w+.014),.014,0])],[new T.BoxGeometry(.03,.004,.006),M4([s*(w+.014),.014,-d*.98])]);
    mesh(merge(L),m,0,0,0,G);mesh(new T.BoxGeometry(w*1.86,.002,d*1.86),mat(0xc9b08c,{roughness:.9}),0,.0035,0,G);
    const R=[];for(let i=0;i<n;i++){const o=mesh(rollGeo,rollMat,(i%3-1)*.093,.004,((i/3|0)-1)*.093,G);o.rotation.y=i*2.1;R.push(o)}G.show=k=>R.forEach((o,i)=>{o.visible=i<k});return G},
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
    v.item.visible=false;if(ch.attack.style=='throw'){v.item.position.set(0,-.05,-.092);v.item.rotation.set(.1,.2,.15)}if(ch.attack.item=='star'){v.item.position.set(-.03,-.012,-.14);v.item.rotation.set(1.05,0,.25);v.item.scale.setScalar(1.7)}
    if(ch.e.type=='shield'){v.jar=ITEMS.stew();plain(v.jar);v.jar.visible=false;g.add(v.jar)}
    if(ch.attack.style=='plate'){g.add(v.item);v.item.scale.setScalar(1.12);const s=v.sponge=plain(ITEMS.sponge());vL.G.add(s);s.position.set(-.012,-.036,-.122);s.rotation.set(0,.12,0);s.scale.setScalar(1.5)}
    if(ch.q.type=='rolls'){v.tray=ITEMS.tray(ch.q.count);plain(v.tray);v.tray.visible=false;v.trayY=-.6;g.add(v.tray);v.roll=plain(ITEMS.roll());v.roll.visible=false;g.add(v.roll)}
    if(ch.q.type=='lick'){v.dish=plain(ITEMS.dish());v.dish.visible=false;g.add(v.dish);v.tongue=plain(new T.Mesh(new T.SphereGeometry(1,20,14),mat(0xd9606a,{roughness:.3})));v.tongue.scale.set(.024,.009,.06);v.tongue.visible=false;g.add(v.tongue)}
    if(ch.e.type=='beer'){v.beer=plain(ITEMS.beer());v.beer.visible=false;v.beer.cap.visible=false;g.add(v.beer)}
    if(ch.attack.style=='sword'){v.item.position.set(0,-.032,-.078);const y=new T.Vector3(-.72,0,-.69).normalize(),z=new T.Vector3(-.69,0,.72).normalize();v.item.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z),y,z));v.shield=new T.Group();{const s=plain(ITEMS.shield(.34));s.rotation.y=PI;v.shield.add(s)}v.shield.position.set(-.3,-.4,-.45);g.add(v.shield)}
    if(ch.attack.style=='gun'){vR.G.remove(v.item);v.item=plain(ITEMS.glock());vR.G.add(v.item);v.item.scale.setScalar(1.12);v.item.position.set(-.004,-.036,-.08);v.item.rotation.set(0,0,PI/2);v.flash=plain(new T.Mesh(new T.IcosahedronGeometry(.035,0),new T.MeshBasicMaterial({color:0xffe08a})));v.flash.position.set(0,.052,-.2);v.flash.visible=false;v.item.add(v.flash);v.rpg=plain(ITEMS.rpg());v.rpg.sight.visible=false;v.rpg.visible=false;g.add(v.rpg)}
    if(ch.attack.style=='mini'){vR.G.remove(v.item);v.item=plain(ITEMS.minigun());g.add(v.item);v.item.position.set(.2,-.6,-.3);v.rpg=plain(ITEMS.cannon());v.rpg.visible=false;v.rpg.scale.setScalar(.95);v.rpg.position.set(-.004,-.036,-.075);v.rpg.rotation.set(0,0,PI/2);vR.G.add(v.rpg)}
    g.visible=false;VMS[ch.id]=v}
  V=VMS[ch.id]}
const qv=new T.Vector3(),qe=new T.Euler(),pinAt=(x,y,z,r)=>{qv.copy(V.pin).applyEuler(qe.set(...r));return [x-qv.x,y-qv.y,z-qv.z]};
