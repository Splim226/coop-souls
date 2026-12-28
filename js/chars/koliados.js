// КОЛЯДОС — танк (за фото): великий і накачаний, чорна футболка, сині джинси, зелені кросівки
{
const tee=mat(0x1b1b1e,{roughness:.93}),teeTrim=mat(0x131316,{roughness:.9});
const jeansTex=canvasTex(256,512,(g,w,h)=>{g.fillStyle='#2f558f';g.fillRect(0,0,w,h);const q=g.createLinearGradient(0,0,w,0);[[0,'#0000'],[.42,'#a9c4ea22'],[.5,'#c3d8f455'],[.58,'#a9c4ea22'],[1,'#0000']].forEach(([a,c])=>q.addColorStop(a,c));g.fillStyle=q;g.fillRect(0,0,w,h);for(let y=0;y<h;y+=3){g.fillStyle='rgba(15,30,65,.13)';g.fillRect(0,y,w,1)}for(let x=0;x<w;x+=4){g.fillStyle='rgba(220,232,250,.05)';g.fillRect(x,0,1,h)}g.strokeStyle='#c98f3e';g.lineWidth=2;g.setLineDash([5,4]);for(const x of [61,67,189,195]){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}grain(g,w,h,2500,.05)});
const jeans=new T.MeshStandardMaterial({map:jeansTex,roughness:.92});
const K={w:.82,jaw:.17,cheek:0,dbl:0,skin:0xdca98a,lip:0xbd7264,hair:0x3a2a1e,eye:'#6b5a45',stubble:.42,lid:-.13};
addChar({
  id:'koliados', name:'Колядос',
  hp:150, walk:3.4, run:5.2, scale:1.1,
  attack:{name:'Сендвіч',about:'кидок здалеку',icon:'sandwich',style:'throw',item:'sandwich',dmg:15,cd:.7,speed:20,size:1.7},
  q:{name:'Голі руки',about:'підійди впритул: хапає ворога й добиває кулаками',icon:'fist',type:'kill',cd:40,range:3.2,blow:10},
  e:{name:'Тушонка',about:'щит собі й усім союзникам',icon:'jar',type:'shield',shield:50,time:5,cd:16},
  hands:{skin:K.skin,bare:true},
  body(){
    const hair=messyHair(K,{cap:0x33251b,colors:[0x4d3828,0x3f2d20,0x5c4431,0x33241a],front:[.4,.6],side:[.2,.42],back:[-.32,.1],lift:.62});
    // навушники, як на фото
    const blk=mat(0x17181b,{roughness:.42}),pad=mat(0x0f1012,{roughness:.85}),band=mesh(new T.TorusGeometry(1.03,.05,10,44,PI),blk,0,.0,-.04,hair);band.scale.set(1,1.17,1.9);
    for(const s of [-1,1]){const c=mesh(new T.SphereGeometry(1,28,18),blk,s*1.1,-.06,-.02,hair);c.scale.set(.13,.36,.3);const p=mesh(new T.TorusGeometry(.23,.085,12,28),pad,s*.97,-.06,-.02,hair);p.rotation.y=PI/2;p.scale.set(1,1.25,1);const a=mesh(new T.BoxGeometry(.07,.34,.15),blk,s*1.07,.3,-.03,hair);a.rotation.z=s*.1}
    const G=(a,y,a0,y0,sa,sy)=>exp(-(((a-a0)/sa)**2)-(((y-y0)/sy)**2));
    const h=human({k:K,hair,shortSleeve:true,
      torso:[[-.135,.001,.001],[-.135,.247,.186],[-.1,.25,.19],[0,.232,.176],[.09,.213,.161],[.18,.232,.166],[.27,.268,.184,.004],[.35,.298,.2,.008],[.42,.312,.198,.004],[.48,.3,.172,-.004],[.525,.236,.142,-.012],[.557,.148,.118,-.008],[.572,.108,.108,0]],
      // груди, прес і складки футболки
      fold:(t,a,y)=>.12*(G(a,y,.46,.375,.42,.085)+G(a,y,-.46,.375,.42,.085))-.05*G(a,y,0,.37,.1,.09)-.035*G(a,y,0,.26,.7,.03)+.02*(G(a,y,.2,.14,.16,.05)+G(a,y,-.2,.14,.16,.05))+.05*(G(a,y,2.4,.36,.5,.12)+G(a,y,-2.4,.36,.5,.12))+.012*sin(a*6+y*34)*smooth(.3,.05,y+0||0),
      top:tee,trim:teeTrim,pants:jeans,
      pelvis:[[-.19,.001,.001],[-.18,.11,.1],[-.12,.198,.156],[-.04,.21,.162],[.03,.2,.152],[.05,.001,.001]],
      neck:[[.5,.125,.115,-.012],[.56,.112,.108,-.006],[.62,.112,.108,.002],[.68,.107,.104,.008],[.75,.09,.092,.012]],collar:[.568,.118,-.002],headY:.608,headS:.15,
      arm:[[.05,.001,.001],[.04,.05,.055],[.01,.09,.1],[-.06,.102,.112],[-.13,.092,.1,.012],[-.2,.084,.092,.01],[-.26,.066,.07],[-.31,.07,.072],[-.37,.068,.07],[-.45,.05,.052],[-.52,.037,.04],[-.548,.034,.038],[-.552,.02,.02]],
      sleeveRings:[[.052,.001,.001],[.046,.05,.058],[.015,.092,.104],[-.05,.114,.124],[-.12,.118,.124],[-.185,.113,.12],[-.19,.108,.115],[-.185,.09,.1]],
      leg:[[.0,.001,.001],[-.02,.1,.115],[-.1,.132,.146],[-.22,.126,.138],[-.36,.1,.108],[-.45,.092,.1],[-.58,.096,.106,-.01],[-.72,.086,.095,-.006],[-.82,.084,.094],[-.862,.086,.097],[-.866,.06,.07]],
      shX:.298,shY:.468,legX:.112,armOut:.3,shoe:0x2f9e4a,sole:0xf0eee6});
    const sw=ITEMS.sandwich(),jar=ITEMS.stew();sw.position.set(.045,-.1,.02);sw.rotation.set(0,0,PI/2-.2);h.J.aR.h.add(sw);jar.position.set(-.03,-.1,.05);jar.rotation.set(1.35,0,0);jar.scale.setScalar(.9);h.J.aL.h.add(jar);
    h.show=pl=>{sw.visible=!(pl.act=='throw'&&pl.fired)&&pl.act!='kill';jar.visible=pl.act=='shield'};
    return h}
});
}
