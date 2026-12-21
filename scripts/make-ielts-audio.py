"""Records the listening tests and the speaking questions for /ielts-practice as MP3 files.

Run this only after changing a script in src/data/ielts.js. It needs Python, ffmpeg and:
  pip install "sherpa-onnx<1.13" numpy     (later versions cannot read this voice model)
  kokoro-en-v0_19.tar.bz2 from github.com/k2-fsa/sherpa-onnx (release "tts-models"), unpacked.

  python scripts/make-ielts-audio.py path/to/kokoro-en-v0_19
"""

import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import sherpa_onnx

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'audio' / 'ielts'
VOICES = {'Anna': 7, 'Bilal': 9, 'Helen': 8, 'Tutor': 10, 'Sara': 7, 'Daniel': 9, 'Examiner': 8}
SPEED = {'5': 0.9, '6': 0.95, '7': 1.0}

model = Path(sys.argv[1])
tts = sherpa_onnx.OfflineTts(
    sherpa_onnx.OfflineTtsConfig(
        model=sherpa_onnx.OfflineTtsModelConfig(
            kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(
                model=str(model / 'model.onnx'),
                voices=str(model / 'voices.bin'),
                tokens=str(model / 'tokens.txt'),
                data_dir=str(model / 'espeak-ng-data'),
            ),
            num_threads=2,
        )
    )
)

data = json.loads(
    subprocess.run(
        [
            'node',
            '--input-type=module',
            '-e',
            "const d = await import('./src/data/ielts.js');"
            'console.log(JSON.stringify({ listening: d.LISTENING, speaking: d.SPEAKING }))',
        ],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=True,
    ).stdout
)


def record(name, lines, speed, gap):
    parts = []
    for speaker, text in lines:
        audio = tts.generate(text.replace('’', "'"), sid=VOICES[speaker], speed=speed)
        parts += [np.asarray(audio.samples, dtype=np.float32), np.zeros(int(audio.sample_rate * gap), np.float32)]
    sound = np.concatenate([np.zeros(int(tts.sample_rate * 0.3), np.float32), *parts])
    OUT.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(tts.sample_rate), '-ac', '1', '-i', '-']
        + ['-af', 'loudnorm=I=-18:TP=-2', '-ar', '24000', '-b:a', '40k', str(OUT / f'{name}.mp3')],
        input=sound.tobytes(),
        check=True,
    )
    print(name, round(len(sound) / tts.sample_rate), 'seconds', flush=True)


for topic in data['speaking']:
    for question in topic['questions']:
        record(question['id'], [('Examiner', question['q'])], 0.95, 0.2)
for band, test in data['listening'].items():
    record(band, test['script'], SPEED[band], 0.8 if band == '6' else 0.45)
