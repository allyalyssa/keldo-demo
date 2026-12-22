import sys,concurrent.futures as cf,pathlib
from zindex import opened
out=pathlib.Path('../data')
def job(a):
    fid,name=a;p=out/name.split('/')[-1]
    if p.exists():return
    b=opened(fid).read(name);t=p.with_suffix('.part');t.write_bytes(b);t.replace(p)
want=[(l.split()[0],l.split()[1]) for l in open('../index.txt') if any(k in l for k in sys.argv[1:])]
with cf.ThreadPoolExecutor(8) as e:
    for f in [e.submit(job,w) for w in want]:f.result()
print(len(want),sum(f.stat().st_size for f in out.glob('*.mat'))/1e6)
