// The face network works here, beside the app, so that nothing else has to wait for it.
// In: { id, data }: one or more faces of 112 x 112 spots (red, green, blue, unused). Out: { id, found }: 512 numbers for each face, all together of length 1.
importScripts('../phones/ort.wasm.min.js');
const HERE = new URL('.', self.location.href).href, ENGINE = new URL('../phones/', HERE).href, S = 112, OUT = 512; let net = null;
const get = async f => { const r = await fetch(f); if (!r.ok) throw new Error('faces ' + r.status); return r; };
const join = async (at, l) => {   // the files are cut into parts
  const bits = await Promise.all(l.parts.map(async f => new Uint8Array(await (await get(at + f)).arrayBuffer()))), all = new Uint8Array(l.size); let n = 0;
  for (const b of bits) { all.set(b, n); n += b.length; }
  if (n !== l.size) throw new Error('faces: a part is missing');
  return all;
};
async function load() {
  const list = await (await get(HERE + 'parts.json')).json(), eng = await (await get(ENGINE + 'parts.json')).json(), [file, engine] = await Promise.all([join(HERE, list.net), join(ENGINE, eng.engine)]);
  ort.env.logLevel = 'error'; ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = ENGINE;
  ort.env.wasm.wasmBinary = await new Response(new Blob([engine]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  net = await ort.InferenceSession.create(file, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
  const t = performance.now(); await look(new Uint8Array(4 * S * S)); return { ms: performance.now() - t };
}
async function look(d) {
  const n = d.length / (4 * S * S), x = new Float32Array(3 * n * S * S), P = S * S;
  for (let k = 0; k < n; k++) for (let i = 0; i < P; i++) { const a = 4 * (k * P + i), b = 3 * k * P + i; x[b] = (d[a] - 127.5) / 128; x[b + P] = (d[a + 1] - 127.5) / 128; x[b + 2 * P] = (d[a + 2] - 127.5) / 128; }
  const q = (await net.run({ [net.inputNames[0]]: new ort.Tensor('float32', x, [n, 3, S, S]) }))[net.outputNames[0]].data, out = [];
  for (let k = 0; k < n; k++) { const v = Float32Array.from(q.subarray(k * OUT, (k + 1) * OUT)); let s = 0; for (const a of v) s += a * a; s = Math.sqrt(s) || 1; for (let i = 0; i < OUT; i++) v[i] /= s; out.push(v); }
  return out;
}
onmessage = async e => { const { id, data } = e.data; try { postMessage(data ? { id, found: await look(new Uint8Array(data)) } : { id, ...await load() }); } catch (err) { postMessage({ id, error: String((err && err.message) || err) }); } };
