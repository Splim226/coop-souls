// ПОСУДА — підтримка (за фото): довге темне волосся, вільна чорна футболка, широкі чорні штани, шльопанці
{
const tee=mat(0x17171a,{roughness:.95}),teeTrim=mat(0x101012,{roughness:.95}),pants=mat(0x1c1c20,{roughness:.88});
const K={skin:0xe9c0a9,shape,build:face};
/* --- обличчя за фото: м'який овал, форма — тут, риси намальовано на текстурі (вид спереду) --- */
function shape(d){
  let x=d.x*.705,y=d.y,z=d.z*.87;const f=smooth(.05,.5,d.z),lo=smooth(0,-1,y);
  x*=1-.03*lo+.035*exp(-(((y+.36)/.3)**2));y*=y<0?1.07:1;
  const G=(cx,cy,sx,sy)=>exp(-(((x-cx)/sx)**2)-(((y-cy)/sy)**2)),G2=(cx,cy,sx,sy)=>G(cx,cy,sx,sy)+G(-cx,cy,sx,sy);
  z+=f*(-.045*exp(-((x/.6)**2))+.025*G2(.27,.2,.2,.07)-.07*G2(.25,.035,.14,.09)+.05*G2(.27,.015,.11,.055)
    +.055*G(0,.04,.075,.18)+.085*G(0,-.15,.085,.13)+.125*G(0,-.262,.098,.082)+.06*G2(.095,-.285,.05,.046)
    +.03*G2(.42,-.2,.18,.17)+.055*G(0,-.53,.23,.13)+.034*G(0,-.485,.14,.036)+.05*G(0,-.575,.12,.04)-.022*G(0,-.665,.13,.04)+.17*G(0,-.93,.24,.2));
  return [x,y,z]}
const PX=465,X=x=>512+x*PX,Y=y=>(1.06-y)*PX;
function paint(g){
  g.fillStyle='#f0c5aa';g.fillRect(0,0,1024,1024);
  const blob=(x,y,rx,ry,c,a)=>{g.save();g.translate(X(x),Y(y));g.scale(rx*PX,ry*PX);const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,c+a);q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()};
  const path=(P,close)=>{g.beginPath();g.moveTo(X(P[0][0]),Y(P[0][1]));for(const q of P.slice(1))q.length==6?g.bezierCurveTo(X(q[0]),Y(q[1]),X(q[2]),Y(q[3]),X(q[4]),Y(q[5])):q.length==4?g.quadraticCurveTo(X(q[0]),Y(q[1]),X(q[2]),Y(q[3])):g.lineTo(X(q[0]),Y(q[1]));if(close)g.closePath()};
  for(const s of [-1,1]){blob(s*.42,-.24,.27,.2,'#e08a7c','70');blob(s*.25,.06,.2,.12,'#a86f5e','48');blob(s*.09,-.02,.06,.22,'#b57d68','40');blob(s*.62,-.55,.22,.4,'#c08a72','50')}
  blob(0,-.27,.12,.09,'#dd8c7c','58');blob(0,-.345,.13,.035,'#94594b','70');blob(0,-.675,.15,.045,'#b27562','60');blob(0,-.41,.035,.06,'#c58d79','50');blob(0,-.22,.028,.1,'#fff1e6','58');blob(0,.42,.4,.2,'#fbe3d3','50');
  for(const s of [-1,1]){
    blob(s*.06,-.325,.04,.02,'#5a2c22','d0');blob(s*.118,-.29,.03,.05,'#a8685a','50');
    // око: мигдалеподібне, спокійне; сіро-блакитна райдужка
    const eye=[[s*.15,-.012],[s*.19,.07,s*.32,.088,s*.402,.026],[s*.355,-.042,s*.225,-.056,s*.15,-.012]];
    g.save();path(eye,1);g.clip();g.fillStyle='#eee6e1';g.fillRect(0,0,1024,1024);
    const cx=X(s*.272),cy=Y(.018),q=g.createRadialGradient(cx,cy,3,cx,cy,28);q.addColorStop(0,'#101314');q.addColorStop(.4,'#101314');q.addColorStop(.47,'#6d726a');q.addColorStop(.72,'#8b999c');q.addColorStop(.9,'#5b6a72');q.addColorStop(1,'#333f46');g.fillStyle=q;g.beginPath();g.arc(cx,cy,28,0,7);g.fill();
    const sh=g.createLinearGradient(0,Y(.08),0,Y(-.0));sh.addColorStop(0,'#3a211bd0');sh.addColorStop(1,'#3a211b00');g.fillStyle=sh;g.fillRect(X(s*.27)-70,Y(.1),140,60);
    g.fillStyle='#ffffffee';g.beginPath();g.arc(cx-7,cy-8,4.2,0,7);g.fill();g.fillStyle='#d99a8c';g.beginPath();g.arc(X(s*.163),Y(-.008),5,0,7);g.fill();g.restore();
    g.lineCap='round';g.lineJoin='round';
    // верхня повіка: лінія вій, що товщає назовні
    g.fillStyle='#2a1814';path([[s*.148,-.012],[s*.19,.072,s*.32,.09,s*.422,.036],[s*.32,.112,s*.19,.09,s*.148,-.012]],1);g.fill();
    blob(s*.33,.075,.11,.03,'#4a2c22','70');
    g.strokeStyle='#96614f80';g.lineWidth=4;path([[s*.17,.05],[s*.22,.112,s*.32,.124,s*.41,.074]]);g.stroke();
    g.strokeStyle='#7a4a3f70';g.lineWidth=2.4;path([[s*.385,.028],[s*.345,-.034,s*.225,-.048,s*.165,-.012]]);g.stroke();
    // брова: рівна, з м'яким вигином і тонким кінцем
    const brow=[[s*.118,.2],[s*.18,.23,s*.27,.25,s*.34,.243],[s*.4,.232,s*.468,.178],[s*.39,.205,s*.33,.203],[s*.22,.196,s*.112,.166]];
    g.save();g.shadowColor='#4b3227';g.shadowBlur=9;g.fillStyle='#4b322790';path(brow,1);g.fill();g.restore();
    g.save();path(brow,1);g.clip();g.lineWidth=2.2;for(let i=0;i<150;i++){const t=rnd()**.8,x=lerp(.09,.44,t),y=lerp(.13,.25,rnd());g.strokeStyle=['#3a251cc0','#553a2dc0','#2f1d16b0'][i%3];path([[s*x,y],[s*(x+.03),y+lerp(.028,-.012,t)]]);g.stroke()}g.restore()}
  // губи
  const up=[[-.185,-.532],[-.12,-.503,-.075,-.474,-.04,-.47],[-.02,-.468,0,-.48],[.02,-.468,.04,-.47],[.075,-.474,.12,-.503,.185,-.532],[.09,-.526,0,-.536],[-.09,-.526,-.185,-.532]],low=[[-.185,-.532],[-.09,-.526,0,-.536],[.09,-.526,.185,-.532],[.125,-.6,.07,-.628,0,-.628],[-.07,-.628,-.125,-.6,-.185,-.532]];
  g.save();g.shadowBlur=10;g.shadowColor='#cf8276';g.fillStyle='#c57169';path(up,1);g.fill();g.fillStyle='#d5877d';path(low,1);g.fill();g.restore();
  blob(0,-.572,.075,.022,'#f3b7ae','90');blob(-.03,-.478,.04,.01,'#eab0a6','70');
  g.strokeStyle='#84403b';g.lineWidth=3.2;path([[-.178,-.532],[-.09,-.525,0,-.537],[.09,-.525,.178,-.532]]);g.stroke();for(const s of [-1,1])blob(s*.19,-.534,.026,.02,'#8a4a40','80')}
function face(){
  const N=150,g=new T.SphereGeometry(1,N,N),p=g.attributes.position,uv=g.attributes.uv,d=new T.Vector3();
  for(let i=0;i<p.count;i++){d.fromBufferAttribute(p,i).normalize();const [x,y,z]=shape(d);p.setXYZ(i,x,y,z);const u=d.z<0?(Math.sign(x)||1)*.76:x;uv.setXY(i,X(u)/1024,1-Y(y)/1024)}
  g.computeVertexNormals();const n=g.attributes.normal;for(let j=0;j<=N;j++){const a=j*(N+1),b=a+N,v=new T.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}
  const H=new T.Group();mesh(g,new T.MeshStandardMaterial({map:canvasTex(1024,1024,paint),roughness:.58}),0,0,0,H);return H}
// пряме волосся з проділом: пасма лягають по голові й спадають на груди, плечі та спину
function longHair(){
  const H=new T.Group(),list=[],cs=[0x3a2b22,0x30231b,0x45342a,0x281c16],d=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3();
  {const g=new T.SphereGeometry(1,80,60),p=g.attributes.position;for(let i=0;i<p.count;i++){d.fromBufferAttribute(p,i).normalize();const h=shape(d),az=abs(atan2(d.x,d.z)),ln=az<1.05?.72-.46*(az/1.05)**2.4:lerp(.26,-.6,smooth(1.05,1.9,az)),k=lerp(.9,1.05,smooth(ln-.03,ln+.06,d.y));p.setXYZ(i,h[0]*k,h[1]*k,h[2]*k)}g.computeVertexNormals();mesh(g,mat(0x30231b,{roughness:.6}),0,0,0,H)}
  const N=270,A0=1.0;
  for(let n=0;n<N;n++){const s=n%2?1:-1,u=(n/N*7.3)%1,side=n>N-50,az=side?rnd(1.25,1.95):lerp(A0,PI,u),front=!side&&az<1.5,ph=lerp(.81,-1.1,(az-A0)/(PI-A0)),off=1.055+.075*(n/N)+rnd(0,.025),w=rnd(.07,.11),raw=[];
    a.set(s*rnd(.0,.03),cos(ph),sin(ph)).normalize();b.set(s*sin(az),-.15,cos(az)).normalize();
    for(let j=0;j<=7;j++){const t=j/7;d.copy(a).lerp(b,t).normalize();const h=shape(d),o=off+.05*sin(t*PI*.8);raw.push(new T.Vector3(h[0]*o,h[1]*o,h[2]*o))}
    const e=raw[7].clone(),end=side?rnd(-1.62,-1.4):rnd(-3.3,-2.7),zt=side?e.z*1.1:front?rnd(.98,1.16):-rnd(1.0,1.2),xt=side?e.x*1.16:front?s*lerp(.66,1.06,(az-A0)/.5):e.x*1.22+rnd(-.08,.08);
    for(let j=1;j<=6;j++){const t=j/6,q=smooth(-.25,side?1:.8,t)-.13*(1-t);raw.push(new T.Vector3(lerp(e.x,xt,q)+.025*sin(t*5+n),lerp(e.y,end,t),lerp(e.z,zt,q)-(front?.1:side?0:-.05)*smooth(.6,1,t)))}
    const S=26,Q=6,P=[],I=[],pts=new T.CatmullRomCurve3(raw).getPoints(S);
    for(let j=0;j<=S;j++){const t=j/S,c=pts[j],tan=pts[min(S,j+1)].clone().sub(pts[max(0,j-1)]).normalize(),nor=new T.Vector3(c.x*lerp(1,.6,t),max(0,c.y)+.001,c.z).normalize(),bi=tan.clone().cross(nor).normalize(),nn=bi.clone().cross(tan),ww=w*(t<.1?lerp(.75,1,t/.1):t>.8?lerp(1,.12,(t-.8)/.2):1);
      for(let i=0;i<Q;i++){const q=i/Q*2*PI;P.push(...c.clone().addScaledVector(bi,cos(q)*ww).addScaledVector(nn,sin(q)*ww*.34).toArray())}}
    for(let j=0;j<S;j++)for(let i=0;i<Q;i++){const A=j*Q+i,B=j*Q+(i+1)%Q,C=A+Q,D=B+Q;I.push(A,B,D,A,D,C)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();list.push([g,null,cs[(n>>1)%4]])}
  mesh(merge(list),new T.MeshStandardMaterial({vertexColors:true,roughness:.52,side:T.DoubleSide}),0,0,0,H);return H}
// чорні шльопанці з білими шкарпетками
function slide(f){f.clear();const blk=mat(0x1d1d20,{roughness:.8});
  mesh(loft([[0,.001,.001,.035],[0,.056,.145,.035],[.012,.062,.154,.036],[.036,.061,.152,.036],[.042,.052,.142,.035],[.043,.001,.001,.035]],{seg:32,rows:20}),blk,0,0,0,f);
  const so=mesh(new T.SphereGeometry(1,24,18),mat(0xf1eeee,{roughness:.95}),0,.066,.045,f);so.scale.set(.044,.036,.125);const an=mesh(new T.SphereGeometry(1,20,16),so.material,0,.085,-.03,f);an.scale.set(.042,.06,.05);
  const st=mesh(new T.CylinderGeometry(.06,.063,.095,28,1,true,-PI/2,PI),mat(0x1d1d20,{roughness:.75,side:T.DoubleSide}),0,.035,.065,f);st.rotation.x=-PI/2;st.scale.set(1,1,1.25)}
addChar({
  id:'posuda', name:'Посуда',
  hp:100, walk:3.6, run:5.6, scale:.95,
  attack:{name:'Губка',about:'протирає тарілку й вистрілює губкою',icon:'sponge',style:'sponge',item:'sponge',dmg:10,cd:.8,speed:21,size:1.7},
  q:{name:'Сінабон',about:'кидок союзнику з дека',icon:'roll',type:'rolls',count:9,heal:15,cd:10},
  e:{name:'Фонк',about:'союзник танцює: не атакує, але лікується',icon:'phonk',type:'dance',time:5,cd:20},
  hands:{skin:K.skin,bare:true,arm:.68},
  body(){
    const h=human({k:K,hair:longHair(),shortSleeve:true,
      torso:[[-.2,.001,.001],[-.2,.228,.176],[-.17,.23,.176],[-.05,.213,.158],[.08,.2,.142],[.2,.2,.14],[.32,.21,.142],[.42,.215,.135],[.49,.195,.12],[.535,.135,.1],[.56,.092,.09],[.57,.08,.084]],
      fold:(t,a,y)=>.022*sin(a*5+y*26)*smooth(.3,-.05,y+0||0)+.012*sin(a*9-y*18),
      top:tee,trim:teeTrim,pants,
      pelvis:[[-.18,.001,.001],[-.17,.1,.09],[-.11,.18,.135],[-.03,.185,.14],[.03,.17,.13],[.05,.001,.001]],
      neck:[[.5,.066,.07,0],[.58,.055,.06,.004],[.66,.052,.057,.012],[.74,.05,.055,.012]],collar:[.565,.08,.004],headY:.6,headS:.139,
      arm:[[.04,.001,.001],[.03,.034,.04],[0,.052,.058],[-.08,.05,.054],[-.2,.042,.045],[-.285,.036,.038],[-.38,.038,.04],[-.48,.031,.033],[-.54,.026,.028],[-.552,.018,.018]],
      sleeveRings:[[.05,.001,.001],[.042,.045,.052],[.01,.072,.082],[-.08,.08,.09],[-.17,.082,.092],[-.235,.085,.095],[-.24,.08,.09],[-.235,.062,.07]],
      leg:[[.02,.001,.001],[.0,.1,.112],[-.1,.12,.135],[-.26,.122,.136],[-.42,.12,.132],[-.56,.126,.138],[-.68,.13,.142],[-.77,.122,.134],[-.83,.085,.095],[-.85,.066,.075],[-.856,.05,.055]],
      shX:.2,shY:.462,legX:.1,armOut:.2,shoe:0x1d1d20,sole:0x1d1d20});
    slide(h.J.lL.f);slide(h.J.lR.f);
    const pl=ITEMS.plate(),sp=ITEMS.sponge(),tr=ITEMS.tray(9);pl.position.set(.0,-.17,.06);pl.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(.5,-.45,.74).normalize());h.J.aR.h.add(pl);sp.position.set(-.032,-.09,.02);sp.rotation.set(0,0,PI/2);h.J.aL.h.add(sp);
    tr.position.set(-.1,-.24,.035);tr.rotation.set(PI/2,0,0);h.J.aL.h.add(tr);
    h.show=p=>{const a=p.act,d=p.dance>0;tr.visible=a=='rolls';tr.show(p.rolls);pl.visible=!d&&a!='rolls'&&a!='cast';sp.visible=pl.visible&&!(a=='throw'&&p.fired)};
    return h},
  props(){return {}}
});
}
