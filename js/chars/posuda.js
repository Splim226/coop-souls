// ПОСУДА — підтримка (за фото): довге темне волосся, вільна чорна футболка, широкі чорні штани, шльопанці
{
const tee=mat(0x17171a,{roughness:.95}),teeTrim=mat(0x101012,{roughness:.95}),pants=mat(0x1c1c20,{roughness:.88});
const K={w:.765,jaw:.02,cheek:.1,dbl:0,sq:.02,long:.1,np:.68,nw:.25,lw:1.02,blush:.75,skin:0xe6bba2,lip:0xc9767a,hair:0x2a1b17,eye:'#5b4a3a',stubble:0,lid:-.24,lid2:.4,browW:.024,brows:[[.1,.27],[.22,.31],[.35,.315],[.49,.25]]};
// пряме волосся з проділом: пасма лягають по голові й спадають на груди та спину
function longHair(){
  const H=new T.Group(),list=[],cs=[0x2b1c18,0x21140f,0x35231d,0x1b100d];H.add(hairCap(K,1.045,mat(0x21140f,{roughness:.55})));
  const N=210,d=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3();
  for(let n=0;n<N;n++){const s=n%2?1:-1,az=lerp(.78,PI,(n/N*7.3)%1),front=az<1.5,ph=lerp(.72,-1.1,(az-.78)/(PI-.78)),off=1.07+.1*(n/N)+rnd(0,.03),end=rnd(-3.35,-2.75),w=rnd(.075,.12),pts=[];
    a.set(s*.05,cos(ph),sin(ph)).normalize();b.set(s*sin(az),-.12,cos(az)).normalize();
    for(let j=0;j<=8;j++){const t=j/8;d.copy(a).lerp(b,t).normalize();const h=headPoint(d,K),o=off+(front?.05*t:0);pts.push(new T.Vector3(h[0]*o,h[1]*o,h[2]*o))}
    const p=pts[8].clone(),zt=front?rnd(.98,1.16):-rnd(1.0,1.2),xt=front?s*lerp(.52,1.0,(az-.78)/.72):p.x*1.25+rnd(-.08,.08);
    for(let j=1;j<=9;j++){const t=j/9,q=smooth(0,.42,t);pts.push(new T.Vector3(lerp(p.x,xt,q)+.03*sin(t*5+n),lerp(p.y,end,t),lerp(p.z,zt,q)-(front?.1:-.05)*smooth(.6,1,t)))}
    const S=pts.length-1,Q=6,P=[],I=[];
    for(let j=0;j<=S;j++){const t=j/S,c=pts[j],tan=pts[min(S,j+1)].clone().sub(pts[max(0,j-1)]).normalize(),nor=(j<8?c.clone():new T.Vector3(c.x*.5,0,c.z)).normalize(),bi=tan.clone().cross(nor).normalize(),nn=bi.clone().cross(tan),ww=w*(t<.12?lerp(.5,1,t/.12):t>.8?lerp(1,.12,(t-.8)/.2):1);
      for(let i=0;i<Q;i++){const q=i/Q*2*PI;P.push(...c.clone().addScaledVector(bi,cos(q)*ww).addScaledVector(nn,sin(q)*ww*.36).toArray())}}
    for(let j=0;j<S;j++)for(let i=0;i<Q;i++){const A=j*Q+i,B=j*Q+(i+1)%Q,C=A+Q,D=B+Q;I.push(A,B,D,A,D,C)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();list.push([g,null,cs[(n>>1)%4]])}
  mesh(merge(list),new T.MeshStandardMaterial({vertexColors:true,roughness:.42,side:T.DoubleSide}),0,0,0,H);return H}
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
