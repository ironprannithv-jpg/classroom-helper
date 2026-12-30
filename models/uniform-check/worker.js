// The uniform check works here, beside the app, so that nothing else has to wait for it.
// In: { id, data }: a picture of 224 x 224 spots (red, green, blue, unused) of the chest, the collar or the legs of a standing person.
// Out: { id, found }: 256 numbers for each kind of picture (alike clothes give alike numbers), and how clearly there is a tie and an ID card (0 is the line; for the chest picture and for the closer one).
// The same network also gives a second opinion about the haircut. For that, the picture is a head, or a closer look at the forehead or the neck. hair: fringe, colour, collar, two closer looks at the fringe, two at the collar.
importScripts('../phones/ort.wasm.min.js');
const HERE = new URL('.', self.location.href).href, ENGINE = new URL('../phones/', HERE).href, S = 224, K = 256; let net = null;
const get = async f => { const r = await fetch(f); if (!r.ok) throw new Error('uniform check ' + r.status); return r; };
const join = async (at, l) => {   // the files are cut into parts
  const bits = await Promise.all(l.parts.map(async f => new Uint8Array(await (await get(at + f)).arrayBuffer()))), all = new Uint8Array(l.size); let n = 0;
  for (const b of bits) { all.set(b, n); n += b.length; }
  if (n !== l.size) throw new Error('uniform check: a part is missing');
  return all;
};
async function load() {
  const list = await (await get(HERE + 'parts.json')).json(), eng = await (await get(ENGINE + 'parts.json')).json(), [file, engine] = await Promise.all([join(HERE, list.net), join(ENGINE, eng.engine)]);
  ort.env.logLevel = 'error'; ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = ENGINE;
  ort.env.wasm.wasmBinary = await new Response(new Blob([engine]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  net = await ort.InferenceSession.create(file, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
  const t = performance.now(); await look(new Uint8Array(4 * S * S)); return { ms: performance.now() - t, limits: list.limits };
}
async function look(d) {
  const x = new Float32Array(3 * S * S); for (let i = 0, k = 0; k < d.length; k += 4) { x[i++] = d[k]; x[i++] = d[k + 1]; x[i++] = d[k + 2]; }
  const q = (await net.run({ pic: new ort.Tensor('float32', x, [S, S, 3]) })).found.data;
  return { chest: q.slice(0, K), collar: q.slice(K, 2 * K), legs: q.slice(2 * K, 3 * K), tie: q[3 * K], card: q[3 * K + 1], tieNear: q[3 * K + 2], cardNear: q[3 * K + 3], hair: Array.from(q.slice(3 * K + 4)) };
}
onmessage = async e => { const { id, data } = e.data; try { postMessage(data ? { id, found: await look(new Uint8Array(data)) } : { id, ...await load() }); } catch (err) { postMessage({ id, error: String((err && err.message) || err) }); } };
