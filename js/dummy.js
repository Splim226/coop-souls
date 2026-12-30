/* ============ ТЕСТОВИЙ ПРОТИВНИК ============ Манекен. Числа й поведінка: CFG.enemy у js/config.js і brain() у js/game.js */
const makeDummy=(()=>{
  const skin=mat(0xc9ccd0,{roughness:.55}),dark=mat(0x3b3f46,{roughness:.6});
  const mark=canvasTex(128,128,g=>{g.clearRect(0,0,128,128);g.fillStyle='#f2c21a';g.beginPath();g.arc(64,64,62,0,7);g.fill();g.fillStyle='#1c1e22';for(const a of [0,PI]){g.beginPath();g.moveTo(64,64);g.arc(64,64,54,a,a+PI/2);g.fill()}});
  // нерухомі одна щодо одної деталі зливаємо в одну: відеокарті менше окремих команд
  const compact=root=>{const ns=[];root.traverse(o=>ns.push(o));for(const n of ns){const g=new Map();for(const o of n.children)if(o.isMesh&&!o.isSkinnedMesh&&!o.children.length&&o.visible&&!o.material.map&&!o.material.vertexColors){const k=o.material.uuid+o.castShadow;g.has(k)?g.get(k).push(o):g.set(k,[o])}
    for(const L of g.values())if(L.length>1){const m=new T.Mesh(merge(L.map(o=>{o.updateMatrix();return [o.geometry,o.matrix.clone()]})),L[0].material);m.castShadow=L[0].castShadow;m.receiveShadow=true;for(const o of L)n.remove(o);n.add(m)}}};
  // кисть чи черевик цілком: пальці манекена не рухаються
  const bake=G=>{G.updateMatrixWorld(true);const inv=G.matrixWorld.clone().invert(),g=new Map();G.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&o.visible){const k=o.material.color.getHex();g.has(k)?g.get(k).push(o):g.set(k,[o])}});G.clear();for(const L of g.values()){const m=new T.Mesh(merge(L.map(o=>[o.geometry,inv.clone().multiply(o.matrixWorld)])),L[0].material);m.castShadow=m.receiveShadow=true;G.add(m)}};
  let tpl=null;
  return ()=>{
  loftQ=tpl?.1:.45; // форми наступних однаково візьмемо з першого, тож будуємо їх грубо й швидко
  const d=human({k:{w:.78,jaw:.08,cheek:0,dbl:0,skin:0xc9ccd0,lip:0xc9ccd0,hair:0x3b3f46,eye:'#333',stubble:0,lid:0},torso:[[-.1,.001,.001],[-.1,.165,.125],[-.06,.178,.135],[.06,.17,.13],[.2,.19,.14],[.34,.215,.148],[.44,.215,.14],[.51,.178,.12],[.555,.115,.095],[.58,.078,.085]],
    top:skin,trim:dark,pants:skin,pelvis:[[-.17,.001,.001],[-.16,.09,.08],[-.11,.16,.12],[-.03,.17,.125],[.03,.165,.12],[.05,.001,.001]],
    neck:[[.5,.065,.07,0],[.58,.055,.06,.004],[.66,.053,.058,.012],[.74,.05,.055,.012]],collar:[.585,.074,.006],headY:.62,headS:.136,
    arm:[[.045,.001,.001],[.036,.036,.042],[.006,.058,.064],[-.08,.058,.06],[-.2,.05,.052],[-.285,.045,.047],[-.4,.047,.049],[-.5,.041,.043],[-.545,.037,.038],[-.552,.02,.02]],
    leg:[[.03,.001,.001],[.01,.08,.09],[-.08,.095,.105],[-.24,.08,.088],[-.42,.06,.064],[-.58,.064,.07,-.008],[-.75,.05,.055],[-.83,.043,.048],[-.86,.04,.045],[-.865,.03,.04]],
    shX:.205,shY:.468,legX:.09,armOut:.16,shoe:0x3b3f46,sole:0x2c2f35});
  // гладка голова без обличчя з мітками, як у манекена для краш-тестів
  d.neck.children[0].visible=false;const head=mesh(new T.SphereGeometry(1,26,18),skin,0,.13,.02,d.neck);head.scale.set(.108,.142,.125);
  const put=(r,x,y,z,p,ry=0)=>{const m=mesh(new T.CircleGeometry(r,28),new T.MeshStandardMaterial({map:mark,transparent:true,roughness:.6}),x,y,z,p);m.rotation.y=ry;m.castShadow=false};
  put(.042,0,.15,.147,d.neck);put(.045,-.11,.14,.02,d.neck,-PI/2);put(.045,.11,.14,.02,d.neck,PI/2);put(.06,0,.36,.152,d.spine);
  loftQ=1;for(const g of [d.J.aL.h,d.J.aR.h,d.J.lL.f,d.J.lR.f])bake(g);compact(d.root);const L=[];d.root.traverse(o=>{if(o.isMesh)L.push(o)});if(tpl)L.forEach((o,i)=>{o.geometry=tpl[i].geometry;o.material=tpl[i].material});else tpl=L; // усі манекени мають спільні геометрію й матеріали
  lodify(d);scene.add(d.root);return d}})();
// зірочки під час оглушення та кільце, коли діє «Фристайл»
const makeStars=(()=>{const stars=new T.Group();const s=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.045:.1,a=i/10*2*PI;s[i?'lineTo':'moveTo'](sin(a)*r,cos(a)*r)}const g=new T.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false}),m=mat(0xffd23a,{emissive:0xffa000,emissiveIntensity:.7});for(let i=0;i<5;i++){const a=i/5*2*PI;mesh(g,m,sin(a)*.36,0,cos(a)*.36,stars)}return ()=>{const c=stars.clone();scene.add(c);return c}})();
const makeDebuff=()=>{const debuff=new T.Mesh(new T.RingGeometry(.62,.78,48),new T.MeshBasicMaterial({color:0x7f9cf0,transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false}));debuff.rotation.x=-PI/2;scene.add(debuff);return debuff};
// жовте кільце: ворог атакує повільніше
const makeSlow=()=>{const m=new T.Mesh(new T.RingGeometry(.86,.96,48),new T.MeshBasicMaterial({color:0xf0b429,transparent:true,opacity:.9,side:T.DoubleSide,depthWrite:false}));m.rotation.x=-PI/2;m.visible=false;scene.add(m);return m};
