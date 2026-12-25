import json,numpy as np,zlib,struct,sys
m=json.load(open('vo/meta.json'));SR=22050
agg={}
for q in m:
    x=np.fromfile(f"vo/{q['i']}.f32",np.float32);assert np.isfinite(x).all()
    for p,k,a,d in q['seg']:
        s=x[a:a+d]
        if len(s)>20:agg.setdefault(p+'/'+k,[]).append(float(np.sqrt((s**2).mean())))
print({k:round(float(np.median(v)),3) for k,v in sorted(agg.items(),key=lambda z:-np.median(z[1]))})
def spec(i):
    x=np.fromfile(f"vo/{i}.f32",np.float32);x=np.append(x[0],x[1:]-.9*x[:-1]);n=256;hop=66
    w=np.hanning(n);F=np.array([np.abs(np.fft.rfft(x[a:a+n]*w,1024))[:372] for a in range(0,len(x)-n,hop)]).T[::-1]
    F=20*np.log10(F+1e-6);F=(F-F.max()+55)/55;return (255*(1-np.clip(F,0,1))).astype(np.uint8)
ims=[spec(int(i)) for i in sys.argv[1:]];W=max(i.shape[1] for i in ims);im=np.vstack([np.pad(i,((0,6),(0,W-i.shape[1])),constant_values=255) for i in ims])
raw=b''.join(b'\0'+r.tobytes() for r in im);ch=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
open('spec.png','wb').write(b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',im.shape[1],im.shape[0],8,0,0,0,0))+ch(b'IDAT',zlib.compress(raw))+ch(b'IEND',b''))
