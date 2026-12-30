// ГЛУХІ (за фото)
{
/* --- одяг героя за фото: темний лонгслів у синьо-білу смужку --- */
const stripes=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#2a201f';g.fillRect(0,0,w,h);const L=(y,t,c)=>{g.fillStyle=c;g.fillRect(0,y,w,t)};L(48,20,'#5676d6');L(74,9,'#dfe4f4');L(170,9,'#dfe4f4');L(186,20,'#5676d6');for(let y=0;y<h;y+=4){g.fillStyle='rgba(0,0,0,.10)';g.fillRect(0,y,w,1)}grain(g,w,h,2600,.05)},true);
const bodyShirt=new T.MeshStandardMaterial({map:stripes,roughness:.92});
const sleeveMat=new T.MeshStandardMaterial({map:stripes,roughness:.92});
const denim=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#20232c';g.fillRect(0,0,w,h);grain(g,w,h,1800,.05)},true);
const heroK={w:.82,jaw:.11,cheek:.05,dbl:.08,skin:0xe6b59b,lip:0xc9786c,hair:0x231815,eye:'#5b3d28',stubble:.34,lid:-.27};
const heroTorso=[[-.115,.001,.001,.04],[-.115,.26,.215,.03],[-.085,.283,.25,.045],[0,.312,.295,.078],[.09,.325,.318,.095],[.18,.322,.315,.09],[.27,.31,.283,.066],[.35,.302,.25,.042],[.42,.3,.222,.022],[.485,.288,.185,.004],[.53,.222,.145,-.004],[.557,.135,.116,0],[.566,.098,.1,.002]];
const heroFold=(t,a,y)=>.012*sin(y*42+cos(a)*3)*smooth(.2,-.05,.1*0+abs(y-.33)-.0)*0+.010*sin(a*5+y*17)*smooth(.3,.42,y+0)+.009*sin(a*7-y*24)*(y<.02?1:0)*clamp((.02-y)*14);
const puckTop=canvasTex(256,256,(g)=>{g.fillStyle='#fff6ea';g.fillRect(0,0,256,256);g.fillStyle='#3c5bd0';g.beginPath();g.arc(128,128,112,0,7);g.fill();g.fillStyle='#ff8f1f';g.beginPath();g.arc(128,128,94,0,7);g.fill();g.fillStyle='#1d1614';g.font='900 58px Arial Black,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('СНЮС',128,130,170)});

addChar({
  id:'hero1', name:'Глухі', role:'dmg',
  hp:100, walk:3.6, run:5.6, scale:1, belly:1,
  attack:{name:'Снюс',about:'постріл пальцями з шайби',icon:'pouch',item:'pouch',dmg:15,cd:.62,speed:22,size:2.8},
  charged:{name:'Вторяк',about:'тримай атаку й виплюнь',item:'pouch',dmg:30,charge:2,speed:29,size:4.2},
  q:{name:'Туша',about:'стрибок і оглушення',icon:'down',type:'leap',dmg:35,stun:3,cd:8,range:13,radius:2.4},
  e:{name:'Фристайл',about:'ворог отримує більше урону',icon:'mic',type:'rap',bonus:.15,time:8,cd:16,
    lines:['Йо, виходжу на біт — вага й авторитет,','твій захист розсипається, як старий паркет!','Снюс із шайби точно в ціль летить,','плюс п’ятнадцять відсотків — зараз заболить!']},
  hands:{skin:heroK.skin,sleeve:sleeveMat,cuff:0x241b1a},
  body(){
    const hero=human({k:heroK,hair:messyHair(heroK),torso:heroTorso,fold:heroFold,tile:.092,top:bodyShirt,trim:mat(0x241b1a),pants:new T.MeshStandardMaterial({map:denim,roughness:.95}),
      pelvis:[[-.2,.001,.001],[-.19,.13,.12,0],[-.14,.235,.19,.0],[-.06,.262,.22,.02],[.02,.27,.24,.04],[.06,.001,.001,.04]],
      neck:[[.52,.1,.105,0],[.6,.094,.098,.004],[.66,.09,.094,.01],[.74,.075,.08,.012]],collar:[.566,.099,.008],headY:.603,headS:.15,
      arm:[[.05,.001,.001],[.043,.045,.055],[.012,.078,.092],[-.07,.094,.102],[-.18,.09,.094],[-.285,.08,.083],[-.38,.071,.073],[-.48,.057,.059],[-.535,.046,.047],[-.55,.043,.043],[-.552,.02,.02]],
      leg:[[.03,.001,.001],[.01,.115,.13],[-.08,.142,.158],[-.22,.13,.142],[-.36,.112,.118],[-.46,.105,.108],[-.6,.102,.108,-.008],[-.74,.092,.1,-.008],[-.82,.082,.092,-.004],[-.855,.062,.072,0],[-.865,.04,.05]],
      shX:.268,shY:.475,legX:.128,armOut:.3,shoe:0x24262e,sole:0xe9e4dc});
    { // нашивка на грудях
      const tx=canvasTex(512,256,(g)=>{g.clearRect(0,0,512,256);g.fillStyle='#fff6ea';g.beginPath();g.ellipse(256,128,190,122,0,0,7);g.fill();g.fillStyle='#d8341f';g.beginPath();g.ellipse(256,128,178,112,0,0,7);g.fill();g.fillStyle='#ffb21f';g.beginPath();g.ellipse(256,128,150,90,0,0,7);g.fill();g.fillStyle='#fff6ea';g.fillRect(8,82,496,92);g.fillStyle='#27418f';g.fillRect(16,90,480,76);g.fillStyle='#fff';g.font='900 66px Arial Black,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('ВТОРЯК',256,131,440)});
      const g=new T.PlaneGeometry(1,1,14,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=.52+p.getX(i)*.40,y=.375+p.getY(i)*.058;let lo=0,hi=1;for(let n=0;n<22;n++){const m=(lo+hi)/2;ringAt(heroTorso,m)[0]<y?lo=m:hi=m}const q=surf(heroTorso,lo,a,heroFold);p.setXYZ(i,q[0]+sin(a)*.005,q[1],q[2]+cos(a)*.005)}
      g.computeVertexNormals();mesh(g,new T.MeshStandardMaterial({map:tx,transparent:true,alphaTest:.4,roughness:.7}),0,0,0,hero.spine).castShadow=false}
    const puckMats=[mat(0x3c5bd0,{roughness:.4}),new T.MeshStandardMaterial({map:puckTop,roughness:.45}),mat(0xe8e2d8)];
    const makePuck=()=>{const g=new T.Group();mesh(new T.CylinderGeometry(.068,.068,.03,36),puckMats,0,0,0,g);const r=mesh(new T.TorusGeometry(.068,.005,8,36),mat(0xfff6ea,{roughness:.4}),0,.004,0,g);r.rotation.x=PI/2;return g};
    const held=makePuck();held.position.set(.045,-.115,.012);held.rotation.set(0,0,PI/2-.25);hero.J.aR.h.add(held);
    const mic=new T.Group();mesh(new T.CylinderGeometry(.015,.011,.15,14),mat(0x22222a,{roughness:.4}),0,0,0,mic);mesh(new T.SphereGeometry(.031,18,14),mat(0xb9bcc6,{metalness:.7,roughness:.35}),0,.09,0,mic);mic.position.set(-.035,-.1,.03);mic.rotation.set(1.45,0,0);hero.J.aL.h.add(mic);mic.visible=false;
    hero.show=pl=>{mic.visible=pl.rap>0};
    return hero;
  },
  // що видно в руках від першої особи
  props(vR,vL){
    // відкрита шайба з подушечками
    const can=new T.Group(),lid=new T.Group();vL.G.add(can);can.position.set(0,-.024,-.088);can.rotation.z=PI;{
      const blue=mat(0x3c5bd0,{roughness:.35}),cream=mat(0xf3ece0,{roughness:.5}),K=.039;
      const cup=loft([[0,.001,.001],[0,K*.94,K*.94],[.002,K,K],[.019,K,K],[.021,K*.97,K*.97],[.019,K*.93,K*.93],[.006,K*.91,K*.91],[.006,.001,.001]],{seg:40,rows:56});cup.computeVertexNormals();mesh(cup,blue,0,0,0,can);
      const band=mesh(new T.CylinderGeometry(K*1.012,K*1.012,.007,44,1,true),mat(0xff8f1f,{roughness:.4}),0,.009,0,can);
      const list=[];for(let i=0;i<11;i++){const a=i/11*2*PI;list.push([pouchGeo,M4([sin(a)*.0215,.0135+.001*(i%2),cos(a)*.0215],[0,a,.25],[.95,1,.86]),[0xfbf8f0,0xf1ecdf][i%2]])}list.push([pouchGeo,M4([.002,.0165,0],[0,.6,0]),0xfbf8f0]);mesh(merge(list),new T.MeshStandardMaterial({vertexColors:true,roughness:.8}),0,0,0,can);
      lid.position.set(0,.021,-K);lid.rotation.x=-1.95;can.add(lid);mesh(new T.CylinderGeometry(K*1.03,K*1.03,.006,44),blue,0,.003,K,lid);
      const inr=mesh(new T.CircleGeometry(K*.93,40),new T.MeshStandardMaterial({map:puckTop,roughness:.45}),0,-.0004,K,lid);inr.rotation.x=PI/2;
      can.traverse(o=>{o.castShadow=o.receiveShadow=false;o.frustumCulled=false})}
    const vMic=new T.Group();vL.G.add(vMic);mesh(new T.CylinderGeometry(.0135,.0105,.16,18),mat(0x22222a,{roughness:.4}),0,-.01,0,vMic);mesh(new T.CylinderGeometry(.0185,.0145,.016,18),mat(0x7f9cf0,{roughness:.4}),0,.074,0,vMic);mesh(new T.IcosahedronGeometry(.027,3),mat(0xb9bcc6,{metalness:.6,roughness:.35}),0,.1,0,vMic);vMic.position.set(0,-.032,-.085);vMic.rotation.z=-PI/2;vMic.visible=false;vMic.traverse(o=>{o.castShadow=o.receiveShadow=false;o.frustumCulled=false});
    return {can,mic:vMic};
  }
});
}
