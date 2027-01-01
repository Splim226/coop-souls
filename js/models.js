// Моделі: голова, зачіска, тіло, кисті рук від першої особи
/* ============ ГОЛОВА ============ */
/* Риси обличчя k (необов'язкові): sq — квадратна щелепа, long — довжина нижньої частини, bone — вилиці, hollow — запалі щоки,
   ridge — надбрів'я, nw — ширина носа, np — наскільки ніс стирчить, lw — ширина губ, cleft — ямка на підборідді, lid/lid2 — верхня й нижня повіка,
   brows — форма брів, browW — товщина, blush — рум'янець */
function headPoint(d,k){ // d — напрям на одиничній сфері; k.shape і k.build — власна голова персонажа
  if(k.shape)return k.shape(d);
  let x=d.x*k.w,y=d.y,z=d.z*.9;const f=smooth(.05,.45,d.z);
  const low=sin(PI*clamp(-y))*k.jaw;x*=1+low;z*=1+low*.35;
  if(k.sq&&y<0){x*=1+k.sq*smooth(-.1,-.7,y);z*=1+k.sq*.25*smooth(-.3,-.8,y);if(y<-.8)y=-.8+(y+.8)*.5;y*=1+(k.long||0)}
  const u=x,v=y,G=(cx,cy,sx,sy)=>exp(-(((u-cx)/sx)**2)-(((v-cy)/sy)**2)),G2=(cx,cy,sx,sy)=>G(cx,cy,sx,sy)+G(-cx,cy,sx,sy);
  const ch=G2(.5,-.3,.28,.28)*k.cheek*f;x+=Math.sign(u)*ch*.7;z+=ch*.6;
  if(k.bone){const b=G2(.6,.0,.2,.12)*k.bone,h=G2(.6,-.36,.2,.17)*(k.hollow||0);x+=Math.sign(u)*(b-h)*.8;z+=(b-h)*.6*f}
  const lw=k.lw||1;z+=f*(.05*(k.ridge||0)*G2(.27,.25,.26,.055)+.05*(k.nw||0)*(G2(.13,-.17,.065,.06)+G(0,-.12,.13,.09))+(k.cleft||0)*(.05*G2(.15,-.8,.15,.12)-.035*G(0,-.8,.035,.08))+(lw>1?.022*(G(0,-.38,.2,.04)+G(0,-.49,.17,.05)):0));
  z+=f*(-.05*exp(-((u/.6)**2))+.20*(k.np||1)*G(0,-.13,.10,.10)+.115*G(0,.06,.07,.17)+.07*G2(.095,-.165,.055,.055)
    -.085*G2(.29,.13,.17,.10)+.05*G2(.28,.29,.24,.07)
    +.055*G(0,-.375,.17*lw,.04)+.07*G(0,-.485,.14*lw,.05)-.045*G(0,-.43,.2*lw,.02)+.07*G(0,-.72,.2,.13));
  if(k.dbl){const q=exp(-(((y+.86)/.13)**2))*smooth(-.3,.6,d.z);z+=q*k.dbl;y-=q*k.dbl*.5}
  return [x,y,z,G,G2,f]}
const eyeTs={}; // одна текстура ока на колір, а не на кожного ворога
function makeHead(k){
  if(k.build)return k.build();
  const HS=56,CS=112,g=new T.SphereGeometry(1,HS,HS),p=g.attributes.position,uv=g.attributes.uv,im=new ImageData(CS+1,CS+1),d=new T.Vector3(),c=new T.Color(),
    skin=new T.Color(k.skin),lip=new T.Color(k.lip),red=new T.Color(0xd8735c),stub=new T.Color(0x8d7264),dark=new T.Color(0x6b2f2a);
  // сітка густіша спереду, біля носа й губ, і рідша на потилиці
  const wr=(s,o)=>s-.5*(sin(2*PI*(s-o))+sin(2*PI*o))/(2*PI);
  for(let i=0;i<p.count;i++){const u=wr((i%(HS+1))/HS,.2),v=wr((i/(HS+1)|0)/HS,.585),a=u*2*PI,t=v*PI;d.set(-cos(a)*sin(t),cos(t),sin(a)*sin(t));const [x,y,z]=headPoint(d,k);p.setXYZ(i,x,y,z);uv.setXY(i,(u*CS+.5)/(CS+1),((1-v)*CS+.5)/(CS+1))}
  for(let j=0,o=0;j<=CS;j++)for(let i=0;i<=CS;i++){const a=i/CS*2*PI,t=j/CS*PI;d.set(-cos(a)*sin(t),cos(t),sin(a)*sin(t));const [x,y,z,G,G2,f]=headPoint(d,k);
    c.copy(skin).lerp(red,f*(k.blush??1)*(.26*G2(.46,-.2,.24,.2)+.25*G(0,-.13,.12,.1))+.12*(abs(d.x)>.93?1:0));
    c.lerp(stub,k.stubble*f*clamp(G(0,-.68,.5,.2)+.7*G(0,-.29,.24,.045)+.5*G2(.5,-.55,.2,.25)));
    c.lerp(red,f*.18*G2(.29,.05,.16,.06));
    const lw=k.lw||1,w=.215*lw,m=f*(abs(x)<w?1:0)*smooth(w,w*.55,abs(x)),up=smooth(-.335,-.36,y)*smooth(-.45,-.43,y),lo=smooth(-.42,-.44,y)*smooth(-.545,-.52,y);
    c.lerp(lip,clamp(m*1.6)*clamp((abs(x)<w?(smooth(-.45,-.44,y)*(1-smooth(-.375,-.35,y)))+((1-smooth(-.44,-.43,y))*smooth(-.55,-.52,y)):0)));
    c.lerp(dark,f*.85*clamp(1.4*exp(-(((y+.432)/.013)**2))*smooth(.22*lw,.14*lw,abs(x))||0)*(abs(x)<.22*lw?1:0));
    c.lerp(dark,f*.6*G2(.075,-.225,.032,.02));
    const h=c.getHex();im.data[o++]=h>>16;im.data[o++]=h>>8&255;im.data[o++]=h&255;im.data[o++]=255}
  g.computeVertexNormals();
  // шов сфери
  const n=g.attributes.normal;for(let j=0;j<=HS;j++){const a=j*(HS+1),b=a+HS,v=new T.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}
  const H=new T.Group(),sm=new T.MeshStandardMaterial({map:canvasTex(CS+1,CS+1,c=>c.putImageData(im,0,0)),roughness:.62});mesh(g,sm,0,0,0,H);
  const eyeT=eyeTs[k.eye]??=canvasTex(256,128,(c)=>{c.fillStyle='#f3ebe4';c.fillRect(0,0,256,128);const g=c.createRadialGradient(64,64,3,64,64,19);g.addColorStop(0,'#120b08');g.addColorStop(.42,'#120b08');g.addColorStop(.48,k.eye);g.addColorStop(.85,k.eye);g.addColorStop(1,'#20130d');c.fillStyle=g;c.beginPath();c.ellipse(64,64,13,19*.72,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(68,58,2.4,0,7);c.fill()});
  const lid=mat(k.skin,{roughness:.65}),ink=mat(k.hair,{roughness:.7});
  for(const s of [-1,1]){const e=new T.Group();e.position.set(s*.29,.115,.635);e.rotation.y=s*.14;H.add(e);
    const b=mesh(new T.SphereGeometry(.135,28,20),new T.MeshStandardMaterial({map:eyeT,roughness:.18}),0,0,0,e);b.rotation.y=0;b.castShadow=false;b.scale.x=1.12;
    const l=mesh(new T.SphereGeometry(.148,28,14,0,PI*2,0,PI/2),lid,0,0,0,e);l.scale.x=1.14;l.rotation.x=k.lid;l.castShadow=false;
    const l2=mesh(new T.SphereGeometry(.146,28,14,0,PI*2,0,PI/2),lid,0,0,0,e);l2.scale.x=1.14;l2.rotation.x=PI+(k.lid2??.46);l2.castShadow=false;
    const la=mesh(new T.TorusGeometry(.149,.0095,6,24,PI),ink,0,0,0,e);la.scale.x=1.14;la.rotation.x=PI/2+k.lid;la.castShadow=false;
    const pts=(k.brows||[[.08,.285],[.2,.335],[.34,.345],[.50,.265]]).map(([x,y])=>new T.Vector3(s*x,y+(k.angry?(x-.3)*.35:0),0));
    const dd=new T.Vector3();for(const q of pts){let zz=.5;for(let i=0;i<8;i++){dd.set(q.x/k.w,q.y,zz).normalize();const h=headPoint(dd,k);zz*=1+ (hypot(q.x,q.y)/max(.05,hypot(h[0],h[1]))-1)*-1*.6;zz=clamp(zz,.2,3)}const h=headPoint(dd,k);q.z=h[2]+.012}
    const tg=new T.TubeGeometry(new T.CatmullRomCurve3(pts),9,k.browW||.033,4),tp=tg.attributes.position;
    for(let i=0;i<tp.count;i++){const j=(i/5|0)/9,cv=new T.CatmullRomCurve3(pts).getPoint(j),w=.45+.75*sin(PI*clamp(j*.8+.2));tp.setXYZ(i,lerp(cv.x,tp.getX(i),w),lerp(cv.y,tp.getY(i),w*1.15),lerp(cv.z,tp.getZ(i),w*.7))}tg.computeVertexNormals();mesh(tg,ink,0,0,0,H).castShadow=false;
    const ear=merge([[new T.TorusGeometry(.13,.042,8,20),M4([0,0,0],[0,0,0],[.72,1.12,1]),k.skin],[new T.SphereGeometry(.12,12,10),M4([0,0,-.02],[0,0,0],[.7,1.1,.35]),0xc98a70],[new T.SphereGeometry(.05,8,8),M4([-.03*s,-.14,0]),k.skin]]);
    const eo=mesh(ear,new T.MeshStandardMaterial({vertexColors:true,roughness:.65}),s*(k.w+.035),-.03,-.02,H);eo.rotation.y=s*1.15}
  return H}
// Голова з намальованим обличчям: shape(d) — форма, paint(g) — риси на текстурі, вид спереду
const FPX=465,FX=x=>512+x*FPX,FY=y=>(1.06-y)*FPX;
function faceKit(g){return {X:FX,Y:FY,
  blob(x,y,rx,ry,c,a){g.save();g.translate(FX(x),FY(y));g.scale(rx*FPX,ry*FPX);const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,c+a);q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()},
  path(P,close){g.beginPath();g.moveTo(FX(P[0][0]),FY(P[0][1]));for(const q of P.slice(1))q.length==6?g.bezierCurveTo(FX(q[0]),FY(q[1]),FX(q[2]),FY(q[3]),FX(q[4]),FY(q[5])):q.length==4?g.quadraticCurveTo(FX(q[0]),FY(q[1]),FX(q[2]),FY(q[3])):g.lineTo(FX(q[0]),FY(q[1]));if(close)g.closePath()}}}
function paintedHead(shape,paint){
  const N=52,g=new T.SphereGeometry(1,N,N),p=g.attributes.position,uv=g.attributes.uv,d=new T.Vector3();
  for(let i=0;i<p.count;i++){d.fromBufferAttribute(p,i).normalize();const [x,y,z]=shape(d);p.setXYZ(i,x,y,z);const u=d.z<0?(Math.sign(x)||1)*max(.76,abs(x)):x;uv.setXY(i,FX(u)/1024,1-FY(y)/1024)}
  g.computeVertexNormals();const n=g.attributes.normal;for(let j=0;j<=N;j++){const a=j*(N+1),b=a+N,v=new T.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}
  const H=new T.Group();mesh(g,new T.MeshStandardMaterial({map:canvasTex(1024,1024,paint),roughness:.58}),0,0,0,H);return H}
const hairLine=a=>{const f=(cos(a)+1)/2;return f>.75?lerp(.12,.5,(f-.75)/.25):f>.4?lerp(.1,.16,(f-.4)/.35):lerp(-.42,.1,f/.4)}; // a=0 перед
function hairCap(k,off,m){const g=new T.SphereGeometry(1,36,28),p=g.attributes.position,d=new T.Vector3();for(let i=0;i<p.count;i++){d.fromBufferAttribute(p,i).normalize();const h=headPoint(d,k),ln=hairLine(atan2(d.x,d.z)),s=lerp(.9,off,smooth(ln-.05,ln+.09,d.y));p.setXYZ(i,h[0]*s,h[1]*s,h[2]*s)}g.computeVertexNormals();return mesh(g,m)}
const STR=[[1,-.1],[0,1],[-1,-.1]]; // переріз пасма: лише два зовнішні боки
function messyHair(k,o={}){ // o: cap, colors, front/side/back — де закінчуються пасма (від і до), lift — об'єм, curl — кучерявість
  const fr=o.front||[.2,.4],sd=o.side||[.02,.3],bk=o.back||[-.42,.05],lf=o.lift||1,cu=o.curl||0,cs=o.colors||[0x2a1d18,0x211613,0x35261f,0x1a1210];
  const list=[],H=new T.Group();H.add(hairCap(k,1.05,mat(o.cap??0x1b1311,{roughness:.6})));
  const N=230;
  for(let n=0;n<N;n++){
    const a0=rnd(-PI,PI),front=max(0,cos(a0)),side=abs(sin(a0)),layer=n/N, // чубчик, боки, потилиця
      endY=front>.55?rnd(...fr):cos(a0)>0?rnd(...sd):rnd(...bk),
      startT=lerp(.75,.08,layer)*rnd(.8,1.1),endT=Math.acos(clamp(endY,-1,1)),sw=rnd(-.5,.5)+(front>.5?-.2:0),
      lift=lerp(.05,.17,layer)*rnd(.6,1.5)*lf,w=rnd(.075,.13),S=6,P=[],I=[],pts=[];
    for(let j=0;j<=S;j++){const t=j/S,th=lerp(startT,endT,t),a=a0+sw*t*t+.09*sin(t*6+n)*t+cu*sin(t*13+n*1.7)*smooth(.15,.6,t),d=new T.Vector3(sin(th)*sin(a),cos(th),sin(th)*cos(a)),h=headPoint(d,k),r=1.03+lift*sin(PI*min(1,.18+t*.78))+(front>.55?.05*t:.045*t*t*(n%3))+cu*.45*cos(t*13+n*1.7)*smooth(.1,.5,t);pts.push(new T.Vector3(h[0]*r,h[1]*r,h[2]*r))}
    for(let j=0;j<=S;j++){const t=j/S,p=pts[j],tan=pts[min(S,j+1)].clone().sub(pts[max(0,j-1)]).normalize(),nor=p.clone().normalize(),b=tan.clone().cross(nor).normalize(),nn=b.clone().cross(tan),ww=w*(t<.3?lerp(.45,1,t/.3):Math.sqrt(max(0,1-((t-.3)/.7)**2.2)))+.002;
      for(const [q,r] of STR)P.push(...p.clone().addScaledVector(b,q*ww).addScaledVector(nn,r*ww*.42).toArray())}
    for(let j=0;j<S;j++)for(let i=0;i<2;i++){const a=j*3+i,b=a+1,c=a+3,d=b+3;I.push(a,b,d,a,d,c)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
    list.push([g,null,cs[n%4]])}
  mesh(merge(list),new T.MeshStandardMaterial({vertexColors:true,roughness:.5,side:T.DoubleSide}),0,0,0,H);return H}

/* ============ ПЕРСОНАЖ ============ */
function hand(skin,s,grip){
  const L=[[new T.SphereGeometry(1,10,8),M4([0,-.05,0],[0,0,0],[.026,.058,.048])]];
  for(let i=0;i<4;i++){const z=.033-i*.022,c=grip?.75:.3,l=[.034,.04,.038,.03][i];
    L.push([new T.CapsuleGeometry(.0125,l,2,6),M4([-s*.004,-.108,z],[0,0,-s*c*.5])],[new T.CapsuleGeometry(.0115,l*.85,2,6),M4([-s*(.012+.03*c),-.108-l*.95,z],[0,0,-s*c*1.35])])}
  L.push([new T.CapsuleGeometry(.0145,.036,2,6),M4([-s*.012,-.055,.056],[-.75,0,-s*.3])],[new T.CapsuleGeometry(.0125,.026,2,6),M4([-s*.03,-.09,.076],[-.3,0,-s*.5])]);
  return mesh(merge(L),mat(skin,{roughness:.62}))}
function shoe(main,sole,s){
  const g=new T.SphereGeometry(1,18,12),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const heel=smooth(.35,-.7,z)||0,h=z<-.0?1.25:1.25-.55*smooth(0,.9,z);p.setXYZ(i,x*.057*(1-.12*(z<0?1:0)),max(-.02,y*.075*h),z*.145+.035)}g.computeVertexNormals();
  const G=new T.Group();mesh(g,mat(main,{roughness:.6}),0,.045,0,G);
  const so=loft([[0,.001,.001,.035],[0,.054,.142,.035],[.012,.061,.153,.036],[.026,.06,.151,.036],[.034,.052,.14,.035],[.036,.001,.001,.035]],{seg:28,rows:14});mesh(so,mat(sole,{roughness:.7}),0,0,0,G);
  const lace=[];for(let i=0;i<4;i++)lace.push([new T.CapsuleGeometry(.0045,.045,1,4),M4([0,.118-i*.011,.045+i*.024],[0,0,PI/2])]);mesh(merge(lace),mat(sole),0,0,0,G);return G}

function human(o){
  const root=new T.Group(),body=new T.Group(),inner=new T.Group(),HIP=.93;root.add(body);body.position.y=HIP;body.add(inner);
  const spine=new T.Group();inner.add(spine);
  const fold=o.fold;
  mesh(loft(o.torso,{seg:64,rows:72,tile:o.tile,fold}),o.top,0,0,0,spine);
  mesh(loft(o.pelvis,{seg:40,rows:24}),o.pants,0,0,0,inner);
  const nk=mesh(loft(o.neck,{seg:28,rows:12}),mat(o.k.skin,{roughness:.65}),0,0,0,spine);
  const col=mesh(new T.TorusGeometry(o.collar[1],.017,10,36),o.trim,0,o.collar[0],o.collar[2],spine);col.rotation.x=PI/2+.2;col.scale.set(1,o.collar[3]||1.02,1.1);
  const neck=new T.Group();neck.position.set(0,o.headY,.012);spine.add(neck);
  const hd=makeHead(o.k);hd.scale.setScalar(o.headS);hd.position.set(0,o.headS*.86,.022);neck.add(hd);if(o.hair)hd.add(o.hair);
  const arm=s=>{const l=limb(o.arm,.285,o.shortSleeve?mat(o.k.skin,{roughness:.62}):o.sleeve||o.top,{tile:o.tile,fold:o.shortSleeve?null:(t,a)=>.035*sin(t*46+a*2)*smooth(.25,.6,t)});l.m.position.set(s*o.shX,o.shY,-.005);spine.add(l.m);
    if(o.shortSleeve)mesh(loft(o.sleeveRings,{seg:32,rows:36,fold:(t,a)=>.02*sin(a*4+t*9)*t}),o.top,0,0,0,l.a);
    else{const c=mesh(new T.TorusGeometry(.04,.011,8,22),o.trim,0,-.262,0,l.b);c.rotation.x=PI/2}
    const h=hand(o.k.skin,s,true);h.position.y=-.258;h.scale.setScalar(1.18);l.b.add(h);return {...l,h}};
  const leg=s=>{const l=limb(o.leg,.43,o.legMat||o.pants,{rows:60,fold:(t,a)=>.03*sin(t*38+a*2.2*s)*smooth(.3,.9,t)});l.m.position.set(s*o.legX,-.02,0);inner.add(l.m);const f=shoe(o.shoe,o.sole,s);f.position.set(0,-.48,0);f.rotation.y=s*.12;l.b.add(f);return {...l,f}};
  const J={aL:arm(1),aR:arm(-1),lL:leg(1),lR:leg(-1)};
  const pose={};const Z=['aL','aR','eL','eR','lL','lR','kL','kR','sp','hd','bd','by'];for(const z of Z)pose[z]=[0,0,0];
  const rest={aL:[.05,0,o.armOut],aR:[.05,0,-o.armOut],eL:[-.25,0,0],eR:[-.25,0,0],lL:[0,0,.06],lR:[0,0,-.06],kL:[.04,0,0],kR:[.04,0,0],sp:[0,0,0],hd:[0,0,0],bd:[0,0,0],by:[0,0,0]};
  const set=(t,k)=>{for(const z of Z){const g=t[z]||rest[z];for(let i=0;i<3;i++)pose[z][i]=lerp(pose[z][i],g[i]||0,k)}
    const r=(b,a)=>b.rotation.set(a[0],a[1],a[2]);r(J.aL.a,pose.aL);r(J.aR.a,pose.aR);r(J.aL.b,pose.eL);r(J.aR.b,pose.eR);r(J.lL.a,pose.lL);r(J.lR.a,pose.lR);r(J.lL.b,pose.kL);r(J.lR.b,pose.kR);r(spine,pose.sp);r(neck,pose.hd);r(body,pose.bd);body.position.y=HIP+pose.by[1];
    J.lL.f.rotation.x=-(pose.lL[0]+pose.kL[0])*.7;J.lR.f.rotation.x=-(pose.lR[0]+pose.kR[0])*.7};
  set(rest,1);return {root,body,spine,neck,J,set,rest}}

/* ============ КИСТІ ВІД ПЕРШОЇ ОСОБИ ============ */
// Пальці вздовж -z, долоня вниз (-y). Ліва — дзеркальна копія правої.
const pouchGeo=(()=>{const g=new T.SphereGeometry(1,20,14),p=g.attributes.position,q=v=>Math.sign(v)*abs(v)**.55;for(let i=0;i<p.count;i++){const x=q(p.getX(i)),z=q(p.getZ(i)),e=max(abs(x),abs(z));p.setXYZ(i,x*.0085,p.getY(i)*.0052*(1-.45*e**4),z*.0165)}g.computeVertexNormals();return g})();
const pouchMat=mat(0xfbf8f0,{roughness:.8}),makePouch=()=>new T.Mesh(pouchGeo,pouchMat);
function vmHand(side,parent,o){
  const G=new T.Group(),H=new T.Group();parent.add(G);G.add(H);H.scale.x=side; // side: 1 права, -1 ліва
  const sk=mat(o.skin,{roughness:.6}),nail=mat(o.nail??0xf3cdbb,{roughness:.35}),turn=g=>g.rotateX(-PI/2);
  mesh(turn(loft([[-.03,.001,.001],[-.03,.027,.021],[.0,.028,.0205],[.03,.037,.0205],[.065,.043,.0185],[.09,.0425,.0145],[.1,.037,.0105],[.103,.001,.001]],{seg:22,rows:20})),sk,0,0,0,H);
  const th=mesh(new T.SphereGeometry(1,16,12),sk,-.026,-.011,-.03,H);th.scale.set(.018,.014,.03);th.rotation.y=.35;
  if(o.bare)mesh(turn(loft([[-.86,.001,.001],[-.85,.07,.07],[-.6,.085,.085],[-.42,.068,.066],[-.31,.074,.069],[-.22,.07,.062],[-.13,.052,.045],[-.06,.036,.029],[-.02,.03,.0225],[.012,.031,.0215],[.02,.024,.016]].map(q=>[q[0],...q.slice(1).map(x=>x*(q[0]<-.1?o.arm||1:1))]),{seg:24,rows:26})),sk,0,0,0,H); // голе передпліччя
  else mesh(turn(loft([[-.86,.001,.001],[-.85,.08,.08],[-.6,.085,.085],[-.4,.07,.07],[-.27,.063,.062],[-.17,.055,.052],[-.08,.045,.039],[-.025,.039,.032],[-.018,.035,.028]],{seg:24,rows:44,tile:.092,fold:(t,a)=>.035*sin(t*52+a*2)*t})),o.sleeve,0,0,0,H);
  if(!o.bare){const cf=mesh(new T.TorusGeometry(.034,.0075,6,22),mat(o.cuff),0,0,.02,H);cf.scale.set(1.08,.88,2.2)}
  const finger=(x,y,z,L,rad)=>{const j=[];let par=H;for(let i=0;i<L.length;i++){const g=new T.Group();if(i)g.position.z=-L[i-1];else g.position.set(x,y,z);par.add(g);const r=rad*(1-.09*i),c=mesh(new T.CapsuleGeometry(r,L[i],3,12),sk,0,0,-L[i]/2,g);c.rotation.x=PI/2;j.push(g);par=g}
    const n=mesh(new T.SphereGeometry(1,8,6),nail,0,rad*.56,-L[L.length-1]*.8,par);n.scale.set(rad*.62,rad*.36,rad*.85);const tip=new T.Object3D();tip.position.set(0,-rad*.7,-L[L.length-1]);par.add(tip);return {j,tip}};
  const f=[finger(-.031,-.001,-.09,[.041,.026,.018],.0108),finger(-.0105,.001,-.095,[.045,.029,.019],.0112),finger(.0105,0,-.092,[.041,.027,.018],.0107),finger(.03,-.002,-.083,[.032,.02,.016],.0096)];
  const thumb=finger(-.034,-.008,-.03,[.036,.026],.0125);for(const g of thumb.j)g.rotation.order='YXZ';
  G.traverse(o=>{o.castShadow=o.receiveShadow=false;o.frustumCulled=false});
  const cur={p:[side*.2,-.5,-.3],r:[0,0,0],f:Array(15).fill(.3)};
  const apply=()=>{G.position.set(...cur.p);G.rotation.set(...cur.r);f.forEach((q,i)=>q.j.forEach((g,k)=>{g.rotation.x=-cur.f[i*3+k];if(!k)g.rotation.y=(1.5-i)*.045*(1-min(1,cur.f[i*3]))}));thumb.j[0].rotation.y=cur.f[12];thumb.j[0].rotation.x=cur.f[13];thumb.j[1].rotation.y=cur.f[14]};
  const a=new T.Vector3(),b=new T.Vector3();
  const pinch=()=>{G.updateMatrixWorld(true);f[0].tip.getWorldPosition(a);thumb.tip.getWorldPosition(b);return G.worldToLocal(a.add(b).multiplyScalar(.5))};
  return {G,H,cur,apply,pinch,to(t,k,kf=k){for(let i=0;i<3;i++){cur.p[i]=lerp(cur.p[i],t.p[i],k);cur.r[i]=lerp(cur.r[i],t.r[i],k)}for(let i=0;i<15;i++)cur.f[i]=lerp(cur.f[i],t.f[i],kf);apply()}}}
const cu=(...a)=>a.flatMap(v=>Array.isArray(v)?v:[v,v*1.1,v*.7]); // згин пальців
const HF={relax:cu(.35,.45,.55,.6,[.6,-.35,-.25]),pinch:cu([.62,.72,.3],[.75,.8,.4],[.95,.9,.5],[1.05,1,.5],[.12,-.62,-.12]),
  cock:cu([.95,1.35,.75],1.25,1.35,1.4,[.05,-.55,-.2]),flick:cu([-.12,.04,.02],1.15,1.35,1.4,[.55,-.3,-.05]),fist:cu(1.3,1.35,1.35,1.35,[.15,-.85,-.7]),
  cup:cu(.42,.4,.42,.5,[.75,-.62,-.55]),flat:cu(.05,.05,.05,.1,[.95,-.1,-.05])};
