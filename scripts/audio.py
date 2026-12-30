"""Generates public/audio with Kokoro (sherpa-onnx). usage: audio.py <kokoro-en-v0_19 dir> [part n]
Needs sherpa-onnx<2. Isolated words can come out unclear: listen to every new clip."""
import json,sys,subprocess,os,sherpa_onnx as so,soundfile as sf,numpy as np
d=sys.argv[1]; part,n=map(int,sys.argv[2:4]) if len(sys.argv)>3 else (0,1)
tts=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(model=d+'/model.onnx',voices=d+'/voices.bin',tokens=d+'/tokens.txt',data_dir=d+'/espeak-ng-data'),num_threads=1)))
items=[('w-'+w['id'],w['id'].replace('-',' ').capitalize()+'!') for w in json.load(open('src/words.json'))]
items+=[('l-'+c,c.upper()+'!') for c in 'abdgnetiph']
items+=[('p-great','Great job!'),('p-welldone','Well done!'),('p-yes','Yes! That is right!'),('p-again','Try again.'),('p-wow','Wow! You did it!')]
for name,text in items[part::n]:
    a=tts.generate(text,sid=1,speed=0.85); s=np.array(a.samples)
    i=np.where(np.abs(s)>0.01)[0]; s=s[max(0,i[0]-1200):i[-1]+2400]; s=np.concatenate([s,np.zeros(1500)])
    sf.write(f'/tmp/{name}.wav',s,a.sample_rate)
    subprocess.run(['ffmpeg','-y','-v','error','-i',f'/tmp/{name}.wav','-af','loudnorm=I=-16:TP=-1.5','-ar','44100','-ac','1','-b:a','80k',f'public/audio/{name}.mp3'],check=True)
