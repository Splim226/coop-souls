/* ============ ДИТЯЧИЙ МАЙДАНЧИК ============
   Низькополігональна сцена для меню й лобі. Герої стоять у точці 0,0, камера дивиться на них із боку +z.
   Усе нерухоме злите в один предмет із кольором у вершинах, без жодної текстури. Рухається лише гойдалка.
   Знімок цієї сцени — img/yard.webp, його видно, поки гра завантажується. */
let yardToys=null,yardG=null,yardTick=()=>{};
function buildYard(){if(yardG)return;let seed=226;const rnd=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*seed/2147483647};
  const G=yardG=new T.Group();scene.add(G);const V3=(x,y,z)=>new T.Vector3(x,y,z),mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true});
  const C={red:0xe0402f,yel:0xf7bd2c,blu:0x3f86d8,grn:0x3fae5a,wht:0xf4efe2,wood:0xb98350,dark:0x4a4038,sand:0xecd08e,leaf:[0x5fae3d,0x73bf46,0x4f9c3a,0x8bc94e]};
  /* --- збирач: геометрія + матриця + колір → один предмет --- */
  const make=(parent,cast,fill,mt=mat)=>{const P0=[],K=[],c=new T.Color(),v=V3(0,0,0),E=new T.Euler(),Q=new T.Quaternion(),M=new T.Matrix4();
    const put=(g,m,col,var_=0)=>{const n=g.index?g.toNonIndexed():g,a=n.attributes.position;for(let i=0;i<a.count;i++){if(i%3==0){c.set(col);if(var_)c.multiplyScalar(1+rnd(-var_,var_))}v.fromBufferAttribute(a,i).applyMatrix4(m);P0.push(v.x,v.y,v.z);K.push(c.r,c.g,c.b)}};
    const o=(g,p,col,r=[0,0,0],s=[1,1,1],k=0)=>put(g,M.compose(V3(...p),Q.setFromEuler(E.set(...r)),V3(...s)),col,k),
    box=(p,s,col,r,k)=>o(new T.BoxGeometry(1,1,1),p,col,r,s,k),
    pipe=(a,b,r,col,n=5)=>{const A=V3(...a),D=V3(...b).sub(A),l=D.length();put(new T.CylinderGeometry(r,r,l,n,1,true),M.compose(A.addScaledVector(D,.5),Q.setFromUnitVectors(V3(0,1,0),D.normalize()),V3(1,1,1)),col)};
    fill({o,box,pipe});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P0,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.computeVertexNormals();const m=new T.Mesh(g,mt);m.castShadow=cast;m.receiveShadow=true;parent.add(m);return m};
  /* --- земля: трава, а посередині витоптана --- */
  {const g=new T.PlaneGeometry(112,68,52,32).rotateX(-PI/2).translate(0,0,-20);const a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i);if(abs(x)<55&&z<13&&z>-53){a.setX(i,x+rnd(-.8,.8));a.setZ(i,z+rnd(-.8,.8))}}
    const n=g.toNonIndexed(),p=n.attributes.position,K=[],c=new T.Color(),d=new T.Color();for(let i=0;i<p.count;i+=3){const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3,e=hypot(x/11,(z+4)/8);c.set(0x76a544);d.set(0xcfac74);c.lerp(d,1-smooth(.86,1.02,e)).multiplyScalar(rnd(.92,1.07));for(let k=0;k<3;k++)K.push(c.r,c.g,c.b)}
    n.setAttribute('color',new T.Float32BufferAttribute(K,3));n.computeVertexNormals();const m=new T.Mesh(n,mat);m.receiveShadow=true;G.add(m)}
  /* --- будинки, хмари й далекі дерева: без тіней --- */
  make(G,false,({o,box})=>{const house=(x,z,w,fl,a,col)=>{const h=fl*2.8+1,s=sin(a),c=cos(a),at=(u,y,d)=>[x+u*c+d*s,y,z-u*s+d*c];box(at(0,h/2,0),[w,h,10],col,[0,a,0],.02);box(at(0,h+.2,0),[w+.6,.4,10.6],0x8d8478,[0,a,0]);
      const win=new T.PlaneGeometry(1,1),n=Math.floor(w/3.2);for(let f=0;f<fl;f++)for(let i=0;i<n;i++){const u=(i-(n-1)/2)*3.2,y=f*2.8+2.2,b=i%4==1;o(win,at(u,y,5.03),rnd()<.12?0xffd98a:0x6f93b0,[0,a,0],[1.5,1.5,1],.1);if(b&&f)box(at(u,y-.75,5.5),[2.7,1,1],[0xc9b08a,0xa8b8a0,0xd9c7a6][(i+f)%3],[0,a,0])}
      box(at(-w/4,1.2,5.05),[1.5,2.3,.2],0x6b4a35,[0,a,0])};
    house(-21,-43,40,5,.22,0xd8c6a4);house(19,-50,40,6,-.1,0xcfd0c8);house(50,-32,34,5,-.75,0xdab79a);house(-52,-24,30,5,.95,0xc9cfc6);
    for(let i=0;i<20;i++){const x=-48+i*5.2+rnd(-1.5,1.5),z=-29+rnd(-2.5,2.5)+abs(x)*.12,s=rnd(1.8,2.7);o(new T.CylinderGeometry(.16,.26,3,5,1,true),[x,1.5,z],0x7a5a3e);o(new T.IcosahedronGeometry(1,0),[x,3+s*.75,z],C.leaf[i%4],[rnd(0,3),rnd(0,3),0],[s,s*1.15,s],.07)}});
  make(G,false,({o})=>{for(const [x,y,z,s] of [[-34,34,-88,7],[8,42,-95,9],[44,33,-90,8],[75,46,-80,8]])for(let i=0;i<4;i++)o(new T.IcosahedronGeometry(1,0),[x+i*s*.95,y+(i%2)*s*.22,z],i%2?0xeef5fb:0xffffff,[i,i*2,0],[s*rnd(.8,1.15),s*rnd(.42,.6),s*.6],.035);},new T.MeshBasicMaterial({vertexColors:true,fog:false,toneMapped:false}));
  /* --- сам майданчик --- */
  // far — копія для «Площі»: без дерев, трави й парканчика
  const toys=(G,far)=>make(G,!far,({o,box,pipe})=>{
    // ракета-лазалка
    {const x=.7,z=-9.4,R=[[.25,1.25],[1.5,1.35],[2.8,1.2],[4,.82],[5.2,.12]],N=8,pt=(i,k)=>{const a=i/N*2*PI;return [x+cos(a)*R[k][1],R[k][0],z+sin(a)*R[k][1]]};for(let k=0;k<4;k++)for(let i=0;i<N;i++){pipe(pt(i,k),pt(i,k+1),.045,k%2?C.yel:C.red,4);pipe(pt(i,k),pt(i+1,k),.04,C.blu,4)}
      o(new T.ConeGeometry(.2,.8,6),[x,5.6,z],C.red);o(new T.CylinderGeometry(1.12,1.12,.08,8),[x,2.75,z],C.wood);for(let i=0;i<4;i++){const a=i*PI/2+PI/4;o(new T.ConeGeometry(.75,1.7,3),[x+cos(a)*1.55,.8,z+sin(a)*1.55],C.red,[0,-a+PI/2,0],[1,1,.12])}}
    // гірка
    {const x=4.3,z=-9;for(const s of [-.42,.42]){pipe([x-1.5,0,z+s],[x-.6,2.5,z+s],.05,C.blu);pipe([x-.6,1.8,z+s],[x-.6,2.75,z+s],.045,C.blu);pipe([x+.35,0,z+s],[x+.35,2.75,z+s],.05,C.blu);pipe([x-.6,2.75,z+s],[x+.35,2.75,z+s],.045,C.yel)}
      for(let i=1;i<6;i++)pipe([x-1.5+i*.15,i*.3+.02,z-.42],[x-1.5+i*.15,i*.3+.02,z+.42],.035,C.yel,4);box([x-.12,1.85,z],[1,.08,.9],C.wood);const a=-.6,L=3.05;box([x+.35+L/2*cos(a),1.85+L/2*sin(a),z],[L,.06,.8],C.yel,[0,0,a]);for(const s of [-.42,.42])box([x+.35+L/2*cos(a),1.97+L/2*sin(a),z+s],[L,.26,.06],C.red,[0,0,a]);box([x+3.15,.14,z],[.7,.06,.8],C.yel)}
    // стояки гойдалки
    {const x=-4,z=-7,w=2.1;for(const s of [-w,w])for(const d of [-1,1])pipe([x+s*1.1,0,z+d],[x+s,2.7,z],.065,C.grn);pipe([x-w-.15,2.7,z],[x+w+.15,2.7,z],.07,C.yel)}
    // пісочниця з грибком
    {const x=7,z=-5.8,w=1.5;for(const s of [-1,1]){box([x+s*w,.16,z],[.2,.32,w*2+.2],s>0?C.red:C.blu);box([x,.16,z+s*w],[w*2+.2,.32,.2],s>0?C.yel:C.grn)}o(new T.PlaneGeometry(w*2,w*2,4,4).rotateX(-PI/2),[x,.2,z],C.sand,undefined,undefined,.06);o(new T.ConeGeometry(.5,.35,7),[x-.6,.32,z+.5],C.sand,undefined,undefined,.05);
      o(new T.CylinderGeometry(.13,.2,2.3,6),[x+.35,1.3,z-.3],C.wht);o(new T.ConeGeometry(1.45,.85,9),[x+.35,2.75,z-.3],C.red,undefined,undefined,.04);for(let i=0;i<7;i++){const a=i*.9+.35,r=i%2?.95:.55;o(new T.IcosahedronGeometry(.15,0),[x+.35+cos(a)*r,3.17-r*.586,z-.3+sin(a)*r],C.wht,[0,i,0],[1,.6,1])}
      o(new T.CylinderGeometry(.15,.11,.24,7),[x+.7,.33,z+.8],C.blu)}
    // карусель
    {const x=-9.4,z=-4.6;o(new T.CylinderGeometry(1.35,1.35,.1,10),[x,.35,z],C.blu);o(new T.CylinderGeometry(.12,.2,.35,6),[x,.17,z],C.dark);pipe([x,.4,z],[x,1.15,z],.07,C.yel);for(let i=0;i<5;i++){const a=i/5*2*PI,b=(i+1)/5*2*PI,p=(k,y,r=1.2)=>[x+cos(k)*r,y,z+sin(k)*r];pipe(p(a,.4),p(a,1.1),.04,C.red,4);pipe(p(a,1.1),p(b,1.1),.045,C.yel,4);pipe(p(a,1.1),[x,1.1,z],.035,C.red,4)}}
    // дуга-лазалка
    {const x=-9.6,z=-9.6,N=8,p=(i,s)=>{const a=i/N*PI;return [x-cos(a)*1.7,sin(a)*2,z+s]};for(let i=0;i<N;i++){for(const s of [-.5,.5])pipe(p(i,s),p(i+1,s),.05,C.red);if(i)pipe(p(i,-.5),p(i,.5),.04,i%2?C.yel:C.blu,4)}}
    // турніки
    for(const [x,h,c] of [[12.2,1.5,C.grn],[13.7,2,C.yel],[15.2,2.4,C.blu]]){pipe([x-.7,0,-6.5],[x-.7,h,-6.5],.06,c);pipe([x+.7,0,-6.5],[x+.7,h,-6.5],.06,c);pipe([x-.7,h,-6.5],[x+.7,h,-6.5],.035,C.wht)}
    // вкопані фарбовані шини
    [C.red,C.yel,C.blu,C.grn,C.wht].forEach((c,i,A)=>{for(const k of [0,1]){const n=i+k*A.length;o(new T.TorusGeometry(.38,.14,5,7,PI),[-9.6+n*.98+(n>4?9.2:0),0,-10.9],c)}});
    // лавки
    for(const [x,z,a] of [[-3.2,-10.6,0],[10.2,-3,-1.35]])for(let i=0;i<6;i++){const s=sin(a),c=cos(a),L=(u,y,d,w,r=[0,a,0])=>box([x+u*c+d*s,y,z-u*s+d*c],w,i<3?C.wood:i<5?C.wood:C.dark,r);if(i<3)L(0,.46,(i-1)*.16,[1.9,.05,.13]);else if(i<5)L(0,.68+(i-3)*.2,-.27,[1.9,.13,.05]);else for(const u of [-.75,.75])L(u,.3,-.1,[.08,.6,.42])}
    if(far)return;
    // парканчик
    for(let i=0;i<34;i++){const x=-24.7+i*1.5,c=[C.blu,C.yel,C.red,C.grn][i%4];box([x,.4,-12.6],[.12,.8,.1],C.wht);box([x+.75,.62,-12.6],[1.4,.12,.06],c);box([x+.75,.3,-12.6],[1.4,.12,.06],c)}
    // дерева
    for(const [x,z,s] of [[-12.8,-10.5,1.25],[-5.4,-15,1.1],[5.6,-15.5,1.3],[13.4,-13.5,1.35],[17.5,-6,1.2],[-15.5,-3,1.2],[21,-14,1.4],[-20,-13,1.4]]){o(new T.CylinderGeometry(.14*s,.27*s,2.6*s,6,1,true),[x,1.3*s,z],0x85603f,[0,x,0],undefined,.06);for(const [a,b,c,r] of [[0,3.7,0,1.55],[1.05,3.1,.3,1.05],[-.95,3.25,-.2,1.1]])o(new T.IcosahedronGeometry(r*s,1),[x+a*s,b*s,z+c*s],C.leaf[Math.floor(rnd(0,4))],[rnd(0,3),rnd(0,3),0],[1,.92,1],.08)}
    // трава й квіти
    for(let i=0;i<150;i++){const a=rnd(0,2*PI),k=rnd(1.12,2.1),x=cos(a)*10.8*k,z=-4+sin(a)*8*k;if(z>5.5||z<-24)continue;if(i%5)o(new T.ConeGeometry(.09,rnd(.22,.45),3,1,true),[x,.14,z],C.leaf[i%4],[rnd(-.2,.2),i,rnd(-.2,.2)],undefined,.1);else o(new T.IcosahedronGeometry(.08,0),[x,.2,z],[C.wht,C.yel,C.red][i%3])}});
  toys(G);yardToys=g=>{toys(g,true);return swing(g)};
  // гойдалка гойдається сама
  const swing=G=>[-5,-3].map((x,i)=>{const g=new T.Group();g.position.set(x,2.68,-7);G.add(g);make(g,true,({box,pipe})=>{for(const s of [-.36,.36])pipe([s,0,0],[s,-2.1,0],.022,C.dark,3);box([0,-2.12,0],[.86,.07,.32],i?C.blu:C.red)});return g}),swings=swing(G);
  let clk=0;yardTick=dt=>{if(!calm)clk+=dt;swings[0].rotation.x=.3*sin(clk*2.1);swings[1].rotation.x=.05*sin(clk*2.1+1)};yardTick(0);
  /* --- небо --- */
  const sky=new T.Mesh(new T.SphereGeometry(180,12,8),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;void main(){gl_FragColor=vec4(mix(vec3(.80,.91,.97),vec3(.27,.58,.90),smoothstep(0.,.55,h)),1.);}'}));sky.renderOrder=-1;G.add(sky)}
