import sys
import numpy as np
import sounddevice as sd
import soundfile as sf
from kokoro import KPipeline

# vozes em portugues do Brasil: pf_dora (feminina), pm_alex e pm_santa (masculinas)
VOZ = 'pf_dora'
texto = sys.argv[1] if len(sys.argv) > 1 else 'Oi, tudo bem?'

print('Carregando a voz (na primeira vez baixa o modelo, uns 300 MB)...')
pipe = KPipeline(lang_code='p')
partes = [audio for _, _, audio in pipe(texto, voice=VOZ, speed=1.0)]
som = np.concatenate([np.asarray(p) for p in partes])
sf.write('ultima_fala.wav', som, 24000)
print('Falando...')
sd.play(som, 24000)
sd.wait()
print('Pronto. O audio tambem foi salvo em ultima_fala.wav')
