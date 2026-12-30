/* ============ ПІТБАЙК (скіл Давіда) ============
   Модель за фото. Усі точки задано в пікселях фото: PX пікселя -> метри; перед байка дивиться вздовж +z,
   початок координат — на землі під сідлом. Права сторона байка (як на фото) — це -x. */
const makeBike=(()=>{
  const PX=.00135,X0=690,Y0=1025,Z=x=>(x-X0)*PX,Y=y=>(Y0-y)*PX,V3=(x,y,w=0)=>new T.Vector3(-w,Y(y),Z(x)); // w — убік, вправо
  const OR='#f4661b',BK='#141416',WH='#f3f4f5';
  // наліпки: один аркуш у координатах фото, окремо для лівого боку — щоб написи не були дзеркальні
  const sheet=flip=>canvasTex(1380,910,g=>{g.translate(-180,-120);
    const poly=(c,...p)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.closePath();g.fill()},txt=(s,x,y,h,c,a=0,sk=-.18)=>{g.save();g.translate(x,y);if(flip)g.scale(-1,1);g.rotate(flip?-a:a);g.transform(1,0,sk,1,0,0);g.font=`900 ${h}px Rubik,Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(s,0,0);g.restore()};
    g.fillStyle=WH;g.fillRect(180,120,1380,910);
    // хвіст
    poly(BK,[204,310],[450,343],[470,398],[380,384],[290,352]);poly(OR,[290,349],[300,349],[440,392],[420,396],[290,358]);
    // бокова панель
    poly(BK,[402,400],[470,424],[640,470],[752,508],[786,524],[738,560],[728,606],[612,612],[560,592],[500,540],[450,480]);
    g.strokeStyle=WH;g.lineWidth=9;g.beginPath();g.moveTo(470,424);g.quadraticCurveTo(560,470,640,545);g.stroke();txt('KAYO',700,516,38,OR,.2);txt('125',520,520,46,WH,.5);
    // бак і боковина
    poly(BK,[772,492],[940,372],[1010,352],[1186,440],[1222,494],[1160,528],[1110,618],[1072,606],[1052,536],[900,504]);
    g.save();g.beginPath();[[772,492],[940,372],[1010,352],[1186,440],[1222,494],[1160,528],[1110,618],[1072,606],[1052,536],[900,504]].forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.clip();
    const gr=g.createLinearGradient(0,370,0,560);gr.addColorStop(0,'#ff7a1c');gr.addColorStop(1,'#f0401c');
    poly(gr,[866,436],[960,384],[1032,364],[1000,392],[916,436]);poly(gr,[812,470],[862,440],[940,470],[900,500]);poly(gr,[930,474],[1000,478],[1060,540],[985,520]);poly(gr,[1034,408],[1066,412],[1078,470],[1052,452]);poly(gr,[1092,428],[1136,446],[1160,540],[1118,548],[1088,486]);poly(gr,[1166,484],[1222,492],[1180,530],[1160,520]);
    g.strokeStyle=WH;g.lineWidth=8;for(const l of [[[862,440],[1110,516]],[[900,404],[1010,404],[1120,470]],[[1010,404],[960,468]]]){g.beginPath();l.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.stroke()}g.restore();
    txt('TD125',1104,562,21,WH);
    // передній щиток і крило
    poly(BK,[1204,280],[1222,300],[1252,440],[1240,446],[1214,400]);poly(OR,[1192,276],[1206,280],[1220,390],[1262,446],[1240,450],[1206,380]);
    poly(BK,[1282,432],[1390,446],[1470,482],[1536,540],[1420,500],[1330,470]);
    // маятник
    g.fillStyle='#b9b7b0';g.fillRect(330,690,400,200);poly(BK,[448,816],[590,738],[690,722],[700,745],[600,790],[455,852]);txt('125',512,802,34,OR,-.42);txt('KAYO',648,746,22,OR,-.2);
  });
  const mirror=g=>{const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,sw=(a,i,j)=>{for(let k=0;k<a.itemSize;k++){const q=i*a.itemSize+k,r=j*a.itemSize+k,t=a.array[q];a.array[q]=a.array[r];a.array[r]=t}};for(let i=0;i<p.count;i++){p.setX(i,-p.getX(i));n.setX(i,-n.getX(i))}for(let i=0;i<p.count;i+=3)for(const a of [p,n,u])a&&sw(a,i+1,i+2);return g};
  const side=(px,d,bev=.006,bend)=>{const s=new T.Shape();px.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](Z(x),Y(y)));let g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev*.7,bevelSegments:2,curveSegments:6});g.rotateY(-PI/2);if(g.index)g=g.toNonIndexed();
    const p=g.attributes.position,u=[];for(let i=0;i<p.count;i++){const x=p.getZ(i)/PX+X0,y=Y0-p.getY(i)/PX;u.push((x-180)/1380,1-(y-120)/910);if(bend)p.setX(i,bend(p.getX(i),x,y))}g.setAttribute('uv',new T.Float32BufferAttribute(u,2));if(bend)g.computeVertexNormals();return g};
  // тіло обертання / труба / брусок у списку для злиття
  const list=()=>{const L=[];return {L,
    tube(pts,r,c,seg=24,rs=9){L.push([new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>q.isVector3?q:V3(...q)),false,'centripetal'),seg,r,rs),null,c])},
    rod(a,b,r,c,r2=r){const A=V3(...a),B=V3(...b),d=B.clone().sub(A),g=new T.CylinderGeometry(r2,r,d.length(),16);L.push([g,new T.Matrix4().compose(A.clone().add(B).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1)),c])},
    box(x,y,w,sx,sy,sz,c,r=0){L.push([new T.BoxGeometry(sx,sy,sz),new T.Matrix4().compose(V3(x,y,w),new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),r),new T.Vector3(1,1,1)),c])},
    geo(g,m,c){L.push([g,m,c])},
    mesh(m,p){const o=new T.Mesh(merge(L),m);o.castShadow=o.receiveShadow=true;p.add(o);return o}}};
  let G0;
  const wheel=(R0,w,rim)=>{const g=new T.Group(),t=list(),r=w/2,Rm=R0-r*.95; // вісь колеса — x
    const tg=new T.TorusGeometry(Rm,r,14,48);tg.rotateY(PI/2);t.geo(tg,null,0x17181a);
    const kn=new T.BoxGeometry(1,1,1),N=Math.round(R0*96);for(let i=0;i<N;i++)for(const [x,l,out] of i%2?[[-.3,.34,0],[.3,.34,0]]:[[0,.36,0],[-.78,.3,.42],[.78,.3,.42]]){const a=i/N*2*PI,q=R0-.004-out*r*.75;t.geo(kn,new T.Matrix4().makeRotationX(a).multiply(new T.Matrix4().compose(new T.Vector3(x*r,q,0),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-x*.9),new T.Vector3(l*w,.026,.028))),0x1b1c1e)}
    t.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.93}),g);
    const m=list(),cy=(ra,l,x,c,rb=ra)=>{const q=new T.CylinderGeometry(rb,ra,l,30);q.rotateZ(PI/2);q.translate(x,0,0);m.geo(q,null,c)};
    const rg=new T.LatheGeometry([[rim+.012,-r*.62],[rim,-r*.6],[rim-.012,-r*.2],[rim-.012,r*.2],[rim,r*.6],[rim+.012,r*.62]].map(q=>new T.Vector2(...q)),48);rg.rotateZ(PI/2);m.geo(rg,null,0x222428);const rg2=rg.clone();rg2.scale(1.02,1.02,1.02);m.geo(rg2,null,0x222428);
    for(let i=0;i<32;i++){const a=i/32*2*PI,s=i%2?1:-1,b=a+(i%4<2?.42:-.42),A=new T.Vector3(s*.03,cos(b)*.032,sin(b)*.032),B=new T.Vector3(s*.006,cos(a)*(rim-.008),sin(a)*(rim-.008)),d=B.clone().sub(A);m.geo(new T.CylinderGeometry(.0021,.0021,d.length(),5),new T.Matrix4().compose(A.clone().add(B).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1)),0xc9ccd0)}
    cy(.03,.085,0,0xa9adb2);cy(.012,.17,0,0x9a9ea3);
    // гальмівний диск з отворами — праворуч
    const ds=new T.Shape();ds.absarc(0,0,R0*.36,0,2*PI);const hb=new T.Path();hb.absarc(0,0,R0*.2,0,2*PI,true);ds.holes.push(hb);for(let i=0;i<18;i++){const a=i/18*2*PI,h=new T.Path(),q=R0*(i%2?.31:.26);h.absarc(cos(a)*q,sin(a)*q,.0055,0,2*PI,true);ds.holes.push(h)}const dg=new T.ExtrudeGeometry(ds,{depth:.004,bevelEnabled:false,curveSegments:10});dg.rotateY(-PI/2);dg.translate(-.048,0,0);m.geo(dg,null,0xb4b8bd);for(let i=0;i<6;i++){const a=i/6*2*PI,b=new T.BoxGeometry(.004,R0*.24,.009);b.translate(0,R0*.12,0);b.rotateX(a);b.translate(-.05,0,0);m.geo(b,null,0xb4b8bd)}
    m.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.3,side:T.DoubleSide}),g);return g};
  function build(){
    const G=new T.Group(),ch=new T.Group(),st=new T.Group();G.add(ch);
    const stR=new T.MeshStandardMaterial({map:sheet(false),roughness:.34}),stL=new T.MeshStandardMaterial({map:sheet(true),roughness:.34}),pair=(px,off,d,p,bev,bend)=>{for(const s of [-1,1]){const g=side(px,d,bev,bend);g.translate(-off,0,0);if(s>0)mirror(g);const o=new T.Mesh(g,s<0?stR:stL);o.castShadow=o.receiveShadow=true;p.add(o)}};
    /* --- пластик --- */
    pair([[380,392],[470,416],[640,460],[752,498],[800,526],[744,566],[734,614],[612,620],[556,600],[494,548],[444,488]],.1,.014,ch,.005,(x,px)=>x*(1+.22*smooth(420,700,px)));
    pair([[190,306],[204,304],[452,340],[474,402],[380,392],[288,358]],.004,.085,ch,.006,(x,px)=>x*lerp(.42,1.02,smooth(190,440,px)));
    pair([[766,494],[850,444],[940,366],[1012,344],[1100,380],[1192,436],[1230,494],[1236,520],[1168,536],[1116,650],[1076,614],[1054,542],[900,510]],.088,.016,ch,.006,(x,px,py)=>x*(1+.55*smooth(880,1150,px)*smooth(360,440,py)));
    const c=list(),k=list(); // c — метал і деталі, k — матові чорні
    /* --- сідло й бак --- */
    const seat=side([[452,350],[500,344],[600,366],[700,378],[800,374],[890,354],[946,344],[950,366],[880,420],[800,470],[756,494],[640,462],[500,424],[466,400]],.066,.02);seat.deleteAttribute('uv');const s2=mirror(seat.clone());k.geo(seat,null,0x1a1b1d);k.geo(s2,null,0x1a1b1d);
    const tank=side([[930,376],[950,346],[1032,330],[1064,366],[1130,430],[1130,480],[900,480]],.07,.02);tank.deleteAttribute('uv');k.geo(tank,null,0x232427);k.geo(mirror(tank.clone()),null,0x232427);
    k.rod([992,340,0],[990,306,0],.05,0x111214,.045);k.rod([990,300,0],[976,240,0],.005,0xd6d8da);
    /* --- рама --- */
    const O=0xf0641a;c.tube([[1150,390,0],[1040,470,0],[900,530,0],[780,540,0],[740,600,0],[735,720,0]],.026,O,40);for(const s of [-1,1]){c.tube([[1140,420,0],[1080,560,s*.05],[1040,640,s*.075],[1000,770,s*.085],[880,800,s*.09],[740,775,s*.085],[722,700,s*.075],[745,600,s*.055]],.0135,O,48);c.tube([[800,540,s*.02],[620,470,s*.07],[450,392,s*.075]],.012,O);c.tube([[740,640,s*.06],[600,520,s*.075],[480,410,s*.075]],.01,O)}
    c.rod([1168,440,0],[1140,350,0],.032,O);c.box(728,740,0,.17,.15,.05,O,.2);
    /* --- мотор --- */
    const Al=0x9da0a4,Dk=0x7d8084;const cyl=(x,y,r,w0,w1,col,rb=r)=>{const a=V3(x,y,w0),l=abs(w1-w0),g=new T.CylinderGeometry(r,rb,l,36);g.rotateZ(PI/2);g.translate(-(w0+w1)/2,a.y,a.z);c.geo(g,null,col)};
    c.box(860,730,0,.15,.17,.27,Dk);cyl(780,735,.085,-.085,.085,Al);cyl(900,735,.098,-.09,.1,Al);cyl(900,735,.072,.1,.118,0xb9bcbf,.066);cyl(880,735,.095,-.12,-.09,Al);cyl(790,735,.04,-.13,-.085,Dk);c.rod([800,655,.05],[800,672,.05],.014,0x111111);
    c.rod([960,700,0],[1090,664,0],.052,Dk);for(let i=0;i<8;i++)c.rod([994+i*12.5,691-i*3.4,0],[999+i*12.5,689.6-i*3.4,0],.076,Al);c.rod([1096,664,0],[1118,658,0],.06,Al);c.rod([1052,646,0],[1030,580,0],.02,0xa0a3a6);c.box(960,590,0,.07,.075,.09,0x9a9da1);k.rod([900,585,0],[945,588,0],.036,0x1a1a1c);
    for(const s of [-1,1]){c.rod([800,808,s*.06],[800,808,s*.19],.011,0x8e9195);c.box(800,802,s*.2,.07,.016,.05,0x9da1a5)}c.tube([[720,790,.1],[800,825,.115],[900,790,.12],[950,775,.12]],.007,0xa9adb0);k.rod([775,640,.12],[845,630,.15],.013,0x141414);c.tube([[775,640,.12],[765,700,.115],[790,735,.11]],.008,0xb5b8ba);
    {const o=new T.Mesh(new T.CircleGeometry(.062,36),new T.MeshStandardMaterial({roughness:.4,metalness:.2,map:canvasTex(256,256,g=>{g.fillStyle='#b4b7ba';g.fillRect(0,0,256,256);g.font='900 italic 62px Rubik,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#e0261c';g.fillText('KAYO',128,132)})}));o.position.copy(V3(900,735,.1186));o.rotation.y=-PI/2;ch.add(o)}
    /* --- вихлоп --- */
    const Cr=0xd9dcdf;c.tube([[1062,700,.0],[1080,770,.03],[1040,806,.075],[1006,770,.115],[985,680,.13],[930,610,.135],[840,580,.13],[750,572,.125],[640,540,.115],[560,520,.11]],.0185,Cr,70,12);c.tube([[900,592,.14],[840,574,.139],[770,566,.134]],.022,0xaeb2b6);
    c.rod([570,530,.105],[352,446,.105],.052,0xb9bbbd,.05);c.rod([352,446,.105],[326,436,.105],.05,0xa6a8aa,.036);k.rod([388,460,.105],[372,454,.105],.0535,0x26272a);k.rod([326,436,.105],[322,434,.105],.026,0x0a0a0a);
    /* --- маятник, амортизатор, ланцюг --- */
    pair([[372,846],[352,866],[330,842],[350,826],[440,800],[580,730],[690,700],[726,706],[724,728],[640,776],[470,850]],.068,.014,ch,.004);c.rod([708,716,-.1],[708,716,.1],.012,Dk);c.rod([380,850,-.1],[380,850,.1],.009,0xc4c7ca);for(const s of [-1,1])c.box(372,850,s*.086,.012,.026,.05,0xc4c7ca,-.4);
    c.rod([610,740,0],[690,590,0],.011,0xc9ccd0);c.rod([652,662,0],[694,584,0],.02,0xdadcde);{const a=V3(612,736),b=V3(664,640),pt=[];for(let i=0;i<=70;i++){const q=i/70,A=q*5.5*2*PI,v=a.clone().lerp(b,q);v.x+=cos(A)*.031;v.y+=sin(A)*.012;v.z+=sin(A)*.028;pt.push(v)}c.tube(pt,.0058,0xf2f3f4,140,6)}
    k.tube([[600,620,.0],[606,680,.0],[560,712,0]],.03,0x18191b);
    for(const y of [-1,1])k.tube([[770,735+y*22,-.082],[560,790+y*30,-.082],[388,850+y*56,-.082]],.0045,0x2b2d30);cyl(388,850,.075,-.085,-.079,0x8b8f94);
    c.box(430,768,.066,.03,.055,.05,0xbfc2c5,.3);k.tube([[440,750,.075],[560,720,.085],[720,690,.08],[745,650,.075],[640,630,.07]],.0035,0xc0c0c0);
    c.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.22}),ch);k.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.7}),ch);
    /* --- кермо, вилка, переднє колесо: повертаються разом навколо осі рульової колонки --- */
    const f=list(),b=list(),wF=wheel(.27,.082,.19),wR=wheel(.285,.1,.17);const ax=V3(1142,345).sub(V3(1390,848)).normalize();
    for(const s of [-1,1]){f.rod([1160,322,s*.082],[1290,628,s*.082],.023,0x151618);f.rod([1290,628,s*.082],[1390,848,s*.082],.016,0xb9bcc0);f.box(1388,846,s*.082,.03,.05,.045,0x1a1b1d,.4);b.tube([[1318,640,s*.1],[1350,730,s*.102],[1384,826,s*.1]],.018,0x141517,12,8)}
    f.box(1158,326,0,.2,.03,.055,0xd6d8da,.42);f.box(1206,452,0,.2,.03,.055,0xd6d8da,.42);f.rod([1388,848,-.1],[1388,848,.1],.009,0xc4c7ca);f.box(1280,810,.066,.03,.06,.045,0xa9acb0,.3);for(const s of [-1,1])f.box(1140,290,s*.035,.026,.05,.03,0xd6d8da,.4);
    // кермо
    b.tube([[1056,184,-.36],[1068,186,-.24],[1086,196,-.17],[1138,290,-.075],[1142,298,0],[1138,290,.075],[1086,196,.17],[1068,186,.24],[1056,184,.36]],.0115,0x17181a,60,10);b.rod([1098,214,-.15],[1098,214,.15],.02,0x1c1d20);
    for(const s of [-1,1]){b.rod([1055,184,s*.37],[1064,185,s*.25],.0165,0x111214);b.rod([1055,184,s*.37],[1055.5,184,s*.362],.021,0x111214);f.box(1072,184,s*.215,.03,.034,.04,0xb7babd);f.tube([[1090,180,s*.215],[1118,190,s*.25],[1116,192,s*.345]],.0045,0xd0d3d6,16,7)}
    f.box(1100,176,.17,.05,.028,.04,0xc6c9cc);b.tube([[1100,190,.19],[1180,200,.14],[1216,340,.09],[1240,500,.085],[1300,700,.09],[1290,800,.075]],.004,0x101010,40,6);b.tube([[1090,190,-.19],[1170,215,-.12],[1180,340,-.06],[1080,470,-.04]],.004,0x101010,30,6);
    f.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.22}),st);b.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.62}),st);
    pair([[1188,268],[1202,268],[1224,300],[1262,440],[1248,456],[1226,440],[1204,380]],.002,.085,st,.005,(x,px,py)=>x*lerp(.72,1,smooth(270,380,py)));
    pair([[1226,470],[1262,436],[1290,424],[1392,440],[1476,476],[1546,540],[1536,546],[1440,512],[1336,484],[1262,506]],.002,.066,st,.005,(x,px)=>x*lerp(1.05,.62,smooth(1300,1540,px)));
    // номер спереду
    {const pl=new T.Mesh(new T.PlaneGeometry(.12,.15),new T.MeshStandardMaterial({roughness:.4,transparent:true,map:canvasTex(256,320,g=>{g.fillStyle=BK;g.beginPath();g.moveTo(20,10);g.lineTo(236,10);g.lineTo(220,230);g.lineTo(128,312);g.lineTo(36,230);g.fill();g.fillStyle=OR;g.font='900 110px Rubik,Arial,sans-serif';g.textAlign='center';g.fillText('125',128,170)})}));const a=V3(1206,268),q=V3(1262,440);pl.position.copy(a).lerp(q,.42);pl.position.z+=.024;pl.rotation.x=-atan2(q.z-a.z,a.y-q.y);st.add(pl)}
    wF.position.copy(V3(1388,848));wF.position.y=.27;st.add(wF);wR.position.copy(V3(388,850));wR.position.y=.285;ch.add(wR);
    // опора обертання керма
    const pv=V3(1150,350),S1=new T.Group();S1.position.copy(pv);st.position.copy(pv).negate();S1.add(st);G.add(S1);
    G.userData.part={S1,wF,wR};S1.name='S1';wF.name='wF';wR.name='wR';G.userData.ax=ax.toArray();return G}
  const grip=s=>V3(1059,184,-s*.31); // s: 1 — ліва рука (+x), -1 — права
  const f=()=>{G0??=build();const o=G0.clone(true),g=n=>o.getObjectByName(n),ax=new T.Vector3(...G0.userData.ax),P={o,wF:g('wF'),wR:g('wR'),S1:g('S1'),steer(a){P.a=a;P.S1.quaternion.setFromAxisAngle(ax,a)}};return P};
  f.grip=grip;f.pivot=()=>V3(1150,350);f.ax=()=>V3(1142,345).sub(V3(1390,848)).normalize();f.peg=s=>V3(800,800,-s*.2);return f})();
