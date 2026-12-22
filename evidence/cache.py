# reduce a recording to 20 Hz I/Q plus the button, so later runs take seconds
import sys,glob,numpy as np
from concurrent.futures import ProcessPoolExecutor
from sig import load
def one(p):
    r=load(p);m=r['raw'];iv=m['tfm_intervention'].ravel().astype(float);fi=float(m['fs_intervention'].squeeze());k=int(round(fi/20))
    n=len(iv)//k*k;b=iv[:n:k]
    q=p.replace('\\','/').split('/')[-1][:-4]
    np.savez('../small/'+q+'.npz',i=r['i'],q=r['q'],fs=r['fs'],button=b);return q,len(r['i'])/r['fs']
if __name__=='__main__':
    lo,hi=int(sys.argv[1]),int(sys.argv[2])
    ps=[p for p in glob.glob('../data/*.mat') if lo<=int(p.split('GDN')[1][:4])<=hi]
    with ProcessPoolExecutor(8) as e:
        for x in e.map(one,ps):print(x)
