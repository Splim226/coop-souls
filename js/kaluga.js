/* ============ БОС «УНІВЕРСИТЕТУ»: КАЛУГА ============
   Ширяє в позі лотоса біля входу в корпус №11 і морально душить. Кожен гравець має свою шкалу «Духота» 0–100: на 100 він 4 с не може атакувати.
   Перша стадія — «спокійна розмова», нижче половини здоров'я — «він усе знає»: кулі червоніють, починається конспірологія.
   Бій рахує головний (kalBrain), інші бачать результат подіями й знімками. Числа можна міняти тут. */
const KAL={name:'Калуга',hp:2300,perPlayer:1,stage:.5,r:.8,h:3.35,scale:1.25,speed:3.3,stun:.4,stunCd:8,gap:[.45,.95],y:[.16,.62], // y — висота ширяння в першій і другій стадії
  home:{x:83,z:253},drop:{wait:.6,y:21,fly:3.6,hello:1.5},turn:2.4, // home — місце перед входом; turn — скільки триває перехід у другу стадію
  duh:{slowAt:50,slow:.85,near:8,far:10,up:1.6,down:6,friend:4.5,fdown:5,smo:4,mash:.35,reach:2.8,after:30}, // «Духота»: росте поруч із ним, спадає далеко або біля друга
  note:{n:3,dmg:10,duh:8,up:.42,gap:.32,speed:13.5,r:.55,cd:[2.2,3.6]},
  sad:{dmg:15,duh:20,up:.95,speed:12,range:11,arc:.78,cd:[5.5,8.5]},
  lect:{up:.5,time:5,r:8,duh:13,need:.03,cd:[15,21]}, // need — яку частку здоров'я треба зняти, щоб він замовк
  bomb:{dmg:25,up:.5,hang:3.1,fall:.9,r:3.6,cd:[8.5,13]},
  eyes:{duh:35,up:1.5,range:34,look:.72,cd:[10,15]},
  fake:{duh:15,time:9,r:6.5,shot:1.5,cd:[19,26]},
  dish:{dmg:20,n:5,r:2.1,fall:1.2,gap:.24,cd:[6,9]},
  link:{dmg:5,dist:10,time:9,cd:[13,18]},
  press:{dmg:20,up:.9,n:3,orbs:9,gap:.85,speed:7,turn:.45,max:15,r:.55,cd:[13,18]},
  sit:{time:5,mult:1.5}};
const makeKal=(()=>{let C=null;const V=(x,y,z)=>new T.Vector3(x,y,z),pl=(x,P)=>{let i=0;while(i<P.length-2&&x>P[i+1][0])i++;const [a,b]=P[i],[c,d]=P[i+1];return lerp(b,d,clamp((x-a)/(c-a)))},UW=[[-1.1,-1.1],[-1.03,-1.03],[-.84,-.8],[-.62,-.49],[-.43,-.3],[-.02,.03],[.14,.15],[.4,.42],[1.1,1.1]],fl=g=>{g=g.index?g.toNonIndexed():g;g.computeVertexNormals();return g};
/* --- голова: форма тут, риси намальовано на текстурі (вид спереду) --- */
function shape(d){let x=Math.sign(d.x)*abs(d.x)**.8*.64,y=Math.sign(d.y)*abs(d.y)**.93*1.03,z=Math.sign(d.z)*abs(d.z)**.92*.85;const f=smooth(.05,.5,d.z);
  x*=1-.1*(1-smooth(-.98,-.35,y))+.03*exp(-(((y-.5)/.35)**2))+.09*exp(-(((y+.5)/.26)**2));z*=1+.05*smooth(.1,.7,y);if(d.z<0)z*=1-.42*smooth(.3,.95,-y);const y0=y;y=pl(y,UW);
  const G=(cx,cy,sx,sy)=>exp(-(((x-cx)/sx)**2)-(((y-cy)/sy)**2)),G2=(cx,cy,sx,sy)=>G(cx,cy,sx,sy)+G(-cx,cy,sx,sy);
  z+=f*(-.03*exp(-((x/.5)**2))+.055*G2(.22,.2,.19,.06)-.075*G2(.215,.05,.12,.08)+.045*G2(.225,.03,.095,.045)+.07*G(0,.05,.055,.17)+.1*G(0,-.12,.065,.13)+.17*G(0,-.235,.08,.07)+.06*G2(.085,-.26,.045,.04)
    +.06*G2(.34,-.12,.13,.11)+.055*G2(.3,-.34,.1,.12)-.035*G2(.225,-.36,.03,.15)+.045*G(0,-.5,.2,.1)+.022*G(0,-.462,.15,.028)+.03*G(0,-.535,.13,.03)-.03*G(0,-.63,.13,.035)+.13*G(0,-.83,.17,.14));return [x,y0,z]}
function paint(g){g.fillStyle='#dba084';g.fillRect(0,0,1024,1024);const {X,Y,blob,path}=faceKit(g),ln=(P,c,w)=>{g.strokeStyle=c;g.lineWidth=w;path(P);g.stroke()};g.lineCap=g.lineJoin='round';
  blob(0,.2,.5,.9,'#e0a98e','50');blob(0,.62,.42,.34,'#efbd9f','80');blob(0,-.2,.12,.1,'#cf7c66','70');
  for(const s of [-1,1]){blob(s*.36,-.16,.17,.13,'#d17e68','70');blob(s*.33,-.06,.12,.05,'#f2c6a8','70');blob(s*.215,.07,.17,.1,'#9b5c48','68');blob(s*.07,-.02,.04,.2,'#a8694f','58');blob(s*.56,-.4,.16,.5,'#9c6049','70');blob(s*.44,-.62,.2,.2,'#a5674f','58')}
  blob(0,-.315,.12,.03,'#85483a','90');blob(0,-.625,.14,.035,'#a4614e','80');blob(0,-.18,.02,.13,'#ffe0c8','70');blob(0,-.82,.14,.1,'#e6ae90','70');
  // зморшки: чоло, «гусячі лапки», складки від носа й на щоках
  for(const [y,w] of [[.5,.3],[.585,.27],[.43,.2]])ln([[-w,y-.02],[-w*.4,y+.03,w*.4,y+.03,w,y-.02]],'#a9684f48',4);
  ln([[-.035,.17],[-.045,.23,-.03,.28]],'#a0604a40',4);ln([[.035,.17],[.045,.23,.03,.28]],'#a0604a40',4);
  for(const s of [-1,1]){ln([[s*.115,-.235],[s*.2,-.3,s*.245,-.4,s*.25,-.5]],'#8d4f3c70',6);blob(s*.215,-.38,.05,.15,'#8f513e','60');ln([[s*.33,-.24],[s*.385,-.36,s*.37,-.5,s*.33,-.6]],'#96594450',5);ln([[s*.4,-.3],[s*.43,-.4,s*.415,-.48]],'#96594434',4);
    for(const q of [-.035,.015,.06])ln([[s*.375,.03+q*.5],[s*.43,.03+q*1.3,s*.47,.02+q*2]],'#98594458',3.4);
    blob(s*.045,-.29,.03,.016,'#4a2118','d8');
    const eye=[[s*.115,.005],[s*.16,.075,s*.26,.088,s*.335,.03],[s*.28,-.02,s*.18,-.032,s*.115,.005]];g.save();path(eye,1);g.clip();g.fillStyle='#ebe2dc';g.fillRect(0,0,1024,1024);const cx=X(s*.222),cy=Y(.035),q=g.createRadialGradient(cx,cy,2,cx,cy,26);q.addColorStop(0,'#0e0c0b');q.addColorStop(.4,'#0e0c0b');q.addColorStop(.5,'#4a3424');q.addColorStop(.85,'#6b4c36');q.addColorStop(1,'#2f2b25');g.fillStyle=q;g.beginPath();g.arc(cx,cy,26,0,7);g.fill();
    const sh=g.createLinearGradient(0,Y(.08),0,Y(.02));sh.addColorStop(0,'#3a1d16d0');sh.addColorStop(1,'#3a1d1600');g.fillStyle=sh;g.fillRect(cx-70,Y(.1),140,46);g.fillStyle='#ffffffe8';g.beginPath();g.arc(cx-7,cy-7,4,0,7);g.fill();g.restore();
    ln([[s*.112,.006],[s*.16,.08,s*.26,.093,s*.345,.03]],'#3b1f17',6.5);ln([[s*.13,.075],[s*.19,.125,s*.27,.125,s*.35,.07]],'#8d503caa',4);ln([[s*.325,.018],[s*.28,-.024,s*.18,-.036,s*.13,-.006]],'#8a4d3a90',3.4);ln([[s*.13,-.06],[s*.2,-.1,s*.28,-.09,s*.34,-.04]],'#98594470',4);
    g.save();const br=[[s*.085,.145],[s*.15,.185,s*.25,.2,s*.32,.185],[s*.365,.17,s*.4,.125],[s*.33,.145,s*.27,.15],[s*.17,.145,s*.09,.11]];g.shadowColor='#9a6a4e';g.shadowBlur=10;g.fillStyle='#8f644a80';path(br,1);g.fill();path(br,1);g.clip();for(let i=0;i<150;i++){const t=rnd(),x=lerp(.085,.4,t),y=lerp(.1,.23,rnd());ln([[s*x,y],[s*(x+.03),y+lerp(.03,-.012,t)]],['#744f39a8','#9a745ab0','#6550409a'][i%3],2.4)}g.restore()}
  // спокійна усмішка із зімкненими губами
  const up=[[-.24,-.455],[-.12,-.49,-.06,-.47,-.03,-.462],[0,-.47,.03,-.462],[.06,-.47,.12,-.49,.24,-.455],[.1,-.515,0,-.518],[-.1,-.515,-.24,-.455]],lo=[[-.24,-.455],[-.1,-.515,0,-.518],[.1,-.515,.24,-.455],[.13,-.565,.06,-.58,0,-.58],[-.06,-.58,-.13,-.565,-.24,-.455]];
  g.save();g.shadowBlur=8;g.shadowColor='#b8695a';g.fillStyle='#b56a58';path(up,1);g.fill();g.fillStyle='#cb8570';path(lo,1);g.fill();g.restore();blob(0,-.545,.08,.018,'#e6a592','90');ln([[-.262,-.436],[-.1,-.514,0,-.52],[.1,-.514,.262,-.436]],'#6d3529',5);for(const s of [-1,1])ln([[s*.258,-.41],[s*.288,-.44,s*.272,-.48]],'#8a4c3a',5);
  // коротке волосся на скронях і тонкий пушок зверху
  for(let i=0;i<7000;i++){const x=rnd(-.72,.72),y=rnd(.0,1.08),e=.47+.1*(y-.3)*(y<.5?-1:1),w=abs(x)>e?clamp((abs(x)-e)*6):y>.86?clamp((y-.86)*3.2)*.55:0;if(rnd()<w)ln([[x,y],[x+(x>0?.01:-.01),y+rnd(.03,.07)]],['#7d6a5868','#97836d68','#6f5d4c60'][i%3],2.4)}
  for(let i=0;i<1500;i++){const x=rnd(-.45,.45),y=rnd(-.95,-.34);if(y>-.6&&abs(x)<.24)continue;g.fillStyle=i%2?'#7c4c3c38':'#f3cdb438';g.fillRect(X(x),Y(y),2,2)}
  const im=g.canvas,c=document.createElement('canvas');c.width=c.height=1024;c.getContext('2d').drawImage(im,0,0);const Y0=Y(0),k=Y(1)-Y0;for(let j=0;j<1024;j++){const q=Y0+k*pl((j-Y0)/k,UW);g.drawImage(c,0,clamp(q/1023)*1023,1024,1,0,j,1024,1)}}
function hairM(){return new T.MeshStandardMaterial({roughness:.75,map:canvasTex(512,256,g=>{g.fillStyle='#75604e';g.fillRect(0,0,512,256);g.lineWidth=1.6;for(let i=0;i<2600;i++){const x=rnd(0,512),y=rnd(-20,256);g.strokeStyle=['#604e3f','#8a745f','#9c8872','#4f4034','#7d6855'][i%5];g.globalAlpha=.75;g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-4,4),y+rnd(14,34));g.stroke()}g.globalAlpha=1})})}
function hairG(){const g=new T.SphereGeometry(1,64,48),p=g.attributes.position,d=V();for(let i=0;i<p.count;i++){d.fromBufferAttribute(p,i).normalize();const a=abs(atan2(d.x,d.z)),h=shape(d),y=h[1],e=pl(y,[[-.3,2.05],[-.12,1.95],[.06,1.3],[.3,1.12],[.55,1.02],[.8,.95],[.96,.8]])+.05*sin(y*17),m=smooth(e-.06,e+.1,a)*smooth(-.84+.06*sin(a*5)+.45*max(0,2.5-a),-.56+.45*max(0,2.5-a),y)*(1-.96*exp(-((d.x/.4)**2)-(((d.y-.9)/.26)**2)-(((d.z+.3)/.6)**2)))*(1-.96*smooth(.93,1,d.y)),j=.008*sin(a*34+y*5),s=lerp(.93,1.085+j,m);p.setXYZ(i,h[0]*s*(1+.035*m),h[1]*lerp(.97,1.02,m),h[2]*s)}g.computeVertexNormals();return g}
/* --- труба вздовж шляху P=[[x,y,z,r]] --- */
function tube(P,{seg=18,rows=26,fold,flat=1,end}={}){const c=new T.CatmullRomCurve3(P.map(q=>V(...q)),false,'centripetal'),p=[],u=[],I=[],X=V(),B=V(),N=V();
  for(let j=0;j<=rows;j++){const t=j/rows,o=c.getPoint(t),tn=c.getTangent(t),k=t*(P.length-1),i=min(P.length-2,k|0),r=lerp(P[i][3],P[i+1][3],smooth(0,1,k-i));B.crossVectors(tn,V(0,1,0));if(B.lengthSq()<.01)B.set(1,0,0);B.normalize();N.crossVectors(B,tn);
    for(let n=0;n<=seg;n++){const a=n/seg*2*PI,q=r*(1+(fold?fold(t,a):0));X.copy(o).addScaledVector(B,cos(a)*q).addScaledVector(N,sin(a)*q*flat);if(end&&j==rows)X.addScaledVector(tn,end(n%seg));p.push(X.x,X.y,X.z);u.push(n/seg,t)}}
  for(let j=0;j<rows;j++)for(let n=0;n<seg;n++){const a=j*(seg+1)+n,b=a+1,e=a+seg+1,f=e+1;I.push(a,b,f,a,f,e)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(I);g.computeVertexNormals();return g}
// кручений канат по еліпсу
function rope(rx,rz,y,tilt,r,turns,seg=12,rows=140){const p=[],I=[],c=[];for(let j=0;j<=rows;j++){const t=j/rows*2*PI,cx=sin(t),cz=cos(t),o=V(cx*rx,y+tilt*cz-.018*sin(t*2)*cz,cz*rz),N=V(cx*rz,0,cz*rx).normalize();for(let n=0;n<=seg;n++){const a=n/seg*2*PI,k=abs(cos(a*1.5+t*turns/2)),q=r*(.76+.3*k**.7),e=.42+.58*k**.8;p.push(o.x+N.x*cos(a)*q,o.y+sin(a)*q,o.z+N.z*cos(a)*q);c.push(e,e*.97,e*.9)}}
  for(let j=0;j<rows;j++)for(let n=0;n<seg;n++){const a=j*(seg+1)+n,b=a+1,e=a+seg+1,f=e+1;I.push(a,f,b,a,e,f)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(I);g.computeVertexNormals();return g}
// вигнута плита броні: F(u,v) — поверхня, краї загнуто всередину
function plate(F,nu=16,nv=6,th=.8){const p=[],u=[],I=[],W=nu+1,add=(a,b,k)=>{const q=F(a,b);p.push(q[0]*k,q[1],q[2]*k);u.push(a,b)};for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)add(i/nu,j/nv,1);for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*W+i;I.push(a,a+1,a+W,a+1,a+W+1,a+W)}
  const R=[];for(let i=0;i<nu;i++)R.push([i/nu,0]);for(let j=0;j<nv;j++)R.push([1,j/nv]);for(let i=nu;i>0;i--)R.push([i/nu,1]);for(let j=nv;j>0;j--)R.push([0,j/nv]);const b=p.length/3,n=R.length;for(const k of [1,th])for(const [x,y] of R)add(x,y,k);for(let i=0;i<n;i++){const q=(i+1)%n;I.push(b+i,b+n+i,b+q,b+q,b+n+i,b+n+q)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(I);g.computeVertexNormals();return g}
const CH=[[1.2,.15,.115],[1.26,.2,.155],[1.34,.245,.19],[1.42,.265,.205],[1.5,.255,.195],[1.58,.2,.15],[1.64,.13,.11]],chest=(a,y,k=1)=>{const q=[1,2].map(i=>pl(y,CH.map(c=>[c[0],c[i]])));return [sin(a)*q[0]*k,y-1.06,cos(a)*q[1]*k]};
// смуга тканини: L=[[y,z,половина ширини]]
function strip(L,seg=8,rows=18,wv=.02){const p=[],u=[],I=[];for(let j=0;j<=rows;j++){const [y,z,w]=ringAt(L,j/rows);for(let n=0;n<=seg;n++){const q=n/seg*2-1;p.push(q*w,y+(j==rows?.014*sin(n*1.3+.6):0),z+wv*sin(n*2.1+1)*(.3+j/rows));u.push(n/seg,1-j/rows)}}
  for(let j=0;j<rows;j++)for(let n=0;n<seg;n++){const a=j*(seg+1)+n,b=a+1,e=a+seg+1,f=e+1;I.push(a,e,b,b,e,f)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(I);g.computeVertexNormals();return g}
function mats(){const M={};M.st=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.06});M.gold=mat(0xc9a24a,{roughness:.35,metalness:.45});M.hair=hairM();
  M.red=new T.MeshStandardMaterial({roughness:.9,side:T.DoubleSide,map:canvasTex(256,512,g=>{const q=g.createLinearGradient(0,0,256,0);for(const [t,c] of [[0,'#6c2021'],[.2,'#943031'],[.38,'#782324'],[.55,'#9a3433'],[.75,'#7c2626'],[1,'#681e1f']])q.addColorStop(t,c);g.fillStyle=q;g.fillRect(0,0,256,512);g.strokeStyle='#6b181866';g.lineWidth=2;for(let y=150;y<560;y+=52)for(let x=-26;x<290;x+=52){g.beginPath();g.moveTo(x,y-26);g.lineTo(x+26,y);g.lineTo(x,y+26);g.lineTo(x-26,y);g.closePath();g.stroke();g.strokeRect(x-3,y-3,6,6)}g.fillStyle='#64161680';g.fillRect(0,486,256,6);grain(g,256,512,4000,.06)})});
  M.yel=new T.MeshStandardMaterial({roughness:.92,side:T.DoubleSide,map:canvasTex(256,256,g=>{const q=g.createLinearGradient(0,0,0,256);q.addColorStop(0,'#8a6416');q.addColorStop(.3,'#bb8f26');q.addColorStop(1,'#c6992a');g.fillStyle=q;g.fillRect(0,0,256,256);for(let i=0;i<46;i++){const x=rnd(0,256),y=rnd(0,256);g.strokeStyle=i%2?'#8c641766':'#d4b25a66';g.lineWidth=rnd(3,9);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+rnd(-20,20),y+20,x+rnd(-26,26),y+rnd(30,64));g.stroke()}grain(g,256,256,2600,.06)})});
  M.wht=new T.MeshStandardMaterial({roughness:.95,side:T.DoubleSide,map:canvasTex(512,128,g=>{g.fillStyle='#bdb7ae';g.fillRect(0,0,512,128);for(let i=0;i<40;i++){g.fillStyle=i%2?'#b9b2aa55':'#cfc9c055';g.fillRect(rnd(0,512),0,rnd(4,16),128)}g.strokeStyle='#98928b';g.lineWidth=5;for(let x=6;x<512;x+=44){g.beginPath();g.moveTo(x,112);g.lineTo(x,80);g.lineTo(x+32,80);g.lineTo(x+32,102);g.lineTo(x+14,102);g.lineTo(x+14,92);g.stroke()}g.fillStyle='#98928b';g.fillRect(0,68,512,4);g.fillRect(0,116,512,4);grain(g,512,128,2200,.06)})});
  M.rope=new T.MeshStandardMaterial({color:0xc4a23c,vertexColors:true,roughness:.9});M.cord=new T.MeshStandardMaterial({color:0xa86330,vertexColors:true,roughness:.9});M.pl=new T.MeshStandardMaterial({roughness:.36,metalness:.06,side:T.DoubleSide,map:canvasTex(256,256,g=>{const q=g.createLinearGradient(0,0,0,256);q.addColorStop(0,'#cbc6ba');q.addColorStop(.45,'#b4aea2');q.addColorStop(1,'#857f74');g.fillStyle=q;g.fillRect(0,0,256,256);for(let i=0;i<60;i++){g.fillStyle=i%3?'#7d6f5c22':'#efeae022';g.beginPath();g.ellipse(rnd(0,256),rnd(0,256),rnd(4,26),rnd(3,12),rnd(0,3),0,7);g.fill()}for(let i=0;i<26;i++){g.strokeStyle=i%2?'#5d554a70':'#f0ece270';g.lineWidth=rnd(.8,2);const x=rnd(0,256),y=rnd(0,256);g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-16,16),y+rnd(-10,10));g.stroke()}for(const [w,c] of [[30,'#5a524618'],[18,'#4a433a38'],[7,'#2b2825d0']]){g.strokeStyle=c;g.lineWidth=w;g.strokeRect(0,0,256,256)}g.strokeStyle='#ece7db80';g.lineWidth=2;g.strokeRect(6,6,244,244);g.fillStyle='#3a3733';for(const [x,y] of [[26,60],[230,60],[92,196],[164,196]]){g.beginPath();g.arc(x,y,3.6,0,7);g.fill()}grain(g,256,256,2600,.05)})});M.skin=mat(0xd0937a,{roughness:.6});M.eye=new T.MeshBasicMaterial({color:0x9ff4ff});return M}
const ST=[0xb3ab97,0x9c9483,0xc4bca9,0xa8a08d],DK=[0x4a4b4e,0x3a3b3e,0x5b5c5f];
// метал: кожна грань трохи іншого відтінку, наче потертий
function steel(L){const g=merge(L.map(([q,m,c])=>[fl(q),m,c])),c=g.attributes.color;for(let i=0;i<c.count;i+=3){const k=rnd(.86,1.08);for(let j=0;j<3;j++)c.setXYZ(i+j,c.getX(i+j)*k,c.getY(i+j)*k,c.getZ(i+j)*k)}return g}
const box=(a,b,c)=>new T.BoxGeometry(a,b,c),cyl=(a,b,h,n=10)=>new T.CylinderGeometry(a,b,h,n),sph=(r,n=12)=>new T.SphereGeometry(r,n,n*.7|0);
// стрижень між двома точками
const rod=(a,b,r,c,n=8)=>{const A=V(...a),B=V(...b),d=B.clone().sub(A),l=d.length();return [cyl(r,r,l,n),new T.Matrix4().compose(A.add(B).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,1,1)),c]};
function hand(s0){const s=-s0;const L=[[box(.085,.032,.1),M4([0,0,.055]),DK[2]],[cyl(.03,.034,.03,8),M4([0,0,-.005],[PI/2,0,0]),DK[0]],[cyl(.022,.022,.012,8),M4([0,.02,.055]),ST[1]]],A=(p,q,r,c)=>L.push(rod(p,q,r,c,6));
  for(let i=0;i<3;i++){const x=s*(.004+i*.024)+s*.004,o=.012*i;let p=[x,0,.105];for(const [dy,dz] of [[-.006,.042],[.006,.036],[.016,.026]]){const q=[p[0]+s*.004*i,p[1]+dy,p[2]+dz-o*.4];A(p,q,.0115,ST[i%2?0:2]);p=q}}
  const R=.042,cx=-s*.03;for(let i=0;i<8;i++){const a=-.9+i*.72,b=a+.66,P=t=>[cx,R+.004-R*cos(t),.1+R*sin(t)];A(P(a),P(b),.012,i%2?ST[1]:ST[2])}const g=steel(L);return g.applyMatrix4(M4([0,0,0],[0,0,s0*1.05]))}
return function(){const M=C||(C=mats()),root=new T.Group(),B=new T.Group(),tor=new T.Group(),H=new T.Group();root.add(B);B.add(tor);B.position.y=0;
  // таз, штани, стопи
  const q=new T.SphereGeometry(1,24,16);q.scale(.34,.2,.29);mesh(q,M.yel,0,.61,-.02,B);
  for(const s of [-1,1]){const fo=(t,a)=>.05*sin(a*5+t*16)+.035*sin(a*9-t*11),en=[0,-.05,.03,-.09,.01,-.04,.05,-.07,.02,-.1,.04,-.03];mesh(tube([[s*.08,.68,-.03,.2],[s*.34,.66,.08,.235],[s*.6,.585,.25,.25],[s*.665,.46,.38,.225],[s*.5,.36,.42,.205],[s*.3,.25,.33,.185]],{rows:36,seg:22,fold:fo,end:n=>en[(n*5)%12]*1.1}),M.yel,0,0,0,B);
    const f=[rod([s*.17,.34,.3],[s*.12,.3,.06],.05,DK[0]),[sph(.062),M4([s*.12,.28,.03]),DK[2]],[cyl(.045,.045,.15,8),M4([s*.12,.28,.03],[0,0,PI/2]),ST[1]],rod([s*.12,.28,.03],[s*.12,.1,.0],.046,DK[1]),[box(.085,.15,.1),M4([s*.12,.19,.005]),DK[2]],[box(.09,.12,.075),M4([s*.12,.06,.01],[.15,0,0]),DK[0]]];for(let i=0;i<4;i++)f.push([box(.018,.075,.028),M4([s*(.088+i*.021),-.03,.015],[.1,0,0]),DK[i%2?1:2]]);mesh(steel(f),M.st,0,0,0,B)}
  // червоний пояс, стрічки, спідниця, канат
  const fr=loft([[.78,.3,.25],[.86,.29,.245],[.94,.25,.21],[1.0,.225,.19],[1.07,.235,.2],[1.125,.265,.225],[1.145,.245,.205],[1.1,.17,.14]],{seg:36,rows:12,fold:(t,a)=>.035*sin(a*7+t*9)+.025*sin(a*12-t*6)});mesh(fr,M.red,0,0,0,B);
  const cF=new T.Group(),cB=new T.Group();cF.position.set(0,.96,.2);cB.position.set(0,.96,-.2);B.add(cF,cB);mesh(strip([[0,0,.14],[-.1,.1,.155],[-.22,.26,.165],[-.4,.4,.165],[-.6,.42,.17],[-.99,.38,.185]],8,20,.016),M.red,0,0,0,cF);mesh(strip([[0,0,.14],[-.1,-.07,.15],[-.24,-.16,.155],[-.45,-.19,.16],[-.95,-.17,.175]]),M.red,0,0,0,cB);
  {const p=[],u=[],I=[],n=44,r=7;for(let j=0;j<=r;j++)for(let i=0;i<=n;i++){const t=i/n,a=lerp(.5,2*PI-.5,t),m=min(a,2*PI-a),fr=1-smooth(.9,1.9,m),k=j/r,e=j==r?.017*((i*7)%5-2)+.03*sin(i*.9):0,f=1+.05*sin(i*1.3)*k,w=abs(sin(a)),L=lerp(.13,.42,smooth(.8,2.2,m));p.push(sin(a)*lerp(.27,.27+.24*w+.09+.3*fr,smooth(0,1,k))*f,.97-L*k*k*.75-L*k*.25+.06*w*k+e,cos(a)*lerp(.225,.44-.06*fr,smooth(0,1,k))*f-.02);u.push(t*3,1-k)}
    for(let j=0;j<r;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,e=a+n+1,f=e+1;I.push(a,e,b,b,e,f)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(I);g.computeVertexNormals();M.wht.map.wrapS=T.RepeatWrapping;mesh(g,M.wht,0,0,0,B)}
  mesh(rope(.385,.335,.905,-.085,.053,28),M.rope,0,0,0,B);for(const [y,r] of [[.985,.268],[1.013,.262],[1.041,.256]])mesh(rope(r,r*.87,y,-.02,.0165,56,6,112),M.cord,0,0,0,B);
  {const L=[[sph(.045,10),M4([-.17,1.0,-.245],[0,0,0],[1,1.15,.8]),0xa86330]];for(const [x,y] of [[-.25,.74],[-.16,.69]]){L.push([tube([[-.17,.96,-.26,.022],[lerp(-.17,x,.6),lerp(.96,y,.45),-.37,.023],[x,y,-.43,.021]],{seg:8,rows:14,fold:(t,a)=>.25*sin(a*2+t*26)}),null,0xc4a23c],[sph(.033,8),M4([x,y,-.432]),0xd6b650],[cyl(.026,.046,.09,9),M4([x*1.02,y-.065,-.438]),0xb8952f]);}const q=merge(L);mesh(q,C.kn??=new T.MeshStandardMaterial({vertexColors:true,roughness:.9}),0,0,0,B)}
  mesh(steel([[cyl(.075,.078,.02,6),M4([-.14,1.02,.262],[PI/2-.1,0,-.55],[1.05,1,.72]),ST[2]],[cyl(.012,.012,.03,6),M4([-.165,1.035,.275],[PI/2,0,0]),DK[0]],rod([-.09,.985,.275],[-.01,.95,.285],.009,ST[1]),rod([-.01,.95,.285],[.07,.955,.28],.009,ST[1]),rod([.07,.955,.28],[.13,1.03,.25],.009,ST[1])]),M.st,0,0,0,B);
  // тулуб
  tor.position.y=1.06;const t=y=>y-1.06,a=[];for(let i=0;i<5;i++){a.push([cyl(.082,.095,.03,8),M4([0,t(1.07+i*.042),0],[0,PI/8,0]),DK[i%2]],[box(.1,.026,.03),M4([0,t(1.07+i*.042),.085],[-.2,0,0]),DK[2]],[box(.07,.028,.04),M4([0,t(1.07+i*.042),-.095],[.2,0,0]),DK[2]])}
  for(const s of [-1,1]){for(const [x,z,X,Z] of [[.145,.09,.12,.11],[.085,.125,.09,.135],[.13,-.1,.1,-.12]])a.push(rod([s*x,t(1.05),z],[s*lerp(x,X,.5),t(1.16),lerp(z,Z,.5)],.021,ST[2],10),rod([s*lerp(x,X,.5),t(1.16),lerp(z,Z,.5)],[s*X,t(1.27),Z],.013,ST[1]));
    a.push(rod([s*.1,t(1.525),.185],[s*.3,t(1.6),.06],.021,ST[2],10),[cyl(.03,.03,.045,10),M4([s*.3,t(1.6),.07],[PI/2,0,0]),ST[1]],[box(.05,.065,.045),M4([s*.098,t(1.515),.195],[-.3,s*.3,s*-.25]),ST[2]],[box(.045,.035,.04),M4([s*.118,t(1.46),.205],[-.1,s*.45,s*-.5]),ST[0]],[box(.1,.045,.12),M4([s*.2,t(1.625),-.06],[0,0,s*-.45]),ST[0]],[cyl(.032,.032,.1,10),M4([s*.27,t(1.5),0],[0,0,PI/2]),DK[2]]);
    for(let i=0;i<4;i++)a.push([box(.014,.11,.016),M4([s*.243,t(1.37+.01*i),.06-i*.045],[0,0,s*-.15]),DK[i%2?2:0]])}
  a.push([loft(CH.map(c=>[t(c[0]),c[1]*.86,c[2]*.86]),{seg:14,rows:9}),null,DK[1]],[box(.125,.05,.05),M4([0,t(1.315),.17],[.2,0,0]),ST[3]],[cyl(.03,.03,.11,10),M4([0,t(1.275),.15],[0,0,PI/2]),DK[2]],[cyl(.088,.088,.03,6),M4([0,t(1.475),.196],[PI/2-.1,0,0],[.8,1,1.28]),DK[0]]);
  // хребет: три сталеві ланки й хвіст із темних
  for(const [y,w,h,z] of [[1.6,.13,.085,-.155],[1.48,.1,.12,-.2],[1.345,.125,.085,-.185]])a.push([cyl(w*.5,w*.56,.05,6),M4([0,t(y),z],[-PI/2,0,0],[1,1,h/w*1.1]),ST[2]],[cyl(w*.58,w*.58,.04,6),M4([0,t(y),z+.012],[-PI/2,0,0],[1,1,h/w*1.15]),DK[0]]);
  mesh(steel(a),M.st,0,0,0,tor);
  const P=[plate((u,v)=>{const q=(u*2-1)*1.22,k=abs(q),T0=pl(k,[[0,1.405],[.24,1.405],[.4,1.495],[.75,1.475],[1.22,1.42]]),B0=pl(k,[[0,1.345],[.36,1.345],[.5,1.26],[.8,1.25],[1.22,1.35]]);return chest(q,lerp(B0,T0,v),1.03+.05*sin(v*PI)*exp(-((k-.6)**2)/.3))},40,7,.86)];
  for(const s of [-1,1]){const pn=(a0,a1,T0,B0,k)=>P.push(plate((u,v)=>{const q=s>0?u:1-u,w=q;return chest(s*lerp(a0,a1,s>0?u:1-u),lerp(pl(w,B0),pl(w,T0),v),k)},10,5,.86));
    pn(1.95,2.83,[[0,1.53],[.35,1.6],[.75,1.6],[1,1.53]],[[0,1.43],[.5,1.4],[1,1.44]],1.13);pn(1.85,2.8,[[0,1.4],[.5,1.375],[1,1.4]],[[0,1.33],[.45,1.24],[1,1.3]],1.08)}
  {const Q=P.map(g=>g.toNonIndexed()),g=new T.BufferGeometry();for(const [k,n] of [['position',3],['normal',3],['uv',2]])g.setAttribute(k,new T.Float32BufferAttribute(Q.flatMap(q=>[...q.attributes[k].array]),n));mesh(g,M.pl,0,0,0,tor)}
  const au=[[cyl(.064,.07,.045,6),M4([0,t(1.475),.204],[PI/2-.1,0,0],[.8,1,1.3]),0xe0bb58]];for(const s of [-1,1]){for(const [x,z] of [[.145,.09],[.13,-.1]])au.push([cyl(.029,.029,.07,10),M4([s*x,t(1.09),z]),0xc9a24a]);au.push([cyl(.019,.019,.03,8),M4([s*.245,t(1.4),.1],[PI/2,0,s*.5]),0xc9a24a],[cyl(.019,.019,.03,8),M4([s*.235,t(1.33),.085],[PI/2,0,s*.5]),0xc9a24a])}mesh(merge(au),new T.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.35}),0,0,0,tor);
  // шия на поршнях і голова
  const ne=[[cyl(.05,.06,.18,8),M4([0,t(1.66),-.015]),DK[1]]];for(const [x,z,X,Z] of [[.05,.12,.05,.06],[.135,.05,.085,.02],[.085,-.11,.06,-.08]])for(const s of [-1,1]){const A=[s*x*1.35,t(1.56),z],D=[s*X,t(1.76),Z],m=[0,1,2].map(i=>lerp(A[i],D[i],.55));ne.push(rod(A,m,.027,ST[2],10),rod(m,D,.017,ST[1],10),[sph(.024,8),M4(A),DK[2]])}for(let i=0;i<3;i++)ne.push([cyl(.06,.06,.022,8),M4([0,t(1.6+i*.05),-.015]),DK[i%2?2:0]]);mesh(steel(ne),M.st,0,0,0,tor);
  H.position.set(0,t(1.74),.0);tor.add(H);const hd=C.head?new T.Group():null;if(!C.head){const h=paintedHead(shape,paint).children[0];h.material.emissive.set(0x4a4a4a);h.material.emissiveMap=h.material.map;C.head={g:h.geometry,m:h.material,h:hairG()}}const hp=new T.Group();hp.scale.set(.258,.236,.25);hp.position.set(0,.245,.02);H.add(hp);mesh(C.head.g,C.head.m,0,0,0,hp);mesh(C.head.h,M.hair,0,0,0,hp);
  for(const s of [-1,1]){const e=mesh(merge([[new T.TorusGeometry(.13,.042,8,18),M4([0,0,0],[0,0,0],[.72,1.15,1])],[new T.SphereGeometry(.12,10,8),M4([0,0,-.03],[0,0,0],[.7,1.1,.3]),0xe8d0c8],[new T.SphereGeometry(.05,8,8),M4([-.03*s,-.15,0])]]),new T.MeshStandardMaterial({color:0xd59a80,vertexColors:true,roughness:.65}),s*.665,-.01,-.06,hp);e.rotation.y=s*1.15}
  const eyes=[-1,1].map(s=>{const e=new T.Mesh(new T.SphereGeometry(.062,10,8),M.eye);e.position.set(s*.222,.035,shape(V(.34,.03,.94).normalize())[2]-.018);hp.add(e);e.visible=false;return e});
  // руки: плече, передпліччя й кисть рахуються окремо, див. kalArm
  const arms=[-1,1].map(s=>{const U=new T.Group(),F=new T.Group(),D=new T.Group();tor.add(U,F,D);mesh(steel([[sph(.085,12),M4([0,0,0]),DK[2]],[cyl(.072,.072,.185,22),M4([0,0,0],[PI/2,0,0]),ST[1]],[cyl(.03,.03,.2,10),M4([0,0,0],[PI/2,0,0]),DK[2]],[cyl(.08,.088,.1,8),M4([0,-.065,0]),ST[2]],[cyl(.1,.1,.045,12),M4([0,-.14,0]),ST[0]],[cyl(.084,.068,.21,8),M4([0,-.26,0],[0,PI/8,0]),ST[2]],[box(.035,.13,.15),M4([0,-.27,0]),DK[0]],[box(.06,.09,.07),M4([0,-.39,0]),DK[2]],[cyl(.042,.042,.13,10),M4([0,-.44,0],[0,0,PI/2]),ST[3]]]),M.st,0,0,0,U);mesh(cyl(.034,.034,.155,10).rotateZ(PI/2),M.gold,0,-.44,0,U);
    mesh(steel([[box(.07,.1,.07),M4([0,-.06,0]),DK[1]],[cyl(.08,.056,.25,8),M4([0,-.2,0],[0,PI/8,0]),ST[2]],[box(.1,.19,.05),M4([0,-.2,.045],[.06,0,0]),ST[0]],[box(.03,.12,.06),M4([0,-.2,.052],[.06,0,0]),DK[0]],[cyl(.045,.04,.07,8),M4([0,-.35,0]),ST[1]],[cyl(.03,.03,.08,8),M4([0,-.41,0]),DK[1]]]),M.st,0,0,0,F);mesh(hand(s),M.st,0,0,0,D).scale.setScalar(1.75);return {s,U,F,D,S:V(s*.345,t(1.5),-.01)}});
  root.scale.setScalar(KAL.scale);return {root,B,tor,H,hp,eyes,arms,cF,cB}}})();

/* ============ СВІТНІ КУЛІ ============
   Усі кулі одного набору малюються двома викликами: самі кульки й сяйво навколо. k: 0 — бірюзові, 1 — червоні; b — яскравість */
const orbSet=(()=>{let GS,GP;const vs=q=>'varying vec3 o;varying vec2 u;varying vec3 nv;void main(){o=position;u=uv;'+(q?'vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float s=length((modelMatrix*instanceMatrix*vec4(1.,0.,0.,0.)).xyz);p.xy+=position.xy*s;nv=vec3(0.);':'vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);nv=normalize((modelViewMatrix*instanceMatrix*vec4(normal,0.)).xyz);')+'gl_Position=projectionMatrix*p;}',
  C='uniform float k,b,t;\n#define L mix(vec3(.12,.74,.9),vec3(1.,.13,.08),k)\n#define W mix(vec3(.86,1.,1.),vec3(1.,.84,.66),k)\n',
  fs=[C+'varying vec3 o;varying vec3 nv;void main(){float f=max(0.,nv.z),e=1.-f;vec3 a=abs(o);float m=min(min(abs(a.x-a.y),abs(a.y-a.z)),abs(a.x-a.z)),g=1.-smoothstep(.03,.09,m);vec3 c=mix(L*.78,W,smoothstep(.5,.95,f));c=mix(c,L*.35,g*(1.-smoothstep(.75,1.,f))*.75);c+=L*pow(e,2.)*.5;gl_FragColor=vec4(c*b,1.);}',C+'varying vec2 u;void main(){float r=length(u-.5)*2.,a=pow(max(0.,1.-r),2.2)*(.75+.1*sin(t*4.));gl_FragColor=vec4(L*a*b*1.1,1.);}'];
  return n=>{GS??=new T.SphereGeometry(1,16,12);GP??=new T.PlaneGeometry(1,1);const U={k:{value:0},b:{value:1},t:{value:0}},g=new T.Group(),mk=(q,i)=>{const o=new T.InstancedMesh(q,new T.ShaderMaterial({uniforms:U,vertexShader:vs(i),fragmentShader:C?fs[i]:'',...(i?{transparent:true,depthWrite:false,blending:T.AdditiveBlending}:{})}),n);o.frustumCulled=false;o.renderOrder=i?7:0;g.add(o);return o},A=mk(GS,0),G=mk(GP,1),M=new T.Matrix4();
    return {g,U,n,set(i,x,y,z,s){A.setMatrixAt(i,M.makeScale(s,s,s).setPosition(x,y,z));G.setMatrixAt(i,M.makeScale(s*5.4,s*5.4,s*5.4).setPosition(x,y,z))},end(){A.instanceMatrix.needsUpdate=G.instanceMatrix.needsUpdate=true}}}})();

/* ============ СТАН ============ */
let KB=null,kCopy=null,kRings=null,kLinkM=null,kBombM=null,kBlob=null;const kNotes=[],kWaves=[],kPress=[],kDrops=[],kV={fake:null,link:null,bomb:null,rings:[],lec:null};let kBomb=null,kLink=null,kFake=null,kId=0;
const kalHp=n=>hpFor(KAL,n),kalPrey=()=>all().filter(p=>ground(p)&&inArena4(p.pos)),KHARD={up:1,drop:1,hello:1,turn:1}, // у цих станах його не поранити
  kalAt=y=>({x:BS.pos.x,y:BS.pos.y+y,z:BS.pos.z}),kalV=()=>P&&BS?clamp(1.4-d2(P.pos,BS.pos)/34,.35,1.2):.5,kalOn=()=>S.map=='campus'&&!!BS?.kal;
function getKal(){if(KB)return KB;const sd=seed,mk=tpl=>{seed=226;const b=makeKal();b.D=squash(b,tpl);b.lv=0;b.orb=orbSet(KAL.press.orbs);b.orb.g.scale.setScalar(1/KAL.scale);b.root.add(b.orb.g);b.ox=b.orb.g;b.root.visible=false;scene.add(b.root);return b},body=mk();kCopy=[mk(body.D),mk(body.D)];for(const c of kCopy)for(const m of c.sq)m.castShadow=false;
  kRings=orbSet(KAL.press.orbs*KAL.press.n);kRings.g.visible=false;scene.add(kRings.g);kBombM=orbSet(1);kBombM.g.visible=false;kBombM.U.k.value=.55;kBombM.set(0,0,0,0,.2);kBombM.end();scene.add(kBombM.g);
  kLinkM=new T.Mesh(new T.CylinderGeometry(1,1,1,7,1,true).rotateX(PI/2),new T.MeshBasicMaterial({color:0xff4a3a,transparent:true,opacity:.85,depthWrite:false,blending:T.AdditiveBlending}));kLinkM.visible=false;kLinkM.frustumCulled=false;scene.add(kLinkM);
  kBlob=new T.Mesh(markG,new T.MeshBasicMaterial({color:0,transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}));kBlob.visible=false;scene.add(kBlob);seed=sd;
  KB={boss:true,kal:true,i:0,body,pos:body.root.position,hp:0,max:KAL.hp,ry:0,st:'up',t:0,stun:0,hit:0,step:0,speed:0,side:1,db:0,target:null,think:0,stars:makeStars(),debuff:makeDebuff(),slowM:makeSlow(),slow:1,buf:new Smooth(),pt:0,pst:'',oa:0};KB.stars.scale.setScalar(1.3);KB.debuff.geometry=KB.debuff.geometry.clone().scale(1.6,1.6,1);KB.slowM.geometry=KB.slowM.geometry.clone().scale(1.5,1.5,1);mkTag(KB);return KB}
function kalStop(){kNotes.length=kWaves.length=kPress.length=kDrops.length=kV.rings.length=0;kBomb=kLink=kFake=null;Object.assign(kV,{fake:null,link:null,bomb:null,lec:null});if(!KB)return;for(const c of kCopy)c.root.visible=false;kRings.g.visible=kBombM.g.visible=kLinkM.visible=kBlob.visible=false}
function hideKal(){kalStop();if(KB)hideEnemy(KB)}
function placeKal(pn){const b=BS=getKal(),H=kalHp(pn),h=KAL.home;kalStop();Object.assign(b,{i:ES.length,hp:H,max:H,home:{...h},g:99,aw:false,back:false,st:'idle',t:0,stun:0,hit:0,speed:0,db:0,gone:0,wasGone:false,target:null,think:0,ry:PI,bar:0,ph:0,rage:0,side:1,imm:0,lost:0,pt:0,pst:'',done:0,nv:null,nvT:0,ld:0,last:'',gC:1,cd:{}});kalCd(b);b.pos.set(h.x,KAL.y[0],h.z);b.buf.clear();ES.push(b);if(!S.bossMet){b.st='up';b.gone=1;b.pos.y=KAL.drop.y}}
const kalCd=e=>{e.cd={note:.2,sad:3,lect:7,bomb:5,eyes:9,fake:6,dish:1.5,link:9,press:13}};

/* ============ РОЗУМ (лише в головного) ============ */
// «Духота»
function duh(p,v){if(!ground(p)||p.saf>0||p.smo>0||S.mode!='play')return;p.dh=min(100,(p.dh||0)+v);if(p.dh>=100)emit({t:'ksmo',id:p.id})}
function duhTick(dt){const D=KAL.duh,e=BS,on=e.aw&&here(e)&&!KHARD[e.st];for(const p of all()){if(p.smo>0){p.dh=100;p.smW=1;continue}if(p.smW){p.smW=0;p.dh=D.after}if(!ground(p)){p.dh=0;continue}
  const q=d2(p.pos,e.pos),sit=e.st=='sit'||e.stun>0;let v=0;if(!on||q>D.far)v-=D.down;else if(q<D.near&&!sit)v+=D.up;if(all().some(o=>o!==p&&ground(o)&&d2(o.pos,p.pos)<D.friend))v-=D.fdown;if(v<0)p.dh=max(0,(p.dh||0)+v*dt);else if(v)duh(p,v*dt)}}
const kHit=(p,d,v)=>{if(dodging(p)){dodged(p);return false}hurtPL(p,d);if(v)duh(p,v);return true};
// друг прибирає задуху клавішею F; сам гравець виривається частими натисками пробілу
function kalFree(p,m){const q=m.t=='mash'?p:PLS.get(m.id),now=S.time;if(!q||!(q.smo>0))return;if(m.t=='mash'){if(now<(p.msT||0))return;p.msT=now+.07;q.smo=max(0,q.smo-KAL.duh.mash);if(q.smo)return}else if(q===p||!ground(p)||d2(p.pos,q.pos)>KAL.duh.reach+.7)return;emit({t:'kfree',id:q.id,by:p.id})}
function hurtKal(e,d,big,by){if(KHARD[e.st]||!kalPrey().length)return;if(kFake)emit({t:'kfend'}),kFake=null,e.st=='fake'&&(e.st='rest',e.t=0);d=round2(d*(1+e.db)*(e.st=='sit'?KAL.sit.mult:1));const lo=e.ph?0:round2(e.max*KAL.stage),hp=max(lo,round2(e.hp-d));d=round2(e.hp-hp);e.hp=hp;if(d>0)emit({t:'hit',i:e.i,d,a:0,b:0,big:!!big,by});
  if(e.hp<=0){e.st='dead';e.t=0;e.stun=0;kalStop();emit({t:'bdead'});return}
  if(!e.ph&&e.hp<=lo){if(e.st=='lect')emit({t:'kstop'});kalStop();e.ph=1;e.st='turn';e.t=0;e.stun=0;emit({t:'kturn'});return}
  if(e.st=='lect'&&(e.ld+=d)>=e.max*KAL.lect.need){e.st='rest';e.t=-.6;emit({t:'kstop',w:1})}}
function stunKal(e,s){if(e.hp<=0||S.time<e.imm||KHARD[e.st]||e.st=='press'||e.st=='sit')return;if(e.st=='lect')emit({t:'kstop',w:1});e.stun=max(e.stun,s*KAL.stun);e.imm=S.time+KAL.stunCd;if(e.st!='fake'){e.st='rest';e.t=0}}
function kalNote(x,z,y,g,ry){const C=KAL.note,f=g?atan2(g.pos.x-x,g.pos.z-z):ry,o=new T.Vector3(x+sin(f)*.9,y+2.2,z+cos(f)*.9),q=max(1,g?hypot(g.pos.x-o.x,g.pos.z-o.z):6),t=q/C.speed,v=new T.Vector3(sin(f)*C.speed,(1.1-o.y)/max(t,.22),cos(f)*C.speed),s={p:o,v,t:0,n:++kId};kNotes.push(s);emit({t:'knote',n:s.n,o:vec(o),v:vec(v)})}
// три місця для копій навколо входу: без перешкод і не впритул до гравців
function kalSpots(){const h=KAL.home,R=KAL.fake.r;let b=null,bs=-1;for(let i=0;i<40;i++){const a=Math.random()*2*PI,cx=h.x+(Math.random()-.5)*8,cz=h.z+(Math.random()-.5)*2,A=[0,1,2].map(j=>({x:cx+sin(a+j*2.094)*R,z:cz+cos(a+j*2.094)*R}));let s=3;for(const p of A){const q={x:p.x,y:0,z:p.z};pushOut(q,.9);campusKeep(q);if(hypot(q.x-p.x,q.z-p.z)>.05||!inArena4(p))s-=1;if(all().some(o=>d2(o.pos,p)<2.2))s-=.3}if(s>bs){bs=s;b=A}if(s>=3)break}return b}
function kalBrain(e,dt){const B=KAL,go=s=>{e.st=s;e.t=0;e.done=0};duhTick(dt);if(e.hp<=0||S.mode!='play')return;
  if(e.st=='up'){e.t=allArrived()?e.t+dt:0;if(e.t>B.drop.wait){go('drop');e.aw=true;emit({t:'kdrop'})}return}
  if(e.st=='drop'){e.t+=dt;if(e.t>=B.drop.fly){go('hello');e.gone=0;e.lost=0;emit({t:'khi'})}return}
  if(e.st=='hello'){e.t+=dt;if(e.t>B.drop.hello)go('chase');return}
  const L=kalPrey(),yT=e.st=='sit'?-.3:e.st=='turn'?(e.t<1.7?1.9:B.y[1]):B.y[e.ph];e.pos.y=lerp(e.pos.y,yT,FLT(dt,e.st=='sit'?5:3));
  if(!e.aw){e.speed=0;e.pos.x=e.home.x;e.pos.z=e.home.z;e.ry+=angD(PI,e.ry)*FLT(dt,3);if(L.length){e.aw=true;e.lost=0;e.gC=.6;go('rest');emit({t:'kwake'})}return}
  if(!L.length){if((e.lost+=dt)>5){kalStop();emit({t:'kback'});Object.assign(e,{aw:false,hp:e.max,ph:0,stun:0});kalCd(e);go('idle')}e.speed=lerp(e.speed,0,FLT(dt,8));return}e.lost=0;
  const C=KAL,sdt=dt*e.slow;
  if(e.stun>0){e.stun=max(0,e.stun-dt);e.speed=lerp(e.speed,0,FLT(dt,10));return}
  e.t+=KHARD[e.st]?dt:sdt;e.think-=dt;e.gC-=sdt;for(const k in e.cd)e.cd[k]-=sdt;
  let g=PLS.get(e.target);if(!g||!L.includes(g)||e.think<=0&&e.st=='chase'){e.think=2;g=[...L].sort((a,b)=>d2(a.pos,e.pos)-d2(b.pos,e.pos)+(Math.random()-.5)*7)[0];e.target=g.id}
  const a=atan2(g.pos.x-e.pos.x,g.pos.z-e.pos.z),d=gap(e,g.pos),any=()=>L[Math.random()*L.length|0],end=k=>{go('chase');e.cd[k]=rr(C[k].cd);e.gC=rr(C.gap)};let want=0,tr=7;
  switch(e.st){
    case 'turn':tr=2;if(e.t>C.turn){go('chase');kalCd(e);e.gC=.3}break;
    case 'rest':if(e.t>.45)go('chase');break;
    case 'chase':if(e.gC<=0){const near=L.some(p=>d2(p.pos,e.pos)<C.lect.r),O=(e.ph?['note','sad','eyes','bomb','fake','dish','link','press']:['note','sad','lect','bomb','eyes']).filter(k=>e.cd[k]<=0&&!(k=='sad'&&d>C.sad.range-3)&&!(k=='lect'&&!near)&&!(k=='bomb'&&kBomb)&&!(k=='link'&&kLink)&&k!=e.last),k=O.length?O[Math.random()*O.length|0]:e.cd.note<=0?'note':null;
        if(k){e.last=k;e.ld=0;go({note:'noteup',sad:'sadup',lect:'lectup',bomb:'bombup',eyes:'eyes',fake:'fakeup',dish:'dish',link:'linkup',press:'pressup'}[k]);if(k=='eyes')emit({t:'keyes'});if(k=='fake')emit({t:'kfup'});break}}
      if(d>2){want=C.speed*(e.ph?1.12:1);const to=squareNav(e,g.pos,dt);e.ry+=angD(atan2(to.x-e.pos.x,to.z-e.pos.z),e.ry)*FLT(dt,6);tr=0}break;
    // «Зауваження»: кулі одна за одною
    case 'noteup':if(e.t>C.note.up)go('note');break;
    case 'note':if(e.done<C.note.n&&e.t>e.done*C.note.gap){kalNote(e.pos.x,e.pos.z,e.pos.y,g);e.done++}if(e.t>C.note.n*C.note.gap+.15)end('note');break;
    // «Я не злюсь, я розчарований»: хвиля широким конусом
    case 'sadup':tr=e.done?0:9;if(!e.done&&e.t>C.sad.up*.3){e.done=1;e.sa=e.ry;emit({t:'ksad',x:round2(e.pos.x),z:round2(e.pos.z),a:+e.ry.toFixed(3),s:round2(C.sad.up*.7)})}if(e.t>C.sad.up){go('sad');kWaves.push({x:e.pos.x,z:e.pos.z,a:e.sa,r:.5,h:new Set()})}break;
    case 'sad':tr=0;if(e.t>.6)end('sad');break;
    // «Лекція»
    case 'lectup':if(e.t>C.lect.up){go('lect');e.ld=0;emit({t:'klect',x:round2(e.pos.x),z:round2(e.pos.z)})}break;
    case 'lect':tr=2;for(const p of L)if(d2(p.pos,e.pos)<C.lect.r)duh(p,C.lect.duh*sdt);if(e.t>C.lect.time){emit({t:'kstop'});end('lect')}break;
    // «А от я у твої роки…»
    case 'bombup':if(e.t>C.bomb.up){const p=any();kBomb={p,t:C.bomb.hang};emit({t:'kbomb',id:p.id});end('bomb')}break;
    // «Подивись мені в очі»
    case 'eyes':tr=6;if(e.t>C.eyes.up&&!e.done){e.done=1;const H=[];for(const p of L){const q=atan2(e.pos.x-p.pos.x,e.pos.z-p.pos.z);if(d2(p.pos,e.pos)<C.eyes.range&&abs(angD(q,p.ry))<C.eyes.look&&rayHit(e.pos.x,e.pos.z,p.pos.x,p.pos.z,2)>=1){H.push(p.id);duh(p,C.eyes.duh)}}emit({t:'kflash',h:H})}if(e.t>C.eyes.up+.45)end('eyes');break;
    // «Вони всюди»
    case 'fakeup':tr=0;if(e.t>.5){const A=kalSpots(),r=Math.random()*3|0,q=A[r];go('fake');e.pos.x=q.x;e.pos.z=q.z;e.sT=.9;kFake={a:A.filter((_,i)=>i!=r).map(p=>({...p})),t:C.fake.time};e.buf.clear();emit({t:'kfake',a:kFake.a.map(p=>[round2(p.x),round2(p.z)]),x:round2(q.x),z:round2(q.z)})}break;
    case 'fake':{tr=0;const near=(x,z)=>[...L].sort((p,q)=>hypot(p.pos.x-x,p.pos.z-z)-hypot(q.pos.x-x,q.pos.z-z))[0],n=near(e.pos.x,e.pos.z);e.ry+=angD(atan2(n.pos.x-e.pos.x,n.pos.z-e.pos.z),e.ry)*FLT(dt,6);if(!kFake){end('fake');break}
      if((e.sT-=sdt)<=0){e.sT=C.fake.shot;kalNote(e.pos.x,e.pos.z,e.pos.y,any());for(const c of kFake.a)if(!c.x0)kalNote(c.x,c.z,e.pos.y,any())}
      if((kFake.t-=dt)<=0){kFake=null;emit({t:'kfend'});end('fake')}break}
    // «Вас підслуховують»
    case 'dish':if(e.done<C.dish.n&&e.t>.35+e.done*C.dish.gap){const p=e.done?any():g,k=e.done?2.6:0,q=bounded(p.pos.x+(Math.random()-.5)*2*k,p.pos.z+(Math.random()-.5)*2*k);kDrops.push({x:q.x,z:q.z,r:C.dish.r,t:C.dish.fall,dmg:C.dish.dmg});emit({t:'kdish',x:round2(q.x),z:round2(q.z),k:e.done});e.done++}if(e.t>.6+C.dish.n*C.dish.gap)end('dish');break;
    // «Хтось із вас зрадник»
    case 'linkup':if(e.t>.5){const A=[...L].sort(()=>Math.random()-.5);kLink={a:A[1]||null,b:A[0],t:C.link.time,k:.7};emit({t:'klink',a:A[1]?A[1].id:-1,b:A[0].id});end('link')}break;
    // «Моральний тиск», після нього він видихається
    case 'pressup':tr=3;if(e.t>C.press.up)go('press');break;
    case 'press':tr=0;if(e.done<C.press.n&&e.t>e.done*C.press.gap){const w=Math.random()*6.283;kPress.push({x:e.pos.x,z:e.pos.z,a:w,d:e.done%2?-1:1,r:1,h:new Set()});emit({t:'kring',x:round2(e.pos.x),z:round2(e.pos.z),a:round2(w),d:e.done%2?-1:1});e.done++}if(e.t>C.press.n*C.press.gap+.5){go('sit');emit({t:'ksit'})}break;
    case 'sit':tr=0;if(e.t>C.sit.time)end('press');break;
    default:go('chase')}
  if(tr)e.ry+=angD(a,e.ry)*FLT(dt,tr);e.speed=lerp(e.speed,want,FLT(dt,7));
  if(e.st!='fake'){const x=e.pos.x,z=e.pos.z,Y=e.pos.y;if(e.dvT>0)e.dvT-=dt;const q=e.ry+(e.dvT>0?e.dv:0);e.pos.x+=sin(q)*e.speed*dt;e.pos.z+=cos(q)*e.speed*dt;e.pos.y=0;pushOut(e.pos,.75);bound(e.pos);e.pos.y=Y;e.pos.z=max(e.pos.z,CP.arena.z0+3);
    if(want){e.stk=hypot(e.pos.x-x,e.pos.z-z)<e.speed*dt*.4?(e.stk||0)+dt:max(0,(e.stk||0)-dt);if(e.stk>.3&&!(e.dvT>0)){e.dv=(e.dv>0?-1:1)*1.2;e.dvT=.8;e.stk=0}}}}
// удар по копії: вона зникає, а тому, хто влучив, стає душно
function kalPop(c,by){c.x0=1;emit({t:'kcopy',i:kFake.a.indexOf(c),id:by??-1});const p=PLS.get(by);if(p)duh(p,KAL.fake.duh)}
function kalPunch(p,reach,arc,ry){if(!kFake)return;for(const c of kFake.a)if(!c.x0){const q=hypot(c.x-p.pos.x,c.z-p.pos.z)-KAL.r;if(q<reach&&(q<.6||abs(angD(atan2(c.x-p.pos.x,c.z-p.pos.z),ry))<arc))kalPop(c,p.id)}}
function kalShots(dt){const C=KAL;
  if(kFake)for(let i=hShots.length;i--;){const s=hShots[i],c=kFake.a.find(c=>!c.x0&&hypot(c.x-s.p.x,c.z-s.p.z)<C.r+.5&&s.p.y<BS.pos.y+C.h);if(c){hShots.splice(i,1);kalPop(c,s.by)}}
  for(let i=kNotes.length;i--;){const s=kNotes[i],n=max(1,Math.ceil(s.v.length()*dt/.25));s.t+=dt;let hit=null;for(let j=0;j<n&&!hit;j++){s.p.addScaledVector(s.v,dt/n);if(s.p.y<1.1&&s.v.y<0)s.v.y=0;hit=all().find(p=>ground(p)&&p.sk?.type!='leap'&&d2(p.pos,s.p)<C.note.r&&s.p.y<p.pos.y+1.9)||s.t>2.2||s.t>.1&&solidAt(s.p)}
    if(!hit)continue;if(hit.pos&&dodging(hit)){if(hit.dgS!==s){hit.dgS=s;dodged(hit)}continue}kNotes.splice(i,1);emit({t:'kpop',n:s.n,o:vec(s.p)});if(hit.pos)kHit(hit,C.note.dmg,C.note.duh)}
  for(let i=kWaves.length;i--;){const s=kWaves[i],o=s.r;s.r+=C.sad.speed*dt;for(const p of all())if(ground(p)&&!s.h.has(p)){const q=d2(p.pos,s);if(q<s.r+.25&&q>o-.5&&p.pos.y<.9&&(q<.3||abs(angD(atan2(p.pos.x-s.x,p.pos.z-s.z),s.a))<C.sad.arc)){s.h.add(p);kHit(p,C.sad.dmg,C.sad.duh)}}if(s.r>C.sad.range)kWaves.splice(i,1)}
  if(kBomb){const p=kBomb.p;kBomb.t-=dt;if(!ground(p)||PLS.get(p.id)!==p){kBomb=null;emit({t:'kbfall'})}else if(kBomb.t<=0){const x=p.pos.x,z=p.pos.z;kBomb=null;kDrops.push({x,z,r:C.bomb.r,t:C.bomb.fall,dmg:C.bomb.dmg});emit({t:'kbfall',x:round2(x),z:round2(z)})}}
  for(let i=kDrops.length;i--;){const s=kDrops[i];if((s.t-=dt)>0)continue;kDrops.splice(i,1);for(const p of all())if(ground(p)&&d2(p.pos,s)<s.r)kHit(p,s.dmg,0)}
  if(kLink){const l=kLink,ok=p=>PLS.get(p.id)===p&&ground(p),A=l.a?l.a.pos:BS.pos;l.t-=dt;if(!ok(l.b)||l.a&&!ok(l.a)||l.t<=0||d2(A,l.b.pos)>=C.link.dist){kLink=null;emit({t:'kcut',w:l.t>0?1:0})}else if((l.k-=dt)<=0){l.k=.5;for(const p of [l.a,l.b])if(p)hurtPL(p,C.link.dmg*.5)}}
  for(let i=kPress.length;i--;){const s=kPress[i],W=C.press;s.r+=W.speed*dt;s.a+=W.turn*s.d*dt;for(const p of all())if(ground(p)&&!s.h.has(p)&&p.pos.y<1.5&&abs(d2(p.pos,s)-s.r)<W.r)for(let j=0;j<W.orbs;j++){const a=s.a+j/W.orbs*2*PI;if(hypot(s.x+sin(a)*s.r-p.pos.x,s.z+cos(a)*s.r-p.pos.z)<W.r){s.h.add(p);kHit(p,W.dmg,0);break}}if(s.r>W.max)kPress.splice(i,1)}}

/* ============ ПОДІЇ ============ */
// негучна монотонна «проповідь»
const kSay=(v,n=6)=>{for(let i=0;i<n;i++){const f=104+Math.random()*34;tone(f,f*(.85+Math.random()*.3),.13,'sawtooth',.2*v,i*.15);tone(f*4,f*3.4,.11,'triangle',.07*v,i*.15)}};
const kMine=()=>P&&!P.down&&inArena4(P.pos);
let dishG=null;const dishM=()=>{if(dishG)return dishG;const g=new T.Group(),m=mat(0xd8dbdd,{roughness:.45,side:T.DoubleSide,metalness:.2}),b=new T.Mesh(new T.SphereGeometry(1,22,8,0,2*PI,0,.95),m);b.scale.y=.75;b.position.y=.62;b.rotation.x=PI;const p=mesh(merge([[new T.CylinderGeometry(.035,.035,.95,6),M4([0,.35,0]),0x6a6e73],[new T.BoxGeometry(.16,.2,.16),M4([0,.85,0]),0xb03a30],[new T.BoxGeometry(.4,.16,.4),M4([0,-.2,0]),0x55595e]]),new T.MeshStandardMaterial({vertexColors:true,roughness:.5}));g.add(b,p);return dishG=g};
const secG=new T.CircleGeometry(1,26,-PI/2-KAL.sad.arc,KAL.sad.arc*2).rotateX(-PI/2),arcG=new T.CylinderGeometry(1,.94,1,26,1,true,-KAL.sad.arc,KAL.sad.arc*2).translate(0,.5,0);
function kalEvent(m){const e=KB,p=PLS.get(m.id),v=e?kalV():.5;if(!e||!BS?.kal)return;switch(m.t){
  case 'kdrop':S.bossMet=true;keepSave();Object.assign(e,{st:'drop',aw:true,gone:1,pst:'',pt:0});noise(3.4,240,.6);tone(98,98,3.6,'sine',.4);tone(147,147,3.4,'sine',.26,.3);tone(196,196,3,'sine',.2,.7);tone(294,293,2.6,'sine',.12,1.1);break;
  case 'khi':e.st='hello';e.gone=0;ui.banner(KAL.name,3);wave(kalAt(0),0x6fe6f2,7);tone(392,392,1.6,'sine',.35);tone(587,587,1.4,'sine',.2,.12);kSay(1,8);break;
  case 'kwake':ui.banner(KAL.name,2.6);tone(392,392,1.4,'sine',.35);kSay(1,7);break;
  case 'kback':kalStop();break;
  case 'knote':{const o=orbSet(1);o.U.k.value=e.ph;o.set(0,0,0,0,.2);o.end();o.g.position.set(...m.o);const w=new T.Vector3(...m.v),s=lAdd(o.g,2.4,(s,dt)=>{o.g.position.addScaledVector(w,dt);if(o.g.position.y<1.1&&w.y<0)w.y=0});s.n=m.n;s.kn=1;tone(880,520,.16,'sine',.3*v);noise(.1,1500,.35*v);break}
  case 'kpop':{const i=lFx.findIndex(s=>s.kn&&s.n===m.n);if(i>=0){scene.remove(lFx[i].o);lFx.splice(i,1)}burst({x:m.o[0],y:0,z:m.o[2]},max(.1,m.o[1]),e.ph?0xff5a3c:0x7feaf5,9,3,.9);tone(620,240,.1,'triangle',.25*v);break}
  case 'ksad':{const g=new T.Group(),a=new T.Mesh(secG,redM(.16)),b=new T.Mesh(secG,redM(.28)),R=KAL.sad.range;g.add(a,b);g.position.set(m.x,.07,m.z);g.rotation.y=m.a;a.scale.setScalar(R);lAdd(g,m.s,s=>b.scale.setScalar(R*clamp(s.t/m.s)+.01),()=>{const o=new T.Group();for(let i=0;i<3;i++){const c=new T.Mesh(arcG,new T.MeshBasicMaterial({color:e.ph?0xff6a4a:0x8fd6e6,transparent:true,opacity:.5-.13*i,side:T.DoubleSide,depthWrite:false}));o.add(c)}o.position.set(m.x,.02,m.z);o.rotation.y=m.a;const T_=(R-.5)/KAL.sad.speed;lAdd(o,T_,s=>{const r=.5+KAL.sad.speed*s.t;o.children.forEach((c,i)=>{const q=max(.2,r-i*.55);c.scale.set(q,(1.15-.3*i)*clamp((T_-s.t)*5+.15),q)})});noise(.7,300,1.3*v);tone(130,48,.8,'sine',.9*v);S.shake=max(S.shake,.25*v)});tone(220,165,m.s,'triangle',.3*v);if(kMine())ui.toast('«Я не злюсь, я розчарований»');break}
  case 'klect':kV.lec={x:m.x,z:m.z,t:0};kSay(v,30);if(kMine())ui.toast('Лекція: відійди від нього або бий, щоб замовк');break;
  case 'kstop':kV.lec=null;if(m.w){tone(300,90,.4,'sawtooth',.4*v);floatNum(kalAt(1),'перебили','#8fe07a')}break;
  case 'kbomb':if(p){kV.bomb={p,t:0};tone(520,780,.3,'sine',.4);ui.toast(p===P?'«А от я у твої роки…» Відбіжи від друзів, а тоді з червоного кола':'Куля над гравцем '+p.name+': відійди')}break;
  case 'kbfall':{const b=kV.bomb;kV.bomb=null;if(m.x==null)break;const B=KAL.bomb,o=orbSet(1);o.U.k.value=1;o.set(0,0,0,0,.3);o.end();o.g.position.set(m.x,2.6,m.z);ladyMark(m.x,m.z,B.r,B.fall);lAdd(o.g,B.fall,s=>{const u=s.t/B.fall;o.g.position.y=2.6+.9*sin(u*PI*.8)-2.4*u*u*u;o.g.scale.setScalar(1+u*.8+.12*sin(s.t*40))},()=>{const q={x:m.x,y:0,z:m.z};burst(q,.5,0xff5a3c,24,7,2);burst(q,.5,0xffd9a0,14,5,1.5);wave(q,0xff6a4a,B.r);tone(140,28,.7,'sine',1.4*v);noise(.6,300,1.7*v);S.shake=max(S.shake,.5*v)});tone(900,300,B.fall,'sine',.25*v);break}
  case 'keyes':e.st='eyes';for(let i=0;i<6;i++)tone(600+i*90,600+i*90,.16,'sine',.2*v,i*.24);if(kMine())ui.toast('«Подивись мені в очі» — відвернись!');break;
  case 'kflash':wave(kalAt(0),e.ph?0xff6a4a:0x9ff4ff,10);tone(1400,180,.5,'sine',.4*v);if(P&&m.h.includes(P.id)){S.shake=max(S.shake,.35);tone(90,60,.7,'sawtooth',.4)}break;
  case 'kfup':for(const y of [.6,1.5,2.4])burst(kalAt(0),y,0xff6a4a,9,4,1.5);noise(.5,700,v);tone(700,140,.5,'sine',.4*v);break;
  case 'kfake':e.buf.clear();e.pos.x=m.x;e.pos.z=m.z;e.st='fake';e.pst='fake';e.pt=0;kV.fake={a:m.a.map(([x,z])=>({x,z,on:true,ry:0})),t:0};for(const c of kCopy){c.cur={...e.body.cur};c.arms.forEach((a,i)=>{const q=e.body.arms[i].c;if(q)a.c=q.map(v=>v.clone())})}for(const [x,z] of [...m.a,[m.x,m.z]])for(const y of [.6,1.8])burst({x,y:0,z},y,0xff6a4a,7,3.6,1.3);tone(140,700,.4,'sine',.4);if(kMine())ui.toast('«Вони всюди»: справжній той, у кого є тінь');break;
  case 'kcopy':{const c=kV.fake?.a[m.i];if(!c)break;c.on=false;for(const y of [.5,1.2,2,2.7])burst({x:c.x,y:0,z:c.z},y,y>1.5?0xff6a4a:0x6a3a3a,9,4,1.5);tone(420,110,.4,'sawtooth',.35*v);if(p===P)ui.toast('Це була копія: +'+KAL.fake.duh+' духоти');break}
  case 'kfend':if(kV.fake)for(const c of kV.fake.a)if(c.on)for(const y of [.6,1.8])burst({x:c.x,y:0,z:c.z},y,0xff6a4a,7,3.4,1.2);kV.fake=null;tone(300,900,.25,'sine',.3*v);break;
  case 'kdish':{const D=KAL.dish,o=dishM().clone(),a=Math.random()*6;ladyMark(m.x,m.z,D.r,D.fall);const g=new T.Group();g.add(o);g.position.set(m.x,0,m.z);o.scale.setScalar(.95);lAdd(g,D.fall,s=>{const u=s.t/D.fall;o.position.y=18*(1-u*u)+.25;o.visible=!(P&&hypot(P.pos.x-m.x,P.pos.z-m.z)<1.9&&o.position.y<5);o.rotation.set(.3*sin(a+s.t*5),a+s.t*3,.3*cos(a+s.t*4))},()=>{const q={x:m.x,y:0,z:m.z};burst(q,.3,0xcfd4d8,16,5.5,1.8);burst(q,.3,0xffb347,8,4,1);wave(q,0xff6a4a,D.r);tone(700,180,.3,'square',.3*v);noise(.25,1800,1.2*v);S.shake=max(S.shake,.25*v);const w=dishM().clone(),h=new T.Group();h.add(w);h.position.set(m.x,0,m.z);w.position.y=.1;w.rotation.set(.9,a,.5);w.scale.setScalar(.95);lAdd(h,2.6,s=>{w.position.y=.1-.9*clamp(s.t-1.6)})});if(!m.k&&kMine())ui.toast('«Вас підслуховують»: тікай із червоних кіл');tone(1700,900,.2,'sine',.1*v);break}
  case 'klink':{const A=m.a<0?null:PLS.get(m.a),b=PLS.get(m.b);if(!b)break;kV.link={a:A,b,boss:m.a<0};tone(180,360,.4,'sawtooth',.3);ui.toast(A&&(P===A||P===b)?`«Хтось із вас зрадник»: розійдіться з гравцем ${(P===A?b:A).name} на ${KAL.link.dist} м`:P===b?`«Хтось із вас зрадник»: відбіжи від нього на ${KAL.link.dist} м`:'«Хтось із вас зрадник»');break}
  case 'kcut':if(kV.link){const q=kV.link.b.pos;burst(q,1.1,0xff6a4a,12,4,1);kV.link=null;tone(900,200,.2,'square',.25)}break;
  case 'kring':kV.rings.push({x:m.x,z:m.z,a:m.a,d:m.d,r:1});noise(.5,420,1.1*v);tone(240,70,.6,'sine',.7*v);S.shake=max(S.shake,.15*v);break;
  case 'ksit':e.st='sit';tone(200,60,1.2,'sawtooth',.35*v);noise(1,500,.7*v);if(kMine())ui.toast('Калуга видихався: бий, +50% урону');break;
  case 'kturn':kalStop();kalFxClear();e.st='turn';e.ph=1;ui.banner('Він усе знає',3);S.shake=max(S.shake,.6);tone(70,210,2,'sawtooth',.4);tone(392,277,1.8,'sine',.4);noise(1.8,260,1.1);wave(kalAt(0),0xff4a3a,9);break;
  case 'ksmo':if(p){p.smo=KAL.duh.smo;if(p===P){P.held=P.tap=false;P.charge=-1;P.next=0;if(P.act=='block'){P.act=null;S.rh=false}S.shake=max(S.shake,.4);tone(70,50,1.2,'sawtooth',.5);noise(1,180,1.1)}else ui.toast(p.name+' задихається: підійди й натисни F')}break;
  case 'kfree':if(p){p.smo=0;burst(p.pos,1.6,0xbfeff5,14,3.4,1);tone(330,660,.3,'triangle',p===P?.5:.2);if(p===P&&m.by!==P.id)ui.toast('Тебе врятував '+(PLS.get(m.by)?.name||'друг'))}break;
  case 'bdead':kalStop();kalFxClear();e.st='dead';e.hp=0;e.pt=0;S.bossDone=true;keepSave();for(const q of all())q.smo=0;ui.banner('Калугу переможено',4);for(const y of [.5,1.2,1.9,2.6])burst(kalAt(0),y,y>1.5?0xffcf5a:0x7feaf5,20,5,1.6);wave(kalAt(0),0xffcf5a,8);[262,330,392,523].forEach((f,i)=>tone(f,f,.7,'triangle',.45,i*.16));tone(90,30,1.6,'sine',.8);S.shake=max(S.shake,.5);break}}
const kalFxClear=()=>{for(const s of lFx)scene.remove(s.o);lFx.length=0};
function kalHit(e,m){e.hit=.18;floatNum(kalAt(.6+Math.random()*.6),'−'+num(m.d),e.st=='sit'?'#ffd35a':m.big?'#ffb347':'#fff6ea');burst(kalAt(0),1.7,m.big?0xffb347:0xe9e4d8,m.big?18:9,m.big?5.5:4.2,1);tone(m.big?300:620,150,.1,'square',.26);tone(1500,900,.07,'triangle',.2);noise(.08,2200,.7);if(m.big&&P&&m.by===P.id)S.shake=max(S.shake,.22)}

/* ============ ВИГЛЯД ============ */
// пози рук: [плече→лікоть, лікоть→кисть, куди пальці]; дзеркальні для лівої й правої
const KP={lotus:[[.24,-.96,.08],[.6,-.55,.56],[.88,-.12,.45]],point:[[.25,-.25,.9],[-.05,.35,.95],[-.05,.2,1]],heart:[[.45,-.85,.35],[-.8,.45,.5],[-.9,.5,.2]],up:[[.7,-.1,.65],[.05,1,.15],[.1,1,.1]],high:[[.75,.65,.1],[.15,1,.2],[.1,1,.3]],wide:[[.97,.05,.1],[.95,.25,.3],[.8,.5,.4]],knees:[[.3,-.9,.35],[.3,-.75,.65],[.1,-.5,.85]],slack:[[.35,-.95,.05],[.15,-.98,.15],[0,-1,.1]],temple:[[.8,.15,.5],[-.5,.85,.05],[-.6,.75,0]]};
const kv=new T.Vector3(),kd=new T.Vector3(0,-1,0),kq=new T.Quaternion(),km=new T.Matrix4(),kx=new T.Vector3(),ky=new T.Vector3(),kz=new T.Vector3();
function kalArm(a,K,k){a.c??=KP.lotus.map(q=>new T.Vector3(q[0]*a.s,q[1],q[2]).normalize());K.forEach((q,i)=>a.c[i].lerp(kv.set(q[0]*a.s,q[1],q[2]).normalize(),k).normalize());const [u,f,h]=a.c;a.U.position.copy(a.S);a.U.quaternion.setFromUnitVectors(kd,u);a.F.position.copy(a.S).addScaledVector(u,.44);a.F.quaternion.setFromUnitVectors(kd,f);a.D.position.copy(a.F.position).addScaledVector(f,.44);
  kz.copy(h);ky.set(0,1,0);if(abs(h.y)>.9)ky.set(0,0,-1);kx.crossVectors(ky,kz).normalize();ky.crossVectors(kz,kx);a.D.quaternion.setFromRotationMatrix(km.makeBasis(kx,ky,kz))}
// одна поза для нього самого й для копій
function kalBody(b,e,dt,st,t){const on=e.hp>0,tm=S.time,br=sin(tm*1.6);let L=KP.lotus,Rr=KP.lotus,k=8,tx=.02*br,ty=0,tz=0,hx=.02,hy=0,hz=.03*sin(tm*.7),roll=0,pit=clamp(e.speed/4)*.16,eye=0,sh=1,Rk=1,ob=1;
  if(!on){k=4;L=Rr=KP.slack;tx=.5;hx=.55;roll=-.32;ob=max(0,1-t*.9);sh=.8}
  else if(e.stun>0){L=KP.slack;tx=.25+.05*sin(tm*5);tz=.16*sin(tm*3.3);hx=.25;hz=.2*sin(tm*4)}
  else if(S.duel){if(S.duel.e===e){const q=dBeat(S.duel)*PI;k=18;const s=sin(q);L=s>0?KP.high:KP.heart;Rr=s>0?KP.heart:KP.high;tz=.22*s;hz=-.25*s;ty=.3*sin(q/2);roll=.08*s}}
  else switch(st){
    case 'drop':k=3;hx=-.05;eye=.25;break;case 'hello':L=KP.heart;Rr=KP.heart;hx=t<.9?.28:0;tx=t<.9?.16:0;break;
    case 'noteup':Rr=KP.up;hx=.06;ty=.18;break;case 'note':{const q=(t%KAL.note.gap)/KAL.note.gap;k=20;Rr=q<.45?KP.point:KP.up;ty=q<.45?-.16:.12;tx=.06;break}
    case 'sadup':k=7;L=Rr=KP.heart;tx=-.12;hx=.3;hy=.35*sin(t*9)*clamp(t*3);break;case 'sad':k=20;L=Rr=KP.wide;tx=.3;hx=-.1;break;
    case 'lectup':case 'lect':Rr=KP.up;k=9;hy=.25*sin(tm*1.3);hx=.05*sin(tm*7);tx=.05*sin(tm*3.5);ty=.14*sin(tm*1.1);break;
    case 'bombup':case 'linkup':L=Rr=KP.high;k=10;tx=-.12;hx=-.2;break;case 'dish':L=Rr=KP.high;k=10;tx=-.16;hx=-.45;break;
    case 'eyes':{L=Rr=KP.temple;k=7;tx=.14;hx=-.06;eye=t<KAL.eyes.up?.35+1.1*clamp(t/KAL.eyes.up):t<KAL.eyes.up+.25?2.4:.5;break}
    case 'fakeup':L=Rr=KP.heart;hx=.3;break;
    case 'turn':k=6;L=Rr=t<1.4?KP.knees:KP.wide;tx=t<1.4?.3:-.18;hx=t<1.4?.4:-.25;eye=t<1.4?0:1.5;break;
    case 'pressup':L=Rr=KP.heart;k=8;tx=.1;hx=.2;sh=.85;Rk=.75;break;case 'press':L=Rr=KP.wide;k=16;tx=-.15;hx=-.2;ob=0;break;
    case 'sit':k=5;L=Rr=KP.knees;tx=.42+.05*sin(tm*5);hx=.35+.05*sin(tm*5);ob=.34;break}
  if(e.ph&&on&&!eye&&st!='sit')eye=.3;if(e.hit>0&&on)tx-=.1;
  const f=FLT(dt,k),c=b.cur??={tx:0,ty:0,tz:0,hx:0,hy:0,hz:0,roll:0,pit:0,eye:0,sh:1,Rk:1,ob:1};for(const [q,w] of Object.entries({tx,ty,tz,hx,hy,hz,roll,pit,eye,sh,Rk,ob}))c[q]=lerp(c[q],w,f);
  for(const a of b.arms)kalArm(a,a.s>0?L:Rr,f);const fl=on&&st!='sit'?.05*sin(tm*1.9):0;b.B.position.y=fl;b.B.rotation.set(c.pit,0,c.roll);b.tor.rotation.set(c.tx,c.ty,c.tz);b.H.rotation.set(c.hx,c.hy,c.hz);const low=st=='sit'||!on;b.cF.rotation.x=low?-.5:.05*sin(tm*1.3)-c.pit*1.4;b.cB.rotation.x=low?.9:.06*sin(tm*1.5+1)+c.pit*1.6;b.cF.scale.y=b.cB.scale.y=low?.62:1;
  for(const q of b.eyes){q.visible=c.eye>.12;q.scale.setScalar(.35+.55*c.eye)}
  // кулі: нахилене кільце навколо шиї й плечей
  const O=b.orb,N=KAL.press.orbs,sc=KAL.scale;O.g.visible=c.ob>.03;O.U.t.value=tm;O.U.k.value=kV.fake?e.ph:lerp(O.U.k.value,e.ph,FLT(dt,2));O.U.b.value=max(.25,c.ob);const thrown=st=='note'?min(KAL.note.n,(t/KAL.note.gap|0)+1):0;
  for(let i=0;i<N;i++){const a=i/N*2*PI+PI+.16*sin(e.oa*.8),q=low?1:0,r=.42*c.Rk*sc,x=sin(a)*r,z=cos(a)*r,y=low?.3+.12*sin(i*2):(1.77-.245*cos(a)+.015*sin(tm*2+i*1.7))*sc+fl,s=i<thrown&&t<1.4?.001:.09*c.sh*clamp(c.ob*3);O.set(i,x*(1+q*.9),y-(low?min(0,e.pos.y)*1:0),z*(1+q*.9),s)}O.end()}
function kalPose(e,dt){const b=e.body,on=e.hp>0,play=S.mode=='play',st=e.st,D=KAL.drop;e.tag.style.display='none';lodAt(b,e.pos,.75);if(e.pst!==st){e.pst=st;e.pt=0;if(play&&on){const v=kalV();if(st=='noteup')kSay(v,3);if(st=='lectup')kSay(v,4);if(st=='pressup'){tone(110,440,KAL.press.up,'sawtooth',.28*v);if(kMine())ui.toast('«Моральний тиск»: проходь між кулями')}if(st=='bombup'||st=='linkup'||st=='dish')kSay(v,4);if(st=='sadup')tone(165,150,.7,'triangle',.3*v)}}
  e.pt+=dt;e.hit-=dt;const t=e.pt,tm=S.time;e.oa=(e.oa+dt*(st=='pressup'?2+9*clamp(t):st=='sit'||!on?0:e.ph?1.1:.5))%(2*PI);
  if(st=='up'){b.root.visible=e.stars.visible=e.debuff.visible=e.slowM.visible=kBlob.visible=false;return}
  if(st=='drop'){const u=clamp(t/D.fly),h=KAL.home;e.ry=PI;e.pos.set(h.x,lerp(D.y,KAL.y[0],1-(1-u)**1.5),h.z)}
  if(!on)e.pos.y=lerp(e.pos.y,-.34,FLT(dt,3));
  const F=kV.fake,hid=F&&F.t<.3,vis=st=='drop'?2:seen(e.pos);b.root.visible=!!vis&&!hid;if(b.root.visible){castBody(b,vis>1||!!F);b.root.rotation.y=e.ry;kalBody(b,e,dt,st,t)}
  if(F)F.t+=dt;kCopy.forEach((c,i)=>{const q=F?.a[i],s=!!q?.on&&!hid&&play;c.root.visible=s&&seen(q)>0;if(!s)return;let n=P,m=1e9;for(const p of all())if(ground(p)){const w=hypot(p.pos.x-q.x,p.pos.z-q.z);if(w<m){m=w;n=p}}q.ry=atan2(n.pos.x-q.x,n.pos.z-q.z);c.root.position.set(q.x,e.pos.y,q.z);c.root.rotation.y=q.ry;c.lv=b.lv;kalBody(c,{...e,speed:0,hit:0},dt,st,t)});
  kBlob.visible=on&&play&&b.root.visible;if(kBlob.visible){kBlob.position.set(e.pos.x,.085,e.pos.z);kBlob.scale.setScalar(F?1.6:1);kBlob.material.opacity=(F?.72:.4)*clamp(1.2-e.pos.y/6)}
  const up=on&&play;e.stars.visible=e.stun>0&&up;e.stars.position.set(e.pos.x,e.pos.y+3.5,e.pos.z);e.stars.rotation.y=tm*3.5;e.debuff.visible=e.db>0&&up&&!F&&!e.gone;e.debuff.position.set(e.pos.x,.03,e.pos.z);e.slowM.visible=e.slow<1&&up&&!F&&!e.gone;e.slowM.position.set(e.pos.x,.028,e.pos.z)}

/* ============ ПОСТІЙНІ ЕФЕКТИ, «ДУХОТА» НА ЕКРАНІ ============ */
const duEl=(()=>{const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:0;background:radial-gradient(ellipse at 50% 50%,rgba(14,10,18,0) 34%,rgba(14,10,18,.62) 72%,rgba(8,5,10,.97))';$('hud').prepend(d);const b=document.createElement('div');b.id='duh';b.hidden=true;b.style.cssText='order:1;margin-top:8px';b.innerHTML='<div class="row"><span>Духота</span><span id="dxN"></span></div><div class="bar"><i id="dxB"></i></div>';$('me').append(b);return d})();let duO=0,lecM=null;const smoM=new Map();
const nearSmo=()=>P&&canAct()?all().find(q=>q!==P&&q.smo>0&&ground(q)&&d2(q.pos,P.pos)<KAL.duh.reach):null;
const kalSlow=()=>P.dh>=KAL.duh.slowAt?KAL.duh.slow:1,canHit=()=>canAct()&&!(P.smo>0);
function mash(){P.smo=max(0,P.smo-KAL.duh.mash);S.shake=max(S.shake,.12);tone(200+Math.random()*80,140,.08,'square',.2);Net.toHost({t:'mash'})}
function kalFxTick(dt){const play=S.mode=='play',on=play&&kalOn();if(!play&&KB){for(const c of kCopy)c.root.visible=false;kRings.g.visible=kBombM.g.visible=kLinkM.visible=kBlob.visible=false}
  if(!S.duel)for(const p of all()){if(p.smo>0)p.smo=max(0,p.smo-dt);if(p.dh>0&&!(on&&bossOn()))p.dh=max(0,p.dh-30*dt)}
  const d=play&&P&&!P.down?P.dh||0:0,w=P?.smo>0&&play,o=w?.96:d>=50?.34+.5*(d-50)/50+(calm?0:.05*sin(S.time*4)):d>25?(d-25)*.008:0;duO=lerp(duO,o,FLT(dt,6));const s=duO<.01?'0':duO.toFixed(2);if(duEl.style.opacity!=s)duEl.style.opacity=s;const h=!(on&&(d>0||w||bossOn()));if($('duh').hidden!=h)$('duh').hidden=h;if(!h){put('dxN',Math.round(d)+' / 100');$('dxB').style.width=d+'%';$('dxB').style.background=d>=50?'#e2553a':'#8f7bb5'}
  // темна хмара над головою того, хто задихається
  for(const p of all()){const a=play&&p.smo>0&&!p.down&&p!==P;let m=smoM.get(p);if(!m&&a){m=new T.Mesh(new T.IcosahedronGeometry(.34,2),new T.MeshBasicMaterial({color:0x1a1420,transparent:true,opacity:.62,depthWrite:false}));scene.add(m);smoM.set(p,m)}if(m){m.visible=a&&p.body.root.visible;m.position.set(p.pos.x,1.7*p.ch.scale,p.pos.z);m.scale.setScalar(1+.12*sin(S.time*7))}}for(const [p,m] of smoM)if(PLS.get(p.id)!==p){scene.remove(m);smoM.delete(p)}
  if(!on||!KB||S.duel)return;const tm=S.time,e=KB;
  // коло лекції
  if(kV.lec){lecM??=(()=>{const g=new T.Group();g.add(new T.Mesh(markG,new T.MeshBasicMaterial({color:0x3a2a55,transparent:true,opacity:.22,depthWrite:false})),new T.Mesh(markR,new T.MeshBasicMaterial({color:0xa98be0,transparent:true,opacity:.8,depthWrite:false,side:T.DoubleSide})),new T.Mesh(markR,new T.MeshBasicMaterial({color:0xa98be0,transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide})));scene.add(g);return g})();const l=kV.lec;l.t+=dt;lecM.visible=true;lecM.position.set(l.x,.065,l.z);lecM.scale.setScalar(KAL.lect.r);const u=l.t*.9%1;lecM.children[2].scale.setScalar(u+.01);lecM.children[2].material.opacity=.6*(1-u);if(l.t>KAL.lect.time+1.5)kV.lec=null}else if(lecM)lecM.visible=false;
  const b=kV.bomb;kBombM.g.visible=!!b;if(b){b.t+=dt;const u=clamp(b.t/KAL.bomb.hang),p=b.p;kBombM.U.t.value=tm*3;kBombM.U.k.value=.4+.6*u;kBombM.U.b.value=1+.35*sin(b.t*(6+22*u));kBombM.g.position.set(p.pos.x,2.45*(p===P?1:1)+.06*sin(tm*3),p.pos.z);kBombM.g.scale.setScalar(.8+.5*u);if((b.s=(b.s||0)-dt)<0){b.s=.6-.42*u;tone(700+300*u,700+300*u,.06,'sine',p===P?.3:.12)}}
  const l=kV.link;kLinkM.visible=!!l;if(l){const A=l.boss?e.pos:l.a?.pos,Q=l.b.pos,y0=l.boss?e.pos.y+1.9:1.1;if(!A||PLS.get(l.b.id)!==l.b)kV.link=null;else{const me=x=>x===P?-.25:0,ya=y0+(l.boss?0:me(l.a)),yb=1.1+me(l.b),q=max(.1,d2(A,Q)),k=clamp(q/KAL.link.dist);kLinkM.position.set((A.x+Q.x)/2,(ya+yb)/2,(A.z+Q.z)/2);kLinkM.lookAt(Q.x,yb,Q.z);const r=.05*(1.15-.8*k)*(1+.25*sin(tm*30));kLinkM.scale.set(r,r,hypot(q,ya-yb));kLinkM.material.opacity=.95-.45*k}}
  const V=kV.rings,W=KAL.press;kRings.g.visible=V.length>0;if(V.length){for(let i=V.length;i--;){const s=V[i];s.r+=W.speed*dt;s.a+=W.turn*s.d*dt;if(s.r>W.max)V.splice(i,1)}const c=V[0];if(c){kRings.g.position.set(c.x,0,c.z);kRings.U.k.value=1;kRings.U.t.value=tm;for(let j=0;j<kRings.n;j++){const s=V[j/W.orbs|0];if(!s){kRings.set(j,0,-5,0,.001);continue}const a=s.a+(j%W.orbs)/W.orbs*2*PI;kRings.set(j,s.x-c.x+sin(a)*s.r,.85+.3*clamp(1-s.r/5),s.z-c.z+cos(a)*s.r,.27*clamp((W.max-s.r)/1.5+.1))}kRings.end()}}}
const kalHelp=()=>{const e=BS;if(!e?.kal||S.mode!='play')return '';if(P.smo>0)return `Тебе задушило: тисни пробіл, щоб вирватися (${num(P.smo)} с)`;const q=nearSmo();if(q)return 'Натисни F, щоб допомогти: '+q.name;if(!bossOn()||!canAct())return '';return e.st=='eyes'&&e.pt<KAL.eyes.up?'Відвернись від нього!':e.st=='lect'&&d2(P.pos,e.pos)<KAL.lect.r?'Вийди з кола лекції або бий його':e.st=='sit'?'Видихався: бий, +50% урону':kV.fake?'Справжній той, у кого є тінь':kV.bomb?.p===P?'Відбіжи від друзів':''};
