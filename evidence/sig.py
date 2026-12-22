import numpy as np, scipy.io as sio
from scipy.signal import decimate, butter, sosfiltfilt
C=299792458.0; LAM=C/24.17e9
def ellipse(i,q):
    # algebraic conic fit, then map ellipse to unit circle
    mi,mq,s=i.mean(),q.mean(),max(i.std(),q.std())
    x,y=(i-mi)/s,(q-mq)/s
    D1=np.c_[x*x,x*y,y*y];D2=np.c_[x,y,np.ones_like(x)]
    S1,S2,S3=D1.T@D1,D1.T@D2,D2.T@D2
    T=-np.linalg.solve(S3,S2.T);M=S1+S2@T
    M=np.array([M[2]/2,-M[1],M[0]/2])
    w,v=np.linalg.eig(M);v=np.real(v)
    c=4*v[0]*v[2]-v[1]**2
    a1=v[:,np.argmax(c)];a,b,c_,d,e,f=np.r_[a1,T@a1]
    A=np.array([[a,b/2],[b/2,c_]]);ctr=np.linalg.solve(-2*A,[d,e])
    k=ctr@A@ctr-f
    A=A/k
    L=np.linalg.cholesky(A if np.trace(A)>0 else -A).T
    z=np.c_[x-ctr[0],y-ctr[1]]@L.T
    return z[:,0],z[:,1]
def load(p):
    m=sio.loadmat(p,variable_names=['radar_i','radar_q','fs_radar','tfm_intervention','fs_intervention','tfm_z0','fs_z0'])
    fs=float(m['fs_radar'].squeeze())
    d=int(round(fs/20))
    def dn(x):
        x=np.asarray(x,float).ravel()
        k=len(x)//d*d
        return x[:k].reshape(-1,d).mean(1)
    i,q=dn(m['radar_i']),dn(m['radar_q'])
    return dict(i=i,q=q,fs=fs/d,raw=m)
def disp(i,q):
    try:a,b=ellipse(i,q)
    except Exception:a,b=i-i.mean(),q-q.mean()
    return np.unwrap(np.arctan2(b,a))*LAM/(4*np.pi)*1000
