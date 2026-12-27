from pathlib import Path
import subprocess,zipfile,json
def run(*args):
 subprocess.run(['ffmpeg','-v','error','-y',*args],check=True)
def probe(name):
 return json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',name]))['streams']
source='Vega-Silent-4K.mp4'
master='Built-by-Vega-4K.mp4'
assert int(probe(source)[0]['nb_frames'])==2406
run('-i',source,'-i','Vega-Mix.wav','-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart',master)
run('-i','Vega-Poster.jpg','-vf','scale=1600:900:flags=lanczos','-q:v','2','services-poster.jpg')
cuts='4.5,5.7,7.1,9.5,11.7,15.6,17.5,21.7,24.3,30.1,34.1'
run('-i',master,'-vf','scale=1920:1080:flags=lanczos','-c:v','h264_nvenc','-preset','p5','-cq','19','-b:v','0','-force_key_frames',cuts,'-forced-idr','1','-c:a','copy','-movflags','+faststart','vega.mp4')
run('-i','vega.mp4','-an','-c:v','copy','-movflags','+faststart','Vega-Web-Silent.mp4')
scene_dir=Path('Vega Scenes')
scene_dir.mkdir(exist_ok=True)
run('-i','vega.mp4','-c','copy','-f','segment','-segment_times',cuts,'-reset_timestamps','1','-segment_start_number','1',str(scene_dir/'Vega-%02d.mp4'))
files=sorted(scene_dir.glob('Vega-*.mp4'))
assert len(files)==12
with zipfile.ZipFile('Vega-Scenes.zip','w') as z:
 for f in files:z.write(f,f.name)
for name in (master,'vega.mp4','Vega-Web-Silent.mp4'):
 print(name,[(s['codec_name'],s['duration'],s.get('width'),s.get('height'),s['nb_frames']) for s in probe(name)])
print([probe(str(f))[0]['nb_frames'] for f in files])
