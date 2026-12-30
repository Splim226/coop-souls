// ДУДАНЯ — вовк у важкій броні (за референсом): мініган, ручна гармата зі снарядом, аура з лікуванням і бронею
{
const steel=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#566d8a';g.fillRect(0,0,w,h);for(let i=0;i<70;i++){g.fillStyle=['#4b617d30','#6a82a030','#3d4f6828'][i%3];g.beginPath();g.ellipse(rnd(0,w),rnd(0,h),rnd(20,80),rnd(10,50),rnd(0,3),0,7);g.fill()}
  for(let i=0;i<60;i++){const x=rnd(0,w),y=rnd(0,h),a=rnd(-1,1),l=rnd(8,34);g.lineCap='round';g.strokeStyle='#a9bccf90';g.lineWidth=2.6;g.beginPath();g.moveTo(x,y);g.lineTo(x+cos(a)*l,y+sin(a)*l);g.stroke();g.strokeStyle='#262b33c0';g.lineWidth=1.5;g.beginPath();g.moveTo(x,y+1.4);g.lineTo(x+cos(a)*l,y+1.4+sin(a)*l);g.stroke()}grain(g,w,h,5000,.05)});
const blue=new T.MeshStandardMaterial({map:steel,roughness:.5,metalness:.12}),gold=mat(0xb9923f,{roughness:.38,metalness:.3}),dark=mat(0x202329,{roughness:.6}),iron=mat(0x4a4d52,{roughness:.45,metalness:.25}),bone=mat(0xe2d6b8,{roughness:.6});
/* --- голова вовка (одиниці голови) --- */
function shape(d){const f=max(0,d.z),q=smooth(1,.42,hypot(d.x/.47,(d.y+.2)/.4))*smooth(.2,.6,d.z);let x=d.x*.8,y=d.y*.84,z=d.z*.8;
  x+=Math.sign(d.x)*.12*exp(-(((d.y+.25)/.4)**2)-(((d.z-.1)/.5)**2))*min(1,abs(d.x)*3); // щоки
  y+=.06*exp(-((d.x/.3)**2)-(((d.y-.75)/.3)**2));z+=.72*q;x*=1+.12*q;y=lerp(y,(y+.2)*.92-.23,q);z-=.1*f*exp(-(((abs(d.x)-.33)/.13)**2)-(((d.y-.17)/.12)**2));return [x,y,z]}
const C=h=>new T.Color(h),cD=C(0x3a3c42),cG=C(0x6b6a69),cT=C(0x8f7f69),cW=C(0xe0d8c8);
function tint(p,o){const [x,y,z]=p,c=cG.clone();c.lerp(cD,smooth(.25,.8,y)*.75);c.lerp(cD,.7*exp(-(((abs(x)-.5)/.13)**2)-(((y-.12)/.2)**2)));c.lerp(cT,.5*smooth(.2,.0,abs(x))*smooth(.6,1.2,z));
  c.lerp(cW,smooth(.02,-.35,y+.12*smooth(.9,1.6,z))*smooth(-.35,.35,z)*.95);c.lerp(cW,.75*exp(-(((abs(x)-.24)/.1)**2)-(((y-.36)/.07)**2)));c.multiplyScalar(o);return c}
function wolf(){const H=new T.Group(),g=new T.SphereGeometry(1,120,90),p=g.attributes.position,co=[],d=new T.Vector3();
  for(let i=0;i<p.count;i++){d.fromBufferAttribute(p,i).normalize();const q=shape(d);p.setXYZ(i,...q);const c=tint(q,rnd(.86,1.1));co.push(c.r,c.g,c.b)}g.setAttribute('color',new T.Float32BufferAttribute(co,3));g.computeVertexNormals();
  const fur=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,side:T.DoubleSide});mesh(g,fur,0,0,0,H);
  // шерсть: тонкі пасма, освітлені як поверхня під ними, тому виглядають м'якими
  const coat=()=>{const P=[],N=[],Q=[];return {add(v,dir,n,len,w,c){const y=dir.clone().normalize(),x=y.clone().cross(n).normalize(),a=v.clone().addScaledVector(x,-w),b=v.clone().addScaledVector(x,w),t=v.clone().addScaledVector(y,len),f=b.clone().sub(a).cross(t.clone().sub(a)).dot(n)>0?[a,b,t]:[b,a,t];f.forEach(q=>{P.push(q.x,q.y,q.z);N.push(n.x,n.y,n.z);const k=q===t?1.12:.86;Q.push(c.r*k,c.g*k,c.b*k)})},
    done(p){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(Q,3));mesh(g,fur,0,0,0,p)}}};
  const A=coat(),nr=g.attributes.normal,cnt=p.count;
  for(let i=0;i<11000;i++){const k=rnd(0,cnt)|0,v=new T.Vector3().fromBufferAttribute(p,k),n=new T.Vector3().fromBufferAttribute(nr,k);if(v.z>1.42||hypot(abs(v.x)-.285,v.y-.15)<.13&&v.z>.4)continue;
    const fr=smooth(.35,1,v.z),dir=new T.Vector3(v.x*.7,-.25-.6*smooth(.1,-.5,v.y),-1.05);dir.addScaledVector(n,-dir.dot(n)).normalize().addScaledVector(n,.3-.17*fr);v.x+=rnd(-.02,.02);v.y+=rnd(-.02,.02);A.add(v.addScaledVector(n,-.012),dir,n,lerp(rnd(.13,.24),rnd(.05,.09),fr),lerp(.02,.011,fr),tint([v.x,v.y,v.z],rnd(.78,1.14)))}
  // густий комір, заправлений у броню
  const ruff=a=>.8+.12*cos(a),fc=(a,k)=>{const f=max(0,cos(a));return (f>.5?cW.clone().lerp(cG,.12+k*.35):cG.clone().lerp(k<.5?cD:cT,k*.7))};
  mesh(loft([[-1.25,.84,.84],[-.8,.84,.82],[-.5,.76,.74],[-.2,.62,.6],[.0,.4,.4]],{seg:40,rows:16}),mat(0x77736c,{roughness:1}),0,0,-.04,H);
  for(let i=0;i<5200;i++){const a=rnd(-PI,PI),y=rnd(-.82,-.1),r=lerp(.66,.86,smooth(-.1,-.8,y)),n=new T.Vector3(sin(a),.12,cos(a)).normalize();A.add(new T.Vector3(sin(a)*r,y,cos(a)*r*.98-.04),new T.Vector3(sin(a)*.42,-1,cos(a)*.42),n,rnd(.2,.34),rnd(.022,.04),fc(a,rnd()).multiplyScalar(rnd(.82,1.1)))}
  A.done(H);
  // точка на поверхні голови
  H.updateMatrixWorld(true);const skin=H.children[0],rc=new T.Raycaster(),hit=(o,d)=>{rc.set(new T.Vector3(...o),new T.Vector3(...d));return rc.intersectObject(skin,false)[0]?.point};
  // вуха
  for(const s of [-1,1]){const e=new T.Group();e.position.set(s*.46,.6,-.1);e.rotation.set(-.12,-s*.35,-s*.2);H.add(e);const o=mesh(new T.ConeGeometry(.27,.68,20),mat(0x47484d,{roughness:.95}),0,.26,0,e);o.scale.z=.5;const n=mesh(new T.ConeGeometry(.17,.5,18),mat(0xb39a86,{roughness:.95}),0,.22,.075,e);n.scale.z=.42;
    const E=coat(),fz=new T.Vector3(0,.2,1).normalize();for(let i=0;i<420;i++){const k=rnd(),q=rnd(-1,1),sd=i%3,z=sd?-1:1,w=.26*(1-k);E.add(new T.Vector3(q*w,k*.6-.08,z*.13*(1-k)*Math.sqrt(1-q*q*.95)+(sd?0:.01)),new T.Vector3(-q*.3+(sd?0:-q*.5),1,0),sd?new T.Vector3(q,.2,-1).normalize():fz,rnd(.09,.17),.018,(sd?cG.clone().lerp(cD,rnd(.2,1)):abs(q)>.6?cD.clone():cW.clone().lerp(cT,rnd(.1,.8))).multiplyScalar(rnd(.8,1.1)))}E.done(e);
    // очі
    const y=new T.Group();y.position.copy(hit([s*.285,.15,4],[0,0,-1])).z-=.012;y.rotation.set(-.12,s*.42,s*.2);H.add(y);const rm=mesh(new T.SphereGeometry(1,24,16),mat(0x17140f,{roughness:.5}),0,0,0,y);rm.scale.set(.118,.07,.05);const ey=mesh(new T.SphereGeometry(1,24,16),mat(0xe09a1c,{roughness:.12,emissive:0x5a3000,emissiveIntensity:.6}),0,.0,.026,y);ey.scale.set(.085,.062,.05);const pu=mesh(new T.SphereGeometry(1,16,12),mat(0x060505,{roughness:.1}),0,0,.062,y);pu.scale.set(.03,.034,.018);const gl=mesh(new T.SphereGeometry(.011,8,8),new T.MeshBasicMaterial({color:0xffffff}),-.022,.022,.078,y);
    const br=mesh(new T.SphereGeometry(1,20,12),mat(0x55534f,{roughness:.95}),0,.074,.03,y);br.scale.set(.125,.022,.05);br.rotation.z=s*.12;
    // рот
    const mp=[...[0,.07,.14].map(x=>hit([s*x,-.36-x*.2,4],[0,0,-1])),...[1.38,1.22,1.06,.92].map((z,i)=>hit([s*3,-.4+i*.018,z],[-s,0,0]))].filter(Boolean);
    if(mp.length>2)mesh(new T.TubeGeometry(new T.CatmullRomCurve3(mp),36,.0125,6),mat(0x15110f),0,0,0,H)}
  const nz=hit([0,-.2,4],[0,0,-1]).z;
  const ns=mesh(new T.SphereGeometry(1,24,18),mat(0x0f0f11,{roughness:.28}),0,-.19,nz-.02,H);ns.scale.set(.15,.105,.1);for(const s of [-1,1]){const n=mesh(new T.SphereGeometry(.03,10,8),mat(0x000000),s*.065,-.205,nz+.055,H);n.scale.y=.7}
  return H}
const MG=[-.19,.03,.3];
const K={w:.8,skin:0x3f526c,shape,build:wolf};
const TR=[[-.14,.001,.001],[-.14,.2,.17],[-.06,.205,.172],[.04,.2,.17],[.1,.24,.2],[.18,.3,.235,.01],[.3,.335,.25,.02],[.4,.33,.235,.012],[.47,.29,.2,0],[.52,.235,.18,-.005],[.55,.2,.17,-.005],[.555,.001,.001]];
addChar({
  id:'dudania', name:'Дуданя', role:'tank',
  hp:135, walk:3.3, run:5, scale:1.13,
  attack:{name:'Мініган',about:'затисни: стовбури розкручуються і стріляють дуже швидко',icon:'minigun',style:'mini',item:'bullet',dmg:1,cd:.05,speed:62,size:.75,spin:.3},
  q:{name:'Х.У.Й Дудані',about:'величезний снаряд із ручної гармати, вибухає й дістає всіх поруч',icon:'shell',type:'rpg',shell:true,dmg:60,radius:2.6,speed:20,cd:15},
  e:{name:'Аура',about:'виє й накриває аурою себе та союзників поруч',icon:'ward',type:'ward',time:15,heal:5,armor:5,radius:6,cd:20},
  hands:{skin:0x46597a,nail:0x5f7899,sleeve:blue,cuff:0xb9923f},
  body(){
    const h=human({k:K,torso:TR,top:blue,trim:dark,pants:dark,legMat:blue,
      pelvis:[[-.2,.001,.001],[-.19,.12,.12],[-.12,.21,.175],[-.04,.225,.185],[.04,.21,.175],[.06,.001,.001]],
      neck:[[.5,.16,.15],[.6,.13,.13],[.7,.1,.1]],collar:[.5,.1,0],headY:.555,headS:.185,
      arm:[[.05,.001,.001],[.04,.06,.066],[.01,.095,.105],[-.1,.095,.103],[-.2,.08,.085],[-.262,.07,.074],[-.275,.1,.106],[-.32,.108,.115],[-.42,.1,.106],[-.5,.086,.092],[-.545,.078,.084],[-.552,.03,.03]],
      leg:[[.02,.001,.001],[0,.12,.13],[-.1,.138,.15],[-.25,.13,.14],[-.36,.112,.122],[-.4,.12,.13],[-.44,.15,.16],[-.5,.142,.156],[-.62,.142,.158],[-.74,.155,.168],[-.795,.16,.172],[-.805,.11,.12],[-.866,.1,.11]],
      shX:.335,shY:.45,legX:.145,armOut:.32,shoe:0x43566f,sole:0x24262b});
    const sp=h.spine,B=h.J.lL.m.parent,box=(w,hh,d,m,x,y,z,p=sp,rx=0,ry=0,rz=0)=>{const o=mesh(new T.BoxGeometry(w,hh,d),m,x,y,z,p);o.rotation.set(rx,ry,rz);return o},ball=(r,m,x,y,z,p,sx=1,sy=1,sz=1)=>{const o=mesh(new T.SphereGeometry(r,30,22),m,x,y,z,p);o.scale.set(sx,sy,sz);return o},ring=(R1,r,m,x,y,z,p,rx=PI/2)=>{const o=mesh(new T.TorusGeometry(R1,r,10,46),m,x,y,z,p);o.rotation.x=rx;return o};
    // високий комір, гофра на животі, пояс
    mesh(loft([[.47,.001,.001],[.475,.215,.2],[.53,.225,.212],[.585,.212,.2],[.592,.195,.184],[.55,.18,.17]],{seg:48,rows:26}),blue,0,0,0,sp);ring(.205,.012,iron,0,.588,0,sp).scale.set(1,.94,1);for(let i=0;i<9;i++){const a=(i-4)*.36;ball(.009,gold,sin(a)*.226,.545,cos(a)*.214,sp)}
    for(let i=0;i<5;i++){const t=ring(1,.05,dark,0,-.085+i*.036,0,sp);t.scale.set(.208,.176,.3)}ring(1,.12,dark,0,.0,0,B).scale.set(.226,.187,.28);box(.12,.08,.04,gold,0,.0,.2,B);ball(.026,bone,0,0,.222,B);for(const s of [-1,1])box(.1,.13,.09,mat(0x4a3b2c,{roughness:.8}),s*.21,-.04,.04,B,0,s*1.1);
    // нагрудний знак: крила й череп, намисто з іклів
    const Z=(x,y)=>{let lo=0,hi=1;for(let n=0;n<20;n++){const m=(lo+hi)/2;ringAt(TR,m)[0]<y?lo=m:hi=m}const r=ringAt(TR,lo);return (r[3]||0)+r[2]*Math.sqrt(max(0,1-(x/r[1])**2))};
    for(const s of [-1,1]){for(let i=0;i<7;i++){const l=.135-.0125*i,x=s*(.045+l/2),y=.4-.024*i,f=mesh(new T.CapsuleGeometry(.0125,l,4,8),gold,x,y+.014,Z(x,y)+.012,sp);f.rotation.set(0,s*(.35+.0*i),PI/2+s*(.28-.07*i));f.rotation.order='YXZ'}
      for(let i=0;i<4;i++){const x=s*(.068+i*.044),y=.42+x*x*1.0,t=mesh(new T.ConeGeometry(.011,.058,10),bone,x,y-.03,Z(x,y)+.03,sp);t.rotation.set(PI-.15,0,s*.12)}}
    ball(.047,bone,0,.375,Z(0,.375)+.018,sp,1,1.02,.8);box(.05,.034,.036,bone,0,.33,Z(0,.33)+.028,sp);for(const s of [-1,1])ball(.0135,dark,s*.018,.375,Z(0,.375)+.054,sp,1,1.1,.6);ball(.007,dark,0,.354,Z(0,.35)+.056,sp);
    const cord=new T.CatmullRomCurve3([-.235,-.18,-.12,-.06,0,.06,.12,.18,.235].map(x=>new T.Vector3(x,.42+x*x,Z(x,.42+x*x)+.022)));mesh(new T.TubeGeometry(cord,30,.005,6),dark,0,0,0,sp);
    // ранець
    box(.34,.3,.16,blue,0,.36,-.27,sp);box(.16,.36,.1,iron,0,.36,-.34,sp);box(.2,.07,.18,blue,0,.55,-.27,sp);for(const s of [-1,1]){ball(.105,blue,s*.235,.53,-.29,sp);const v=mesh(new T.CylinderGeometry(.05,.062,.1,20),iron,s*.32,.565,-.3,sp);v.rotation.z=-s*1.1;ring(.1,.012,iron,s*.235,.53,-.29,sp,0);const c=mesh(new T.CylinderGeometry(.045,.045,.28,18),dark,s*.13,.3,-.34,sp)}
    // наплічники із золотим обідком
    for(const s of [-1,1]){const A=s>0?h.J.aL.a:h.J.aR.a,P=new T.Group();P.position.set(s*.035,.03,0);P.rotation.z=s*.32;A.add(P);const g=new T.SphereGeometry(.2,40,22,0,2*PI,0,PI*.56);mesh(g,blue,0,-.03,0,P).scale.set(.92,1,1.06);mesh(g,new T.MeshStandardMaterial({color:0x1b1f27,roughness:.8,side:T.BackSide}),0,-.03,0,P).scale.set(.9,.98,1.04);
      const t=ring(.197,.017,gold,0,-.066,0,P);t.scale.set(.92,1.06,1.7);for(let i=0;i<12;i++){const a=i/12*2*PI;ball(.0075,iron,sin(a)*.194,-.066,cos(a)*.222,P)}
      // знак вовка на наплічнику
      const w=new T.Shape();[[-.5,.1],[-.42,.62],[-.2,.36],[.02,.7],[.16,.3],[.62,.06],[.6,-.14],[.2,-.12],[.5,-.3],[.42,-.42],[.05,-.36],[-.12,-.62],[-.2,-.38],[-.42,-.6],[-.4,-.25],[-.66,-.3]].forEach(([x,y],i)=>w[i?'lineTo':'moveTo'](-x*.085*s,y*.085));const wg=new T.ExtrudeGeometry(w,{depth:.02,bevelEnabled:true,bevelThickness:.004,bevelSize:.003,bevelSegments:1}),gp=wg.attributes.position;for(let i=0;i<gp.count;i++)gp.setZ(i,gp.getZ(i)-(gp.getX(i)**2+gp.getY(i)**2)/.39);wg.computeVertexNormals();const em=mesh(wg,dark,s*.17,.035,0,P);em.rotation.order='YXZ';em.rotation.set(-.33,s*PI/2,0);
      const F=s>0?h.J.aL.b:h.J.aR.b;const c=ring(.092,.012,gold,0,-.235,0,F);c.scale.set(1,1.06,1.8);box(.05,.05,.02,dark,s*.08,-.1,.06,F,0,s*.7);ball(.008,mat(0xd23a2a,{emissive:0x8a1208}),s*.092,-.09,.07,F);
      const Lg=s>0?h.J.lL.b:h.J.lR.b;ball(.098,blue,0,-.01,.085,Lg,1,1.05,.75);const k=ring(.1,.014,iron,0,-.01,.09,Lg,0);const b=mesh(new T.SphereGeometry(1,28,18,0,2*PI,0,PI/2),blue,s*.012,-.47,.075,Lg);b.scale.set(.112,.15,.235);const so=mesh(new T.CylinderGeometry(1,1,1,40),dark,s*.012,-.475,.08,Lg).scale.set(.12,.045,.25);const tc=mesh(new T.SphereGeometry(1,24,14,0,2*PI,0,PI/2),iron,s*.012,-.462,.2,Lg);tc.scale.set(.1,.085,.125)}
    // мініган і гармата
    const mg=ITEMS.minigun();mg.scale.setScalar(1.05);sp.add(mg);const cn=ITEMS.cannon();cn.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(-1,0,0),new T.Vector3(0,0,1),new T.Vector3(0,1,0)));cn.position.set(0,-.09,.02);cn.scale.setScalar(1.15);h.J.aR.h.add(cn);
    h.show=p=>{const r=p.act=='rpg',off=p.dance>0||p.down,m=S.mode=='menu'||S.mode=='lobby';mg.visible=!off&&!r;cn.visible=r&&!off;cn.rocket.visible=!p.fired;const f=p.mgT>0&&S.mode=='play';mg.barrels.rotation.z+=(p.spin||0)*.55;mg.position.set(MG[0],MG[1]+(f?.006*sin(S.time*90):0),MG[2]);mg.rotation.set(m?.1:.03,PI+(m?.42:.12),0);mg.flash.visible=f&&sin(S.time*95)>0};
    return h}
});
}
