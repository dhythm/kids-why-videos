"""こえを whisper で ききとって、台本と ならべる（uv run --no-project --with faster-whisper python scripts/check_voice.py [id ...]）。
ぜんぶだと 7ふん くらい。id を わけて 2つ どうじに うごかすと はやい"""

import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parent.parent
want = sys.argv[1:]
model = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=4, local_files_only=True)
for line in json.loads((ROOT / "src/narration.json").read_text()):
    if want and line["id"] not in want:
        continue
    f = ROOT / f"public/voiceover/{line['id']}.mp3"
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, "<i2").astype(np.float32) / 32768
    for prompt in (None, "ひらがなだけで かきます。だいずが なっとうに なります。なっとうきんが たべます。"):
        seg, _ = model.transcribe(x, language="ja", beam_size=5, initial_prompt=prompt, condition_on_previous_text=False)
        print(line["id"], "台本:" if prompt is None else "  かな:", (line["text"] + " → ") if prompt is None else "", "".join(s.text for s in seg), flush=True)
