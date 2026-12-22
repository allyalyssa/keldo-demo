# wired reference: chest impedance from the clinical monitor, same window length, heartbeat filtered out
import numpy as np,scipy.io as sio
from scipy.signal import butter,sosfiltfilt
from alarm import STEP
def zref(sub,T,kind='1_Resting'):
    m=sio.loadmat(f'../data/GDN{sub:04d}_{kind}.mat',variable_names=['tfm_z0','fs_z0']);f=float(m['fs_z0'].squeeze());z=m['tfm_z0'].ravel().astype(float)
    ok=np.isfinite(z);cover=ok.mean()
    if cover<.5:return None
    z=np.interp(np.arange(len(z)),np.flatnonzero(ok),z[ok])[::5];f/=5
    z=sosfiltfilt(butter(4,0.5,fs=f,output='sos'),z);n=int(T*f);tt=np.arange(n)/f;tt-=tt.mean();ts=[];a=[]
    for k in range(n,len(z)+1,int(STEP*f)):
        x=z[k-n:k]-z[k-n:k].mean();x=x-tt*(tt@x)/(tt@tt);ts.append(k/f);a.append(np.percentile(x,97)-np.percentile(x,3))
    return np.array(ts),np.array(a)
