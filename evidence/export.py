import json,numpy as np
from sig import disp
R={o['s']:o for o in json.load(open('../result_16_30.json'))}
def tr(s,k,a,b,hz):
    z=np.load(f'../small/GDN{s:04d}_{k}.npz');fs=float(z['fs']);d=disp(z['i'],z['q']);i=np.arange(int(a*hz),int(min(b,len(d)/fs-.1)*hz));x=np.interp(i/hz,np.arange(len(d))/fs,d);x=x-np.median(x);return [int(round(v*10)) for v in x]
b,l,w=R[22]['holds'][0]
hold=dict(hz=8,lead=b-20,trace=tr(22,'3_Apnea',b-20,b+l+12,8),start=20,length=l,notice=w)
rest=dict(hz=2,trace=tr(30,'1_Resting',0,9999,2),pauses=[[round(x-12),round(y)] for x,y,m in R[30]['rest']])
print(len(hold['trace']),len(rest['trace']),b,l,w,rest['pauses'])
json.dump(dict(hold=hold,rest=rest),open('../web.json','w'),separators=(',',':'))
