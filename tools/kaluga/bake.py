from asm import *;import xatlas,fast_simplification as fs,numba as nb,base64,json;from scipy.spatial import cKDTree;from PIL import Image
SZ=2048;TG=dict(head=5600,tor=8600,U=1300,F=1300,D=2900,legs=5200,skirt=1900,belts=6400,feet=1700,cF=900,cB=800);US=dict(head=2.1,D=1.25,tor=1.1,legs=.8,cF=.9,cB=.8,skirt=.85,feet=.7)
t=time.time();M,C=pickle.load(open('hi.pkl','rb'));L={};at=xatlas.Atlas()
for k,m in M.items():
    o=C[k][1];f=m.faces[(o[m.faces]>.035).any(1)];q=trimesh.Trimesh(m.vertices,f,process=False);q.remove_unreferenced_vertices();c=q.split(only_watertight=False);c=[x for x in c if len(x.faces)>70];q=trimesh.util.concatenate(c)
    v,f=fs.simplify(q.vertices.astype(np.float32),q.faces.astype(np.int32),target_count=TG[k],agg=3);q=trimesh.Trimesh(v,f,process=False);q.update_faces(q.nondegenerate_faces());q.remove_unreferenced_vertices();L[k]=q
    at.add_mesh((q.vertices*US.get(k,1)).astype(np.float32),q.faces.astype(np.uint32),q.vertex_normals.astype(np.float32));print(k,len(q.faces),end=' ',flush=True)
co=xatlas.ChartOptions();co.max_cost=4.;co.normal_deviation_weight=1.2;po=xatlas.PackOptions();po.resolution=SZ;po.padding=4;po.bilinear=True;at.generate(co,po);print('\natlas',at.width,at.height,at.atlas_count,round(at.utilization,2) if not hasattr(at.utilization,'__len__') else at.utilization,round(time.time()-t,1))
W=max(at.width,at.height)
@nb.njit
def rast(uv,F,P,N,pos,nor,own,k,S):
    for f in F:
        a=uv[f[0]]*S;b=uv[f[1]]*S;c=uv[f[2]]*S;d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
        if abs(d)<1e-9:continue
        for y in range(max(0,int(min(a[1],b[1],c[1])-1)),min(S,int(max(a[1],b[1],c[1])+2))):
            for x in range(max(0,int(min(a[0],b[0],c[0])-1)),min(S,int(max(a[0],b[0],c[0])+2))):
                px=x+.5;py=y+.5;u=((b[1]-c[1])*(px-c[0])+(c[0]-b[0])*(py-c[1]))/d;v=((c[1]-a[1])*(px-c[0])+(a[0]-c[0])*(py-c[1]))/d;w=1-u-v
                if u>=-.02 and v>=-.02 and w>=-.02:
                    for i in range(3):pos[y,x,i]=u*P[f[0],i]+v*P[f[1],i]+w*P[f[2],i];nor[y,x,i]=u*N[f[0],i]+v*N[f[1],i]+w*N[f[2],i]
                    own[y,x]=k
pos=np.zeros((SZ,SZ,3),np.float32);nor=pos.copy();own=np.full((SZ,SZ),-1,np.int32);O={};ks=list(L)
for i,k in enumerate(ks):
    vm,ix,uv=at[i];q=L[k];P=q.vertices[vm].astype(np.float32);hi=M[k];kd=cKDTree(hi.vertices);d,j=kd.query(P,k=6,workers=4);N=hi.vertex_normals[j].mean(1);N/=np.linalg.norm(N,axis=1)[:,None]+1e-9;uv=uv.astype(np.float32);uv=uv*(np.array([at.width,at.height])/W if at.width!=at.height else 1);O[k]=(P,N.astype(np.float32),uv,ix.astype(np.int32),kd);rast(uv,ix.astype(np.int64),P,N.astype(np.float32),pos,nor,own,i,SZ)
img=np.zeros((SZ,SZ,3),np.float32)
def paint(i):
    k=ks[i];w=np.where(own==i);p=pos[w];kd=O[k][4];hi=M[k];d,j=kd.query(p,k=4,workers=1);g=1/(d+1e-4);g/=g.sum(1)[:,None];hv=hi.vertices[j];hn=hi.vertex_normals[j];n=(hn*g[...,None]).sum(1);n/=np.linalg.norm(n,axis=1)[:,None]+1e-9;h=((p[:,None]-hv)*hn).sum(-1);p2=(p-n*np.clip((h*g).sum(1),-.03,.03)[:,None]).astype(np.float32)
    c,_=PARTS[k].color(p2,n.astype(np.float32));c=shade(c,(C[k][1][j]*g).sum(1),(C[k][2][j]*g).sum(1),.5 if k=='head' else 1);return w,np.clip(c,0,1)
import multiprocessing as mp
if __name__=='__main__':
    with mp.get_context('fork').Pool(4) as Pq:
        for w,c in Pq.imap_unordered(paint,sorted(range(len(ks)),key=lambda i:-(own==i).sum()),chunksize=1):img[w]=c
    from scipy.ndimage import distance_transform_edt as edt
    _,ij=edt(own<0,return_indices=True);im=img[ij[0],ij[1]];Image.fromarray((im*255+.5).astype(np.uint8)).save('kaluga.webp',quality=84,method=6);Image.fromarray((im*255).astype(np.uint8)).resize((1024,1024)).save('atlas.jpg')
    out={};tt=0
    for k,(P,N,uv,ix,_) in O.items():
        if k=='D':P=P@TILT.T.astype(np.float32);N=N@TILT.T.astype(np.float32)
        lo=P.min(0);hi=P.max(0);b=np.zeros(len(P),np.dtype([('p','<u2',3),('n','i1',3),('z','i1'),('u','<u2',2)]));b['p']=np.round((P-lo)/(hi-lo)*65535);b['n']=np.round(N*127);b['u']=np.round(np.clip(uv,0,1)*65535)
        out[k]=dict(n=len(P),i=ix.size,lo=[round(float(x),5) for x in lo],hi=[round(float(x),5) for x in hi],d=base64.b64encode(b.tobytes()+ix.astype('<u2').tobytes()).decode());tt+=len(ix)*(2 if k in 'UFD' else 1)
    open('kalmesh.js','w').write('/* Бос «Університету» Калуга: виліплений кодом, тут — готові сітки деталей (положення, нормаль, розгортка). Малюнок — img/kaluga.webp */\nconst KALM='+json.dumps(out,separators=(',',':'))+';\n')
    import os;print('tris',tt,os.path.getsize('kalmesh.js')//1024,'KB tex',os.path.getsize('kaluga.webp')//1024,'KB',round(time.time()-t,1))
