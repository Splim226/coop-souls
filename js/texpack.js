/* ===== СТИСНЕННЯ ТЕКСТУР =====
   Намальовані й завантажені картинки перетворюються на формат, який відеокарта читає стиснутим (BC1 — у 8 разів менше пам'яті, BC3 з прозорістю — у 4).
   Рахує фоновий потік, гра не чекає: готова текстура просто підмінює звичайну. Якщо відеокарта чи браузер цього не вміє — лишається звичайна. */
function bcWorker(){
  const L2=new Float32Array(256),S2=new Uint8Array(4097);for(let i=0;i<256;i++){const c=i/255;L2[i]=c<=.04045?c/12.92:((c+.055)/1.055)**2.4}for(let i=0;i<=4096;i++){const c=i/4096;S2[i]=Math.round(255*(c<=.0031308?c*12.92:1.055*c**(1/2.4)-.055))}
  // однотонні блоки: найкраща пара кінців для кожного значення (колір 2/3·a+1/3·b)
  const ex=(v,n)=>n==5?v<<3|v>>2:v<<2|v>>4,best=n=>{const T=new Uint8Array(512),N=1<<n;for(let v=0;v<256;v++){let e=1e9;for(let a=0;a<N;a++)for(let b=0;b<N;b++){const A=ex(a,n),B=ex(b,n);if(Math.abs(A-v)>40)continue;const d=Math.abs((2*A+B)/3-v)+Math.abs(A-B)*.03;if(d<e){e=d;T[v*2]=a;T[v*2+1]=b}}}return T},O5=best(5),O6=best(6);
  const P=new Float32Array(48),W=new Float32Array(16),pal=new Float32Array(12),idx=new Uint8Array(16),bi=new Uint8Array(16);
  const q5=v=>v<=0?0:v>=255?31:v*31/255+.5|0,q6=v=>v<=0?0:v>=255?63:v*63/255+.5|0;
  let c0=0,c1=0;const fit=(a,b,c,d,e,f)=>{c0=q5(a)<<11|q6(b)<<5|q5(c);c1=q5(d)<<11|q6(e)<<5|q5(f)};
  const score=()=>{for(let k=0;k<2;k++){const c=k?c1:c0;pal[k*3]=ex(c>>11,5);pal[k*3+1]=ex(c>>5&63,6);pal[k*3+2]=ex(c&31,5)}for(let j=0;j<3;j++){pal[6+j]=(2*pal[j]+pal[3+j])/3;pal[9+j]=(pal[j]+2*pal[3+j])/3}
    const dx=pal[3]-pal[0],dy=pal[4]-pal[1],dz=pal[5]-pal[2],l=dx*dx+dy*dy+dz*dz;let err=0;for(let i=0;i<16;i++){const r=P[i*3],g=P[i*3+1],b=P[i*3+2];let t=l?((r-pal[0])*dx+(g-pal[1])*dy+(b-pal[2])*dz)/l*3+.5|0:0;t=t<0?0:t>3?3:t;const k=t==0?0:t==3?1:t+1;idx[i]=k;const a=r-pal[k*3],c=g-pal[k*3+1],d=b-pal[k*3+2];err+=W[i]*(a*a+c*c+d*d)}return err};
  function color(o,p){ // P,W → 8 байтів
    let mr=0,mg=0,mb=0,w=0,n0=255,n1=0,g0=255,g1=0,b0=255,b1=0;for(let i=0;i<16;i++){const k=W[i];if(!k)continue;const r=P[i*3],g=P[i*3+1],b=P[i*3+2];mr+=r;mg+=g;mb+=b;w++;if(r<n0)n0=r;if(r>n1)n1=r;if(g<g0)g0=g;if(g>g1)g1=g;if(b<b0)b0=b;if(b>b1)b1=b}
    if(!w){o.fill(0,p,p+8);return}mr/=w;mg/=w;mb/=w;let B0,B1;
    if(n1-n0<3&&g1-g0<3&&b1-b0<3){const r=Math.round(mr),g=Math.round(mg),b=Math.round(mb);c0=O5[r*2]<<11|O6[g*2]<<5|O5[b*2];c1=O5[r*2+1]<<11|O6[g*2+1]<<5|O5[b*2+1];B0=c0;B1=c1;bi.fill(2)}
    else{let a=0,b=0,c=0,d=0,e=0,f=0;for(let i=0;i<16;i++)if(W[i]){const x=P[i*3]-mr,y=P[i*3+1]-mg,z=P[i*3+2]-mb;a+=x*x;b+=x*y;c+=x*z;d+=y*y;e+=y*z;f+=z*z}
      let x=n1-n0,y=g1-g0,z=b1-b0;if(b<0&&d>a)x=-x;else if(b<0)y=-y;if((d>a?e:c)<0)z=-z;for(let k=0;k<4;k++){const X=a*x+b*y+c*z,Y=b*x+d*y+e*z,Z=c*x+e*y+f*z,m=Math.max(Math.abs(X),Math.abs(Y),Math.abs(Z))||1;x=X/m;y=Y/m;z=Z/m}
      const l=x*x+y*y+z*z||1;let lo=1e9,hi=-1e9;for(let i=0;i<16;i++)if(W[i]){const t=((P[i*3]-mr)*x+(P[i*3+1]-mg)*y+(P[i*3+2]-mb)*z)/l;if(t<lo)lo=t;if(t>hi)hi=t}const s=(hi-lo)/32;lo+=s;hi-=s;
      fit(mr+x*hi,mg+y*hi,mb+z*hi,mr+x*lo,mg+y*lo,mb+z*lo);let E=score();B0=c0;B1=c1;bi.set(idx);
      for(let k=0;k<2&&E>0;k++){let aa=0,ab=0,bb=0,r0=0,r1=0,r2=0,s0=0,s1=0,s2=0;for(let i=0;i<16;i++)if(W[i]){const u=idx[i]==0?1:idx[i]==1?0:idx[i]==2?2/3:1/3,v=1-u,r=P[i*3],g=P[i*3+1],h=P[i*3+2];aa+=u*u;ab+=u*v;bb+=v*v;r0+=u*r;r1+=u*g;r2+=u*h;s0+=v*r;s1+=v*g;s2+=v*h}const D=aa*bb-ab*ab;if(D<1e-4)break;
        fit((r0*bb-s0*ab)/D,(r1*bb-s1*ab)/D,(r2*bb-s2*ab)/D,(s0*aa-r0*ab)/D,(s1*aa-r1*ab)/D,(s2*aa-r2*ab)/D);const e2=score();if(e2<E){E=e2;B0=c0;B1=c1;bi.set(idx)}else break}}
    if(B0<B1){const t=B0;B0=B1;B1=t;for(let i=0;i<16;i++)bi[i]^=1}else if(B0==B1)bi.fill(0);
    o[p]=B0&255;o[p+1]=B0>>8;o[p+2]=B1&255;o[p+3]=B1>>8;for(let y=0;y<4;y++)o[p+4+y]=bi[y*4]|bi[y*4+1]<<2|bi[y*4+2]<<4|bi[y*4+3]<<6}
  function encode(D,w,h,al){const bw=Math.max(1,w>>2),bh=Math.max(1,h>>2),sz=al?16:8,o=new Uint8Array(bw*bh*sz);let p=0;for(let by=0;by<bh;by++)for(let bx=0;bx<bw;bx++,p+=sz){let a0=255,a1=0;
      for(let y=0;y<4;y++)for(let x=0;x<4;x++){const i=y*4+x,s=(Math.min(h-1,by*4+y)*w+Math.min(w-1,bx*4+x))*4;P[i*3]=D[s];P[i*3+1]=D[s+1];P[i*3+2]=D[s+2];const a=D[s+3];W[i]=al&&a<8?0:1;if(a<a0)a0=a;if(a>a1)a1=a}
      if(al){o[p]=a1;o[p+1]=a0;if(a1>a0){let bits=0,nb=0,q=p+2;for(let y=0;y<4;y++)for(let x=0;x<4;x++){const t=Math.round((a1-D[(Math.min(h-1,by*4+y)*w+Math.min(w-1,bx*4+x))*4+3])/(a1-a0)*7),k=t==0?0:t==7?1:t+1;bits|=k<<nb;nb+=3;while(nb>=8){o[q++]=bits&255;bits>>=8;nb-=8}}}}
      color(o,al?p+8:p)}return o}
  function half(D,w,h,al){const W2=Math.max(1,w>>1),H2=Math.max(1,h>>1),o=new Uint8ClampedArray(W2*H2*4),dx=w>1?4:0,dy=h>1?w*4:0;for(let y=0;y<H2;y++)for(let x=0;x<W2;x++){const a=((h>1?y*2:0)*w+(w>1?x*2:0))*4,b=a+dx,c=a+dy,d=c+dx,q=(y*W2+x)*4;let A=1,B=1,C=1,E=1,S=4;if(al){A=D[a+3];B=D[b+3];C=D[c+3];E=D[d+3];S=A+B+C+E;o[q+3]=S/4;if(!S)continue}else o[q+3]=255;for(let k=0;k<3;k++)o[q+k]=S2[(L2[D[a+k]]*A+L2[D[b+k]]*B+L2[D[c+k]]*C+L2[D[d+k]]*E)/S*4096+.5|0]}return o}
  function pack(D,w,h){let al=false;for(let i=3;i<D.length;i+=4)if(D[i]<250){al=true;break}const M=[];for(;;){M.push({data:encode(D,w,h,al),width:w,height:h});if(w==1&&h==1)break;D=half(D,w,h,al);w=Math.max(1,w>>1);h=Math.max(1,h>>1)}return {al,M}}
  self.bcPack=pack;
  self.onmessage=async e=>{const {id,src,o,w,h}=e.data;try{const bmp=e.data.bmp||await createImageBitmap(await (await fetch(src)).blob(),o),c=new OffscreenCanvas(w,h),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(bmp,0,0,w,h);bmp.close();const r=pack(g.getImageData(0,0,w,h).data,w,h);self.postMessage({id,...r},r.M.map(m=>m.data.buffer))}catch(x){self.postMessage({id,err:String(x)})}}}

const texPack={on:false,n:0,saved:0,left:0,done:[]};
(()=>{const X=R.extensions;if(!X.has('WEBGL_compressed_texture_s3tc')||!X.has('WEBGL_compressed_texture_s3tc_srgb')||typeof OffscreenCanvas=='undefined'||typeof Worker=='undefined'||typeof createImageBitmap=='undefined')return;
  let ws=[];const wait=new Map(),pot=v=>2**Math.ceil(Math.log2(v)-.01);let id=0;
  const stop=()=>{for(const w of ws)w.terminate();ws=[];texPack.on=false;wait.clear();texQ.length=0;texPack.left=0};
  try{const u=URL.createObjectURL(new Blob(['('+bcWorker+')()'],{type:'text/javascript'}));for(let i=0;i<((navigator.hardwareConcurrency||2)>4?2:1);i++){const w=new Worker(u);w.busy=0;w.onerror=e=>{e.preventDefault?.();stop()};w.onmessage=e=>{w.busy=0;const t=wait.get(e.data.id);wait.delete(e.data.id);if(t&&!e.data.err)texPack.done.push([t,e.data])};ws.push(w)}texPack.on=true}catch{return stop()}
  const send=async(w,t)=>{const im=t.image,W=pot(im.width),H=pot(im.height),k=++id;w.busy=1;wait.set(k,t);const o={imageOrientation:t.flipY?'flipY':'none',premultiplyAlpha:'none',colorSpaceConversion:'none'};if(im.src){w.postMessage({id:k,src:im.src,o,w:W,h:H});return} // файли розпаковує сам потік
    try{const bmp=await createImageBitmap(im,o);w.postMessage({id:k,bmp,w:W,h:H},[bmp])}catch{w.busy=0;wait.delete(k)}};
  // підміна: той самий об'єкт текстури, тому матеріали чіпати не треба
  const swap=(t,d)=>{const im=t.image,was=im.width*im.height*4*(t.generateMipmaps?4/3:1);t.dispose();t.isCompressedTexture=true;t.image={width:d.M[0].width,height:d.M[0].height};t.mipmaps=d.M;t.format=d.al?T.RGBA_S3TC_DXT5_Format:T.RGB_S3TC_DXT1_Format;t.generateMipmaps=false;t.flipY=false;t.needsUpdate=true;if(im.getContext)im.width=im.height=1;texPack.n++;texPack.saved+=was-d.M.reduce((a,m)=>a+m.data.length,0)};
  texPack.tick=()=>{const q=texPack.done.shift();if(q)swap(...q);if(!texPack.on)return;
    for(const w of ws)if(!w.busy){let j=-1,m=0;for(let i=texQ.length;i--;){const im=texQ[i].image;if(!im||!im.width||im.complete===false)continue;const a=im.width*im.height;if(a<33000||texQ[i].raw){texQ.splice(i,1);j--;continue}if(a>m){m=a;j=i}}if(m)send(w,texQ.splice(j,1)[0])}
    texPack.left=texQ.length+wait.size+texPack.done.length}})();
