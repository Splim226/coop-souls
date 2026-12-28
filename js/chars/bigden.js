// БІГ ДЕН (за фото): великий, у капелюсі з чорними пасмами, темній куртці з синім коміром і флісці з візерунком
{
/* --- обличчя: форма тут, риси намальовано на текстурі (вид спереду) --- */
function shape(d){
  let x=d.x*.79,y=d.y,z=d.z*.89;const f=smooth(.05,.5,d.z);
  x*=1+.1*exp(-(((y+.45)/.3)**2));z*=1+.05*exp(-(((y+.55)/.3)**2));y*=y<0?1.06:1;
  const G=(cx,cy,sx,sy)=>exp(-(((x-cx)/sx)**2)-(((y-cy)/sy)**2)),G2=(cx,cy,sx,sy)=>G(cx,cy,sx,sy)+G(-cx,cy,sx,sy);
  z+=f*(-.05*exp(-((x/.6)**2))+.05*G2(.27,.2,.22,.07)-.065*G2(.26,.04,.14,.08)+.055*G2(.28,.02,.115,.06)
    +.075*G(0,.03,.085,.17)+.1*G(0,-.15,.1,.12)+.14*G(0,-.25,.115,.085)+.085*G2(.12,-.275,.06,.052)
    +.05*G2(.45,-.22,.2,.17)+.06*G(0,-.52,.25,.13)+.04*G(0,-.475,.16,.038)+.058*G(0,-.572,.14,.044)-.03*G(0,-.67,.16,.04)+.15*G(0,-.88,.24,.17));
  return [x,y,z]}
function paint(g){const {X,Y,blob,path}=faceKit(g);
  g.fillStyle='#e9b79c';g.fillRect(0,0,1024,1024);
  for(const s of [-1,1]){blob(s*.45,-.22,.3,.24,'#d97e6c','68');blob(s*.27,.07,.22,.13,'#a5644f','50');blob(s*.13,-.05,.06,.2,'#b27059','40');blob(s*.66,-.5,.2,.4,'#b27459','50')}
  blob(0,-.26,.17,.1,'#d6796a','60');blob(0,-.35,.19,.035,'#8f5040','78');blob(0,-.685,.18,.045,'#a46650','70');blob(0,-.2,.04,.1,'#ffe9d8','50');
  // щетина
  for(let i=0;i<5200;i++){const x=rnd(-.66,.66),y=rnd(-1.02,-.38),w=y<-.63?clamp(1.15-abs(x)*1.1):abs(x)>.24?clamp((abs(x)-.3)*2.2)*.6:y>-.45?.6:0;if(rnd()<w){g.fillStyle=['#6b4a3550','#83604650','#5a3d2c50'][i%3];g.fillRect(X(x),Y(y),2,4)}}
  blob(0,-.86,.4,.2,'#7d5a45','48');
  for(const s of [-1,1]){
    blob(s*.075,-.318,.05,.024,'#54281f','e0');blob(s*.165,-.27,.03,.06,'#a05c4b','60');
    // примружене око: важка верхня повіка, райдужка видна наполовину
    const eye=[[s*.15,-.012],[s*.2,.034,s*.33,.042,s*.412,.008],[s*.355,-.042,s*.225,-.052,s*.15,-.012]];
    g.save();path(eye,1);g.clip();g.fillStyle='#e6d9d2';g.fillRect(0,0,1024,1024);const cx=X(s*.28),cy=Y(.014),q=g.createRadialGradient(cx,cy,3,cx,cy,27);q.addColorStop(0,'#121110');q.addColorStop(.4,'#121110');q.addColorStop(.48,'#6b6a58');q.addColorStop(.8,'#7f8a82');q.addColorStop(1,'#3a413e');g.fillStyle=q;g.beginPath();g.arc(cx,cy,27,0,7);g.fill();
    g.fillStyle='#3a211b80';g.fillRect(cx-90,Y(.05),180,20);g.fillStyle='#ffffffdd';g.beginPath();g.arc(cx-6,cy+1,3.4,0,7);g.fill();g.restore();
    g.lineCap='round';g.fillStyle='#3b241b';path([[s*.148,-.012],[s*.2,.035,s*.33,.044,s*.425,.008],[s*.33,.062,s*.2,.05,s*.148,-.012]],1);g.fill();
    g.strokeStyle='#8f553f90';g.lineWidth=5;path([[s*.16,.045],[s*.22,.098,s*.33,.108,s*.43,.056]]);g.stroke();g.strokeStyle='#8a4f3e78';g.lineWidth=3.5;path([[s*.4,.004],[s*.35,-.046,s*.23,-.056,s*.16,-.018]]);g.stroke();blob(s*.29,-.085,.13,.03,'#a8634f','60');
    // густа брова
    const br=[[s*.1,.165],[s*.18,.222,s*.3,.262,s*.37,.25],[s*.44,.232,s*.51,.165],[s*.42,.198,s*.35,.192],[s*.22,.166,s*.11,.112]];
    g.save();g.shadowColor='#6b4b35';g.shadowBlur=10;g.fillStyle='#6b4b3590';path(br,1);g.fill();path(br,1);g.clip();g.lineWidth=2.6;for(let i=0;i<230;i++){const t=rnd(),x=lerp(.1,.51,t),y=lerp(.1,.26,rnd());g.strokeStyle=['#5a3e2bc0','#7a583fc0','#4a3222b0'][i%3];path([[s*x,y],[s*(x+.034),y+lerp(.032,-.014,t)]]);g.stroke()}g.restore()}
  // повні губи
  const up=[[-.21,-.53],[-.14,-.49,-.085,-.458,-.045,-.455],[-.02,-.453,0,-.466],[.02,-.453,.045,-.455],[.085,-.458,.14,-.49,.21,-.53],[.1,-.522,0,-.532],[-.1,-.522,-.21,-.53]],low=[[-.21,-.53],[-.1,-.522,0,-.532],[.1,-.522,.21,-.53],[.145,-.61,.08,-.64,0,-.64],[-.08,-.64,-.145,-.61,-.21,-.53]];
  g.save();g.shadowBlur=12;g.shadowColor='#d08c7c';g.fillStyle='#c97a70';path(up,1);g.fill();g.fillStyle='#d9908a';path(low,1);g.fill();g.restore();blob(0,-.58,.1,.024,'#f4c4ba','88');
  g.strokeStyle='#7e3d36';g.lineWidth=4;path([[-.2,-.53],[-.1,-.521,0,-.534],[.1,-.521,.2,-.53]]);g.stroke()}
const K={skin:0xe2ad92,w:.8,shape,build(){const H=paintedHead(shape,paint),sk=mat(0xdfa286,{roughness:.6});for(const s of [-1,1]){const e=mesh(new T.SphereGeometry(1,20,16),sk,s*.84,-.04,-.04,H);e.scale.set(.06,.2,.13);e.rotation.set(0,s*.35,-s*.1)}
  // сигарета в кутику рота
  const c=H.cig=new T.Group();c.position.set(-.1,-.53,.93);c.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-.62,-.3,.72).normalize());mesh(new T.CylinderGeometry(.034,.034,.18,14),mat(0xd99a4e,{roughness:.8}),0,.06,0,c);mesh(new T.CylinderGeometry(.034,.034,.4,14),mat(0xf6f3ee,{roughness:.8}),0,.35,0,c);mesh(new T.CylinderGeometry(.027,.027,.01,14),mat(0x8a6a44),0,.553,0,c);H.add(c);
  const t=H.tongue=mesh(new T.SphereGeometry(1,16,12),mat(0xd9606a,{roughness:.35}),0,-.6,.98,H);t.scale.set(.1,.035,.2);t.rotation.x=.5;t.visible=false;return H}};
function hat(){const H=new T.Group(),m=mat(0x47464c,{roughness:.96}),b=mat(0x1d1d21,{roughness:.6});
  mesh(loft([[.4,.93,1.02],[.62,.95,1.04],[.85,.93,1.02],[1.05,.83,.92],[1.2,.6,.68],[1.27,.3,.35],[1.285,.001,.001]],{seg:48,rows:40}),m,0,0,0,H);
  const g=new T.RingGeometry(.78,1.42,72,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),r=hypot(x,y),a=atan2(x,y),q=clamp((r-.9)/.52);p.setXYZ(i,x*.98,.42+.17*q*q*(.55+.45*sin(a)**2)-.02*q,y*1.04)}g.computeVertexNormals();const br=mesh(g,mat(0x47464c,{roughness:.96,side:T.DoubleSide}),0,0,0,H);br.castShadow=true;
  const e=[];for(let i=0;i<=72;i++){const a=i/72*2*PI;e.push(new T.Vector3(sin(a)*1.42*.98,.42+.17*(.55+.45*sin(a)**2)-.02,cos(a)*1.42*1.04))}mesh(new T.TubeGeometry(new T.CatmullRomCurve3(e,true),96,.022,6,true),b,0,0,0,H);
  mesh(loft([[.43,.945,1.035],[.6,.965,1.055]],{seg:48,rows:4}),b,0,0,0,H);H.rotation.x=-.1;H.position.y=.06;return H}
// чорні пасма, що звисають з-під капелюха: косичка зі срібною ниткою, донизу — кучері
function locks(){const H=new T.Group();H.L=[];
  for(const s of [-1,1]){const G=new T.Group(),top=new T.Vector3(s*.95,.42,.12),c=new T.CatmullRomCurve3([[0,0,0],[.05,-.8,.1],[.1,-1.5,.42],[.06,-2.1,1.08],[.02,-2.7,1.42],[-.02,-3.35,1.52]].map(q=>new T.Vector3(s*q[0],q[1],q[2]))),L=[],X=new T.Vector3(1,0,0),Z=new T.Vector3(0,.3,1).normalize();
    const tube=(t0,t1,n,r,col,off)=>{const P=[];for(let i=0;i<=n;i++){const t=lerp(t0,t1,i/n),[a,q]=off(t,i/n);P.push(c.getPoint(t).addScaledVector(X,sin(a)*q).addScaledVector(Z,cos(a)*q))}L.push([new T.TubeGeometry(new T.CatmullRomCurve3(P),n,r,5),null,col])};
    for(let k=0;k<3;k++)tube(0,.8,70,.047,[0x17130f,0x211a15,0x120f0c][k],t=>[t*46+k*2.094,.04]);
    tube(0,.82,90,.011,0xd9dce2,t=>[t*46+1,.088]);
    for(let i=0;i<46;i++){const t0=rnd(.52,.84),a=rnd(0,7),w=rnd(5,11),R=rnd(.06,.2);tube(t0,min(1,t0+rnd(.12,.26)),16,rnd(.012,.024),[0x17130f,0x241c16,0x0f0c0a][i%3],(t,q)=>[a+q*w,R*smooth(0,.45,q)+.03])}
    mesh(merge(L),new T.MeshStandardMaterial({vertexColors:true,roughness:.55}),0,0,0,G);G.position.copy(top);H.add(G);H.L.push(G)}
  return H}
/* --- одяг --- */
const TR=[[-.17,.001,.001],[-.17,.27,.215],[-.13,.283,.232,.01],[-.03,.288,.24,.022],[.08,.285,.236,.024],[.2,.288,.228,.018],[.32,.296,.216,.008],[.42,.298,.196,0],[.48,.28,.172,-.006],[.53,.21,.145,-.01],[.558,.14,.122,-.006],[.566,.12,.11,-.002]];
const fleece=(g,x,y,w,h)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle='#b8a486';g.fillRect(x,y,w,h);for(let i=0;i<260;i++){g.fillStyle=['#8c6f52','#d6c6a8','#6e563f','#a48a68'][i%4]+'90';g.beginPath();g.ellipse(x+rnd(0,w),y+rnd(0,h),rnd(3,13),rnd(2,7),rnd(0,3),0,7);g.fill()}
  for(let r=0,Yy=y+18;Yy<y+h;r++,Yy+=46){if(r%2){g.fillStyle='#3f4d78';for(let i=x-10;i<x+w+20;i+=24){g.beginPath();g.moveTo(i,Yy);g.lineTo(i+12,Yy-9);g.lineTo(i+20,Yy);g.lineTo(i+12,Yy+9);g.fill();g.fillRect(i-4,Yy-1.5,28,3)}}else{g.strokeStyle='#e6d9bf';g.lineWidth=4;g.beginPath();for(let i=x-10;i<=x+w+10;i+=11)g.lineTo(i,Yy+((i/11|0)%2?8:-8));g.stroke()}}grain(g,x+w,y+h,1500,.06);g.restore()};
const jacketTex=canvasTex(1024,512,(g,w,h)=>{g.fillStyle='#2b3242';g.fillRect(0,0,w,h);grain(g,w,h,5000,.05);
  const cx=512,V=[[cx-150,0],[cx-118,150],[cx-84,h],[cx+84,h],[cx+118,150],[cx+150,0]];g.save();g.beginPath();V.forEach(p=>g.lineTo(...p));g.closePath();g.clip();fleece(g,cx-160,0,320,h);g.restore();
  g.fillStyle='#17191f';g.fillRect(cx-5,0,10,h);g.fillStyle='#8d949c';for(let y=0;y<h;y+=5)g.fillRect(cx-3,y,6,2.4);g.fillStyle='#c5cad0';g.fillRect(cx-6,118,12,30);
  // виворіт коміра — синій
  for(const s of [-1,1]){g.fillStyle=s<0?'#3f7fd6':'#344872';g.beginPath();g.moveTo(cx+s*152,0);g.lineTo(cx+s*262,0);g.lineTo(cx+s*250,96);g.lineTo(cx+s*196,186);g.lineTo(cx+s*120,150);g.closePath();g.fill();g.strokeStyle='#ffffff40';g.lineWidth=2;g.setLineDash([6,5]);g.beginPath();g.moveTo(cx+s*252,6);g.lineTo(cx+s*241,92);g.lineTo(cx+s*193,174);g.stroke();g.setLineDash([]);g.strokeStyle='#151922';g.lineWidth=4;g.beginPath();g.moveTo(cx+s*120,150);g.lineTo(cx+s*85,h);g.stroke()}
  g.strokeStyle='#1c212d';g.lineWidth=3;for(const s of [-1,1])g.strokeRect(cx+s*205-46,330,92,84)});
const jacket=new T.MeshStandardMaterial({map:jacketTex,roughness:.88}),navy=mat(0x2b3242,{roughness:.88}),flTex=canvasTex(512,128,(g,w,h)=>fleece(g,0,0,w,h)),fl=new T.MeshStandardMaterial({map:flTex,roughness:.98,side:T.DoubleSide});
addChar({
  id:'bigden', name:'Біг Ден',
  hp:120, walk:3.5, run:5.4, scale:1.05,
  attack:{name:'Зірка',about:'зірка Давида летить, як сюрикен',icon:'star',style:'throw',item:'star',dmg:12,cd:.6,speed:23,size:2.5,flat:true},
  q:{name:'Тарілка',about:'облизує тарілку й атакує втричі швидше',icon:'dish',type:'lick',mult:3,time:6,cd:18},
  e:{name:'Пиво',about:'п’є й нерозбірливо говорить: вороги поруч б’ють на 50% повільніше',icon:'beer',type:'beer',count:3,slow:.5,radius:6,time:6,cd:20,
    lines:['Ик!.. слхай сюди, я тбе щас шо скжу…','Бллрм… та я ж не пв… не пивний!','Ммгх… а де моя трлка?.. ик!','Пцани… я вас так цей… лблю…']},
  hands:{skin:K.skin,sleeve:navy,cuff:0x1c212d},
  body(){
    const hair=messyHair(K,{cap:0x6d5239,colors:[0x8a6b4b,0x75593d,0x9a7a57,0x654b33],front:[.36,.52],side:[.05,.3],back:[-.35,.0],lift:.3});const lk=locks();hair.add(hat(),lk);
    const h=human({k:K,hair,torso:TR,fold:(t,a,y)=>.014*sin(a*6+y*30)*smooth(.35,-.1,y+0||0)*(abs(a)>.7?1:0),top:jacket,sleeve:navy,trim:mat(0x1c212d),pants:mat(0x23262e,{roughness:.92}),
      pelvis:[[-.2,.001,.001],[-.19,.13,.12],[-.13,.225,.18],[-.04,.245,.195,.006],[.03,.24,.19,.01],[.05,.001,.001]],
      neck:[[.48,.12,.115,-.006],[.56,.108,.11,0],[.62,.102,.106,.004],[.7,.096,.1,.01],[.77,.08,.088,.012]],collar:[.552,.128,-.002,.9],headY:.63,headS:.148,
      arm:[[.055,.001,.001],[.046,.05,.056],[.012,.088,.1],[-.07,.1,.108],[-.18,.092,.098],[-.285,.082,.086],[-.38,.078,.081],[-.48,.068,.071],[-.54,.06,.062],[-.55,.05,.052],[-.552,.02,.02]],
      leg:[[.03,.001,.001],[.01,.115,.13],[-.09,.136,.15],[-.24,.124,.138],[-.4,.106,.114],[-.56,.1,.108,-.006],[-.72,.094,.102,-.006],[-.83,.09,.1],[-.858,.075,.085],[-.866,.05,.06]],
      shX:.272,shY:.47,legX:.118,armOut:.28,shoe:0x1f1c1a,sole:0x3a3532});
    // стійка-комір флісу
    const co=mesh(loft([[.52,.162,.138,-.01],[.555,.144,.13,-.004],[.59,.137,.13,.0],[.602,.14,.133,.0]],{seg:40,rows:14,fold:(t,a)=>.02*sin(a*3+1)}),fl,0,0,0,h.spine);co.rotation.x=.1;
    const st=ITEMS.star(),di=ITEMS.dish(),be=ITEMS.beer(),hd=h.neck.children[0];st.position.set(.04,-.11,.02);st.rotation.set(0,0,PI/2-.2);st.scale.setScalar(1.3);h.J.aR.h.add(st);
    di.position.set(.09,-.15,.02);di.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(.1,.5,.86).normalize());di.scale.setScalar(1.25);h.J.aR.h.add(di);be.position.set(-.02,-.12,.1);be.rotation.set(1.75,0,0);be.scale.setScalar(.85);h.J.aR.h.add(be);
    h.show=p=>{const a=p.act;lk.L.forEach((g,i)=>{const w=min(1,p.speed/4);g.rotation.set(-.03-.07*w*abs(sin(p.step)),0,(.02+.05*w)*sin(S.time*1.6+p.step+i*.8))});st.visible=!(a=='throw'&&p.fired)&&a!='lick'&&a!='beer'&&!(p.dance>0);di.visible=a=='lick';di.stain.opacity=a=='lick'?clamp(1.05-p.t):1;be.visible=a=='beer';hd.tongue.visible=a=='lick'&&p.t>.2;hd.tongue.position.y=-.6+.06*sin(p.t*16);hd.cig.visible=a!='lick'&&a!='beer'};
    return h}
});
}
