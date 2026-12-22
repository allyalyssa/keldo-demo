import glob,json,sys,numpy as np
from concurrent.futures import ProcessPoolExecutor
from alarm import *
from ref import zref
T,r=12,.3
def one(s):
    o=dict(s=s,holds=[],rest=[],miss=0,pauses=0,note='')
    z=np.load(f'../small/GDN{s:04d}_1_Resting.npz');fs=float(z['fs']);ts,a=activity(z['i'],z['q'],fs,T);on=alarms(ts,a,r);o['hours']=len(z['i'])/fs/3600
    Z=zref(s,T)
    if Z is None:o['note']='no wired reference'
    for x,y in events(ts,on):
        m=None
        if Z:
            tz,za=Z;zr=za/np.median(za);m=float(zr[(tz>=x-.5)&(tz<=y+.5)].min())
        o['rest'].append((float(x),float(y),m))
    if Z:
        for x,y in events(tz:=Z[0],Z[1]/np.median(Z[1])<.3):
            o['pauses']+=1;o['miss']+=int(not(on&(ts>=x-5)&(ts<=y+5)).any())
    g=glob.glob(f'../small/GDN{s:04d}_3_Apnea.npz')
    if g:
        z=np.load(g[0]);fs=float(z['fs']);t2,a2=activity(z['i'],z['q'],fs,T);on2=alarms(t2,a2,r,np.nanmedian(a));H=holds(z['button'],fs)
        for b,c in H:
            w=t2[on2&(t2>b)&(t2<=c)];o['holds'].append((round(b,1),round(c-b,1),round(float(w[0]-b),1) if len(w) else None))
        o['between']=[(float(x),float(y)) for x,y in events(t2,on2) if not any(b<y and x-0<c+T for b,c in H)]
    return o
if __name__=='__main__':
    lo,hi=int(sys.argv[1]),int(sys.argv[2])
    with ProcessPoolExecutor(10) as e:R=list(e.map(one,range(lo,hi+1)))
    json.dump(R,open(f'../result_{lo}_{hi}.json','w'),indent=1)
    H=[(o['s'],*h) for o in R for h in o['holds']];L=[h for h in H if h[2]>=20];hit=[h for h in L if h[3] is not None];lat=[h[3] for h in hit]
    print('people with holds',len({h[0] for h in H}),'all holds',len(H),'>=20s',len(L),'caught',len(hit),'median',np.median(lat),'worst',max(lat));print('missed',[h for h in L if h[3] is None]);print('short',[h for h in H if h[2]<20])
    A=[(o['s'],*x) for o in R for x in o['rest']];hrs=sum(o['hours'] for o in R)
    ref=[x for x in A if x[3] is not None];print('rest hours',round(hrs,2),'alarms',len(A),'real',sum(x[3]<.5 for x in ref),'not real',[ (x[0],round(x[1]),round(x[3],2)) for x in ref if x[3]>=.5],'people',{k:sum(x[0]==k for x in A) for k in {x[0] for x in A}})
    print('wired pauses',sum(o['pauses'] for o in R),'missed',sum(o['miss'] for o in R));print([(o['s'],o['note']) for o in R if o['note']],'between',[(o['s'],o['between']) for o in R if o.get('between')])
