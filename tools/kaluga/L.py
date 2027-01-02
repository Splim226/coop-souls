import numpy as np, trimesh, concurrent.futures as cf
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter
A=lambda *a:np.array(a,np.float32)
def hx(c): c=c.lstrip('#'); return (np.array([int(c[i:i+2],16) for i in (0,2,4)],np.float32)/255)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def L2(v): return np.sqrt((v*v).sum(-1))
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def rot(x=0,y=0,z=0):
    c,s=np.cos,np.sin;X=np.array([[1,0,0],[0,c(x),-s(x)],[0,s(x),c(x)]]);Y=np.array([[c(y),0,s(y)],[0,1,0],[-s(y),0,c(y)]]);Z=np.array([[c(z),-s(z),0],[s(z),c(z),0],[0,0,1]]);return (Z@Y@X).astype(np.float32)
def mir(p): q=p.copy(); q[...,0]=abs(q[...,0]); return q
def ell(p,c,r): q=(p-A(*c)); r=A(*r); k0=L2(q/r); k1=L2(q/(r*r)); return k0*(k0-1)/np.maximum(k1,1e-6)
def sph(p,c,r): return L2(p-A(*c))-r
def cap(p,a,b,ra,rb=None):
    a=A(*a);b=A(*b);rb=ra if rb is None else rb;d=b-a;t=np.clip(((p-a)@d)/(d@d+1e-12),0,1);return L2(p-a-t[...,None]*d)-(ra+(rb-ra)*t)
def cyl(p,a,b,r,rd=.003,rb=None):
    a=A(*a);b=A(*b);d=b-a;l=np.sqrt(d@d);d=d/l;h=(p-a)@d;q=L2(p-a-h[...,None]*d);R=r if rb is None else r+(rb-r)*np.clip(h/l,0,1);x=q-R+rd;y=abs(h-l/2)-l/2+rd;return np.minimum(np.maximum(x,y),0)+np.hypot(np.maximum(x,0),np.maximum(y,0))-rd
def box(p,c,h,R=None,rd=.004):
    q=p-A(*c)
    if R is not None:q=q@R
    q=abs(q)-A(*h)+rd;return L2(np.maximum(q,0))+np.minimum(q.max(-1),0)-rd
def poly(x,y,V):
    V=np.array(V,np.float32);n=len(V);d=np.full(x.shape,1e9,np.float32);s=np.ones(x.shape,np.float32)
    for i in range(n):
        a=V[i];b=V[i-1];ex,ey=b-a;wx=x-a[0];wy=y-a[1];t=np.clip((wx*ex+wy*ey)/(ex*ex+ey*ey+1e-12),0,1);d=np.minimum(d,(wx-ex*t)**2+(wy-ey*t)**2)
        c1=y>=a[1];c2=y<b[1];c3=ex*wy>ey*wx;f=(c1&c2&c3)|(~c1&~c2&~c3);s=np.where(f,-s,s)
    return s*np.sqrt(d)
def pline(p,Q):
    d=None
    for a,b in zip(Q[:-1],Q[1:]): e=cap(p,a,b,0);d=e if d is None else np.minimum(d,e)
    return d
# гладкий шум
_r=np.random.RandomState(226);_N=_r.rand(64,64,64).astype(np.float32)
def noise(p):
    i=np.floor(p).astype(int);f=p-i;f=f*f*(3-2*f);i&=63;j=(i+1)&63;X,Y,Z=i[...,0],i[...,1],i[...,2];x,y,z=j[...,0],j[...,1],j[...,2];a,b,c=f[...,0],f[...,1],f[...,2]
    return ((_N[X,Y,Z]*(1-a)+_N[x,Y,Z]*a)*(1-b)+(_N[X,y,Z]*(1-a)+_N[x,y,Z]*a)*b)*(1-c)+((_N[X,Y,z]*(1-a)+_N[x,Y,z]*a)*(1-b)+(_N[X,y,z]*(1-a)+_N[x,y,z]*a)*b)*c
def fbm(p,o=4): return sum(noise(p*2**i+i*17.3)*.5**i for i in range(o))/sum(.5**i for i in range(o))
class Part:
    """список деталей: fn(p)->відстань, межі, колір (fn(p,n)->rgb або hex)"""
    def __init__(s,name): s.n=name;s.c=[]
    def add(s,fn,lo,hi,col,tag=''): s.c.append((fn,np.array(lo,np.float32)-.012,np.array(hi,np.float32)+.012,col,tag));return s
    def mesh(s,h):
        lo=np.min([c[1] for c in s.c],0)-h*2;hi=np.max([c[2] for c in s.c],0)+h*2;N=np.ceil((hi-lo)/h).astype(int)+1;D=np.full(N,.03,np.float32)
        ax=[lo[i]+h*np.arange(N[i],dtype=np.float32) for i in range(3)]
        for fn,a,b,_,_ in s.c:
            i0=np.maximum(0,np.floor((a-lo)/h).astype(int));i1=np.minimum(N,np.ceil((b-lo)/h).astype(int)+1)
            def sl(x0):
                x1=min(x0+12,i1[0]);P=np.stack(np.meshgrid(ax[0][x0:x1],ax[1][i0[1]:i1[1]],ax[2][i0[2]:i1[2]],indexing='ij'),-1);S=(slice(x0,x1),slice(i0[1],i1[1]),slice(i0[2],i1[2]));D[S]=np.minimum(D[S],fn(P.reshape(-1,3)).reshape(P.shape[:3]))
            with cf.ThreadPoolExecutor(4) as e: list(e.map(sl,range(i0[0],i1[0],12)))
        v,f,_,_=marching_cubes(D,0,spacing=(h,h,h));m=trimesh.Trimesh(v+lo,f[:,::-1],process=False)
        if m.volume<0:m.invert()
        q=m.split(only_watertight=False) if 0 else None
        return m
    def ids(s,p):
        d=np.full(len(p),1e9,np.float32);k=np.zeros(len(p),int)
        for i,(fn,a,b,_,_) in enumerate(s.c):
            w=np.where(((p>=a-.01)&(p<=b+.01)).all(1))[0]
            if len(w): e=fn(p[w]);g=e<d[w];d[w[g]]=e[g];k[w[g]]=i
        return k
    def color(s,p,n):
        k=s.ids(p);o=np.zeros((len(p),3),np.float32)
        for i in np.unique(k):
            w=k==i;c=s.c[i][3];o[w]=c(p[w],n[w]) if callable(c) else hx(c)
        return o,k
def curv(m,it=2):
    """опуклість: >0 — ребро, <0 — западина"""
    import scipy.sparse as sp
    e=m.edges_unique;N=len(m.vertices);W=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(N,N)).tocsr();dg=np.maximum(1,np.asarray(W.sum(1)).ravel());V=m.vertices;n=m.vertex_normals
    S=V
    for _ in range(it*2): S=(W@S)/dg[:,None]
    c=((V-S)*n).sum(1)/m.edges_unique_length.mean()
    for _ in range(2): c=.4*c+.6*(W@c)/dg
    return c
def ao(m,occ,n=48,dist=.35):
    V=m.vertices;Nn=m.vertex_normals;r=np.random.RandomState(1);t=np.ones(len(V));I=trimesh.ray.ray_pyembree.RayMeshIntersector(occ);hit=np.zeros(len(V))
    for i in range(n):
        d=r.normal(size=(len(V),3));d/=np.linalg.norm(d,axis=1)[:,None];d=d+Nn;d/=np.linalg.norm(d,axis=1)[:,None]+1e-9
        _,ri,loc=None,None,None
        tri=I.intersects_first(V+Nn*.0025,d);w=tri>=0
        q=occ.triangles_center[tri[w]];dd=np.linalg.norm(q-V[w],axis=1);hit[w]+=np.clip(1-dd/dist,0,1)
    return 1-hit/n
def render(m,col,yaw=0,pitch=0,c=(0,1.12,0),h=2.5,size=700,light=(-.35,.8,.75),amb=.5):
    R=rot(0,yaw,0)@rot(0,0,0);R=rot(pitch,0,0)@rot(0,-yaw,0);V=(m.vertices-np.array(c))@R.T;t=trimesh.Trimesh(V,m.faces,process=False);I=trimesh.ray.ray_pyembree.RayMeshIntersector(t)
    g=(np.arange(size)+.5)/size-.5;X,Y=np.meshgrid(g*h,-g*h);O=np.stack([X.ravel(),Y.ravel(),np.full(size*size,5.)],1);D=np.tile([0,0,-1.],(size*size,1));tri=I.intersects_first(O,D);w=np.where(tri>=0)[0];F=t.faces[tri[w]];T=t.vertices[F]
    a,b,cc=T[:,0,:2],T[:,1,:2],T[:,2,:2];p=O[w,:2];den=(b[:,1]-cc[:,1])*(a[:,0]-cc[:,0])+(cc[:,0]-b[:,0])*(a[:,1]-cc[:,1]);den=np.where(abs(den)<1e-14,1e-14,den);u=((b[:,1]-cc[:,1])*(p[:,0]-cc[:,0])+(cc[:,0]-b[:,0])*(p[:,1]-cc[:,1]))/den;v=((cc[:,1]-a[:,1])*(p[:,0]-cc[:,0])+(a[:,0]-cc[:,0])*(p[:,1]-cc[:,1]))/den;B=np.clip(np.stack([u,v,1-u-v],1),0,1)
    N=(m.vertex_normals@R.T)[F];N=(N*B[...,None]).sum(1);N/=np.linalg.norm(N,axis=1)[:,None]+1e-9;C=(col[F]*B[...,None]).sum(1);l=np.array(light);l/=np.linalg.norm(l);s=np.clip(N@l,0,1);H=l+[0,0,1];H/=np.linalg.norm(H);sp=np.clip(N@H,0,1)**40
    im=np.ones((size*size,3));im[w]=np.clip(C*(amb+.62*s)[:,None]+.06*sp[:,None],0,1);return (im.reshape(size,size,3)*255).astype(np.uint8)
