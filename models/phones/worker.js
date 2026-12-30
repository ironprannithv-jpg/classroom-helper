// The phone finder works here, beside the app, so that nothing else has to wait for it.
// In: a square picture (red, green, blue, unused) and a number. Out: the same number and the phones that were found: [how sure, left, top, right, bottom], in pixels of that picture.
importScripts('ort.wasm.min.js');
const HERE = new URL('.', self.location.href).href, PHONE = 67;   // number 67 of the 80 kinds of things this network knows
let net = null, N = 0;
const get = async f => { const r = await fetch(HERE + f); if (!r.ok) throw new Error('phones ' + r.status); return r; };
const join = async l => {   // the files are cut into parts
  const bits = await Promise.all(l.parts.map(async f => new Uint8Array(await (await get(f)).arrayBuffer()))), all = new Uint8Array(l.size); let at = 0;
  for (const b of bits) { all.set(b, at); at += b.length; }
  if (at !== l.size) throw new Error('phones: a part is missing');
  return all;
};
async function load() {
  const list = await (await get('parts.json')).json(), [file, engine] = await Promise.all([join(list.net), join(list.engine)]);
  ort.env.logLevel = 'error'; ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = HERE;
  ort.env.wasm.wasmBinary = await new Response(new Blob([engine]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  net = await ort.InferenceSession.create(file, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }); N = list.picture;
  let ms = 1e9; for (let i = 0; i < 4; i++) { const t = performance.now(); await look(new Uint8Array(4 * N * N)); if (i) ms = Math.min(ms, performance.now() - t); }   // the first look is slow; the quickest of the next three counts
  return { size: N, ms };
}
async function look(d) {
  const n = N * N, x = new Float32Array(3 * n);
  for (let i = 0, k = 0; i < n; i++, k += 4) { x[i] = d[k] / 255; x[n + i] = d[k + 1] / 255; x[2 * n + i] = d[k + 2] / 255; }
  const r = await net.run({ images: new ort.Tensor('float32', x, [1, 3, N, N]), orig_target_sizes: new ort.Tensor('int64', BigInt64Array.from([BigInt(N), BigInt(N)]), [1, 2]) }), L = r.labels.data, B = r.boxes.data, S = r.scores.data, out = [];
  for (let i = 0; i < S.length; i++) if (Number(L[i]) === PHONE && S[i] > 0.05) out.push([S[i], B[4 * i], B[4 * i + 1], B[4 * i + 2], B[4 * i + 3]]);
  return out.sort((a, b) => b[0] - a[0]).slice(0, 8);
}
onmessage = async e => { const { id, data } = e.data; try { postMessage(data ? { id, found: await look(new Uint8Array(data)) } : { id, ...await load() }); } catch (err) { postMessage({ id, error: String((err && err.message) || err) }); } };
