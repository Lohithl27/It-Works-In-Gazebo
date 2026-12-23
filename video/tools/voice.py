# Makes ../voice.js (the lip-sync loudness track) from ../song.mp3: python3 video/tools/voice.py (needs numpy, ffmpeg, node)
import numpy as np,json,os,subprocess
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'));x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i','song.mp3','-map','0:a','-ar','16000','-ac','2','-f','f32le','-']),np.float32).reshape(-1,2);sr=16000;L=json.loads(subprocess.check_output(['node','-e',"require('./score.js');console.log(JSON.stringify(SCORE.LINES))"]))
n=512;fps=60;N=int(174.76*fps)+2;w=np.hanning(n);fr=np.fft.rfftfreq(n,1/sr);b=(fr>300)&(fr<3600);S=np.zeros((N,b.sum()));p=np.pad(x,((n,n),(0,0)))
for i in range(N):
    c=int(i/fps*sr)+n;s=p[c-n//2:c+n//2]
    if len(s)<n:continue
    a,q=np.fft.rfft(s[:,0]*w)[b],np.fft.rfft(s[:,1]*w)[b];S[i]=np.maximum(abs(a+q)/2-.7*abs(a-q)/2,0)
e=np.zeros(N)
for l in L:
    a,z=int((l['t0']-.12)*fps),min(N,int((l['end']+.12)*fps));a0,z0=max(0,a-30),min(N,z+30);B=np.percentile(S[a0:z0],15,axis=0);v=np.maximum(S[a:z]-1.6*B,0);v=np.sqrt((v**2).sum(1));v=v/np.percentile(v,85);g=np.clip((v-.1)/.75,0,1)**.6
    e[a:z]=np.maximum(e[a:z],g)
e=np.convolve(e,[.25,.5,.25],'same');open('voice.js','w').write('globalThis.VOICE='+json.dumps({'fps':fps,'e':[int(v*99) for v in e]},separators=(',',':'))+';\n')
