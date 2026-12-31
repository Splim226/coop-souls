/* ============ ЛІТАЧОК ІЗ БОЧКИ ============
   Підняли союзника — він повертається в бій літаком: летить пасажиром за пілотом, літак робить бочку над місцем, де його підняли, і скидає.
   Модель за картинкою: синьо-жовта бочка, дві дошки-крила, стійки, гвинт із дощок. Ніс — уздовж +z, початок координат — на осі бочки. */
const FLY={ride:3.6,fall:1.25,up:.4,v:12,alt:8,town:{alt:34,fall:2.2},lead:6,seat:[0,.26,-.82],safe:1}; // alt — висота; town — висота й падіння в місті: найвищі дахи тут 29,4 м; ride — політ до скидання, fall — падіння, safe — скільки секунд після приземлення вороги не можуть поранити
const makePlane=(()=>{
  /* --- обличчя пілота --- */
  function shape(d){
    let x=d.x*.77,y=d.y,z=d.z*.89;const f=smooth(.05,.5,d.z);
    x*=1+.09*exp(-(((y+.5)/.28)**2));z*=1+.04*exp(-(((y+.5)/.3)**2));y*=y<0?1.05:1.02;
    const G=(cx,cy,sx,sy)=>exp(-(((x-cx)/sx)**2)-(((y-cy)/sy)**2)),G2=(cx,cy,sx,sy)=>G(cx,cy,sx,sy)+G(-cx,cy,sx,sy);
    z+=f*(-.05*exp(-((x/.6)**2))+.055*G2(.27,.2,.22,.06)-.07*G2(.26,.04,.14,.08)+.05*G2(.28,.015,.115,.055)
      +.075*G(0,.03,.075,.17)+.1*G(0,-.14,.085,.11)+.13*G(0,-.235,.1,.075)+.065*G2(.1,-.255,.05,.045)
      +.035*G2(.47,-.16,.18,.12)+.06*G(0,-.5,.26,.13)+.03*G(0,-.49,.16,.034)+.04*G(0,-.56,.13,.04)-.02*G(0,-.65,.15,.04)+.16*G(0,-.88,.26,.17));
    return [x,y,z]}
  function paint(g){const {X,Y,blob,path}=faceKit(g);
    g.fillStyle='#dfae92';g.fillRect(0,0,1024,1024);
    for(const s of [-1,1]){blob(s*.45,-.16,.26,.18,'#cf7c66','60');blob(s*.27,.05,.2,.12,'#985c48','58');blob(s*.29,-.06,.14,.045,'#93594a','60');blob(s*.62,.2,.18,.3,'#b67c61','40');blob(s*.2,-.3,.05,.14,'#a7674f','60')}
    blob(0,-.24,.13,.09,'#cc7562','50');blob(0,-.31,.15,.03,'#85483a','70');blob(0,-.19,.035,.09,'#ffe6d2','50');
    g.lineCap='round';g.lineWidth=2.5;for(const [y,a] of [[.42,.3],[.52,.25]]){g.strokeStyle='#a5694f'+(a>.27?'50':'38');path([[-a,y],[-.1,y+.03,.1,y+.03,a,y]]);g.stroke()}for(const s of [-1,1]){g.strokeStyle='#8d553f80';path([[s*.045,.2],[s*.035,.15,s*.05,.1]]);g.stroke()}
    // борода й вуса: густина за місцем, волосинки окремо
    const den=(x,y)=>{const a=abs(x),lip=1-exp(-(((x/.19)**2+((y+.53)/.062)**2)**2)),cheek=lerp(-.36,-.02,smooth(.3,.78,a)),b=smooth(cheek+.03,cheek-.09,y)*(a>.23||y<-.6?1:0),m=y>-.46&&y<-.335&&a<.3?smooth(-.335,-.37,y)*(1-.45*exp(-((x/.03)**2))):0,soul=a<.05&&y<-.6?1:0;return max(b,m,soul)*lip*(1-smooth(.66,.755,a))};
    for(let i=0;i<150;i++)for(let j=0;j<120;j++){const x=-.86+i*.0115,y=-1.12+j*.0092,q=1-smooth(-.02,-.1,y),w=den(x,y)||0;if(w>.02&&y<.0){g.fillStyle=`rgba(74,50,36,${(.4*w).toFixed(2)})`;g.fillRect(X(x)-1,Y(y)-1,7,6)}}
    for(let i=0;i<6500;i++){const x=rnd(-.86,.86),y=rnd(-1.12,0);if(rnd()<(den(x,y)||0)){g.strokeStyle=['#35231ab0','#5d4231a0','#7d5f4890','#2a1b14a0'][i%4];g.lineWidth=1.8;g.beginPath();g.moveTo(X(x),Y(y));g.lineTo(X(x)+x*9+rnd(-3,3),Y(y)+rnd(7,14));g.stroke()}}
    for(const s of [-1,1]){
      blob(s*.066,-.293,.042,.02,'#4e261d','d0');
      const eye=[[s*.16,-.006],[s*.21,.042,s*.32,.05,s*.4,.004],[s*.35,-.036,s*.23,-.044,s*.16,-.006]];
      g.save();path(eye,1);g.clip();g.fillStyle='#e9dfd8';g.fillRect(0,0,1024,1024);const cx=X(s*.277),cy=Y(.01),q=g.createRadialGradient(cx,cy,3,cx,cy,25);q.addColorStop(0,'#111');q.addColorStop(.42,'#111');q.addColorStop(.5,'#5d5a40');q.addColorStop(.8,'#77745a');q.addColorStop(1,'#33301f');g.fillStyle=q;g.beginPath();g.arc(cx,cy,25,0,7);g.fill();
      g.fillStyle='#2f1b1680';g.fillRect(cx-90,Y(.058),180,16);g.fillStyle='#fffffff0';g.beginPath();g.arc(cx-7,cy-3,3.6,0,7);g.fill();g.restore();
      g.fillStyle='#2c1b14';path([[s*.156,-.006],[s*.21,.044,s*.32,.052,s*.415,.004],[s*.32,.072,s*.21,.06,s*.156,-.006]],1);g.fill();
      g.strokeStyle='#8a523e90';g.lineWidth=4.5;path([[s*.17,.05],[s*.23,.09,s*.33,.096,s*.42,.045]]);g.stroke();g.strokeStyle='#8a523e80';g.lineWidth=3;path([[s*.39,.0],[s*.35,-.042,s*.23,-.05,s*.17,-.012]]);g.stroke();path([[s*.2,-.09],[s*.28,-.115,s*.37,-.085]]);g.stroke();for(const k of [0,1,2]){path([[s*.45,.0+k*.02],[s*(.5+k*.005),-.02+k*.035]]);g.stroke()}
      // рівна густа брова
      const br=[[s*.1,.135],[s*.19,.175,s*.3,.2,s*.38,.19],[s*.44,.175,s*.49,.12],[s*.41,.145,s*.35,.142],[s*.22,.13,s*.105,.085]];
      g.save();g.shadowColor='#3a271c';g.shadowBlur=9;g.fillStyle='#3a271cb0';path(br,1);g.fill();path(br,1);g.clip();g.lineWidth=2.4;for(let i=0;i<220;i++){const t=rnd(),x=lerp(.1,.49,t),y=lerp(.07,.2,rnd());g.strokeStyle=['#2b1b13d0','#4a3324c0'][i%2];path([[s*x,y],[s*(x+.034),y+lerp(.028,-.014,t)]]);g.stroke()}g.restore()}
    const up=[[-.18,-.508],[-.1,-.492,-.06,-.475,-.035,-.475],[-.015,-.474,0,-.482],[.015,-.474,.035,-.475],[.06,-.475,.1,-.492,.18,-.508],[.1,-.522,0,-.524],[-.1,-.522,-.18,-.508]],low=[[-.18,-.508],[-.1,-.522,0,-.524],[.1,-.522,.18,-.508],[.12,-.572,.07,-.588,0,-.588],[-.07,-.588,-.12,-.572,-.18,-.508]];
    g.save();g.shadowBlur=8;g.shadowColor='#b9786a';g.fillStyle='#b5776a';path(up,1);g.fill();g.fillStyle='#c98d80';path(low,1);g.fill();g.restore();g.strokeStyle='#6d352d';g.lineWidth=3.4;path([[-.185,-.508],[-.1,-.523,0,-.525],[.1,-.523,.185,-.508]]);g.stroke()}
  const K={skin:0xd9a68b,w:.77,shape,build(){const H=paintedHead(shape,paint),sk=mat(0xd39d82,{roughness:.6});for(const s of [-1,1]){const e=mesh(new T.SphereGeometry(1,20,16),sk,s*.81,-.03,-.05,H);e.scale.set(.07,.2,.13);e.rotation.set(0,s*.35,-s*.1)}return H}};
  const TR=[[-.135,.001,.001],[-.135,.2,.15],[-.02,.198,.15],[.12,.2,.15],[.24,.215,.155],[.34,.235,.162],[.42,.245,.16],[.49,.225,.145],[.53,.17,.125],[.555,.12,.11],[.565,.105,.1]];
  // коротка стрижка: тонкий шар волосся, вище на маківці, з дрібними пасмами
  function hair(){const N=170,g=new T.SphereGeometry(1,N,N),p=g.attributes.position,d=new T.Vector3(),col=[],A=new T.Color(0x1f140e),B=new T.Color(0x4d3828),c=new T.Color();
    for(let i=0;i<p.count;i++){d.fromBufferAttribute(p,i).normalize();const h=shape(d),a=atan2(d.x,d.z),b=abs(a),front=.53-.05*cos(a*6)*exp(-((b/.5)**2)),temple=lerp(front,.37,smooth(.45,.85,b)),side=lerp(temple,-.1,smooth(1.04,1.2,b)),ear=lerp(side,.17,smooth(1.3,1.42,b)),ln=lerp(ear,-.34,smooth(1.72,2.1,b))+.018*sin(a*41)+.012*sin(a*73+1),
        k=smooth(ln-.03,ln+.05,d.y),top=smooth(.35,.95,d.y),st=sin(a*61+6*d.y+2*sin(a*9))*(1-top)+sin(h[0]*52+4*sin(h[2]*6+1)+2*sin(h[0]*9))*top,n=.5+.5*st,f=lerp(.93,1.0+.018*k+.05*top+.04*smooth(.3,.8,d.y)*smooth(.2,.8,d.z)+n*(.008+.028*top),k);
      p.setXYZ(i,h[0]*f,h[1]*f,h[2]*f);c.copy(A).lerp(B,n*(.35+.5*top)+.12*rnd());col.push(c.r,c.g,c.b)}
    g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.62}))}
  function pilot(){
    const hoodie=mat(0x2b3530,{roughness:.95}),camo=canvasTex(256,256,g=>{g.fillStyle='#a8977a';g.fillRect(0,0,256,256);for(let i=0;i<1500;i++){g.fillStyle=['#8a7a5e','#c0b193','#6f6650','#9a9a7a','#b3a184'][i%5];g.fillRect((rnd(0,64)|0)*4,(rnd(0,64)|0)*4,4*(1+rnd(0,4)|0),4*(1+rnd(0,2)|0))}}),plate=new T.MeshStandardMaterial({map:camo,roughness:.95}),web=mat(0x8c7d61,{roughness:.95});
    const h=human({k:K,hair:hair(),torso:TR,fold:(t,a,y)=>.016*sin(a*6+y*30),top:hoodie,trim:hoodie,pants:hoodie,
      pelvis:[[-.19,.001,.001],[-.18,.1,.1],[-.12,.182,.15],[-.04,.2,.158],[.03,.196,.15],[.05,.001,.001]],neck:[[.46,.12,.11,-.004],[.56,.1,.1,0],[.66,.08,.085,.006],[.76,.075,.08,.012]],collar:[.56,.12,.004],headY:.6,headS:.142,
      arm:[[.05,.001,.001],[.04,.05,.056],[.01,.086,.096],[-.08,.086,.094],[-.2,.076,.082],[-.285,.072,.076],[-.4,.066,.07],[-.5,.054,.057],[-.545,.046,.05],[-.552,.03,.03]],
      leg:[[.03,.001,.001],[.01,.1,.112],[-.42,.088,.096],[-.866,.05,.058]],shX:.245,shY:.468,legX:.105,armOut:.2,shoe:0x222222,sole:0x222222});
    for(const l of [h.J.lL,h.J.lR])l.m.visible=false; // ноги — всередині бочки
    const sp=h.spine,bx=(w,hh,d,m,x,y,z,ry=0)=>{const o=mesh(new T.BoxGeometry(w,hh,d),m,x,y,z,sp);o.rotation.y=ry;return o};
    mesh(loft([[.06,.001,.001],[.06,.214,.17],[.1,.226,.182],[.24,.234,.188],[.36,.238,.19],[.44,.2,.174],[.45,.001,.001]],{seg:48,rows:30}),plate,0,0,0,sp);
    for(const y of [.16,.22,.28]){const t=mesh(new T.TorusGeometry(1,.026,6,56),web,0,y,0,sp);t.rotation.x=PI/2;const k=.232+.01*smooth(.1,.3,y);t.scale.set(k,k*.81,.2)}
    for(const s of [-1,1]){const st=mesh(new T.TorusGeometry(.115,.03,8,26,PI),plate,s*.14,.43,0,sp);st.rotation.y=PI/2;st.scale.set(1.3,.74,1.5);bx(.09,.13,.05,plate,s*.095,.17,.2,s*.25)}bx(.13,.05,.02,web,0,.37,.187);
    // каптур худі, складений на плечах
    mesh(loft([[.47,.001,.001],[.475,.175,.15,.0],[.52,.18,.17,-.015],[.56,.155,.155,-.02],[.6,.125,.125,-.012],[.62,.1,.1,0],[.61,.001,.001]],{seg:56,rows:36,fold:(t,a)=>.035*sin(a*3+t*12)}),hoodie,0,0,0,sp);const hd=mesh(new T.SphereGeometry(1,24,18),hoodie,0,.5,-.15,sp);hd.scale.set(.15,.11,.075);
    h.set({aL:[-.62,0,-.02],aR:[-.62,0,.02],eL:[-.95,0,-.35],eR:[-.95,0,.35],sp:[.04,0,0],hd:[-.02,0,0]},1);h.root.position.set(0,.2-.93,.17);return h}
  /* --- бочка, крила, гвинт --- */
  const R=.47,Z0=-1.32,Z1=1.2,turnZ=g=>g.rotateX(PI/2);
  const wood=(a,b,n)=>canvasTex(512,128,g=>{g.fillStyle=a;g.fillRect(0,0,512,128);for(let i=0;i<150;i++){g.strokeStyle=i%3?b+'50':'#ffffff22';g.lineWidth=rnd(.6,2.2);const y=rnd(0,128);g.beginPath();g.moveTo(0,y);g.bezierCurveTo(170,y+rnd(-7,7),340,y+rnd(-7,7),512,y+rnd(-5,5));g.stroke()}for(let i=0;i<n;i++){const x=rnd(30,480),y=rnd(16,112);g.fillStyle=b+'a0';g.beginPath();g.ellipse(x,y,7,4,0,0,7);g.fill()}grain(g,512,128,2500,.08)});
  return ()=>{
    const o=new T.Group(),light=new T.MeshStandardMaterial({map:wood('#c3b295','#6d5b43',5),roughness:.95}),dark=new T.MeshStandardMaterial({map:wood('#3b332c','#15110e',3),roughness:.95}),iron=mat(0x2e2c2a,{roughness:.7}),blk=mat(0x141312,{roughness:.9,side:T.DoubleSide}),bolt=mat(0x7d7f82,{roughness:.4,metalness:.6});
    const skin=canvasTex(1024,512,g=>{ // u — навколо (0 — низ, .5 — верх), v — уздовж
      g.fillStyle='#2f7cc0';g.fillRect(0,0,1024,512);g.fillStyle='#c9a916';g.fillRect(0,0,256,512);g.fillRect(768,0,256,512);
      for(let i=0;i<60;i++){const x=rnd(0,1024),y=rnd(0,512),r=rnd(20,90),q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,i%2?'#00000022':'#ffffff14');q.addColorStop(1,'#00000000');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
      for(let i=0;i<70;i++){g.strokeStyle=i%2?'#ffffff30':'#0d274038';g.lineWidth=rnd(.6,1.8);const x=rnd(0,1024),y=rnd(0,512);g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-50,50),y+rnd(-26,26));g.stroke()}
      for(const v of [.03,.355,.645,.97])for(let i=0;i<46;i++){g.fillStyle=['#7a4a2a60','#5a321c70','#8f5f3a50'][i%3];g.beginPath();g.ellipse(rnd(0,1024),v*512+rnd(-6,6),rnd(3,16),rnd(1.5,4),0,0,7);g.fill()}grain(g,1024,512,5000,.05)});
    // профіль бочки: закатані краї та два ребра жорсткості
    const pr=[],N=90;for(let i=0;i<=N;i++){const v=i/N,b=c=>exp(-(((v-c)/.014)**2));pr.push(new T.Vector2(R+.02*(b(.012)+b(.988))+.018*(b(.355)+b(.645)),lerp(Z0,Z1,v)))}
    mesh(turnZ(new T.LatheGeometry(pr,64)),new T.MeshStandardMaterial({map:skin,roughness:.5,metalness:.15}),0,0,0,o);
    const lid=canvasTex(512,512,g=>{g.fillStyle='#d9dcdc';g.fillRect(0,0,512,512);for(let i=0;i<40;i++){const x=rnd(0,512),y=rnd(0,512),r=rnd(20,80),q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,i%3?'#8d959a30':'#a8703c38');q.addColorStop(1,'#00000000');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}g.strokeStyle='#8f979b';g.lineWidth=5;for(const r of [236,208]){g.beginPath();g.arc(256,256,r,0,7);g.stroke()}g.fillStyle='#9a5c2c80';for(let i=0;i<30;i++){const a=rnd(3.6,5.8);g.beginPath();g.ellipse(256+240*cos(a),256-240*sin(a),rnd(3,12),rnd(2,6),0,0,7);g.fill()}grain(g,512,512,5000,.06)});
    mesh(new T.CircleGeometry(R,56),new T.MeshStandardMaterial({map:lid,roughness:.55,metalness:.1}),0,0,Z1-.03,o);const back=mesh(new T.CircleGeometry(R,56),mat(0x2a6cab,{roughness:.55}),0,0,Z0+.03,o);back.rotation.y=PI;
    for(const [x,y,r] of [[.2,.3,.045],[-.12,-.33,.06]]){const b=mesh(new T.CylinderGeometry(r,r*1.1,.03,20),bolt,x,y,Z1-.02,o);b.rotation.x=PI/2;const c=mesh(new T.CylinderGeometry(r*.55,r*.55,.045,6),iron,x,y,Z1-.018,o);c.rotation.x=PI/2}
    // два вирізи: для пілота й пасажира
    for(const z of [.17,FLY.seat[2]]){const P=[0,R*1.004,z],I=[],pts=[],n=48;for(let i=0;i<=n;i++){const a=i/n*2*PI,x=.335*sin(a),q=[x,Math.sqrt(R*R-x*x)*1.006,z+.27*cos(a)];P.push(...q);if(i<n){I.push(0,i+1,i+2);pts.push(new T.Vector3(...q))}}
      // тіло западини повторює вигин бочки
      const g=new T.BufferGeometry(),Q=[],J=[],M=12;for(let j=0;j<=M;j++)for(let i=0;i<=n;i++){const a=i/n*2*PI,k=j/M,x=.335*k*sin(a);Q.push(x,Math.sqrt(R*R-x*x)*1.006+.002,z+.27*k*cos(a))}for(let j=0;j<M;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;J.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}g.setAttribute('position',new T.Float32BufferAttribute(Q,3));g.setIndex(J);g.computeVertexNormals();mesh(g,blk,0,0,0,o).castShadow=false;
      mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),64,.022,8,true),iron,0,0,0,o)}
    // крила-дошки, поперечки, стійки
    const bx=(w,hh,d,m,x,y,z,rz=0)=>{const q=mesh(new T.BoxGeometry(w,hh,d),m,x,y,z,o);q.rotation.z=rz;return q},yT=R+.035,yB=-R-.04,zW=.78,W=1.24;
    bx(W*2,.04,.3,light,0,yT,zW,.008);bx(W*2,.04,.32,light,0,yB,zW-.04,-.01);
    for(const s of [-1,1]){const x=s*(W-.16);bx(.055,yT-yB,.05,dark,x,0,zW-.02,s*.02);bx(.06,.035,.36,dark,x,yT+.034,zW);bx(.06,.035,.38,dark,x,yB+.034,zW-.04);for(const y of [yT+.055,yB+.055])for(const z of [-.12,.12]){const b=mesh(new T.CylinderGeometry(.013,.013,.012,8),bolt,x,y,zW+z,o);b.castShadow=false}for(const [y,z] of [[yT,zW],[yB,zW-.04]])bx(.1,.05,.16,iron,s*.12,y-Math.sign(y)*.03,z)}
    // гвинт
    const prop=new T.Group();prop.position.set(0,0,Z1+.1);o.add(prop);for(let i=0;i<2;i++){const q=mesh(new T.BoxGeometry(1.36,.13,.035),dark,0,0,i*.036,prop);q.rotation.z=i*PI/2+.2;q.rotation.x=.12}
    const hub=mesh(new T.CylinderGeometry(.045,.055,.2,18),iron,0,0,-.02,prop);hub.rotation.x=PI/2;const disc=new T.Mesh(new T.CircleGeometry(.69,48),new T.MeshBasicMaterial({color:0x2a2420,transparent:true,opacity:.13,side:T.DoubleSide,depthWrite:false}));disc.position.z=.03;prop.add(disc);
    const h=pilot();o.add(h.root);o.rotation.order='YXZ';return {o,prop,h}}
})();

/* ============ ПОЛІТ ============ — усе рахується з часу f.t, тому в усіх гравців однаково */
const planes=[],flights=[],flyA=new T.Vector3(),flyQ=new T.Quaternion(),flyU=new T.Vector3();
const planeFree=()=>{let p=planes.find(p=>!p.busy);if(!p){p=makePlane();planes.push(p)}return p};
function planeWarm(){if(!planes.length){const p=planeFree();p.o.visible=false;scene.add(p.o);R.compile(scene,cam)}} // модель готуємо, поки хтось лежить, щоб потім не було ривка
function startFlight(p,m){const pl=planeFree(),{alt,fall}=inTown()?FLY.town:FLY,f={p,pl,alt,fall,t:m.s||0,x:m.x,z:m.z,a:m.a,hit:false,out:false};pl.busy=true;pl.o.visible=true;scene.add(pl.o);flights.push(f);planeAt(f);return f}
function endFlight(f){f.pl.busy=false;f.pl.o.visible=false;bikeSnd(f.pl,0,0);const i=flights.indexOf(f);if(i>=0)flights.splice(i,1)}
function clearFlights(){while(flights.length)endFlight(flights[0]);for(const p of all())p.fl=null}
function planeAt(f){const F=FLY,s=f.t-F.ride,k=s*F.v-F.lead,o=f.pl.o,d=s<0?5*(s/F.ride)**2:9*(s/2.6)**2,sl=s<0?10*s/F.ride**2:18*s/2.6**2;
  o.position.set(f.x+sin(f.a)*k,f.alt+d+.05*sin(f.t*5),f.z+cos(f.a)*k);o.rotation.set(-atan2(sl,F.v),f.a,2*PI*smooth(-.5,.5,s)+.05*sin(f.t*2.3))}
function planeTick(dt){for(const f of [...flights]){f.t+=dt;planeAt(f);f.pl.prop.rotation.z-=dt*31;
  f.pl.h.neck.rotation.y=.75*smooth(.5,.9,f.t)*smooth(2,1.6,f.t); // пілот озирається на пасажира
  if(f.t>FLY.ride+4.6){endFlight(f);continue}
  if(S.mode=='play'||S.mode=='over')bikeSnd(f.pl,P.fl===f&&!f.out?.6:.8*clamp(1-P.pos.distanceTo(f.pl.o.position)/(40+f.alt))**1.5,.3)}}
// пасажир: сидить, випадає догори дриґом, перевертається й приземляється; точка відліку — таз
function flyTick(p){const f=p.fl,F=FLY,s=f.t-F.ride,h=p.body.root,H=.93*p.ch.scale,me=p===P;h.rotation.order='YXZ';
  if(s<0){flyA.set(...F.seat);f.pl.o.updateMatrixWorld();f.pl.o.localToWorld(flyA);h.rotation.set(f.pl.o.rotation.x,f.a,f.pl.o.rotation.z)}
  else{const q=clamp(s/f.fall),e=(1-q)**2,k=(F.seat[2]-F.lead)*e;if(!f.out){f.out=true;noise(.9,700,me?1.1:.4);if(me)tone(700,180,1.1,'sine',.18)}
    flyA.set(f.x+sin(f.a)*k,lerp(f.alt-F.seat[1],H,q*q),f.z+cos(f.a)*k);h.rotation.set(0,f.a,PI+PI*smooth(0,.62,q));
    if(q>=1){h.rotation.z=0;if(!f.hit){f.hit=true;const g={x:f.x,y:0,z:f.z};wave(g,0xffd23a,2.4);burst(g,.1,0xcfc8bb,22,4.4,1.1);tone(120,34,.35,'sine',me?1.2:.6);noise(.25,320,me?1.2:.6);if(me)S.shake=.4}}}
  h.position.copy(flyA).addScaledVector(flyU.set(0,1,0).applyQuaternion(h.quaternion),-H);
  if(s>f.fall+F.up){h.position.set(f.x,0,f.z);h.rotation.set(0,f.a,0);p.fl=null;p.saf=F.safe;if(!me)p.ry=f.a}}
const flyPose=p=>{const s=p.fl.t-FLY.ride,w=p.fl.t*17;return s<0?{aL:[-.75,0,.2],aR:[-.75,0,-.2],eL:[-.75,0,-.25],eR:[-.75,0,.25],lL:[-1.5,0,.03],lR:[-1.5,0,-.03],kL:[.1,0,0],kR:[.1,0,0],hd:[-.04,.12*sin(p.fl.t*1.6),0],sp:[.03,0,0]}
  :s<p.fl.fall?{aL:[-2.5+.5*sin(w),0,.75],aR:[-2.5-.5*sin(w),0,-.75],eL:[-.4,0,0],eR:[-.4,0,0],lL:[-.5+.55*sin(w*.8),0,.2],lR:[-.5-.55*sin(w*.8),0,-.2],kL:[.8,0,0],kR:[.8,0,0],hd:[.2,0,0]}
  :{by:[0,-.36,0],lL:[-1.35,0,.14],kL:[1.75,0,0],lR:[-.5,0,-.14],kR:[1.5,0,0],sp:[.5,0,0],aL:[-.5,0,.5],aR:[-.7,0,-.25],hd:[-.3,0,0]}};
// погляд пасажира: дивитися можна куди завгодно, а літак хитає камеру
function flyEyes(dt){const f=P.fl,h=P.body.root,H=P.ch.eye||1.62*P.ch.scale,s=f.t-FLY.ride,q=calm?0:S.shake*.1,n=()=>(Math.random()-.5)*q;
  S.eyeY=lerp(S.eyeY??H,s>f.fall?H-.5:H,FLT(dt,s>f.fall?22:14));flyU.set(0,1,0).applyQuaternion(h.quaternion);cam.position.copy(h.position).addScaledVector(flyU,S.eyeY+(.3*smooth(.05,-.45,s)||0));cam.position.x+=n();cam.position.y=max(.3,cam.position.y+n());S.eye=S.eyeY+max(0,h.position.y);S.tilt=S.bkb=S.bkx=0;S.kick=0;
  cam.rotation.set(-S.pitch,S.yaw+PI,0,'YXZ');if(calm)return;flyQ.setFromAxisAngle(flyU.set(0,1,0),-f.a).premultiply(h.quaternion);cam.quaternion.premultiply(flyQ)}
