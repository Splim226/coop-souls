// КАРІМ — боєць (за референсом): камуфляж, шолом із навушниками, сині окуляри, шарф, плитоноска з підсумками; пістолет і РПГ
{
const camo=(seed0,w=512,h=512,n=1)=>canvasTex(w,h,g=>{g.fillStyle='#4b5345';g.fillRect(0,0,w,h);const spot=(c,N,a,b)=>{g.fillStyle=c;for(let i=0;i<N;i++){const x=rnd(0,w),y=rnd(0,h);for(let j=0;j<7;j++){const r=rnd(a,b);for(const ox of [-w,0,w])g.fillRect(0,0,0,0),g.beginPath(),g.ellipse(x+ox+rnd(-1,1)*b*1.6,y+rnd(-1,1)*b*1.2,r,r*rnd(.5,.9),rnd(0,3),0,7),g.fill()}}};
  spot('#697060',34*n,5,13);spot('#28322b',50*n,5,14);spot('#5e4238',24*n,5,12);spot('#1d211d',30*n,3,9);spot('#7b7f6a',18*n,2,5);for(let i=0;i<900*n;i++){g.fillStyle=['#2f3a2c','#1d211d','#6b4634','#7d8262'][i%4];g.beginPath();g.arc(rnd(0,w),rnd(0,h),rnd(1,3),0,7);g.fill()}grain(g,w,h,4000*n,.06)});
const cl=new T.MeshStandardMaterial({map:camo(1),roughness:.93}),legM=new T.MeshStandardMaterial({map:camo(2,512,1024,2),roughness:.93});
const olive=mat(0x4a4d3a,{roughness:.85}),dark=mat(0x25282a,{roughness:.6}),blk=mat(0x17191b,{roughness:.5}),tan=mat(0x8d7f58,{roughness:.9}),tan2=mat(0x756845,{roughness:.9}),scarf=mat(0x857a58,{roughness:.96}),mask=mat(0x5d6146,{roughness:.95});
const K={w:.76,jaw:0,cheek:0,dbl:0,skin:0x4b4838,lip:0x4b4838,hair:0x222222,eye:'#333',stubble:0,lid:0,ridge:.6,np:.5};
// усе на голові — в одиницях голови
function gear(){const H=new T.Group(),fd=(t,a)=>.018*sin(a*7+t*23);
  mesh(loft([[-1.14,.001,.001],[-1.13,.42,.5,.1],[-.95,.62,.74,.08],[-.65,.76,.94,.05],[-.35,.85,1.03,.05],[-.14,.86,1.09,.05],[-.02,.84,1.02,.03],[.01,.8,.95,.02]],{seg:48,rows:44,fold:fd}),mask,0,0,0,H);
  // шолом із камуфляжним чохлом
  const h=new T.Group();h.rotation.x=-.07;H.add(h);
  mesh(loft([[.22,.001,.001],[.22,.9,1.03,-.02],[.24,.98,1.13,-.02],[.4,1.02,1.17,-.02],[.62,1.0,1.14,-.02],[.84,.89,1.01,-.03],[1.02,.68,.78,-.03],[1.13,.4,.46,-.03],[1.17,.001,.001,-.03]],{seg:56,rows:44}),cl,0,0,0,h);
  mesh(loft([[-.32,.001,.001,-.5],[-.32,.86,.62,-.5],[.0,.98,.68,-.48],[.3,1.0,.7,-.46],[.31,.001,.001,-.46]],{seg:40,rows:20}),cl,0,0,0,h);
  const bx=(w,hh,d,m,x,y,z,p,rx=0,ry=0)=>{const o=mesh(new T.BoxGeometry(w,hh,d),m,x,y,z,p);o.rotation.set(rx,ry,0);return o};
  bx(.36,.3,.1,blk,0,.66,1.09,h,-.3);bx(.2,.16,.2,dark,0,.74,1.17,h,-.3);
  for(const s of [-1,1]){bx(.06,.14,.8,blk,s*1.02,.42,.02,h);
    const c=mesh(new T.SphereGeometry(1,24,16),olive,s*1.0,-.12,-.02,H);c.scale.set(.17,.34,.27);const r=mesh(new T.TorusGeometry(.24,.06,10,26),blk,s*.92,-.12,-.02,H);r.rotation.y=PI/2;r.scale.set(1,1.25,1);bx(.05,.5,.07,blk,s*1.03,.2,-.03,H)}
  bx(.12,.14,.2,tan2,-1.1,.5,.25,h);
  // окуляри
  const cyl=(r,hh,a,m,y,sx,sz)=>{const o=mesh(new T.CylinderGeometry(r,r*.97,hh,40,3,true,-a,a*2),m,0,y,.03,H);o.scale.set(sx,1,sz);return o};
  const fr=mat(0x1b1d1f,{roughness:.6,side:T.DoubleSide});cyl(1,.44,1.2,fr,.1,.93,1.17);const lt=canvasTex(256,64,g=>{const q=g.createLinearGradient(0,0,0,64);q.addColorStop(0,'#0a1330');q.addColorStop(.45,'#1a3fae');q.addColorStop(1,'#0b1a4a');g.fillStyle=q;g.fillRect(0,0,256,64);g.fillStyle='#8fb4ff66';for(const x of [70,92]){g.beginPath();g.moveTo(x,0);g.lineTo(x+12,0);g.lineTo(x-14,64);g.lineTo(x-26,64);g.fill()}});cyl(1,.3,.98,new T.MeshStandardMaterial({map:lt,roughness:.15,metalness:.2,side:T.DoubleSide}),.105,.945,1.19);cyl(1,.12,PI,blk,.12,.9,1.0);
  // мікрофон
  const c=new T.CatmullRomCurve3([[-1.0,-.25,.1],[-.95,-.5,.6],[-.5,-.56,1.08]].map(q=>new T.Vector3(...q)));mesh(new T.TubeGeometry(c,16,.022,6),blk,0,0,0,H);const mc=mesh(new T.SphereGeometry(.07,12,10),blk,-.48,-.56,1.1,H);mc.scale.x=1.5;
  return H}
const TR=[[-.135,.001,.001],[-.135,.205,.155],[-.08,.21,.158],[.02,.2,.15],[.12,.198,.148],[.24,.215,.155],[.34,.235,.162],[.42,.245,.16],[.49,.225,.145],[.53,.17,.125],[.555,.12,.11],[.565,.105,.1]];
addChar({
  id:'karim', name:'Карім', role:'support',
  hp:120, walk:3.6, run:5.6, scale:1.04,
  attack:{name:'Пістолет',about:'постріли здалеку, можна затиснути',icon:'pistol',style:'gun',item:'bullet',dmg:7,cd:.32,speed:55,size:1},
  q:{name:'РПГ',about:'ракета вибухає й дістає всіх ворогів поруч',icon:'rpg',type:'rpg',dmg:75,radius:3.2,speed:24,cd:20},
  e:{name:'Аура батл',about:'викликає ворога, на якого дивишся, на танцювальну дуель; усі завмирають і дивляться. Тисни пробіл у ритм',icon:'aura',type:'duel',range:9,win:100,lose:30,cd:40},
  hands:{skin:K.skin,nail:K.skin,sleeve:cl,cuff:0x33382b},
  body(){
    const h=human({k:K,hair:gear(),torso:TR,fold:(t,a,y)=>.016*sin(a*6+y*30),top:cl,trim:scarf,pants:cl,legMat:legM,
      pelvis:[[-.19,.001,.001],[-.18,.1,.1],[-.12,.182,.15],[-.04,.2,.158],[.03,.196,.15],[.05,.001,.001]],
      neck:[[.46,.12,.11,-.004],[.56,.1,.1,0],[.66,.08,.085,.006],[.76,.075,.08,.012]],collar:[.56,.12,.004],headY:.62,headS:.142,
      arm:[[.05,.001,.001],[.04,.05,.056],[.01,.082,.092],[-.08,.082,.09],[-.2,.072,.078],[-.285,.066,.07],[-.4,.062,.066],[-.5,.052,.055],[-.545,.046,.05],[-.552,.03,.03]],
      leg:[[.03,.001,.001],[.01,.1,.112],[-.08,.118,.13],[-.24,.108,.118],[-.42,.088,.096],[-.58,.086,.096,-.008],[-.74,.08,.09],[-.8,.082,.092],[-.83,.06,.068],[-.866,.05,.058]],
      shX:.245,shY:.468,legX:.105,armOut:.2,shoe:0x3b3a2c,sole:0x23231d});
    const sp=h.spine,box=(w,hh,d,m,x,y,z,p=sp,ry=0,rz=0)=>{const o=mesh(new T.BoxGeometry(w,hh,d),m,x,y,z,p);o.rotation.set(0,ry,rz);return o};
    // плитоноска, стрічки, підсумки
    mesh(loft([[.1,.001,.001],[.1,.212,.168],[.13,.222,.178],[.24,.232,.184],[.36,.236,.186],[.43,.2,.172],[.44,.001,.001]],{seg:48,rows:30}),olive,0,0,0,sp);
    for(const y of [.15,.2,.25,.3,.35]){const t=mesh(new T.TorusGeometry(1,.032,6,56),dark,0,y,0,sp);t.rotation.x=PI/2;const k=.226+.012*smooth(.1,.3,y);t.scale.set(k,k*.8,.2)}
    for(const s of [-1,1]){const st=mesh(new T.TorusGeometry(.115,.026,8,26,PI),olive,s*.135,.43,0,sp);st.rotation.y=PI/2;st.scale.set(1.3,.72,1)}
    for(let i=0;i<3;i++){const x=(i-1)*.092,ry=(i-1)*.2;box(.08,.135,.055,tan,x,.2,.212-abs(i-1)*.012,sp,ry);box(.084,.05,.062,tan2,x,.262,.214-abs(i-1)*.012,sp,ry)}
    box(.09,.1,.05,tan2,.13,.365,.185,sp,.35);box(.055,.12,.045,blk,-.15,.36,.18,sp,-.35);const an=mesh(new T.CylinderGeometry(.004,.006,.34,8),blk,-.165,.55,.17,sp);an.rotation.z=.12;
    // шарф
    mesh(loft([[.47,.001,.001],[.475,.17,.15,.03],[.51,.17,.158,.03],[.55,.15,.148,.022],[.59,.128,.13,.02],[.63,.112,.118,.018],[.645,.001,.001,.018]],{seg:60,rows:40,fold:(t,a)=>.045*sin(a*3+t*19)+.025*sin(a*7-t*31)}),scarf,0,0,0,sp);
    const tail=mesh(new T.SphereGeometry(1,28,20),scarf,.02,.475,.135,sp);tail.scale.set(.115,.105,.055);tail.rotation.x=-.25;
    // пояс, підсумки, кобура
    const B=h.J.lL.m.parent,belt=mesh(new T.TorusGeometry(1,.09,8,48),tan2,0,-.02,0,B);belt.rotation.x=PI/2;belt.scale.set(.208,.166,.3);
    box(.09,.1,.06,tan,.15,-.05,.12,B,.6);box(.08,.1,.06,tan,-.19,-.05,.07,B,-1.1);box(.1,.12,.06,olive,.2,-.05,-.02,B,1.5);
    const th=h.J.lR.a;box(.045,.19,.1,blk,-.128,-.2,.0,th);box(.03,.06,.05,blk,-.135,-.09,.02,th);for(const y of [-.15,-.26]){const t=mesh(new T.TorusGeometry(1,.06,6,30),blk,0,y,0,th);t.rotation.x=PI/2;t.scale.set(.119,.128,.2)}
    box(.05,.11,.09,tan,.125,-.17,.02,h.J.lL.a);
    for(const l of [h.J.lL,h.J.lR]){const k=mesh(new T.SphereGeometry(1,24,18),dark,0,-.03,.07,l.b);k.scale.set(.072,.105,.05);for(const y of [-.06,0,.045]){const r=mesh(new T.BoxGeometry(.1,.012,.012),blk,0,-.03+y,.118-abs(y)*.25,l.b);r.rotation.x=y*4}}
    // шеврон із прапором, як на референсі
    const flag=canvasTex(96,64,g=>{['#17171a','#c8202c','#f0b91e'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(0,i*21.4,96,22)});g.strokeStyle='#2b2f26';g.lineWidth=6;g.strokeRect(0,0,96,64)}),f=mesh(new T.PlaneGeometry(.075,.055),new T.MeshStandardMaterial({map:flag,roughness:.9}),-.0865,-.1,.012,h.J.aR.a);f.rotation.y=-PI/2;
    const gun=ITEMS.glock();gun.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(-1,0,0),new T.Vector3(0,0,1),new T.Vector3(0,1,0)));gun.position.set(0,-.095,.012);gun.scale.setScalar(1.15);h.J.aR.h.add(gun);
    const rp=ITEMS.rpg();sp.add(rp);
    h.show=p=>{const r=p.act=='rpg',du=S.duel?.p===p;gun.visible=!r&&!du&&!(p.dance>0)&&!p.down;rp.rocket.visible=r?!p.fired:p.q<=0;
      if(r){rp.position.set(-.2,.56,.16);rp.rotation.set(-.1,PI,0)}else{rp.position.set(.02,.3,-.225);rp.rotation.order='ZXY';rp.rotation.set(PI/2,0,.55)}if(r)rp.rotation.order='XYZ'};
    return h}
});
}
