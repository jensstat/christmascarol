"""
Finner når hver tekst under bildene i lysbildeforestillingen leses i lydboken.

  node scripts/caption-chunks.mjs <mappe>            # skriver chunks-1.json … chunks-5.json
  python scripts/align-lines.py <mappe> <modell> <n>  # leser <mappe>/mp3/<n>.mp3

Krever faster-whisper, soundfile og soxr. Talegjenkjenningen lagres i <mappe>/words-<n>.json, så den bare
kjøres én gang. Resultatet er src/content/lines/stave-<n>.json: ett tidspunkt per bit, per avsnitt.
"""
import json, os, re, sys
from difflib import SequenceMatcher

work, model_path, n = sys.argv[1], sys.argv[2], int(sys.argv[3])
root = os.path.join(os.path.dirname(__file__), "..", "src", "content")
words_file = f"{work}/words-{n}.json"


def norm(s):
    return re.findall(r"[a-z0-9]+", s.lower().replace("’", "").replace("'", ""))


if not os.path.exists(words_file):
    import soundfile, soxr
    from faster_whisper import WhisperModel

    data, rate = soundfile.read(f"{work}/mp3/{n}.mp3", dtype="float32")
    if data.ndim > 1:
        data = data.mean(axis=1)
    data = soxr.resample(data, rate, 16000)
    model = WhisperModel(model_path, device="cpu", compute_type="int8", cpu_threads=3)
    segments, _ = model.transcribe(
        data, language="en", word_timestamps=True, beam_size=1, condition_on_previous_text=False
    )
    out = [[w.word, round(w.start, 2)] for s in segments for w in s.words]
    json.dump(out, open(words_file, "w"))

heard = [(t, start) for word, start in json.load(open(words_file)) for t in norm(word)]
chunks = json.load(open(f"{work}/chunks-{n}.json"))
audio = json.load(open(f"{root}/audio/stave-{n}.json"))
starts, duration = audio["starts"], audio["duration"]

result, found, total = [], 0, 0
for i, parts in enumerate(chunks):
    lo, hi = starts[i], starts[i + 1] if i + 1 < len(starts) else duration
    book = [(t, k) for k, part in enumerate(parts) for t in norm(part)]
    said = [(t, s) for t, s in heard if lo - 0.6 <= s < hi + 0.3]
    match = SequenceMatcher(None, [t for t, _ in book], [t for t, _ in said], autojunk=False)
    at = {b.a + j: said[b.b + j][1] for b in match.get_matching_blocks() for j in range(b.size)}
    first = [next(j for j, (_, k) in enumerate(book) if k == part) if any(k == part for _, k in book) else None for part in range(len(parts))]
    times = [lo]
    for k in range(1, len(parts)):
        total += 1
        j = first[k]
        # Et av de tre første ordene må være hørt; da trekkes det fra omtrent 0,3 s per ord før det.
        near = next((d for d in range(3) if j is not None and j + d in at), None)
        if near is None:
            times.append(None)
        else:
            found += 1
            times.append(at[j + near] - 0.3 * near)
    # Fyll hull etter lengden på bitene mellom to kjente tidspunkter.
    times.append(hi)
    k = 1
    while k < len(times):
        if times[k] is None:
            e = next(x for x in range(k, len(times)) if times[x] is not None)
            size = [max(1, len(p)) for p in parts[k - 1 : e]]
            for x in range(k, e):
                times[x] = times[k - 1] + (times[e] - times[k - 1]) * sum(size[: x - k + 1]) / sum(size)
        times[k] = min(hi, max(times[k], times[k - 1]))
        k += 1
    result.append([round(t, 1) if j else lo for j, t in enumerate(times[:-1])])

for i, r in enumerate(result):
    hi = starts[i + 1] if i + 1 < len(starts) else duration
    result[i] = [min(max(t, starts[i]), hi) for t in r]
os.makedirs(f"{root}/lines", exist_ok=True)
with open(f"{root}/lines/stave-{n}.json", "w") as f:
    f.write("[\n" + ",\n".join("  " + json.dumps(r) for r in result) + "\n]\n")
print(f"stave {n}: {found} av {total} biter hørt direkte ({100 * found / max(1, total):.0f} %)")
