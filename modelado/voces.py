# Crea las voces en alemán de La consulta y de El pueblo alemán: public/<juego>/voces/*.mp3 (y -l.mp3, la misma frase más despacio).
# También las voces en español del misterio (juego: misterio, con src/misterio/guion.js), sin la versión lenta.
#   node --input-type=module -e "import('./src/consulta/casos.js').then((m) => console.log(JSON.stringify(m.voces())))" > /tmp/voces.json
#   python modelado/voces.py /tmp/voces.json <modelos> [parte] [partes] [juego]      (con partes se reparte entre varios procesos; juego: consulta, si no se dice, o aleman, con su palabras.js)
# Y la de Laura, la compañera de la librería (juego: libreria/laura, con DICE de src/libreria/laura-dice.js).
# Necesita ffmpeg, pip install sherpa-onnx==1.13.8 numpy y, en <modelos>, estos dos de https://github.com/k2-fsa/sherpa-onnx/releases :
#   tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11 (la voz) y asr-models/sherpa-onnx-whisper-small (escucha cada frase: de varios intentos queda el que mejor se entiende)
import difflib, json, os, re, subprocess, sys
import numpy as np, sherpa_onnx as so
lista, D = json.load(open(sys.argv[1])), sys.argv[2] + '/'; parte, partes = (int(x) for x in (sys.argv[3:5] or (0, 1)))
JUEGO = sys.argv[5] if len(sys.argv) > 5 else 'consulta'; ES = JUEGO in ('misterio', 'libreria/laura'); sale = f"public/{JUEGO}/voces"; os.makedirs(sale, exist_ok=True); IDIOMA = 'es' if ES else 'de'
EDAD = {'remedios': 0.95} # algo más grave: es mayor
QUIEN = {'laura': 2, 'remedios': 4, 'tomas': 5, 'detective': 6, 'keller': 2, 'vogt': 3, 'wagner': 8, 'brandt': 7, 'medica': 2, 'medico': 8, 'ella': 2, 'camarero': 8}
a, w = D + 'sherpa-onnx-supertonic-3-tts-int8-2026-05-11/', D + 'sherpa-onnx-whisper-small/small-'
voz = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=1, supertonic=so.OfflineTtsSupertonicModelConfig(duration_predictor=a + 'duration_predictor.int8.onnx', text_encoder=a + 'text_encoder.int8.onnx', vector_estimator=a + 'vector_estimator.int8.onnx', vocoder=a + 'vocoder.int8.onnx', tts_json=a + 'tts.json', unicode_indexer=a + 'unicode_indexer.bin', voice_style=a + 'voice.bin'))))
oido = so.OfflineRecognizer.from_whisper(encoder=w + 'encoder.int8.onnx', decoder=w + 'decoder.int8.onnx', tokens=w + 'tokens.txt', language=IDIOMA, num_threads=1)
SUENA = {'Myokardinfarkt': 'Myo-Kardinfarkt', 'Hypertonie': 'Hüpertonie', 'Diarrhö': 'Diarröh', 'Emesis': 'Émesis'} # palabras que la voz dice mejor escritas así
NUM = {'achtunddreißig fünf': '385', 'acht': '8', 'dreißig': '30', 'zehn': '10', 'null': '0', 'sechs': '6'}
def limpia(s):
    s = s.lower()
    for k, v in NUM.items(): s = re.sub(rf'\b{k}\b', v, s)
    return re.sub(r'[^a-zäöüßáéíóúñ0-9]', '', s)
def parecido(x, sr, texto):
    s = oido.create_stream(); s.accept_waveform(sr, np.concatenate([np.zeros(sr // 4, np.float32), x, np.zeros(sr // 2, np.float32)])); oido.decode_stream(s)
    return difflib.SequenceMatcher(None, limpia(s.result.text), limpia(texto)).ratio(), s.result.text.strip()
for archivo, texto, quien in lista[parte::partes]:
    for sufijo, vel in ((('', 0.92),) if ES else (('', 0.95), ('-l', 0.7))):
        mejor = (-1, '', None, 0)
        for i in range(5):
            c = so.GenerationConfig(); c.sid = QUIEN[quien]; c.speed = vel * (1, 0.96, 1.04, 0.92, 1)[i]; c.num_steps = 10; c.extra = {'lang': IDIOMA}
            dicho = texto
            for k, v in SUENA.items(): dicho = dicho.replace(k, v)
            g = voz.generate(dicho, c); x = np.array(g.samples, dtype=np.float32); sr = g.sample_rate; f = np.flatnonzero(np.abs(x) > 0.012); x = x[max(0, f[0] - sr // 40):f[-1] + sr // 8]; p, y = parecido(x, sr, texto)
            if p > mejor[0]: mejor = (p, y, x, sr)
            if p == 1: break
        p, y, x, sr = mejor; x = x / np.abs(x).max() * 0.85
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', f'asetrate={int(sr * EDAD.get(quien, 1))},aresample={sr}', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '48k', f'{sale}/{archivo}{sufijo}.mp3'], input=x.tobytes(), check=True)
        if p < 1: print(f'{p:.2f} {archivo}{sufijo} | {texto} | {y}', flush=True)
