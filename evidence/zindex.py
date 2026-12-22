import io,subprocess,zipfile
class R(io.RawIOBase):
    def __init__(s,fid,n):
        s.f='https://ndownloader.figshare.com/files/'+fid;s.n=n;s.p=0
    def seekable(s):return True
    def readable(s):return True
    def tell(s):return s.p
    def seek(s,o,w=0):
        s.p=o if w==0 else s.p+o if w==1 else s.n+o;return s.p
    def read(s,k=-1):
        if k<0:k=s.n-s.p
        k=min(k,s.n-s.p)
        if k<=0:return b''
        for _ in range(4):
            b=subprocess.run(['curl','-sL','-m','300','-r',f'{s.p}-{s.p+k-1}',s.f],capture_output=True).stdout
            if len(b)==k:s.p+=k;return b
        raise IOError(f'{len(b)} of {k}: {b[:200]}')
def opened(fid):
    import urllib.request
    n={'22515785':2090800000,'22516136':0,'22521941':0}
    h=subprocess.run(['curl','-sL','-r','0-0','-D','-','-o','NUL','https://ndownloader.figshare.com/files/'+fid],capture_output=True,text=True).stdout
    size=int([l for l in h.splitlines() if l.lower().startswith('content-range')][-1].split('/')[1])
    return zipfile.ZipFile(R(fid,size))
if __name__=='__main__':
    for i in ('22515785','22516136','22521941'):
        for e in opened(i).infolist():
            if e.file_size:print(i,e.filename.replace(' ','_'),e.compress_type,round(e.compress_size/1e6,1),round(e.file_size/1e6,1))
