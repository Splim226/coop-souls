/* ============ ТЕСТОВА ПЛОЩА ============
   Рівна підлога з сіткою (клітинка = 1 метр) і низькі борти. Розмір поля для ходьби: CFG.field у js/config.js */
const arenaG=new T.Group();scene.add(arenaG);
{
  const X=CFG.field.x+.7,Z=CFG.field.z+.7,grid=canvasTex(256,256,g=>{g.fillStyle='#8d9299';g.fillRect(0,0,256,256);g.fillStyle='#83888f';g.fillRect(0,0,128,128);g.fillRect(128,128,128,128);g.strokeStyle='#6d7279';g.lineWidth=2;g.strokeRect(0,0,128,128);g.strokeRect(128,128,128,128)},true);
  grid.repeat.set(X,Z);
  const floor=mesh(new T.PlaneGeometry(X*2,Z*2),new T.MeshStandardMaterial({map:grid,roughness:.95}),0,0,0,arenaG);floor.rotation.x=-PI/2;floor.castShadow=false;
  const out=mesh(new T.PlaneGeometry(260,260),mat(0x747a82,{roughness:1}),0,-.03,0,arenaG);out.rotation.x=-PI/2;out.castShadow=false;
  const wall=mat(0xa7acb3);for(const [w,d,x,z] of [[X*2+.4,.2,0,-Z-.1],[X*2+.4,.2,0,Z+.1],[.2,Z*2,-X-.1,0],[.2,Z*2,X+.1,0]])mesh(new T.BoxGeometry(w,1,d),wall,x,.5,z,arenaG);
}
