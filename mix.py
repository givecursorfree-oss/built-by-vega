import numpy as np,subprocess,glob
R=48000
def read(tag):
 return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',glob.glob('music-'+tag+'*.wav')[0],'-ar',str(R),'-ac','2','-f','f32le','-']),dtype='<f4').reshape(-1,2).astype(float)
m=read('40')
ui=read('6s')
air=read('1.4')
def insert(x,at,dur):
 a,b=int(at*R),int(dur*R)
 y=np.concatenate((x[:a],x[a-b:]))
 n=int(.2*R)
 y[a:a+n]+=np.linspace(1,0,n)[:,None]*(x[a:a+n]-x[a-b:a-b+n])
 return y
mix=insert(insert(m,15.96,4),27.96,8)[:round(40.1*R)].copy()
mix*=np.interp(np.arange(len(mix))/R,[0,6,8,19,20,36,37],[1.9,1.7,.82,.82,.68,.68,1.04])[:,None]
def place(v,start,peak,speed=1,pan=0):
 u=v[np.arange(0,len(v)-1,speed).astype(int)].copy()
 u*=peak/max(abs(u).max(),1e-8)
 n=min(380,len(u)//4)
 u[:n]*=np.linspace(0,1,n)[:,None]
 u[-n:]*=np.linspace(1,0,n)[:,None]
 a=int(start*R)
 mix[a:a+len(u)]+=u*[1-pan,1+pan]
def cut(a,b):return ui[int(a*R):int(b*R)]
for t in [1.72,7.12,9.08,16.98,18.6,20.98,33.04,38.36]:place(cut(.35,.66),t-.07,.37)
for j,t in enumerate([1.92,2.07,2.26,5.88,9.76,9.91,10.06,10.21,10.36,11.74,12.52,13.3,14.08,14.86,15.88,17.9,22.08,22.37,30.54,31.17,31.8,32.43,34.28,35.3,36.32]):
 place(cut(3.52,3.94),t-.08,.19,1+.08*(j%5),.25*(-1)**j)
for t in [6,6.32,6.66]:place(cut(2.24,2.65),t-.05,.26,1.15)
for t in [7.31,21.09,33.22,37.54]:place(cut(4.19,5.71),t-.11,.24,.92)
for j,t in enumerate([1.9,4.67,7.97,9.56,11.68,15.61,17.55,20.01,21.93,24.48,26.06,28.12,29.89,32.95,34.16,37.22]):
 n=int(R*(.78 if j%2 else .54))
 z=air[:n].copy()
 z=np.cumsum(z,axis=0)
 z[26:]-=z[:-26].copy()
 z*=np.sin(np.linspace(0,np.pi,n))[:,None]**3
 place(z,t-n/(2*R),.115,1,.18*(-1)**j)
mix[-R:]*=np.linspace(1,0,R)[:,None]
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','-','-af','highpass=f=40,alimiter=limit=0.90:level=false:latency=true','Vega-Mix.wav'],input=mix.astype('<f4').tobytes(),check=True)
