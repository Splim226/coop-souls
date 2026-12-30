// КОЛЯДОС — танк (за фото): великий і накачаний, чорна футболка, сині джинси, зелені кросівки
{
const tee=mat(0x1b1b1e,{roughness:.93}),teeTrim=mat(0x131316,{roughness:.9});
const jeansTex=canvasTex(256,512,(g,w,h)=>{g.fillStyle='#2f558f';g.fillRect(0,0,w,h);const q=g.createLinearGradient(0,0,w,0);[[0,'#0000'],[.42,'#a9c4ea22'],[.5,'#c3d8f455'],[.58,'#a9c4ea22'],[1,'#0000']].forEach(([a,c])=>q.addColorStop(a,c));g.fillStyle=q;g.fillRect(0,0,w,h);for(let y=0;y<h;y+=3){g.fillStyle='rgba(15,30,65,.13)';g.fillRect(0,y,w,1)}for(let x=0;x<w;x+=4){g.fillStyle='rgba(220,232,250,.05)';g.fillRect(x,0,1,h)}g.strokeStyle='#c98f3e';g.lineWidth=2;g.setLineDash([5,4]);for(const x of [61,67,189,195]){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}grain(g,w,h,2500,.05)});
const jeans=new T.MeshStandardMaterial({map:jeansTex,roughness:.92});
const K={w:.76,jaw:.0,cheek:0,dbl:0,sq:.17,long:.3,bone:.05,hollow:.06,ridge:1.3,nw:1.15,np:.72,lw:1.08,cleft:.8,blush:.35,lid:-.1,lid2:.24,browW:.033,
  brows:[[.09,.232],[.21,.262],[.36,.285],[.52,.24]],skin:0xd9a68a,lip:0xc27f72,hair:0x4a3626,eye:'#6a6656',stubble:.6};
addChar({
  id:'koliados', name:'Колядос', role:'dmg',
  hp:150, walk:3.4, run:5.2, scale:1.1,
  attack:{name:'Сендвіч',about:'кидок здалеку',icon:'sandwich',style:'throw',item:'sandwich',dmg:15,cd:.7,speed:20,size:1.7},
  q:{name:'Голі руки',about:'атака стає ударами кулаків по всіх ворогах перед тобою',icon:'fist',type:'fists',time:8,dmg:30,rate:.45,reach:2.4,arc:1.05,cd:40},
  e:{name:'Тушонка',about:'броня собі й усім союзникам; тримається, доки її не проб’ють',icon:'jar',type:'shield',shield:50,time:0,cd:0},
  hands:{skin:K.skin,bare:true},
  body(){
    const hair=messyHair(K,{cap:0x453223,colors:[0x6b4f38,0x5a412d,0x7a5c42,0x4a3626],front:[.42,.68],side:[.22,.42],back:[-.2,.15],lift:.66});
    // навушники, як на фото
    const blk=mat(0x17181b,{roughness:.42}),pad=mat(0x0f1012,{roughness:.85}),band=mesh(new T.TorusGeometry(.95,.05,10,44,PI),blk,0,.0,-.04,hair);band.scale.set(1,1.24,1.9);
    for(const s of [-1,1]){const c=mesh(new T.SphereGeometry(1,28,18),blk,s*1.0,-.1,-.02,hair);c.scale.set(.13,.36,.3);const p=mesh(new T.TorusGeometry(.23,.085,12,28),pad,s*.87,-.1,-.02,hair);p.rotation.y=PI/2;p.scale.set(1,1.25,1);const a=mesh(new T.BoxGeometry(.07,.34,.15),blk,s*.985,.27,-.03,hair);a.rotation.z=s*.1}
    const G=(a,y,a0,y0,sa,sy)=>exp(-(((a-a0)/sa)**2)-(((y-y0)/sy)**2));
    const h=human({k:K,hair,shortSleeve:true,
      torso:[[-.135,.001,.001],[-.135,.247,.186],[-.1,.25,.19],[0,.232,.176],[.09,.213,.161],[.18,.232,.166],[.27,.268,.184,.004],[.35,.298,.2,.008],[.42,.312,.198,.004],[.48,.3,.172,-.004],[.522,.232,.142,-.012],[.548,.168,.126,-.006],[.556,.15,.118,-.002]],
      // груди, прес і складки футболки
      fold:(t,a,y)=>.12*(G(a,y,.46,.375,.42,.085)+G(a,y,-.46,.375,.42,.085))-.05*G(a,y,0,.37,.1,.09)-.035*G(a,y,0,.26,.7,.03)+.02*(G(a,y,.2,.14,.16,.05)+G(a,y,-.2,.14,.16,.05))+.05*(G(a,y,2.4,.36,.5,.12)+G(a,y,-2.4,.36,.5,.12))+.012*sin(a*6+y*34)*smooth(.3,.05,y+0||0),
      top:tee,trim:teeTrim,pants:jeans,
      pelvis:[[-.19,.001,.001],[-.18,.11,.1],[-.12,.198,.156],[-.04,.21,.162],[.03,.2,.152],[.05,.001,.001]],
      neck:[[.44,.19,.12,-.01],[.52,.165,.122,-.012],[.55,.14,.117,-.01],[.585,.118,.11,-.004],[.635,.107,.105,.002],[.7,.102,.1,.006],[.765,.085,.09,.01]],collar:[.556,.148,.004,.92],headY:.63,headS:.143,
      arm:[[.05,.001,.001],[.04,.05,.055],[.01,.09,.1],[-.06,.102,.112],[-.13,.092,.1,.012],[-.2,.084,.092,.01],[-.26,.066,.07],[-.31,.07,.072],[-.37,.068,.07],[-.45,.05,.052],[-.52,.037,.04],[-.548,.034,.038],[-.552,.02,.02]],
      sleeveRings:[[.052,.001,.001],[.046,.05,.058],[.015,.092,.104],[-.05,.114,.124],[-.12,.118,.124],[-.185,.113,.12],[-.19,.108,.115],[-.185,.09,.1]],
      leg:[[.0,.001,.001],[-.02,.1,.115],[-.1,.132,.146],[-.22,.126,.138],[-.36,.1,.108],[-.45,.092,.1],[-.58,.096,.106,-.01],[-.72,.086,.095,-.006],[-.82,.084,.094],[-.862,.086,.097],[-.866,.06,.07]],
      shX:.298,shY:.468,legX:.112,armOut:.3,shoe:0x2f9e4a,sole:0xf0eee6});
    const sw=ITEMS.sandwich(),jar=ITEMS.stew();sw.position.set(.045,-.1,.02);sw.rotation.set(0,0,PI/2-.2);h.J.aR.h.add(sw);jar.position.set(-.03,-.1,.05);jar.rotation.set(1.35,0,0);jar.scale.setScalar(.9);h.J.aL.h.add(jar);
    h.show=pl=>{sw.visible=!(pl.act=='throw'&&pl.fired)&&!(pl.fist>0)&&pl.act!='punch';jar.visible=pl.act=='shield'};
    return h}
});
}
