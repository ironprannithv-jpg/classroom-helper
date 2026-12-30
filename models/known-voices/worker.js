// The voice network works here, beside the app, so that nothing else has to wait for it.
// In: { id, data }: a few seconds of sound, 16,000 numbers a second. Out: { id, found }: 192 numbers for this voice, all together of length 1.
importScripts('../phones/ort.wasm.min.js');
const HERE = new URL('.', self.location.href).href, ENGINE = new URL('../phones/', HERE).href, WIN = 400, HOP = 160, FFT = 512, MEL = 80; let net = null;
const get = async f => { const r = await fetch(f); if (!r.ok) throw new Error('voices ' + r.status); return r; };
const join = async (at, l) => {   // the files are cut into parts
  const bits = await Promise.all(l.parts.map(async f => new Uint8Array(await (await get(at + f)).arrayBuffer()))), all = new Uint8Array(l.size); let n = 0;
  for (const b of bits) { all.set(b, n); n += b.length; }
  if (n !== l.size) throw new Error('voices: a part is missing');
  return all;
};
// Sound to a picture of 80 bands: a slice of 25 ms every 10 ms, how loud each band is in it, and the average of each band taken away
const mel = f => 1127 * Math.log(1 + f / 700), shape = Float64Array.from({ length: WIN }, (_, i) => (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (WIN - 1))) ** 0.85);
const bands = Array.from({ length: MEL }, (_, i) => {
  const lo = mel(20), d = (mel(8000) - lo) / (MEL + 1), l = lo + i * d, c = l + d, r = c + d, o = [];
  for (let k = 0; k < FFT / 2; k++) { const m = mel(16000 / FFT * k); if (m > l && m < r) o.push([k, m <= c ? (m - l) / d : (r - m) / d]); }
  return o;
});
const COS = Float64Array.from({ length: FFT / 2 }, (_, i) => Math.cos(2 * Math.PI * i / FFT)), SIN = Float64Array.from({ length: FFT / 2 }, (_, i) => -Math.sin(2 * Math.PI * i / FFT));
const BACK = Uint16Array.from({ length: FFT }, (_, i) => { let r = 0; for (let b = 0; b < 9; b++) r |= (i >> b & 1) << (8 - b); return r; });
function power(re, im) {   // the strength of every pitch in one slice
  for (let i = 0; i < FFT; i++) { const j = BACK[i]; if (j > i) { const a = re[i]; re[i] = re[j]; re[j] = a; } } im.fill(0);
  for (let n = 2; n <= FFT; n *= 2) for (let s = 0, h = n / 2, step = FFT / n; s < FFT; s += n) for (let k = 0; k < h; k++) {
    const c = COS[k * step], q = SIN[k * step], a = s + k, b = a + h, x = re[b] * c - im[b] * q, y = re[b] * q + im[b] * c;
    re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y;
  }
}
function picture(x) {
  const n = Math.floor((x.length - WIN) / HOP) + 1, out = new Float32Array(n * MEL), re = new Float64Array(FFT), im = new Float64Array(FFT), sum = new Float64Array(MEL);
  for (let t = 0; t < n; t++) {
    let m = 0; for (let i = 0; i < WIN; i++) m += x[t * HOP + i]; m /= WIN; re.fill(0); let last = x[t * HOP] - m;
    for (let i = 0; i < WIN; i++) { const v = x[t * HOP + i] - m; re[i] = (v - 0.97 * last) * shape[i]; last = v; }
    power(re, im);
    for (let b = 0; b < MEL; b++) { let e = 0; for (const [k, w] of bands[b]) e += w * (re[k] * re[k] + im[k] * im[k]); e = Math.log(Math.max(e, 1.1920928955078125e-7)); out[t * MEL + b] = e; sum[b] += e; }
  }
  for (let t = 0; t < n; t++) for (let b = 0; b < MEL; b++) out[t * MEL + b] -= sum[b] / n;
  return [out, n];
}
async function load() {
  const list = await (await get(HERE + 'parts.json')).json(), eng = await (await get(ENGINE + 'parts.json')).json(), [file, engine] = await Promise.all([join(HERE, list.net), join(ENGINE, eng.engine)]);
  ort.env.logLevel = 'error'; ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = ENGINE;
  ort.env.wasm.wasmBinary = await new Response(new Blob([engine]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  net = await ort.InferenceSession.create(file, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
  const t = performance.now(); await hear(Float32Array.from({ length: 16000 }, () => Math.random() - 0.5)); return { ms: performance.now() - t };
}
async function hear(x) {
  const [f, n] = picture(x), v = Float32Array.from((await net.run({ [net.inputNames[0]]: new ort.Tensor('float32', f, [1, n, MEL]) }))[net.outputNames[0]].data);
  let s = 0; for (const a of v) s += a * a; s = Math.sqrt(s) || 1; return v.map(a => a / s);
}
onmessage = async e => { const { id, data } = e.data; try { postMessage(data ? { id, found: await hear(new Float32Array(data)) } : { id, ...await load() }); } catch (err) { postMessage({ id, error: String((err && err.message) || err) }); } };
