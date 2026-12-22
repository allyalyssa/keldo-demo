import numpy as np
from scipy.signal import butter,sosfilt,sosfilt_zi
from sig import ellipse,LAM
STEP=0.5
def fit(i,q):
    # returns centre and whitening matrix so new samples can be demodulated with an old fit
    mi,mq=i.mean(),q.mean();s=max(i.std(),q.std())+1e-12
    x,y=(i-mi)/s,(q-mq)/s
    D1=np.c_[x*x,x*y,y*y];D2=np.c_[x,y,np.ones_like(x)]
    try:
        S1,S2,S3=D1.T@D1,D1.T@D2,D2.T@D2
        T=-np.linalg.solve(S3,S2.T);M=S1+S2@T;M=np.array([M[2]/2,-M[1],M[0]/2])
        w,v=np.linalg.eig(M);v=np.real(v);a1=v[:,np.argmax(4*v[0]*v[2]-v[1]**2)]
        a,b,c,d,e,f=np.r_[a1,T@a1];A=np.array([[a,b/2],[b/2,c]]);ctr=np.linalg.solve(-2*A,[d,e])
        A=A/(ctr@A@ctr-f);L=np.linalg.cholesky(A).T
        if np.linalg.cond(L)>6:raise ValueError
        return np.array([mi,mq])+s*ctr,L/s
    except Exception:return None
def demod(i,q,F):
    z=np.c_[i-F[0][0],q-F[0][1]]@F[1].T
    return np.unwrap(np.arctan2(z[:,1],z[:,0]))*LAM/(4*np.pi)*1000
def activity(i,q,fs,T,memory=120):
    # causal: at each step only samples up to that step are used
    sos=butter(2,1.0,fs=fs,output='sos');zi=sosfilt_zi(sos)
    i,_=sosfilt(sos,i,zi=zi*i[0]);q,_=sosfilt(sos,q,zi=zi*q[0])
    n=int(T*fs);st=int(STEP*fs);ts=[];a=[];F=None;tt=np.arange(n)/fs;tt=tt-tt.mean()
    for k in range(n,len(i)+1,st):
        if F is None or (k//st)%4==0:
            j=max(0,k-int(memory*fs));G=fit(i[j:k:2],q[j:k:2]);F=G or F
        ts.append(k/fs)
        if F is None:a.append(np.nan);continue
        x=demod(i[k-n:k],q[k-n:k],F);x=x-x.mean();x=x-tt*(tt@x)/(tt@tt)
        a.append(np.percentile(x,97)-np.percentile(x,3))
    return np.array(ts),np.array(a)
def alarms(ts,a,r,ref0=None,hist=120):
    # alarm when movement falls under r times this person's own recent movement
    out=np.zeros(len(a),bool);good=[]if ref0 is None else [ref0]*int(30/STEP)
    for k,v in enumerate(a):
        if not np.isfinite(v):continue
        if len(good)<20/STEP:good.append(v);continue
        ref=np.median(good[-int(hist/STEP):])
        if v<r*ref:out[k]=True
        else:good.append(v)
    return out
def events(ts,on,gap=5):
    ev=[]
    for t,o in zip(ts,on):
        if o:
            if ev and t-ev[-1][1]<=gap:ev[-1][1]=t
            else:ev.append([t,t])
    return ev
def holds(button,fs,minlen=3):
    lo=np.nanmin(button);hi=np.nanmax(button);h=np.where(np.isfinite(button),button,hi)<(lo+hi)/2
    e=np.flatnonzero(np.diff(np.r_[0,h.astype(int),0]));return [(a/fs,b/fs) for a,b in zip(e[::2],e[1::2]) if (b-a)/fs>=minlen]
