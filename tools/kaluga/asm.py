from L import *;import sys,body as B,head as H_,time,pickle
LU=.46;LF=.46;SP=np.array([.36,1.567,0.])
n_=lambda v:np.array(v,float)/np.linalg.norm(v)
LOT=[n_((.28,-.95,.15)),n_((.42,-.54,.73)),n_((.63,-.24,.74))]
def q2(a,b):
    v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
def xf(part,s=1):
    """поворот і зсув деталі в позі лотоса (для s=1, інша рука — дзеркало)"""
    if part=='head':return np.eye(3),np.array([0,2.02,0.])
    if part not in 'UFD':return np.eye(3),np.zeros(3)
    d=np.array([0,-1.,0])
    if part=='U':return q2(d,LOT[0]),SP
    e=SP+LOT[0]*LU
    if part=='F':return q2(d,LOT[1]),e
    w=e+LOT[1]*(LF+.0);z=LOT[2];x=n_(np.cross([0,1,0],z));y=np.cross(z,x);return np.stack([x,y,z],1),w
TILT=rot(0,0,.95).astype(float)   # долоня розвернута до глядача
RES=dict(head=.0028,tor=.0042,U=.0036,F=.0036,D=.0032,legs=.0072,skirt=.0056,belts=.0045,feet=.0042,cF=.0056,cB=.0056)
PARTS=dict(head=H_.H,tor=B.T,U=B.U,F=B.F,D=B.D,legs=B.LG,skirt=B.SK,belts=B.BL,feet=B.FT,cF=B.CF,cB=B.CB)
def place(k,V,s=1):
    if k=='D':V=V@TILT.T
    R,t=xf(k);W=V@R.T+t
    if s<0:W=W*[-1,1,1]
    return W
def _run(a): return _J(a)
if __name__=='__main__':
    NA=int(sys.argv[1]) if len(sys.argv)>1 else 28;t=time.time();M={}
    for k,p in PARTS.items():
        m=p.mesh(RES[k])
        if k!='head' or 1:
            c=m.split(only_watertight=False) if k in('tor','legs','skirt','cF','cB','head') else None
            if c is not None and len(c)>1: m=trimesh.util.concatenate([q for q in c if len(q.faces)>60])
        M[k]=m;print(k,len(m.faces),round(time.time()-t,1),flush=True)
    al=[]
    for k,m in M.items():
        for s in((1,-1) if k in 'UFD' else (1,)):
            f=m.faces if s>0 else m.faces[:,::-1];al.append((k,s,trimesh.Trimesh(place(k,m.vertices,s),f,process=False)))
    import multiprocessing as mp
    occ=trimesh.util.concatenate([a[2] for a in al])
    def job(a):
        k,s_,w=a;m=M[k];n=m.vertex_normals;c,_=PARTS[k].color(m.vertices.astype(np.float32),n);return k,(c,ao(w,occ,NA,.3)*.6+.4*ao(w,occ,NA*2//3,.07),curv(m))
    _J=job
    with mp.get_context('fork').Pool(4) as P:C=dict(P.map(_run,sorted([a for a in al if a[1]>0],key=lambda a:-len(a[2].vertices)),chunksize=1))
    pickle.dump((M,C),open('hi.pkl','wb'));print('ao',round(time.time()-t,1))
def shade(c,o,e,soft=1):
    if soft<1:o=.5+.5*o;e=np.maximum(e,-.25)
    return c*(.3+.7*np.clip(o*1.25,0,1)**1.15)[:,None]*(1+np.clip(e*1.25,-.6,.28)*soft)[:,None]
