"""The narrator. Every line is written here in the voice's own sound alphabet, so names come out right.
say.py <kokoro.onnx> <voices.bin> <out folder> [line ...]
Voice: Kokoro 82M (Apache 2.0), "Heart", the same narrator as the portfolio film."""
import sys, os, json, numpy as np, onnxruntime as ort, soundfile as sf
V = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'vocab.json')))
SR = 24000
# name: (speed, sounds, what it says)
LINES = {
  '01': (1.06, 'ʤˈʌɡlɪŋ tˈAləɹz?', 'Juggling tailors?'),
  '02': (1.04, 'ɪts nˈO ʤˈOk.', "It's no joke."),
  '03': (1.06, 'wˈʌn sˌɛz fɹˈIdˌA, ænd mˈinz nˈɛkst mˈʌnθ.', 'One says Friday, and means next month.'),
  '04': (1.06, 'ðə sˈIz ɪz ɐ ɡˈɛs.', 'The size is a guess.'),
  '05': (1.06, 'ænd wˌʌt ju ˈɔɹdəɹd... ɪz nˈɛvəɹ wˌʌt ju ɡˈɑt.', 'And what you ordered is never what you got.'),
  '06': (1.0, 'wˈɛl, nˌɑt ˌɛnimˈɔɹ.', 'Well, not anymore.'),
  '07': (1.0, 'ˌɪntɹədˈusɪŋ elˈu.', 'Introducing Èlú.'),
  '08': (1.0, 'kˈʌt.', 'Cut.'), '09': (1.0, 'sˈOn.', 'Sewn.'), '10': (1.0, 'pɹˈɛst.', 'Pressed.'),
  '11': (1.04, 'jʊɹ kˈæftən ɪz ɹˈɛdi ɪn θɹˈi dˈAz. nˌɑt nˈɛkst mˈʌnθ.', 'Your kaftan is ready in three days. Not next month.'),
  '12': (1.0, 'kˈæftænz.', 'Kaftans.'), '13': (1.0, 'ʤˈinz.', 'Jeans.'), '14': (1.0, 'ˈɛvɹidˌA wˈɛɹ.', 'Everyday wear.'),
  '15': (1.04, 'tˈæp ɐ kˈɑɹd, ænd wˈɑʧ ɪt ʧˈAnʤ ˌɔn ɐ ɹˈiᵊl pˈɜɹsᵊn.', 'Tap a card, and watch it change on a real person.'),
  '16': (1.04, 'lˈIk ɪt? tˈæp ði ˈɛɹO. pˈɪk jʊɹ sˈIz.', 'Like it? Tap the arrow. Pick your size.'),
  '17': (1.0, 'ænd bˈum! ˈɪn jʊɹ bˈæɡ.', 'And boom! In your bag.'),
  '18': (1.04, 'wˈɑnt ɪt jˈʊɹ wˌA? pˈɪk ɐ kˈʌləɹ. pˌʊt jʊɹ nˈAm ˌɔn ɪt.', 'Want it your way? Pick a colour. Put your name on it.'),
  '19': (1.0, 'ʃˈɑp bI dˈA, ɔɹ bI nˈIt.', 'Shop by day, or by night.'),
  '20': (1.04, 'sˌO klˈin, ˈivən jʊɹ tˈAləɹ wɪl ˈæsk wˌɛɹ ju ɡˈɑt ɪt.', 'So clean, even your tailor will ask where you got it.'),
  '21': (1.02, 'sˌO stˈɑp ʤˈʌɡlɪŋ.', 'So stop juggling.'),
  '22': (1.02, 'ˈOpᵊn elˈu, ænd ɡɛt dɹˈɛst tədˈA.', 'Open Èlú, and get dressed today.'),
  '23': (1.0, 'ænd ðə wˈɛbsˌIt? kɹˈɪs bˈɪlt ɪt.', 'And the website? Chris built it.'),
  '24': (1.0, 'bɹˈɪŋ jʊɹ Idˈiə. lˈiv wɪð ɐ wˈɛbsˌIt.', 'Bring your idea. Leave with a website.'),
}
def trim(x, th=10 ** (-46 / 20), pad=.012):
    k = np.where(np.abs(x) > th)[0]; a, b = max(0, k[0] - int(pad * SR)), min(len(x), k[-1] + int(.05 * SR)); x = x[a:b].copy(); n = int(.006 * SR); x[:n] *= np.linspace(0, 1, n); m = int(.03 * SR); x[-m:] *= np.linspace(1, 0, m); return x
def main():
    model, voices, out, pick = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
    o = ort.SessionOptions(); o.intra_op_num_threads = 4; s = ort.InferenceSession(model, o, providers=['CPUExecutionProvider']); names = [i.name for i in s.get_inputs()]
    style = np.load(voices)[os.environ.get('VOICE', 'af_heart')]; os.makedirs(out, exist_ok=True)
    for k, (speed, ph, words) in LINES.items():
        if pick and k not in pick: continue
        ids = [V[c] for c in ph]; st = style[len(ids)].reshape(1, 256).astype('float32'); f = {names[0]: np.array([[0, *ids, 0]], 'int64'), names[1]: st, names[2]: np.array([speed], 'float32')}
        x = trim(s.run(None, f)[0].reshape(-1)); sf.write(f'{out}/{k}.wav', x, SR, subtype='PCM_16'); print(f'{k} {len(x) / SR:5.2f}s  {words}')
if __name__ == '__main__': main()
