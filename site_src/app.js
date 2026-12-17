/* ---------- tiny helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const fmt = (x, n = 4) => Number(x).toFixed(n);
const softmax = (z, T = 1) => { const a = z.map(v => v / T), m = Math.max(...a), e = a.map(v => Math.exp(v - m)), s = e.reduce((p, c) => p + c, 0); return e.map(v => v / s); };

/* ---------- tabs ---------- */
const TABS = [
  { id: 'home', t: 'Start here', g: 'Start', c: 'var(--home)' },
  { id: 'unit-1', t: 'Unit 1: LLM basics', g: 'Units', c: 'var(--u1)', u: 1 },
  { id: 'unit-2', t: 'Unit 2: Structured output', g: 'Units', c: 'var(--u2)', u: 2 },
  { id: 'unit-3', t: 'Unit 3: RAG and agents', g: 'Units', c: 'var(--u3)', u: 3 },
  { id: 'unit-4', t: 'Unit 4: Image and GANs', g: 'Units', c: 'var(--u4)', u: 4 },
  { id: 'formulas', t: 'Formula sheet', g: 'Exam tools', c: 'var(--home)' },
  { id: 'numericals', t: 'Numericals', g: 'Exam tools', c: 'var(--home)' },
  { id: 'models', t: 'Models and numbers', g: 'Exam tools', c: 'var(--home)' },
  { id: 'compare', t: 'Comparisons', g: 'Exam tools', c: 'var(--home)' },
  { id: 'quiz', t: 'Slide quizzes', g: 'Exam tools', c: 'var(--home)' },
  { id: 'code', t: 'Code', g: 'Exam tools', c: 'var(--home)' },
  { id: 'prompts', t: 'Sample prompts', g: 'Exam tools', c: 'var(--home)' },
  { id: 'qtop', t: 'Top expected questions', g: 'Exam tools', c: 'var(--home)' },
  { id: 'qbclaude', t: 'QB with Claude answers', g: 'Exam tools', c: 'var(--home)' },
  { id: 'qbank', t: 'QB answered (PES)', g: 'Exam tools', c: 'var(--home)' },
  { id: 'abbr', t: 'Abbreviations', g: 'Exam tools', c: 'var(--home)' },
  { id: 'derivations', t: 'Derivations', g: 'Exam tools', c: 'var(--home)' },
  { id: 'cases', t: 'Case studies', g: 'Exam tools', c: 'var(--home)' },
  { id: 'diagrams', t: 'All diagrams', g: 'Exam tools', c: 'var(--home)' },
  { id: 'starred', t: 'Starred', g: 'Revise', c: 'var(--home)' },
  { id: 'keywords', t: 'Keywords', g: 'Revise', c: 'var(--home)' },
  { id: 'flashcards', t: 'Flashcards', g: 'Revise', c: 'var(--home)' },
  { id: 'papers', t: 'Practice papers', g: 'Revise', c: 'var(--home)' },
];
let done = store.get('peogai_done', {});
function buildRail() {
  const rail = $('#rail'); let last = '';
  rail.innerHTML = `<div class="brand"><b>PEOGAI revision</b><span>UE24AM343AB5 · ESA</span></div>`;
  TABS.forEach(t => {
    if (t.g !== last) { rail.insertAdjacentHTML('beforeend', `<div class="grp">${t.g}</div>`); last = t.g; }
    rail.insertAdjacentHTML('beforeend', `<a class="tab" href="#${t.id}" data-id="${t.id}" style="--tc:${t.c}"><span class="dot"></span>${t.t}<span class="done" id="dn-${t.id}">${done[t.id] ? '✓ revised' : ''}</span></a>`);
  });
  rail.insertAdjacentHTML('beforeend', `<button class="themebtn" id="themebtn" type="button">Toggle light / dark</button>`);
  $('#themebtn').onclick = () => { const r = document.documentElement; const cur = r.dataset.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light'); r.dataset.theme = cur === 'dark' ? 'light' : 'dark'; store.set('peogai_theme', r.dataset.theme); };
  const th = store.get('peogai_theme', null); if (th) document.documentElement.dataset.theme = th;
}
function route() {
  const id = (location.hash || '#home').slice(1);
  const tab = TABS.find(t => t.id === id) || TABS[0];
  $$('section.tabpage').forEach(s => s.hidden = s.id !== 'tab-' + tab.id);
  $$('#rail a.tab').forEach(a => a.removeAttribute('aria-current'));
  const cur = $(`#rail a[data-id="${tab.id}"]`); if (cur) cur.setAttribute('aria-current', 'page');
  document.body.dataset.unit = tab.u || '';
  document.title = 'PEOGAI master revision · ' + tab.t;
  window.scrollTo(0, 0);
  if (tab.id === 'flashcards') fcRender();
}
function toggleDone(id) { done[id] = !done[id]; setTimeout(refreshParts, 0); store.set('peogai_done', done); const el = $('#dn-' + id); if (el) el.textContent = done[id] ? '✓ revised' : ''; $$(`button[data-done="${id}"]`).forEach(b => b.textContent = done[id] ? 'Marked revised ✓' : (b.dataset.label || 'Mark unit as revised')); }

function refreshParts() { $$('.partnav .pill[data-doneid]').forEach(p => p.classList.toggle('isdone', !!done[p.dataset.doneid])); }
function showPart(unit, part, scroll) {
  const page = document.getElementById('tab-unit-' + unit); if (!page) return;
  $$('.part', page).forEach(s => { s.hidden = !(part === 'all' || s.dataset.part === String(part)); });
  $$('.partnav .pill', page).forEach(p => p.setAttribute('aria-selected', String(p.dataset.part === String(part))));
  store.set('peogai_part_' + unit, part);
  if (scroll) { const nav = page.querySelector('.partnav'); if (nav) nav.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
}
function wireParts() {
  $$('.partnav').forEach(nav => { const unit = nav.dataset.unit; const saved = store.get('peogai_part_' + unit, '1'); showPart(unit, saved, false);
    nav.addEventListener('click', e => { const b = e.target.closest('.pill'); if (b) showPart(unit, b.dataset.part, false); }); });
  document.addEventListener('click', e => { const g = e.target.closest('[data-gopart]'); if (!g) return; const unit = g.closest('.tabpage').id.replace('tab-unit-', ''); showPart(unit, g.dataset.gopart, true); });
  refreshParts();
}
function wireDone() { $$('button[data-done]').forEach(b => { const id = b.dataset.done; const lab = b.dataset.label || 'Mark unit as revised'; b.textContent = done[id] ? 'Marked revised ✓' : lab; b.onclick = () => toggleDone(id); }); }

/* ---------- SVG diagram toolkit ---------- */
const NS_DEFS = `<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--muted)"/></marker></defs>`;
let _sid=0;
const svgWrap = (w, h, inner) => { const id='ah'+(++_sid); return `<svg viewBox="0 0 ${w} ${h}" role="img" xmlns="http://www.w3.org/2000/svg">${NS_DEFS.replace('id="ah"','id="'+id+'"')}${inner.split('url(#ah)').join('url(#'+id+')')}</svg>`; };
function txt(x, y, s, o = {}) { const lines = String(s).split('\n'); const fs = o.fs || 13; const lh = fs * 1.25; const y0 = y - ((lines.length - 1) * lh) / 2; return `<text x="${x}" y="${y0}" text-anchor="${o.anchor || 'middle'}" dominant-baseline="central" font-size="${fs}" ${o.b ? 'font-weight="600"' : ''} ${o.fill ? `style="fill:${o.fill}"` : ''}>` + lines.map((l, i) => `<tspan x="${x}" dy="${i ? lh : 0}">${esc(l)}</tspan>`).join('') + '</text>'; }
const box = (x, y, w, h, t, o = {}) => `<rect class="nodebox ${o.alt ? 'alt' : ''}" x="${x}" y="${y}" width="${w}" height="${h}" rx="9" ${o.stroke ? `style="stroke:${o.stroke}"` : ''}/>` + txt(x + w / 2, y + h / 2, t, { fs: o.fs || 13, b: o.b });
const arr = (x1, y1, x2, y2, dash) => `<path class="arrow" d="M${x1} ${y1}L${x2} ${y2}" marker-end="url(#ah)" ${dash ? 'stroke-dasharray="5 4"' : ''}/>`;
function flow(nodes, o = {}) {
  const w = o.w || 118, h = o.h || 58, gx = o.gx || 34, gy = o.gy || 46, per = o.per || nodes.length;
  const rows = Math.ceil(nodes.length / per), W = per * w + (per - 1) * gx + 20, H = rows * h + (rows - 1) * gy + 20 + (o.extraH || 0);
  let s = '';
  nodes.forEach((n, i) => {
    const r = Math.floor(i / per), c0 = i % per, c = (r % 2 && o.snake) ? per - 1 - c0 : c0;
    const x = 10 + c * (w + gx), y = 10 + r * (h + gy);
    n._x = x; n._y = y; s += box(x, y, w, h, n.t, { alt: n.alt, fs: o.fs, b: n.b });
  });
  nodes.forEach((n, i) => {
    if (i === nodes.length - 1) return; const m = nodes[i + 1];
    if (n._y === m._y) { const dir = m._x > n._x ? 1 : -1; s += arr(n._x + (dir > 0 ? w : 0) + dir * 2, n._y + h / 2, m._x + (dir > 0 ? 0 : w) - dir * 2, m._y + h / 2); }
    else s += arr(n._x + w / 2, n._y + h + 2, m._x + w / 2, m._y - 2);
  });
  return svgWrap(W, H, s + (o.after ? o.after(W, H) : ''));
}
const vflow = (nodes, o = {}) => { const w = o.w || 190, h = o.h || 34, g = o.g || 20; let s = ''; nodes.forEach((n, i) => { const y = 8 + i * (h + g); s += box(8, y, w, h, n.t, { alt: n.alt, fs: o.fs || 12.5 }); if (i < nodes.length - 1) s += arr(8 + w / 2, y + h + 1, 8 + w / 2, y + h + g - 1); }); return { svg: s, W: w + 16, H: nodes.length * (h + g) - g + 16 }; };

/* ---------- diagrams registry ---------- */
const DG = {};
const addDG = (id, unit, title, cap, fn) => DG[id] = { unit, title, cap, fn };

addDG('nested', 1, 'AI, ML, DL, GenAI and LLMs', 'Each ring is a subset of the one around it. GenAI creates new content; LLMs are the language-focused GenAI models, built on Transformers.', () => {
  const rings = [['Artificial Intelligence', 150, 0.12], ['Machine Learning', 118, 0.18], ['Deep Learning', 88, 0.26], ['Generative AI', 58, 0.36], ['LLMs', 30, 0.5]];
  let s = ''; rings.forEach(([n, r, a]) => { s += `<circle cx="190" cy="${170 - (150 - r) * .0 - (150 - r) * 0}" r="${r}" style="fill:var(--c);fill-opacity:${a};stroke:var(--c)"/>`; });
  const ys = [34, 68, 102, 134, 168]; rings.forEach(([n], i) => s += txt(190, ys[i] + 2, n, { fs: i === 4 ? 12 : 13, b: true }));
  s += txt(420, 60, 'Examples', { fs: 14, b: true, anchor: 'start' }) + txt(420, 90, 'AI: rule-based expert systems', { anchor: 'start' }) + txt(420, 114, 'ML: supervised classifiers', { anchor: 'start' }) + txt(420, 138, 'DL: CNNs, RNNs', { anchor: 'start' }) + txt(420, 162, 'GenAI: GANs, VAEs, Transformers, diffusion', { anchor: 'start' }) + txt(420, 186, 'LLMs: GPT, BERT, Llama, Gemini', { anchor: 'start' });
  return svgWrap(720, 330, s);
});
addDG('textpipe', 1, 'From text to next token', 'What happens inside one generation step. Temperature, Top-K and Top-P act on the logits, outside the prompt.', () => flow([
  { t: 'Prompt\ntext' }, { t: 'Tokenizer\n(BPE)' }, { t: 'Token IDs' }, { t: 'Embeddings\n+ position' }, { t: 'Transformer\nlayers', alt: 1 }, { t: 'Logits\n(one per token)' }, { t: 'Softmax\nwith T', alt: 1 }, { t: 'Top-K / Top-P\nsampling', alt: 1 }, { t: 'Next token\n(repeat)' }], { per: 5, w: 120, gx: 28 }));
addDG('attention', 1, 'Scaled dot-product attention', 'Order of operations to memorise: multiply, scale, softmax, then multiply by V.', () => flow([
  { t: 'Input X' }, { t: 'Q = XWq\nK = XWk\nV = XWv' }, { t: 'S = Q·Kᵀ', alt: 1 }, { t: 'Divide by √dk', alt: 1 }, { t: 'Softmax\n(row-wise)', alt: 1 }, { t: 'Z = A·V' }], { per: 6, w: 112, gx: 26, h: 64 }));
addDG('transformer', 1, 'Transformer: encoder and decoder', 'Encoder: self-attention sees all positions. Decoder: masked self-attention hides the future, cross-attention reads the encoder output.', () => {
  const e = vflow([{ t: 'Embedding + Positional enc.' }, { t: 'Multi-head self-attention', alt: 1 }, { t: 'Add & Layer norm' }, { t: 'Feed-forward network', alt: 1 }, { t: 'Add & Layer norm' }], { w: 220 });
  const d = vflow([{ t: 'Embedding + Positional enc.' }, { t: 'Masked multi-head attention', alt: 1 }, { t: 'Add & Layer norm' }, { t: 'Cross-attention (K,V from encoder)', alt: 1 }, { t: 'Add & Layer norm' }, { t: 'Feed-forward + Add & Norm', alt: 1 }, { t: 'Linear + Softmax' }], { w: 250 });
  const H = Math.max(e.H, d.H) + 36, W = e.W + d.W + 110;
  return svgWrap(W, H, txt(8 + 110, 12, 'ENCODER (x6)', { fs: 12, b: true }) + `<g transform="translate(0,26)">${e.svg}</g>` + txt(e.W + 90 + 125, 12, 'DECODER (x6)', { fs: 12, b: true }) + `<g transform="translate(${e.W + 80},26)">${d.svg}</g>` + arr(8 + 220, 26 + 20 + 3 * 54 + 17, e.W + 78, 26 + 20 + 3 * 54 + 17, true));
});
addDG('archs', 1, 'Three LLM architectures', 'Pick by task: understand (encoder), generate (decoder), transform one sequence into another (encoder-decoder).', () => {
  const col = (x, title, lines, sub) => box(x, 10, 210, 40, title, { b: 1, alt: 1 }) + lines.map((l, i) => box(x, 62 + i * 48, 210, 38, l)).join('') + txt(x + 105, 62 + lines.length * 48 + 14, sub, { fs: 12 });
  return svgWrap(720, 300, col(6, 'Encoder-only: BERT', ['Bidirectional self-attention', '[CLS] token, masked LM', 'Fine-tune for tasks'], 'Classification, NER, search') + col(256, 'Decoder-only: GPT', ['Causal (masked) attention', 'Predicts next token', 'Autoregressive'], 'Chat, text generation') + col(506, 'Encoder-decoder: T5, BART', ['Encoder reads input', 'Decoder writes output', 'Pre-train: corrupt + rebuild'], 'Translation, summarisation'));
});
addDG('tempbars', 1, 'Temperature reshapes the distribution', 'Logits [2.5, 2.0, 1.0, 0.0]. Low T sharpens (near greedy), T = 1 is unchanged, high T flattens (more random).', () => {
  const z = [2.5, 2.0, 1.0, 0.0], Ts = [0.3, 1, 2]; let s = ''; const bw = 34, gap = 12;
  Ts.forEach((T, gi) => { const p = softmax(z, T), x0 = 30 + gi * 230; s += txt(x0 + 80, 16, 'T = ' + T, { b: 1 }); p.forEach((v, i) => { const h = v * 150, x = x0 + i * (bw + gap); s += `<rect x="${x}" y="${190 - h}" width="${bw}" height="${h}" rx="4" style="fill:var(--c);fill-opacity:${.45 + .15 * (3 - i) / 3}"/>` + txt(x + bw / 2, 190 - h - 9, v.toFixed(2), { fs: 11 }) + txt(x + bw / 2, 204, 'ABCD'[i], { fs: 12 }); }); });
  return svgWrap(720, 222, s);
});
addDG('ladder', 1, 'Prompting techniques ladder', 'From simplest to most structured. CoT = a chain, ToT = a tree with search and backtracking, GoT = a graph that can merge thoughts.', () => flow([
  { t: 'Zero-shot\nno examples' }, { t: 'One-shot\n1 example' }, { t: 'Few-shot\nseveral examples' }, { t: 'Chain of\nThought', alt: 1 }, { t: 'Tree of\nThoughts', alt: 1 }, { t: 'Graph of\nThoughts', alt: 1 }], { per: 6, w: 104, gx: 24 }));
addDG('rlhf', 1, 'Alignment: RLHF', 'Human preferences train a reward model; the policy is then optimised against it. RLAIF (Anthropic, Constitutional AI) replaces human labels with AI feedback guided by a constitution.', () => flow([
  { t: 'Supervised\nfine-tuning' }, { t: 'Humans rank\noutputs' }, { t: 'Train reward\nmodel', alt: 1 }, { t: 'Optimise policy\nwith RL (PPO)', alt: 1 }, { t: 'Aligned\nmodel' }], { per: 5, w: 120, gx: 30 }));

addDG('slide', 2, 'Sliding window chunking', 'Window W = 5, step S = 2 on a 10-character string: overlap = W − S = 3. Chunks start at 0, 2, 4; the final character J is missed unless a partial chunk is kept.', () => {
  const t = 'ABCDEFGHIJ'.split(''); let s = ''; t.forEach((c, i) => s += `<rect x="${20 + i * 44}" y="14" width="40" height="34" rx="5" class="nodebox alt"/>` + txt(40 + i * 44, 31, c, { b: 1 }));
  const wins = [[0, 'C1: ABCDE'], [2, 'C2: CDEFG'], [4, 'C3: EFGHI'], [6, 'C4 (partial): GHIJ']];
  wins.forEach(([st, l], k) => { const len = st === 6 ? 4 : 5; s += `<rect x="${20 + st * 44}" y="${66 + k * 34}" width="${len * 44 - 4}" height="26" rx="6" style="fill:var(--c);fill-opacity:${k === 3 ? .18 : .32};stroke:var(--c)${k === 3 ? ';stroke-dasharray:4 3' : ''}"/>` + txt(24 + st * 44 + (len * 44) / 2, 79 + k * 34, l, { fs: 12, b: 1 }); });
  s += txt(420, 195, 'overlap = 5 − 2 = 3 (60%)', { fs: 13, b: 1 });
  return svgWrap(480, 205, s);
});
addDG('chains', 2, 'Four ways to combine long documents', 'Stuff = everything in one call. Map-reduce = summarise each chunk in parallel, then merge. Refine = update a running summary sequentially. Map re-rank = answer each chunk with a score, keep the best.', () => {
  const small = (x, y, t, alt) => box(x, y, 64, 30, t, { alt, fs: 11 });
  let s = txt(90, 16, 'Stuff', { b: 1 }) + small(10, 30, 'c1 c2 c3', 1) + arr(42, 60, 42, 84) + small(10, 86, 'LLM') + arr(42, 116, 42, 138) + small(10, 140, 'Output');
  s += txt(290, 16, 'Map-reduce', { b: 1 }) + [0, 1, 2].map(i => small(180 + i * 70, 30, 'c' + (i + 1), 1) + arr(212 + i * 70, 60, 212 + i * 70, 78) + small(180 + i * 70, 80, 'sum' + (i + 1))).join('') + [0, 1, 2].map(i => arr(212 + i * 70, 112, 290, 136)).join('') + box(250, 138, 80, 30, 'reduce', { alt: 1, fs: 11 });
  s += txt(560, 16, 'Refine', { b: 1 }) + small(430, 30, 'c1', 1) + arr(494, 45, 520, 45) + small(522, 30, 'sum1') + arr(586, 45, 612, 45) + small(614, 30, '+ c2 → sum2', 0) + arr(646, 60, 646, 90) + small(614, 92, '+ c3 → sum3') + arr(646, 122, 646, 144) + small(614, 146, 'Output');
  s += txt(590, 195, 'Map re-rank: run each chunk, score confidence, pick best answer', { fs: 12 });
  return svgWrap(720, 215, s);
});
addDG('lcel', 2, 'A LangChain chain (LCEL)', 'prompt | model | parser. The format instructions from the parser are placed in the prompt so the model returns parseable output.', () => flow([
  { t: 'Prompt\ntemplate\n{placeholders}' }, { t: 'Chat model\n(System / Human / AI)', alt: 1 }, { t: 'Output parser\n(JSON, list, Pydantic)', alt: 1 }, { t: 'Structured\nresult' }], { w: 150, h: 70, gx: 40, after: (W) => `<path class="arrow" d="M${10 + 3 * 190 - 100} 92 C ${W - 200} 128, 150 128, 80 92" stroke-dasharray="5 4" marker-end="url(#ah)"/>` + txt(W / 2, 134, 'get_format_instructions() goes back into the prompt', { fs: 11.5 }) , extraH: 40 }));
addDG('chunktypes', 2, 'Chunking strategies at a glance', 'Choose by structure vs meaning. Overlap protects ideas that straddle a boundary.', () => {
  const rows = [['Fixed-size', 'Simple, predictable', 'Cuts mid-sentence'], ['Sliding window', 'Overlap keeps context', 'Redundant tokens'], ['Sentence-based', 'Natural units', 'Uneven sizes'], ['Recursive', 'Paragraph, sentence, word fallback', 'Sizes vary'], ['Semantic', 'Splits where meaning shifts', 'Slower, costlier']];
  let s = box(10, 8, 140, 30, 'Strategy', { b: 1, alt: 1 }) + box(158, 8, 240, 30, 'Strength', { b: 1, alt: 1 }) + box(406, 8, 200, 30, 'Watch out', { b: 1, alt: 1 });
  rows.forEach((r, i) => { const y = 46 + i * 38; s += box(10, y, 140, 32, r[0], { fs: 12.5 }) + box(158, y, 240, 32, r[1], { fs: 12.5 }) + box(406, y, 200, 32, r[2], { fs: 12.5 }); });
  return svgWrap(620, 244, s);
});

addDG('rag', 3, 'RAG pipeline', 'Ingestion happens once, offline. The query path runs on every question. The same embedding model must embed both chunks and questions.', () => {
  let s = txt(10, 14, 'INGESTION', { anchor: 'start', fs: 12, b: 1 });
  const a = ['Documents', 'Chunk', 'Embed', 'Vector DB'], b = ['Question', 'Embed query', 'Retrieve top-k', 'Augment prompt', 'LLM answer'];
  a.forEach((t, i) => { s += box(10 + i * 150, 28, 120, 46, t, { alt: i > 0 && i < 3 }); if (i < 3) s += arr(132 + i * 150, 51, 158 + i * 150, 51); });
  s += txt(10, 106, 'QUERY', { anchor: 'start', fs: 12, b: 1 });
  b.forEach((t, i) => { s += box(10 + i * 142, 120, 116, 46, t, { alt: i === 2 }); if (i < 4) s += arr(128 + i * 142, 143, 150 + i * 142, 143); });
  s += arr(10 + 3 * 150 + 60, 76, 10 + 2 * 142 + 58, 118, true) + txt(430, 196, 'Retrieval reads the vector DB built during ingestion', { fs: 12 });
  return svgWrap(740, 210, s);
});
addDG('ivf', 3, 'IVF: cluster first, then search', 'Query goes to the nearest centroid (nprobe = 1) and FLAT search runs only inside that cluster. nprobe = k equals FLAT with 100% recall.', () => {
  const A = [[70, 100], [95, 130], [60, 150], [100, 85]], B = [[270, 120], [300, 150], [250, 160], [290, 95]], Q = [150, 125];
  let s = `<circle cx="80" cy="120" r="62" style="fill:var(--c);fill-opacity:.12;stroke:var(--c)"/><circle cx="278" cy="128" r="62" style="fill:var(--c);fill-opacity:.07;stroke:var(--muted);stroke-dasharray:4 3"/>`;
  A.forEach(p => s += `<circle cx="${p[0]}" cy="${p[1]}" r="5" style="fill:var(--c)"/>`); B.forEach(p => s += `<circle cx="${p[0]}" cy="${p[1]}" r="5" style="fill:var(--muted)"/>`);
  s += `<path d="M80 120l-9 9M71 120l9 9" style="stroke:var(--ink);stroke-width:2"/><path d="M278 128l-9 9M269 128l9 9" style="stroke:var(--ink);stroke-width:2"/>`;
  s += `<path d="M${Q[0]} ${Q[1] - 9}l8 14h-16z" style="fill:var(--bad)"/>` + txt(Q[0], Q[1] + 22, 'query', { fs: 12 }) + txt(80, 40, 'Cluster A (probed)', { b: 1, fs: 12 }) + txt(278, 40, 'Cluster B (skipped)', { fs: 12 }) + txt(80, 206, 'centroid ✕', { fs: 11.5 });
  s += arr(Q[0] - 8, Q[1] - 2, 112, 118);
  s += txt(520, 70, '1 Train: k-means → k centroids', { anchor: 'start', fs: 13 }) + txt(520, 100, '2 Index: assign to nearest centroid', { anchor: 'start', fs: 13 }) + txt(520, 130, '3 Query: pick nprobe nearest centroids', { anchor: 'start', fs: 13 }) + txt(520, 160, '4 FLAT search inside only', { anchor: 'start', fs: 13 }) + txt(520, 200, 'Rule of thumb: k ≈ √N', { anchor: 'start', fs: 13, b: 1 });
  return svgWrap(780, 230, s);
});
addDG('hnsw', 3, 'HNSW: layers like a skip list', 'Enter at the top sparse layer, move greedily to the closest node, drop a layer, repeat down to Layer 0 and return top-k. ef_search is the candidate-list size.', () => {
  const L = [[2, [[300, 40]]], [1, [[140, 110], [300, 110], [470, 110]]], [0, [[60, 180], [140, 180], [220, 180], [300, 180], [380, 180], [470, 180], [550, 180]]]];
  let s = ''; L.forEach(([l, ns]) => { const y = ns[0][1]; s += txt(10, y, 'Layer ' + l, { anchor: 'start', fs: 12, b: 1 }) + `<line x1="40" x2="590" y1="${y}" y2="${y}" style="stroke:var(--line)"/>`; ns.forEach((n, i) => { if (i) s += `<line x1="${ns[i - 1][0]}" y1="${y}" x2="${n[0]}" y2="${n[1]}" style="stroke:var(--muted);stroke-width:1.4"/>`; }); });
  L.forEach(([l, ns]) => ns.forEach(n => s += `<circle cx="${n[0]}" cy="${n[1]}" r="8" style="fill:var(--c)"/>`));
  s += `<line x1="300" y1="48" x2="300" y2="172" style="stroke:var(--bad);stroke-dasharray:5 4;stroke-width:1.6" marker-end="url(#ah)"/>` + txt(430, 62, 'enter here, go greedy', { fs: 12 }) + txt(520, 222, 'ℓ = ⌊ −ln(u) × mL ⌋ , mL = 1 / ln M', { fs: 12.5, b: 1 });
  return svgWrap(640, 240, s);
});
addDG('react', 3, 'ReAct loop', 'Reason and act in turns until the model can answer. The scratchpad of Thought/Action/Observation is the shared context.', () => {
  let s = box(250, 8, 140, 44, 'Thought', { alt: 1 }) + box(470, 80, 140, 44, 'Action\n(tool + input)') + box(250, 150, 140, 44, 'Observation', { alt: 1 }) + box(30, 80, 140, 44, 'Final answer', { b: 1 });
  s += arr(392, 30, 520, 78) + arr(520, 126, 392, 172) + arr(248, 172, 150, 126) + arr(150, 80, 248, 36, true) + txt(120, 160, 'enough info?', { fs: 12 }) + txt(430, 205, 'Tools: Search, Calculator, DB, CSV agent', { fs: 12 });
  return svgWrap(640, 215, s);
});
addDG('plan', 3, 'Plan-and-Execute (BabyAGI, AutoGPT)', 'ReAct uses one LLM for both jobs. Plan-and-Execute splits a planner and an executor around shared state. BabyAGI runs execution, task-creation and prioritisation agents in a loop, storing results in Chroma/Weaviate.', () => {
  let s = box(10, 20, 150, 60, 'Planner LLM\ncreates + orders tasks', { alt: 1 }) + box(250, 20, 150, 60, 'Executor LLM\nuses tools', { alt: 1 }) + box(130, 120, 190, 50, 'Shared state: objective,\ncurrent + completed tasks') + arr(162, 50, 248, 50) + arr(325, 82, 250, 120) + arr(120, 120, 80, 82);
  s += box(470, 8, 190, 40, 'execution_agent') + box(470, 66, 190, 40, 'task_creation_agent') + box(470, 124, 190, 40, 'prioritization_agent') + txt(565, 188, 'loop + vector DB memory', { fs: 12 }) + arr(565, 50, 565, 64) + arr(565, 108, 565, 122);
  return svgWrap(690, 205, s);
});
addDG('memory', 3, 'Which memory to pick', 'Window keeps the last K turns; token buffer cuts by tokens; summary compresses; summary-buffer keeps recent turns exact plus a summary of older ones.', () => {
  const rows = [['ConversationBufferMemory', 'Everything', 'No limit', 'Short chats'], ['…BufferWindowMemory', 'Last K', 'K', 'Recent context only'], ['…SummaryMemory', 'Summary', 'Compressed', 'Long chats, saves tokens'], ['…SummaryBufferMemory', 'Recent + summary', 'max_token_limit', 'Detail + older context'], ['…TokenBufferMemory', 'Recent', 'max_token_limit', 'Strict token budget']];
  let s = [['Type', 10, 190], ['Keeps', 204, 120], ['Limit', 328, 120], ['Best for', 452, 190]].map(([t, x, w]) => box(x, 8, w, 30, t, { b: 1, alt: 1 })).join('');
  rows.forEach((r, i) => { const y = 44 + i * 36, xs = [[10, 190], [204, 120], [328, 120], [452, 190]]; r.forEach((c, j) => s += box(xs[j][0], y, xs[j][1], 30, c, { fs: 11.5 })); });
  return svgWrap(660, 232, s);
});
addDG('optloop', 3, 'Prompt optimisation loop', 'DSPy, AdalFlow and TextGrad all follow this loop. You must define the metric first. Never touch the test set while optimising.', () => flow([
  { t: 'Task +\nexamples' }, { t: 'Generate\ncandidate prompts' }, { t: 'Run on\ndev examples', alt: 1 }, { t: 'Score with\nmetric', alt: 1 }, { t: 'Keep best,\nimprove', alt: 1 }, { t: 'Final score\non test set' }], { per: 6, w: 104, gx: 22, h: 62 }));
addDG('indexchoice', 3, 'Choosing a vector index', 'Decision framework from the slides: FLAT for exact or small, IVF for large with memory limits, HNSW for production RAG.', () => {
  let s = box(220, 6, 220, 44, 'Need exact results\nor N < 50K?', { alt: 1 }) + box(20, 100, 180, 50, 'FLAT\n(IndexFlatL2)') + box(240, 82, 200, 44, 'Large (100K–10M)\nand memory-limited?', { alt: 1 }) + box(250, 170, 180, 50, 'IVF (IndexIVFFlat)\ntune nprobe') + box(480, 100, 190, 66, 'HNSW (IndexHNSWFlat)\nproduction RAG, high recall\ntune ef_search');
  s += arr(220, 40, 110, 98) + txt(130, 62, 'yes', { fs: 12 }) + arr(330, 52, 335, 80) + txt(352, 68, 'no', { fs: 12 }) + arr(340, 128, 340, 168) + txt(360, 148, 'yes', { fs: 12 }) + arr(442, 106, 478, 120) + txt(462, 98, 'no', { fs: 12 });
  return svgWrap(690, 235, s);
});

addDG('diffusion', 4, 'Diffusion: forward and reverse', 'Forward adds noise in many small steps. The trained network reverses it step by step, guided by the text prompt.', () => {
  let s = ''; for (let i = 0; i < 6; i++) { const x = 20 + i * 112, n = i / 5; s += `<rect x="${x}" y="40" width="84" height="64" rx="8" style="fill:var(--c);fill-opacity:${1 - .8 * n};stroke:var(--c)"/>` + `<g style="opacity:${n}">` + [...Array(14)].map((_, k) => `<circle cx="${x + 8 + ((k * 37 + i * 11) % 68)}" cy="${48 + ((k * 23 + i * 7) % 50)}" r="2.2" style="fill:var(--muted)"/>`).join('') + '</g>' + txt(x + 42, 120, i === 0 ? 'x₀ real image' : i === 5 ? 'x_T noise' : 'x' + i, { fs: 12 }); }
  s += arr(30, 20, 650, 20) + txt(340, 10, 'Forward: add noise', { fs: 12, b: 1 }) + arr(650, 150, 30, 150) + txt(340, 168, 'Reverse: denoise with prompt guidance', { fs: 12, b: 1 });
  return svgWrap(700, 182, s);
});
addDG('sd', 4, 'Stable Diffusion (latent diffusion)', 'Noise and denoising happen in a compressed latent space, which is why it is called latent diffusion. Seed fixes the starting noise; CFG sets how strongly the prompt steers.', () => flow([
  { t: 'Prompt text' }, { t: 'Text encoder\n(CLIP / T5)', alt: 1 }, { t: 'Random latent\nnoise (seed)' }, { t: 'U-Net denoises\nN steps (CFG)', alt: 1 }, { t: 'VAE decoder' }, { t: 'Image\npixels' }], { per: 6, w: 108, gx: 24, h: 62 }));
addDG('gan', 4, 'GAN training loop', 'D maximises V (learn to tell real from fake). G minimises it, or in practice minimises −ln D(G(z)), to fool D. Equilibrium: D = 0.5.', () => {
  let s = box(10, 20, 90, 44, 'Noise z', {}) + arr(102, 42, 140, 42) + box(142, 20, 100, 44, 'Generator G', { alt: 1 }) + arr(244, 42, 290, 42) + box(292, 20, 90, 44, 'G(z) fake') + box(292, 110, 90, 44, 'x real') + arr(384, 42, 430, 80) + arr(384, 132, 430, 96) + box(432, 62, 120, 50, 'Discriminator D\n(binary classifier)', { alt: 1 }) + arr(554, 87, 590, 87) + box(592, 62, 90, 50, 'Real = 1\nFake = 0');
  s += `<path class="arrow" d="M640 112 C 640 190, 190 190, 190 66" stroke-dasharray="5 4" marker-end="url(#ah)"/>` + txt(410, 184, 'gradient back to G, and to D', { fs: 12 });
  return svgWrap(700, 205, s);
});
addDG('video', 4, 'Text-to-video pipeline', 'Same idea as images, plus time. Space-time patches are small 3D cubes of video (area × a few frames) that a Transformer treats like tokens.', () => flow([
  { t: 'Prompt\n(+ start image)' }, { t: 'Text encoder\nT5 / LLM', alt: 1 }, { t: 'Video latent\nnoise: frames×H×W' }, { t: 'Denoise with\nspace + time\nattention', alt: 1 }, { t: '3D VAE\ndecoder' }, { t: 'Frames\n(+ audio)' }], { per: 6, w: 108, gx: 24, h: 70 }));
addDG('blog', 4, 'AI blog-writing pipeline', 'One big prompt is generic. Splitting the work gives control, grounding and testability. Meta-prompting lets the LLM write the image prompt.', () => flow([
  { t: 'Interview\nthe user' }, { t: 'Topic research\n(search + summarise)' }, { t: 'Generate\noutline', alt: 1 }, { t: 'Write each section\nwith context that fits', alt: 1 }, { t: 'Style prompt\nvariants' }, { t: 'Meta-prompt\nimage prompts', alt: 1 }], { per: 6, w: 108, gx: 24, h: 70 }));
addDG('mj', 4, 'Midjourney: ten core techniques', 'Format, art style, reverse engineering (/describe), quality boosters, negative prompts (--no = ::-0.5), weighted terms (::), image prompting, inpainting, outpainting (Zoom Out), consistent characters.', () => {
  const t = ['1 Format\nmodifiers', '2 Art style\nmodifiers', '3 Reverse\nengineering', '4 Quality\nboosters', '5 Negative\nprompts', '6 Weighted\nterms', '7 Image\nprompting', '8 Inpainting', '9 Outpainting', '10 Consistent\ncharacters']; let s = '';
  t.forEach((x, i) => { s += box(10 + (i % 5) * 134, 10 + Math.floor(i / 5) * 72, 120, 56, x, { alt: i % 2 === 0, fs: 12.5 }); }); return svgWrap(690, 150, s);
});
addDG('ft', 4, 'Fine-tuning image models', 'DreamBooth updates weights (5–30 images, ~800 steps, trigger token like zwx). Textual Inversion learns only an embedding. LoRA trains small low-rank layers.', () => {
  const r = [['DreamBooth', 'Updates model weights', '~2 GB model, most common'], ['Textual Inversion', 'New token embedding', 'Weights unchanged, weaker'], ['LoRA', 'Small low-rank layers', 'Cheap, promising'], ['Hypernetworks', 'Net that generates layers', 'Experimental']];
  let s = box(10, 8, 150, 30, 'Method', { b: 1, alt: 1 }) + box(168, 8, 220, 30, 'How it works', { b: 1, alt: 1 }) + box(396, 8, 230, 30, 'Notes', { b: 1, alt: 1 });
  r.forEach((row, i) => s += box(10, 46 + i * 38, 150, 32, row[0], { fs: 12.5 }) + box(168, 46 + i * 38, 220, 32, row[1], { fs: 12.5 }) + box(396, 46 + i * 38, 230, 32, row[2], { fs: 12.5 }));
  return svgWrap(640, 204, s);
});

addDG('nlpline', 1, 'Evolution of NLP', 'From statistical text representation to parallel attention. Each step fixed a limit of the one before.', () => flow([
  { t: 'TF-IDF\n(1990s)\nstatistical text\nrepresentation' }, { t: 'RNN\n(2000s)\nsequential\nmodelling', alt: 1 }, { t: 'LSTM / GRU\n(2010s)\nbetter memory', alt: 1 }, { t: 'Transformers\n(2017+)\nattention, parallel' }], { per: 4, w: 150, h: 84, gx: 36 }));
addDG('tokpipe', 1, 'Text to embeddings', 'Slide example: "This is an example." Each token gets an integer ID from the vocabulary, then a learned embedding vector.', () => {
  const toks = ['This', 'is', 'an', 'example', '.'], ids = [40134, 2052, 133, 389, 12]; let s = txt(10, 14, 'Text → tokens → token IDs → embedding vectors', { anchor: 'start', b: 1, fs: 12.5 });
  toks.forEach((t, i) => { const x = 20 + i * 118; s += box(x, 36, 100, 32, t, { alt: 1 }) + arr(x + 50, 70, x + 50, 90) + box(x, 92, 100, 32, String(ids[i])) + arr(x + 50, 126, x + 50, 146) + [0, 1, 2].map(k => `<rect x="${x + 6 + k * 30}" y="148" width="26" height="22" rx="4" class="nodebox alt"/>`).join(''); });
  s += txt(300, 188, 'each ID selects one learned dense vector (e.g. 768 numbers)', { fs: 12 }); return svgWrap(620, 204, s);
});
addDG('bpeflow', 1, 'BPE tokenisation process', 'Characters first, then repeatedly merge the most frequent adjacent pair into one token; final tokens are looked up as IDs.', () => flow([
  { t: 'Input word\n"unbelievable"' }, { t: 'Character\ntokenisation\nu n b e l i e v a b l e', alt: 1 }, { t: 'Subword merging\n(most frequent\npair first)', alt: 1 }, { t: 'Final tokens\n[un, believ, able]\nIDs [11784, 1302, 634]' }], { per: 4, w: 150, h: 78, gx: 34, fs: 12 }));
addDG('cbow', 1, 'CBOW vs Skip-gram', 'Both are shallow networks: input, projection (one hidden layer), output. CBOW sums the context vectors to predict the centre word. Skip-gram takes the centre word and predicts each context word.', () => {
  const side = (x0, title, ins, outs, sum) => { let s = txt(x0 + 120, 14, title, { b: 1 }) + txt(x0 + 10, 34, 'INPUT', { fs: 11, anchor: 'start' }) + txt(x0 + 120, 34, 'PROJECTION', { fs: 11 }) + txt(x0 + 240, 34, 'OUTPUT', { fs: 11 });
    ins.forEach((l, i) => { const y = 46 + i * (150 / Math.max(ins.length, 1)) + (ins.length === 1 ? 54 : 0); s += box(x0, y, 56, 28, l, { fs: 11 }); s += arr(x0 + 58, y + 14, x0 + 104, 118 + 14 - (ins.length === 1 ? 0 : 0)); });
    s += box(x0 + 106, 104, 28, 28, sum ? 'Σ' : '', { alt: 1 });
    outs.forEach((l, i) => { const y = 46 + i * (150 / Math.max(outs.length, 1)) + (outs.length === 1 ? 54 : 0); s += arr(x0 + 136, 118, x0 + 200, y + 14); s += box(x0 + 202, y, 62, 28, l, { fs: 11 }); }); return s; };
  const c = ['w(t−2)', 'w(t−1)', 'w(t+1)', 'w(t+2)'];
  return svgWrap(640, 215, side(10, 'CBOW: context → word', c, ['w(t)'], true) + side(340, 'Skip-gram: word → context', ['w(t)'], c, false) + txt(320, 205, 'Example: "The dog barked loudly" — CBOW: {The, barked} → dog · Skip-gram: dog → {The, barked}', { fs: 11.5 }));
});
addDG('embspace', 1, 'Meaning as geometry', 'Similar words cluster. Related words (long, longer, longest) line up; country–capital pairs share a direction. Famous check: king − man + woman ≈ queen.', () => {
  const pts = [['eagle', 150, 60], ['duck', 215, 48], ['goose', 190, 92], ['squirrel', 280, 100], ['Germany', 90, 180], ['Berlin', 150, 160], ['England', 80, 232], ['London', 140, 215], ['long', 330, 190], ['longer', 380, 175], ['longest', 440, 205]];
  let s = `<line x1="40" y1="260" x2="40" y2="14" class="arrow" marker-end="url(#ah)"/><line x1="40" y1="260" x2="520" y2="260" class="arrow" marker-end="url(#ah)"/>` + txt(280, 276, 'first dimension', { fs: 11 }) + txt(20, 130, '2nd', { fs: 11 }) + `<ellipse cx="190" cy="70" rx="80" ry="42" style="fill:var(--c);fill-opacity:.12;stroke:var(--c)"/>`;
  pts.forEach(([n, x, y]) => s += `<circle cx="${x}" cy="${y}" r="5" style="fill:var(--c)"/>` + txt(x + 8, y - 9, n, { fs: 11.5, anchor: 'start' }));
  s += txt(190, 20, 'birds', { fs: 11, b: 1 }); return svgWrap(540, 290, s);
});
addDG('qkv', 1, 'Q, K, V as a search engine', 'Slide analogy: a search query is matched against keys (page titles); the top-ranked keys return their values (the pages). In attention every word makes its own query, key and value.', () => {
  let s = box(10, 60, 110, 46, 'Query\n"transformer model"', { alt: 1, fs: 12 }) + arr(122, 83, 170, 50) + arr(122, 83, 170, 120) + arr(122, 83, 170, 190);
  ['Key 1 (IBM)\n"What is a Transformer Model?"', 'Key 2 (NVIDIA)\n"What is a Transformer Model?"', 'Key 3 (Wikipedia)\n"Transformer (deep learning)"'].forEach((k, i) => { const y = 26 + i * 70; s += box(172, y, 220, 44, k, { fs: 11 }) + arr(394, y + 22, 430, y + 22) + box(432, y, 130, 44, 'Value:\nthe page itself', { alt: 1, fs: 11.5 }); });
  s += txt(300, 240, 'similarity(Query, Key) → rank → return the Values of the top keys', { fs: 12, b: 1 });
  s += txt(300, 262, 'Attention: scores = q·kᵢ, softmax → weights, output = weighted sum of values', { fs: 12 }); return svgWrap(580, 280, s);
});
addDG('bertin', 1, 'BERT input = three embeddings summed', 'Token + segment + position embedding for every token. [CLS] starts the input, [SEP] separates sentences, [MASK] hides a word in pre-training.', () => {
  const toks = ['[CLS]', 'my', 'dog', '[SEP]', 'he', '[MASK]', '[SEP]'], seg = ['A', 'A', 'A', 'A', 'B', 'B', 'B']; let s = '';
  toks.forEach((t, i) => { const x = 130 + i * 74; s += box(x, 10, 66, 28, t, { alt: t[0] === '[', fs: 11.5 }) + box(x, 52, 66, 28, 'E_' + seg[i], { fs: 11.5 }) + box(x, 94, 66, 28, 'E_' + i, { fs: 11.5 }) + box(x, 136, 66, 28, 'sum', { alt: 1, fs: 11.5 }); });
  s += txt(8, 24, 'Token emb.', { anchor: 'start', fs: 11.5 }) + txt(8, 66, 'Segment emb.', { anchor: 'start', fs: 11.5 }) + txt(8, 108, 'Position emb.', { anchor: 'start', fs: 11.5 }) + txt(8, 150, 'Input to encoder', { anchor: 'start', fs: 11.5, b: 1 }); return svgWrap(660, 176, s);
});
addDG('recchunk', 2, 'Recursive chunking', 'Try the biggest separator first (paragraph); if a piece is still too big, fall back to sentence, then word/token, until the size limit is met.', () => {
  let s = box(240, 6, 150, 34, 'Document', { alt: 1 }) + box(130, 66, 140, 34, 'Paragraph branch', { alt: 1 }) + box(360, 66, 140, 34, 'Paragraph branch', { alt: 1 }) + arr(300, 42, 220, 64) + arr(330, 42, 420, 64);
  [90, 160, 390, 460].forEach((x, i) => { s += box(x - 28, 126, 60, 30, 'Sentence', { fs: 11 }); s += arr(i < 2 ? 200 : 430, 102, x + 2, 124); });
  [70, 130, 190].forEach((x, i) => s += box(x - 22, 184, 48, 26, 'Word', { fs: 10.5, alt: 1 }) + arr(x + 2, 158, x + 2, 182)); s += txt(520, 200, 'split on "\\n\\n", then "\\n", then " "', { fs: 11 }); return svgWrap(640, 220, s);
});
addDG('semshift', 2, 'Semantic chunking', 'Compare embeddings of adjacent sentences. A dip in cosine similarity marks a shift in topic; cut there.', () => {
  let s = `<line x1="40" y1="20" x2="40" y2="170" class="arrow"/><line x1="40" y1="170" x2="560" y2="170" class="arrow"/>` + txt(24, 30, '1', { fs: 11 }) + txt(24, 100, '0.5', { fs: 11 }) + txt(24, 170, '0', { fs: 11 });
  s += `<path d="M40 40 L140 44 L190 40 L215 150 L240 46 L330 42 L390 44 L415 148 L440 48 L560 44" style="fill:none;stroke:var(--c);stroke-width:2.2"/>`;
  [215, 415].forEach(x => s += `<line x1="${x}" y1="20" x2="${x}" y2="170" style="stroke:var(--bad);stroke-dasharray:5 4"/>` + txt(x, 186, 'shift in meaning', { fs: 11.5, b: 1 })); s += txt(120, 14, 'Topic A', { fs: 11.5 }) + txt(320, 14, 'Topic B', { fs: 11.5 }) + txt(490, 14, 'Topic C', { fs: 11.5 }) + txt(300, 204, 'cosine similarity between adjacent sentence embeddings', { fs: 11.5 }); return svgWrap(600, 214, s);
});
addDG('chunktrade', 2, 'Chunk-size trade-off', 'Small chunks: precise but thin context. Large chunks: rich context but diluted precision. Chunk size also drives cost, latency and recall in RAG.', () => {
  const rows = [['Small chunks', '95% precision / low context', .95], ['Large chunks', '90% context richness / lower precision', .9], ['Retrieval speed', '70% efficiency (complex indexing)', .7]]; let s = '';
  rows.forEach(([a, b, v], i) => { const y = 14 + i * 56; s += txt(8, y + 16, a, { anchor: 'start', b: 1, fs: 12.5 }) + `<rect x="170" y="${y}" width="380" height="30" rx="15" style="fill:var(--surface2);stroke:var(--line)"/><rect x="170" y="${y}" width="${380 * v}" height="30" rx="15" style="fill:var(--c);fill-opacity:.55"/>` + txt(184, y + 15, b, { anchor: 'start', fs: 12 }); }); return svgWrap(570, 186, s);
});
addDG('hotpot', 3, 'ReAct vs other prompting (HotpotQA example)', 'Question: besides the Apple Remote, what other device can control the program Apple Remote was designed to interact with? Standard says "iPod" (wrong). CoT reasons but guesses (wrong). Act-only searches but cannot conclude (wrong). ReAct interleaves Thought and Act and answers correctly (keyboard function keys).', () => {
  const c = [['Standard', 'Answer: iPod', 0], ['CoT (reason only)', 'Thought only → "iPhone, iPad, iPod Touch"', 0], ['Act-only', 'Act: Search[...] → Obs ... Finish[yes]', 0], ['ReAct (Thought + Act + Obs)', 'Thought → Search → Obs → Thought → ... → keyboard function keys', 1]]; let s = '';
  c.forEach(([a, b, ok], i) => { const y = 10 + i * 50; s += box(8, y, 170, 38, a, { alt: ok, fs: 12, b: ok }) + box(186, y, 400, 38, b, { fs: 11.5, alt: ok }) + txt(610, y + 19, ok ? '✓' : '✗', { fs: 22, b: 1, fill: ok ? 'var(--good)' : 'var(--bad)' }); }); return svgWrap(640, 214, s);
});

addDG('attnwin', 1, 'Reference window: RNN vs LSTM/GRU vs attention', 'Slide example: "As the animal entered the forest, ... blending it into the shadows of the towering trees." What can "it" still see? RNN: only a short window. LSTM/GRU: slightly longer. Attention: every word at once, so "it" links straight to "animal".', () => {
  const w = ['As', 'the', 'animal', 'entered', 'the', 'forest', '...', 'blending', 'it', 'into', 'the', 'shadows', 'of', 'the', 'towering', 'trees'];
  const bw = 40, x0 = 10; let s = '';
  const rows = [['RNN window', 7, 'short: "animal" is out of reach'], ['LSTM / GRU window', 4, 'a bit longer, still fades'], ['Attention window', 0, 'all words; it → animal']];
  rows.forEach(([lab, start, note], r) => {
    const y = 30 + r * 78; s += txt(x0, y - 16, lab + ' (' + note + ')', { anchor: 'start', b: 1, fs: 11.5 });
    w.forEach((t, i) => { const on = i >= start; s += `<rect x="${x0 + i * (bw + 2)}" y="${y}" width="${bw}" height="26" rx="5" style="fill:${on ? 'var(--c)' : 'none'};fill-opacity:${on ? 0.45 : 1};stroke:var(--c);stroke-opacity:${on ? 1 : 0.35}"/>` + txt(x0 + i * (bw + 2) + bw / 2, y + 13, t, { fs: 9.5 }); });
  });
  const ax = x0 + 2 * (bw + 2) + bw / 2, ix = x0 + 8 * (bw + 2) + bw / 2;
  s += `<path d="M${ix} 216 C ${ix} 246, ${ax} 246, ${ax} 216" fill="none" class="arrow" style="stroke:var(--c);stroke-width:2" marker-end="url(#ah)"/>` + txt((ax + ix) / 2, 252, 'high attention weight: "it" → "animal"', { fs: 11 });
  return svgWrap(690, 266, s);
});
addDG('seqpar', 1, 'Sequential (RNN) vs parallel (Transformer)', 'RNN: word t waits for word t−1, so time grows with length and the context vector must hold the whole sentence. Transformer: all words enter together; scores for every pair come from one matrix product QKᵀ, and each head runs independently.', () => {
  let s = txt(10, 12, 'RNN / LSTM: one step at a time (not parallelisable)', { anchor: 'start', b: 1, fs: 12 });
  ['I', 'want', 'to', 'eat'].forEach((t, i) => { const x = 20 + i * 120; s += box(x, 28, 80, 30, t, { fs: 12 }); if (i < 3) s += arr(x + 82, 43, x + 118, 43); });
  s += arr(440, 43, 500, 43) + box(502, 22, 160, 42, 'context vector\n(whole sentence\nin one vector)', { alt: 1, fs: 10.5 });
  s += txt(10, 92, 'Transformer: all words together, every pair scored at once', { anchor: 'start', b: 1, fs: 12 });
  ['I', 'want', 'to', 'eat'].forEach((t, i) => { const x = 20 + i * 120; s += box(x, 110, 80, 30, t, { fs: 12 }); s += arr(x + 40, 142, x + 40, 168); });
  s += box(20, 170, 440, 34, 'Q·Kᵀ / √d_k → softmax → ·V   (n × n matrix in one product)', { alt: 1, fs: 11.5 }) + arr(462, 187, 500, 187) + box(502, 166, 160, 42, 'h heads in parallel\n→ concat → W_O', { fs: 10.5 });
  return svgWrap(680, 222, s);
});

addDG('attnarrows', 1, 'Self-attention as arrows between words', 'Slide examples: "it" attends strongly to "animal"; "its" attends strongly to "Law". Thicker, darker arc = higher attention weight. Attention inside one sentence is self-attention; between two different sentences (e.g. "I want to eat" and "main khana chahta hoon") it is cross-attention.', () => {
  const draw = (words, from, links, y0) => {
    const bw = 76, gap = 6; let s = ''; const cx = i => 10 + i * (bw + gap) + bw / 2;
    words.forEach((t, i) => { s += `<rect x="${10 + i * (bw + gap)}" y="${y0}" width="${bw}" height="28" rx="6" style="fill:${i === from ? 'var(--c)' : 'none'};fill-opacity:${i === from ? 0.4 : 1};stroke:var(--c)"/>` + txt(cx(i), y0 + 14, t, { fs: 11 }); });
    links.forEach(([to, wt]) => { const x1 = cx(from), x2 = cx(to), h = 18 + Math.abs(x1 - x2) / 7; s += `<path d="M${x1} ${y0} C ${x1} ${y0 - h}, ${x2} ${y0 - h}, ${x2} ${y0 - 1}" fill="none" style="stroke:var(--c);stroke-width:${1 + wt * 6};stroke-opacity:${0.25 + wt * 0.75}" /><polygon points="${x2 - 4},${y0 - 8} ${x2 + 4},${y0 - 8} ${x2},${y0 - 1}" style="fill:var(--c);fill-opacity:${0.4 + wt * 0.6}"/>`; });
    return s;
  };
  let s = draw(['The', 'animal', "didn't", 'cross', 'because', 'it', 'was', 'too', 'tired'], 5, [[1, 0.62], [0, 0.05], [3, 0.1], [8, 0.2], [5, 0.12]], 90);
  s += txt(10, 150, '"it" refers to "animal" (high weight)', { anchor: 'start', fs: 11.5 });
  s += draw(['The', 'Law', 'will', 'never', 'be', 'perfect,', 'but', 'its', 'application', 'should', 'be', 'just'].slice(0, 9), 7, [[1, 0.7], [8, 0.35], [0, 0.08], [2, 0.05]], 235);
  s += txt(10, 295, '"its" refers to "Law" (high weight); the matrix of all such weights is the attention filter', { anchor: 'start', fs: 11.5 });
  return svgWrap(740, 310, s);
});

addDG('tfarch', 1, 'Transformer architecture (from the slides)', 'Slides 30–59. Encoder (left) turns "the dog safely" into context; decoder (right) is auto-regressive: it starts from <start>, feeds each predicted word back, and stops at <end>. Cross-attention takes K, V from the encoder and Q from the decoder. Original paper: 6 + 6 layers, d_model 512, 8 heads, d_ff 2048, vocabulary 37,000.', () => {
  const bw = 230, ex = 30, dx = 350, W = 640, gap = 16, base = 512;
  let s = '', pos = {};
  const stack = (x, items, name) => { let y = base; items.forEach((it, i) => { const h = it.h; y -= h; s += box(x, y, bw, h, it.t, { fs: 10.5, alt: it.alt ? 1 : 0 }); pos[name + i] = { y, h }; if (i < items.length - 1) { s += arr(x + bw / 2, y, x + bw / 2, y - gap + 1); y -= gap; } }); return y; };
  const enc = [{ t: 'Input embeddings (d_model = 512)\n"the dog safely" → vectors', h: 40 }, { t: 'Positional encoding (sin / cos) added', h: 30, alt: 1 }, { t: 'Multi-Head (Self) Attention\n8 heads, Q K V from the input', h: 44 }, { t: 'Add (residual) & Layer Norm', h: 26, alt: 1 }, { t: 'Feed-Forward Network\nlinear → ReLU → linear (d_ff 2048)', h: 44 }, { t: 'Add (residual) & Layer Norm', h: 26, alt: 1 }];
  const dec = [{ t: 'Output embeddings\n<start>, "crossed", ...', h: 40 }, { t: 'Positional encoding added', h: 30, alt: 1 }, { t: 'Masked Multi-Head (Self) Attention\n−∞ on future words before softmax', h: 44 }, { t: 'Add & Layer Norm', h: 26, alt: 1 }, { t: 'Multi-Head (Cross) Attention\nQ from decoder · K, V from encoder', h: 44 }, { t: 'Add & Layer Norm', h: 26, alt: 1 }, { t: 'Feed-Forward Network', h: 34 }, { t: 'Add & Layer Norm', h: 26, alt: 1 }];
  const etop = stack(ex, enc, 'e'), dtop = stack(dx, dec, 'd');
  s += `<rect x="${ex - 12}" y="${etop - 28}" width="${bw + 24}" height="${base - etop + 40}" rx="10" fill="none" style="stroke:var(--c);stroke-dasharray:5 4"/>` + txt(ex + bw / 2, etop - 16, 'ENCODER  ×6 layers', { b: 1, fs: 12 });
  s += `<rect x="${dx - 12}" y="${dtop - 28}" width="${bw + 24}" height="${base - dtop + 40}" rx="10" fill="none" style="stroke:var(--c);stroke-dasharray:5 4"/>` + txt(dx + bw / 2, dtop - 16, 'DECODER  ×6 layers', { b: 1, fs: 12 });
  // encoder context to cross attention (decoder index 4)
  const ca = pos['d4'], ey = etop - 40;
  s += `<path d="M${ex + bw / 2} ${etop - 28} L ${ex + bw / 2} ${etop - 44} L ${dx - 20} ${etop - 44} L ${dx - 20} ${ca.y + ca.h / 2} L ${dx - 1} ${ca.y + ca.h / 2}" fill="none" class="arrow" marker-end="url(#ah)"/>` + txt(ex + bw + 36, etop - 56, 'context → K, V', { fs: 10.5, b: 1 });
  // top of decoder
  s += arr(dx + bw / 2, dtop - 28, dx + bw / 2, dtop - 44) + box(dx, dtop - 72, bw, 26, 'Linear (d_model × |V|)', { fs: 10.5, alt: 1 }) + arr(dx + bw / 2, dtop - 72, dx + bw / 2, dtop - 86) + box(dx, dtop - 112, bw, 26, 'Softmax → highest-probability word', { fs: 10.5 });
  s += `<path d="M${dx + bw + 2} ${dtop - 99} L ${dx + bw + 22} ${dtop - 99} L ${dx + bw + 22} ${base + 6} L ${dx + bw / 2 + 20} ${base + 6} L ${dx + bw / 2 + 20} ${base - 1}" fill="none" class="arrow" marker-end="url(#ah)"/>` + txt(dx + bw + 8, base + 44, 'predicted word fed back until <end> (auto-regressive)', { fs: 10.5, anchor: 'end' });
  s += txt(ex + bw / 2, base + 22, 'Training: decoder gets the ground-truth words (teacher forcing)', { fs: 10.5, anchor: 'start' }).replace('text-anchor="middle"', 'text-anchor="start"');
  return svgWrap(W + 20, base + 60, s);
});

(function () {
  const bw = 230;
  const stackDraw = (x, items, base, gap = 16) => { let s = '', y = base, ys = []; items.forEach((it, i) => { y -= it.h; s += box(x, y, bw, it.h, it.t, { fs: 10.5, alt: it.alt ? 1 : 0 }); ys.push([y, it.h]); if (i < items.length - 1) { s += arr(x + bw / 2, y, x + bw / 2, y - gap + 1); y -= gap; } }); return { s, top: y, ys }; };
  const frame = (x, top, base, label) => `<rect x="${x - 12}" y="${top - 28}" width="${bw + 24}" height="${base - top + 40}" rx="10" fill="none" style="stroke:var(--c);stroke-dasharray:5 4"/>` + txt(x + bw / 2, top - 16, label, { b: 1, fs: 12 });
  const note = (x, y, lines, w = 190) => { let s = ''; lines.forEach((l, i) => s += txt(x, y + i * 16, l, { anchor: 'start', fs: 10.5 })); return s; };

  addDG('gptarch', 1, 'Decoder-only architecture (GPT)', 'Slide workflow: previous tokens → masked self-attention → feed-forward layers → next-token prediction. No encoder, so there is no cross-attention block. GPT-1 (2018): stacked decoder blocks, trained on BookCorpus (about 7,000 books), 117 million parameters. Output is fed back (autoregressive).', () => {
    const base = 470, x = 30;
    const st = stackDraw(x, [{ t: 'Input tokens (prompt so far)\n"The dog safely"', h: 40 }, { t: 'Token embeddings + positional encoding', h: 32, alt: 1 }, { t: 'Masked Multi-Head Self-Attention\n(each token sees only previous tokens)', h: 46 }, { t: 'Add (residual) & Layer Norm', h: 26, alt: 1 }, { t: 'Feed-Forward Network\nlinear → ReLU → linear', h: 44 }, { t: 'Add (residual) & Layer Norm', h: 26, alt: 1 }], base);
    let s = st.s + frame(x, st.top, base, 'DECODER BLOCK  ×N  (GPT-1: 12 blocks)');
    s += arr(x + bw / 2, st.top - 28, x + bw / 2, st.top - 44) + box(x, st.top - 70, bw, 26, 'Linear (d_model × |V|)', { fs: 10.5, alt: 1 }) + arr(x + bw / 2, st.top - 70, x + bw / 2, st.top - 84) + box(x, st.top - 110, bw, 26, 'Softmax → next-token probabilities', { fs: 10.5 }) + arr(x + bw / 2, st.top - 110, x + bw / 2, st.top - 124) + box(x, st.top - 150, bw, 26, 'Next token (e.g. "crossed")', { fs: 10.5, alt: 1 });
    s += `<path d="M${x + bw + 2} ${st.top - 137} L ${x + bw + 24} ${st.top - 137} L ${x + bw + 24} ${base + 8} L ${x + bw / 2} ${base + 8} L ${x + bw / 2} ${base + 1}" fill="none" class="arrow" marker-end="url(#ah)"/>` + txt(x + bw + 32, (st.top + base) / 2, 'append the new token and\nrun again (autoregressive)', { anchor: 'start', fs: 10.5 });
    s += note(x + bw + 40, st.top - 120, ['Uses: text generation, language modelling,', 'code generation, dialogue systems', 'Examples: GPT family, GROVER', 'Autoregressive: P(next token | previous tokens)', 'Not used for understanding-only tasks as a', 'bidirectional encoder is']);
    return svgWrap(640, base + 30, s);
  });

  addDG('bertarch', 1, 'Encoder-only architecture (BERT)', 'Slide: BERT = four modules: tokenizer, embedding layer, transformer encoder stack with self-attention, and a task head that outputs probability distributions over tokens. Bidirectional: every word attends to words on both sides. Not a generative model. Pre-trained on Wikipedia (2.5B words) and BookCorpus (800M words); fine-tuned (all parameters) on tasks such as SQuAD.', () => {
    const base = 345, x = 30;
    const st = stackDraw(x, [{ t: '1  Tokenizer\ntext → integer sequence ([CLS] … [SEP])', h: 44 }, { t: '2  Embedding layer\ntoken + segment + position (summed)', h: 46, alt: 1 }, { t: '3  Transformer encoder stack\nbidirectional multi-head self-attention + FFN', h: 56 }, { t: '4  Task head\nprobabilities over tokens / classes', h: 44, alt: 1 }], base, 18);
    let s = st.s + frame(x, st.top, base, 'BERT (encoder-only)');
    s += txt(x + bw / 2, st.top - 52, 'contextual representation of every token', { fs: 11, b: 1 }) + arr(x + bw / 2, st.top - 28, x + bw / 2, st.top - 40);
    const rx = x + bw + 50;
    s += txt(rx, 60, 'Pre-training: Masked LM', { anchor: 'start', b: 1, fs: 12 }) + note(rx, 80, ['Input: my dog is [MASK]', 'Mask a word, predict it from the words', 'on BOTH sides (self-supervised, no labels)']);
    s += txt(rx, 160, 'Special tokens', { anchor: 'start', b: 1, fs: 12 }) + note(rx, 180, ['[CLS]  first token, used for classification', '[SEP]  separates sentence A and B', '[MASK] hides a word in pre-training']);
    s += txt(rx, 260, 'Fine-tune for downstream tasks', { anchor: 'start', b: 1, fs: 12 }) + note(rx, 280, ['Sentiment analysis (movie review)', 'Question answering (SQuAD)', 'NER (names, places, organisations)', 'POS tagging', 'Updates ALL parameters (encoder + new head)']);
    s += txt(rx, 380, 'Variants', { anchor: 'start', b: 1, fs: 12 }) + note(rx, 400, ['RoBERTa (Facebook)', 'MT-DNN (Microsoft)']);
    return svgWrap(700, 440, s);
  });

  addDG('bartarch', 1, 'Encoder-decoder architecture (BART, T5)', 'Slide: BART = bidirectional encoder (like BERT) reading corrupted text + left-to-right autoregressive decoder (like GPT) that reconstructs the original. Workflow: input tokens → encoder → context → decoder → output tokens. Examples: T5, BART, MarianMT, mBART.', () => {
    const base = 366, ex = 20, dx = 330;
    const enc = stackDraw(ex, [{ t: 'Corrupted input text', h: 34 }, { t: 'Embeddings + positions', h: 28, alt: 1 }, { t: 'Bidirectional encoder stack\n(self-attention both directions)', h: 50 }], base);
    const dec = stackDraw(dx, [{ t: 'Shifted output tokens (<start>, …)', h: 34 }, { t: 'Embeddings + positions', h: 28, alt: 1 }, { t: 'Masked self-attention\n(left-to-right)', h: 40 }, { t: 'Cross-attention (K, V from encoder)', h: 40, alt: 1 }, { t: 'Feed-forward', h: 28 }, { t: 'Linear + Softmax → next token', h: 30, alt: 1 }], base);
    let s = enc.s + dec.s + frame(ex, enc.top, base, 'ENCODER') + frame(dx, dec.top, base, 'DECODER');
    const cy = dec.ys[3][0] + dec.ys[3][1] / 2;
    s += `<path d="M${ex + bw / 2} ${enc.top - 28} L ${ex + bw / 2} ${enc.top - 44} L ${dx - 22} ${enc.top - 44} L ${dx - 22} ${cy} L ${dx - 1} ${cy}" fill="none" class="arrow" marker-end="url(#ah)"/>` + txt(ex + bw + 20, enc.top - 56, 'context', { fs: 10.5, b: 1 });
    s += arr(dx + bw / 2, dec.top - 28, dx + bw / 2, dec.top - 46) + box(dx, dec.top - 74, bw, 26, 'Original text reconstructed', { fs: 10.5 });
    s += note(ex, base + 34, ['Uses: translation, summarisation, text-to-text,', 'speech-to-text.   T5 = Text-to-Text Transfer Transformer;', 'mBART = Multilingual BART']);
    return svgWrap(620, base + 100, s);
  });

  addDG('bartnoise', 1, 'BART pre-training: five noise functions', 'Slide: (1) corrupt the document with a noise function, (2) the model learns to reconstruct the original. Document rotation example: pick "fox" and the document becomes "fox jumps over the lazy dog The quick brown".', () => {
    const rows = [['Token masking', 'random tokens → [MASK]', 'The quick [MASK] fox jumps [MASK] the lazy dog'], ['Token deletion', 'random tokens removed', 'The quick fox jumps the lazy dog'], ['Text infilling', 'a span → a single [MASK]', 'The quick [MASK] the lazy dog'], ['Sentence permutation', 'sentences shuffled', 'Sentence 2. Sentence 3. Sentence 1.'], ['Document rotation', 'rotate around a random token', 'fox jumps over the lazy dog The quick brown']];
    let s = txt(10, 14, 'Original: "The quick brown fox jumps over the lazy dog"', { anchor: 'start', b: 1, fs: 12 });
    rows.forEach((r, i) => { const y = 34 + i * 48; s += box(10, y, 150, 34, r[0], { fs: 11, alt: 1 }) + txt(172, y + 17, r[1], { anchor: 'start', fs: 10.5 }) + box(330, y, 330, 34, r[2], { fs: 10.5 }); });
    s += txt(335, 286, '↓ BART encoder-decoder learns to reconstruct the original text', { anchor: 'start', fs: 11, b: 1 });
    return svgWrap(680, 300, s);
  });
})();

addDG('bartft', 1, 'BART fine-tuning (three uses)', 'Slide: BART is versatile. Classification: the same input goes to both encoder and decoder and the final decoder token state is classified. Generation: fine-tune directly for summarisation and dialogue (autoregressive decoder). Translation: BART acts as a pre-trained decoder and a new encoder is learned for the source language.', () => {
  const row = (y, title, parts, note) => { let s = txt(10, y, title, { anchor: 'start', b: 1, fs: 12 }); parts.forEach((p, i) => { const x = 10 + i * 160; s += box(x, y + 14, 138, 42, p, { fs: 10.5, alt: i % 2 }); if (i < parts.length - 1) s += arr(x + 140, y + 35, x + 158, y + 35); }); return s + txt(10 + parts.length * 160 + 6, y + 35, note, { anchor: 'start', fs: 10.5 }); };
  let s = row(14, '1  Sequence classification', ['Input text', 'Encoder\n(input also to decoder)', 'Final decoder token state', 'Classifier → label'], '');
  s += row(94, '2  Generation (summarisation, dialogue)', ['Source text', 'Encoder', 'Autoregressive decoder', 'Generated summary / reply'], '');
  s += row(174, '3  Machine translation', ['Source language text', 'NEW encoder (learned)', 'Pre-trained BART decoder', 'Target language text'], '');
  s += txt(10, 262, 'Pre-training: corrupt text (masking, deletion, infilling, sentence permutation, rotation) → reconstruct the original', { anchor: 'start', fs: 11 });
  return svgWrap(700, 280, s);
});
/* ---- dg8: diagrams for the Top expected questions tab ---- */
addDG('hybrid', 3, 'Hybrid retrieval: BM25 + dense, then re-rank', 'Run keyword (sparse) and meaning (dense) search in parallel, fuse the two ranked lists (score blend or reciprocal-rank fusion), then re-rank the short list. BM25 catches exact codes and names; dense catches synonyms and paraphrase.', () => {
  let s = box(10, 98, 112, 52, 'User query', { b: 1 });
  s += box(178, 22, 190, 62, 'BM25 (sparse)\nexact words, IDs, codes');
  s += box(178, 164, 190, 62, 'Dense embeddings\nmeaning, synonyms', { alt: 1 });
  s += arr(124, 116, 176, 62) + arr(124, 132, 176, 196);
  s += box(424, 98, 150, 52, 'Fuse the lists\n(blend / RRF)');
  s += arr(370, 56, 422, 112) + arr(370, 196, 422, 138);
  s += box(628, 98, 158, 52, 'Re-rank top-N\n(ColBERT / cross-enc.)', { alt: 1, fs: 11.5 });
  s += arr(576, 124, 626, 124);
  s += box(836, 98, 118, 52, 'Top-k chunks\n→ LLM prompt');
  s += arr(788, 124, 834, 124);
  return svgWrap(964, 248, s);
});
addDG('retevo', 3, 'Evolution of retrieval', 'Each step fixes a weakness of the one before. TF-IDF counts words; BM25 stops repeated words from dominating; dense vectors match meaning; ColBERT keeps token-level detail.', () => {
  const N = [['TF-IDF', 'frequency × rarity\nweak: counts grow\nwithout limit'], ['BM25', 'adds TF saturation (k₁)\n+ length norm (b)\nweak: exact words only'], ['Dense embeddings', 'one vector per chunk,\nmatches meaning\nweak: loses detail'], ['ColBERT', 'one vector per token,\nMaxSim scoring\nprecise, more storage']];
  let s = '';
  N.forEach((n, i) => { const x = 10 + i * 232; s += box(x, 14, 196, 108, '', { alt: i % 2 }) + txt(x + 98, 36, n[0], { b: 1, fs: 14 }) + txt(x + 98, 84, n[1], { fs: 11 }); if (i < 3) s += arr(x + 198, 68, x + 228, 68); });
  return svgWrap(950, 136, s);
});
addDG('sparsedense', 1, 'Sparse count vector vs dense embedding', 'Sparse: one slot per vocabulary word (e.g. 50,000), almost all zeros, no notion of similarity. Dense: 300 learned numbers, every slot used, similar words end up close together.', () => {
  let s = txt(10, 16, 'Sparse (count / one-hot), 50,000 dims', { anchor: 'start', b: 1, fs: 12 });
  const v = [0, 0, 0, 1, 0, 0, 0, 0, 2, 0, 0, 0, 0, 1, 0, 0, 0, 0];
  v.forEach((a, i) => { s += `<rect class="nodebox ${a ? 'alt' : ''}" x="${10 + i * 34}" y="28" width="32" height="30" rx="4"/>` + txt(26 + i * 34, 43, a, { fs: 11 }); });
  s += txt(10 + 18 * 34 + 8, 43, '… 49,982 more (mostly 0)', { anchor: 'start', fs: 11 });
  s += txt(10, 92, 'Dense (Word2Vec / GloVe), 300 dims', { anchor: 'start', b: 1, fs: 12 });
  const d = ['0.21', '-0.4', '0.07', '0.63', '-0.12', '0.9', '0.33', '-0.8', '0.05', '0.48', '-0.2', '0.71'];
  d.forEach((a, i) => { s += `<rect class="nodebox alt" x="${10 + i * 52}" y="104" width="50" height="30" rx="4"/>` + txt(35 + i * 52, 119, a, { fs: 11 }); });
  s += txt(10 + 12 * 52 + 8, 119, '… 288 more', { anchor: 'start', fs: 11 });
  s += txt(10, 168, 'Sparse: huge, no similarity (king and queen share no slot).   Dense: compact, king ≈ queen, king − man + woman ≈ queen.', { anchor: 'start', fs: 11.5 });
  return svgWrap(780, 184, s);
});
addDG('qplan', 3, 'Query planning: request → task graph (DAG)', 'The planner LLM turns one request into a Pydantic QueryPlan: tasks with ids and dependency lists. Tasks with no dependency run first (can run in parallel); a task waits for its dependencies; the last task assembles the answer.', () => {
  let s = box(10, 80, 118, 56, 'User request', { b: 1 });
  s += box(170, 80, 130, 56, 'Planner LLM\n→ QueryPlan', { alt: 1 });
  s += arr(130, 108, 168, 108);
  s += box(350, 20, 120, 44, 'Task 1\n(no deps)') + box(350, 152, 120, 44, 'Task 2\n(no deps)');
  s += arr(302, 98, 348, 46) + arr(302, 118, 348, 172);
  s += box(520, 86, 130, 44, 'Task 3\ndeps: [1, 2]', { alt: 1 });
  s += arr(472, 44, 518, 100) + arr(472, 174, 518, 118);
  s += box(700, 86, 124, 44, 'Final answer\n(merge results)');
  s += arr(652, 108, 698, 108);
  s += txt(10, 214, 'Schema: QueryPlan { tasks: [ Task { id, query, dependencies: [ids] } ] }   |   direct answering has no plan, so multi-step goals get lost', { anchor: 'start', fs: 11 });
  return svgWrap(840, 230, s);
});
addDG('loaders', 2, 'Document loaders → Documents → chunks', 'Every loader (file, web, productivity app, database) returns Document objects with page_content and metadata. load() returns a list; lazy_load() yields one at a time (use for big sources). Splitting and embedding come next.', () => {
  let s = box(10, 14, 150, 40, 'PDF / CSV / text (file)') + box(10, 62, 150, 40, 'Web page / URL', { alt: 1 }) + box(10, 110, 150, 40, 'Notion / Drive (apps)') + box(10, 158, 150, 40, 'SQL / APIs', { alt: 1 });
  s += box(230, 70, 170, 74, 'Loader\n(BaseLoader)\n.load() / .lazy_load()', { b: 1, fs: 11.5 });
  [34, 82, 130, 178].forEach(y => { s += arr(162, y, 228, 107); });
  s += box(470, 56, 210, 102, 'Document\npage_content = text\nmetadata = {source, page}', { alt: 1, fs: 12 });
  s += arr(402, 107, 468, 107);
  s += box(740, 70, 130, 74, 'Text splitter\n→ chunks → embed');
  s += arr(682, 107, 738, 107);
  return svgWrap(890, 212, s);
});
addDG('icl', 1, 'Zero-shot, few-shot and CoT prompts', 'All three rely on in-context learning: the task is inferred from the prompt, with no weight update. Few-shot adds worked examples; CoT adds the reasoning steps themselves.', () => {
  const C = [['Zero-shot', 'Instruction only', 'Classify the review:\n"Great battery life."\n→ ?'], ['Few-shot', 'Instruction + examples', '"Loved it" → Positive\n"Broke in a day" → Negative\n"Great battery life." → ?'], ['Few-shot CoT', 'Examples show the steps', 'Q: 48 − 15 + 12 = ?\nA: 48 − 15 = 33, 33 + 12 = 45.\nQ: (new problem) A: …']];
  let s = '';
  C.forEach((c, i) => { const x = 10 + i * 268; s += box(x, 10, 250, 150, '', { alt: i % 2 }) + txt(x + 125, 32, c[0], { b: 1, fs: 14 }) + txt(x + 125, 52, c[1], { fs: 11, fill: 'var(--muted)' }) + txt(x + 125, 104, c[2], { fs: 11 }); });
  s += txt(10, 184, 'Zero-shot CoT = add "Let\'s think step by step" to the instruction, with no examples.', { anchor: 'start', fs: 11.5 });
  return svgWrap(810, 200, s);
});
addDG('ground', 2, 'Reference-text grounding', 'The prompt supplies the facts and forbids outside knowledge. The model reads from the reference instead of recalling from memory, and can quote it, so unsupported claims are easy to spot.', () => {
  let s = box(10, 10, 170, 44, 'Question') + box(10, 66, 170, 44, 'Reference text\n(policy / retrieved chunks)', { alt: 1, fs: 11.5 }) + box(10, 122, 170, 44, 'Rule: answer ONLY from\nthe text, else say "unknown"', { fs: 11 });
  s += box(260, 56, 120, 64, 'LLM', { b: 1, alt: 1 });
  [32, 88, 144].forEach(y => { s += arr(182, y, 258, 88); });
  s += box(450, 18, 190, 48, 'Answer + quote from\nthe reference');
  s += box(450, 110, 190, 48, 'If not in reference:\n"I don\'t know / escalate"', { alt: 1 });
  s += arr(382, 80, 448, 42) + arr(382, 96, 448, 134);
  return svgWrap(660, 180, s);
});
addDG('decgen', 1, 'Decoder generation: "The dog safely" → "crossed the road"', 'One token per step. Masked self-attention lets each position see only tokens to its left, so the model cannot peek at the answer. Each new token is appended and fed back (autoregressive). In training, the loss compares the predicted token (e.g. "touched") with the true one ("crossed").', () => {
  const R = [['The dog safely', 'crossed'], ['The dog safely crossed', 'the'], ['The dog safely crossed the', 'road'], ['The dog safely crossed the road', '<end>']];
  let s = txt(10, 12, 'Input so far (left-to-right only)', { anchor: 'start', b: 1, fs: 11 }) + txt(500, 12, 'Next token', { anchor: 'start', b: 1, fs: 11 });
  R.forEach((r, i) => { const y = 26 + i * 52; s += box(10, y, 330, 38, r[0], { fs: 12.5 }) + box(370, y, 90, 38, 'Decoder\n(masked)', { alt: 1, fs: 10.5 }) + arr(342, y + 19, 368, y + 19) + arr(462, y + 19, 498, y + 19) + box(500, y, 120, 38, r[1], { alt: 1, b: 1, fs: 13 }); });
  s += txt(10, 246, 'Step 1 sees only [The, dog, safely]; the token "crossed" is added to the input for step 2, and so on until <end>.', { anchor: 'start', fs: 11 });
  return svgWrap(640, 262, s);
});
addDG('lcparts', 2, 'LangChain: the seven components', 'Model I/O talks to the LLM, Retrieval brings in outside data (loaders, splitters, embeddings, vector stores), Chains link steps, Agents choose tools, Memory keeps state, Callbacks log and stream.', () => {
  const C = [['Model I/O', 'prompts, models,\noutput parsers'], ['Document Loaders', 'PDF, web, CSV\n→ Document'], ['Retrieval', 'split, embed,\nvector store, retriever'], ['Chains', 'prompt | model | parser\n(LCEL)'], ['Agents', 'LLM picks tools\nin a loop'], ['Memory', 'conversation state\nacross turns'], ['Callbacks', 'logging, monitoring,\nstreaming']];
  let s = '';
  C.forEach((c, i) => { const col = i % 4, row = Math.floor(i / 4); const x = 10 + col * 205, y = 10 + row * 100; s += box(x, y, 190, 84, '', { alt: i % 2 }) + txt(x + 95, y + 24, c[0], { b: 1, fs: 13.5 }) + txt(x + 95, y + 56, c[1], { fs: 11 }); });
  return svgWrap(840, 212, s);
});
addDG('parserflow', 2, 'Structured output with a parser', 'The parser supplies format instructions that go into the prompt; the LLM returns text; the parser validates it into a typed object (Pydantic) or raises an error you can retry on.', () => {
  let s = box(10, 76, 132, 58, 'Schema\n(Pydantic / JSON)', { alt: 1 });
  s += box(190, 76, 150, 58, 'Prompt + format\ninstructions');
  s += box(390, 76, 100, 58, 'LLM', { alt: 1, b: 1 });
  s += box(540, 76, 130, 58, 'Raw text\n{"name": ...}');
  s += box(720, 76, 120, 58, 'Parser\nvalidates', { alt: 1 });
  s += box(890, 20, 130, 52, 'Typed object\n→ API / DB');
  s += box(890, 138, 130, 52, 'OutputParser-\nException → retry', { alt: 1, fs: 10.5 });
  s += arr(144, 105, 188, 105) + arr(342, 105, 388, 105) + arr(492, 105, 538, 105) + arr(672, 105, 718, 105) + arr(842, 92, 888, 52) + arr(842, 118, 888, 160);
  s += txt(10, 214, 'chain = prompt | llm | parser   (parser.get_format_instructions() fills the prompt)', { anchor: 'start', fs: 11.5 });
  return svgWrap(1040, 232, s);
});
addDG('dspy', 3, 'DSPy: declare, compile, run', 'You declare what the task is (Signature) and compose Modules; a metric plus a few examples lets an optimiser (teleprompter) generate and test prompts and demonstrations. Change the LM and recompile instead of rewriting prompts.', () => {
  const N = ['Signature\ninputs → outputs', 'Module\nPredict / ChainOfThought', 'Metric +\ntrain examples', 'Optimiser\nBootstrapFewShot', 'Compiled program\n(best prompts + demos)'];
  let s = '';
  N.forEach((n, i) => { const x = 10 + i * 172; s += box(x, 20, 150, 66, n, { alt: i % 2, fs: 11.5 }); if (i < 4) s += arr(x + 152, 53, x + 170, 53); });
  s += box(10, 130, 400, 44, 'Hand-written prompt: trial and error,\nbreaks when the model changes', { fs: 11 });
  s += box(450, 130, 400, 44, 'DSPy: change dspy.configure(lm=...)\nand recompile', { alt: 1, fs: 11 });
  return svgWrap(870, 190, s);
});
addDG('adal', 3, 'AdalFlow: a two-Generator pipeline', 'Each Generator wraps a model client and a prompt template. The first Generator\'s output string fills the placeholder of the second (here: summarise, then classify). Parameters (the prompts) can be optimised by AdalFlow\'s trainer.', () => {
  let s = box(10, 62, 130, 56, 'Complaint text', { b: 1 });
  s += box(190, 52, 210, 76, 'Generator 1: summariser\n"Summarize in one sentence:\n{{text}}"', { alt: 1, fs: 11 });
  s += box(450, 62, 140, 56, 'one-sentence\nsummary (.data)');
  s += box(640, 52, 210, 76, 'Generator 2: classifier\n"Classify the sentiment of\n{{sentence}}"', { alt: 1, fs: 11 });
  s += box(900, 62, 110, 56, 'Sentiment\nlabel', { b: 1 });
  s += arr(142, 90, 188, 90) + arr(402, 90, 448, 90) + arr(592, 90, 638, 90) + arr(852, 90, 898, 90);
  s += txt(10, 158, 'Class inherits adal.Component; __init__ builds the Generators (model_client + template); call() runs summariser then passes summary.data as prompt_kwargs to the classifier.', { anchor: 'start', fs: 11 });
  return svgWrap(1020, 176, s);
});
addDG('textgrad', 3, 'TextGrad: Variable → critique → textual gradient → rewrite', 'Like PyTorch, but the "loss" is an LLM critique and the "gradient" is written feedback. TGD asks an LLM to rewrite the Variable using that feedback; repeat until the answer is good.', () => {
  const N = ['Variable\n(answer, requires_grad)', 'BlackboxLLM\nforward pass', 'TextLoss\nevaluation instruction', 'loss.backward()\ncritique → feedback', 'TGD.step()\nrewrite Variable'];
  let s = '';
  N.forEach((n, i) => { const x = 10 + i * 176; s += box(x, 20, 154, 66, n, { alt: i % 2, fs: 11 }); if (i < 4) s += arr(x + 156, 53, x + 174, 53); });
  s += `<path class="arrow" d="M${10 + 4 * 176 + 77} 88 L${10 + 4 * 176 + 77} 126 L87 126 L87 90" marker-end="url(#ah)" stroke-dasharray="5 4"/>`;
  s += txt(450, 112, 'repeat: improved answer is evaluated again', { fs: 11 });
  return svgWrap(890, 140, s);
});
addDG('controlnet', 4, 'ControlNet in AUTOMATIC1111', 'A preprocessor turns your reference image into a control map (edges, depth, pose). The matching ControlNet model forces Stable Diffusion to follow that structure while the prompt sets the style. Preprocessor and model must match.', () => {
  let s = box(10, 70, 120, 56, 'Reference\nimage', { b: 1 });
  s += box(180, 70, 150, 56, 'Preprocessor\nCanny / HED / Depth /\nOpenPose', { alt: 1, fs: 10.5 });
  s += box(380, 70, 120, 56, 'Control map\n(edges / pose)');
  s += box(560, 70, 170, 56, 'Stable Diffusion v1.5\n+ matching ControlNet', { alt: 1, fs: 11 });
  s += box(790, 70, 110, 56, 'New image\nsame layout', { b: 1 });
  s += box(560, 8, 170, 40, 'Text prompt (style)', { fs: 11.5 });
  s += arr(132, 98, 178, 98) + arr(332, 98, 378, 98) + arr(502, 98, 558, 98) + arr(732, 98, 788, 98) + arr(645, 50, 645, 68);
  s += txt(10, 160, 'Canny = sharp edges   SoftEdge/HED = smooth edges   Depth = near/far   OpenPose = body pose   Normal = surface direction', { anchor: 'start', fs: 11 });
  return svgWrap(910, 178, s);
});
addDG('inpaint', 4, 'Inpainting vs outpainting', 'Inpainting keeps the frame and regenerates a masked region (prompt only for what fills the gap). Outpainting keeps the original pixels and generates new image beyond the frame (zoom out).', () => {
  let s = txt(150, 14, 'Inpainting', { b: 1, fs: 14 }) + txt(560, 14, 'Outpainting', { b: 1, fs: 14 });
  s += `<rect class="nodebox" x="30" y="28" width="240" height="150" rx="6"/><rect class="nodebox alt" x="110" y="70" width="80" height="60" rx="4" stroke-dasharray="5 4"/>` + txt(150, 100, 'mask → new\ncontent', { fs: 11 });
  s += txt(150, 214, 'Erase region, prompt only that region.\nMJ: Vary Region\nPhotoshop: Generative Fill\nSD: Img2Img inpaint', { fs: 10.5 });
  s += `<rect class="nodebox alt" x="410" y="28" width="300" height="150" rx="6" stroke-dasharray="5 4"/><rect class="nodebox" x="480" y="60" width="160" height="86" rx="4"/>` + txt(560, 103, 'original\n(kept)', { fs: 11 }) + txt(560, 44, 'generated border', { fs: 10.5 });
  s += txt(560, 214, 'Image grows beyond its frame.\nMJ: Zoom Out / Custom Zoom\nPhotoshop: Generative Expand', { fs: 10.5 });
  return svgWrap(740, 256, s);
});
addDG('promptedit', 4, 'Prompt editing in AUTOMATIC1111', '[cat:dog:0.5] switches once, at 50% of the steps. [cat|dog] alternates every step and blends both. Early steps fix rough shape, later steps fix detail, so the order matters.', () => {
  let s = txt(10, 14, '[cat:dog:0.5]  (20 steps)', { anchor: 'start', b: 1, fs: 12 });
  for (let i = 0; i < 20; i++) s += `<rect class="nodebox ${i < 10 ? '' : 'alt'}" x="${10 + i * 34}" y="26" width="32" height="30" rx="4"/>` + txt(26 + i * 34, 41, i < 10 ? 'cat' : 'dog', { fs: 10 });
  s += txt(10, 82, '[cat|dog]  (alternates every step)', { anchor: 'start', b: 1, fs: 12 });
  for (let i = 0; i < 20; i++) s += `<rect class="nodebox ${i % 2 ? 'alt' : ''}" x="${10 + i * 34}" y="94" width="32" height="30" rx="4"/>` + txt(26 + i * 34, 109, i % 2 ? 'dog' : 'cat', { fs: 10 });
  s += txt(10, 148, 'Step 1 → 20, left to right. First: cat shape then dog details. Second: a cat-dog blend throughout.', { anchor: 'start', fs: 11.5 });
  return svgWrap(700, 164, s);
});
/* ---- dg9: question-specific diagrams (asked for explicitly in the QB) ---- */
const rowf = (y, items, w = 140, gx = 24, h = 58, fs = 11.5, x0 = 10) => items.map((t, i) => { const x = x0 + i * (w + gx); return box(x, y, w, h, t, { alt: i % 2, fs }) + (i < items.length - 1 ? arr(x + w + 2, y + h / 2, x + w + gx - 2, y + h / 2) : ''); }).join('');
const dash = (d) => `<path class="arrow" d="${d}" marker-end="url(#ah)" stroke-dasharray="5 4"/>`;
addDG('embpipe', 3, 'Embedding-search pipeline for 10,000 policy PDFs', 'Ingestion runs once (and on updates); the query path runs on every question. The same embedding model must be used on both sides. Metadata lets you filter before or after similarity search.', () => {
  let s = txt(10, 12, 'A. Ingestion (offline)', { anchor: 'start', b: 1, fs: 12 });
  s += rowf(26, ['10,000 policy PDFs', 'Loader + metadata\n(dept, date, source)', 'Chunking\n300–500 tokens,\n10–15% overlap', 'Embedding model\n(one model for all)', 'Vector DB\nvector + metadata\nHNSW index'], 170, 24, 64, 11.5);
  s += txt(10, 122, 'B. Query (every question)', { anchor: 'start', b: 1, fs: 12 });
  s += rowf(136, ['Employee\nquestion', 'Same embedding\nmodel', 'ANN search +\nmetadata filter', 'Top-k chunks\n(k = 3–5)', 'Prompt: context\n+ question', 'LLM → answer\n+ source cited'], 140, 22, 64, 11.5);
  s += dash('M880 92 L880 120 L322 120 L322 134') ;
  s += txt(10, 224, 'Design choices: chunk size trades precision vs context; overlap protects ideas at boundaries; top-k trades recall vs prompt cost; citations enable checking.', { anchor: 'start', fs: 11 });
  return svgWrap(985, 240, s);
});
addDG('ragdeck', 2, 'Basic RAG pipeline: where LangChain, the vector store and the LLM API sit', 'Blue-outlined boxes are LangChain components. The vector store is the memory; the LLM API only ever sees the question plus the retrieved chunks.', () => {
  const L = 'var(--u2)';
  let s = txt(10, 12, 'Ingestion (offline)', { anchor: 'start', b: 1, fs: 12 });
  const a = ['Proprietary\ndocuments', 'LangChain\nloader + splitter', 'Embedding model\n(OpenAIEmbeddings)', 'Vector store\n(Chroma / FAISS)'];
  a.forEach((t, i) => { const x = 10 + i * 230; s += box(x, 26, 190, 58, t, { alt: i % 2, fs: 12, stroke: (i === 1) ? L : '' }); if (i < 3) s += arr(x + 192, 55, x + 228, 55); });
  s += txt(10, 112, 'Query (online)', { anchor: 'start', b: 1, fs: 12 });
  const b = ['User query', 'LangChain\nretriever', 'Vector store\nsimilarity search', 'LangChain prompt\nchunks + question', 'LLM API\n(OpenAI / Ollama)', 'Response'];
  b.forEach((t, i) => { const x = 10 + i * 152; s += box(x, 126, 134, 58, t, { alt: i % 2, fs: 11, stroke: (i === 1 || i === 3) ? L : '' }); if (i < 5) s += arr(x + 136, 155, x + 150, 155); });
  s += dash('M815 86 L815 108 L388 108 L388 124');
  s += txt(10, 210, 'Same embedding model embeds both the chunks and the query. LangChain glues loaders, splitter, retriever, prompt and LLM into one chain.', { anchor: 'start', fs: 11 });
  return svgWrap(940, 226, s);
});
addDG('legalrag', 3, 'Legal RAG: self-query filter → BM25 → dense re-rank → LLM', 'Cheap, broad stage first (BM25 over 2 million clauses), expensive, precise stage on the short list (dense re-ranking). The self-query step turns "UK, after 2020" into a metadata filter instead of leaving it to similarity.', () => {
  let s = rowf(24, ['User question\n"UK data-breach\nclauses after 2020"', 'Self-query (LLM):\nsemantic part +\nfilter jurisdiction, year', 'Metadata filter\n2M clauses → subset', 'BM25 first stage\ntop-100 keyword\nmatches (fast)', 'Dense re-rank\ntop-100 → top-5\n(embeddings)', 'LLM answer\n+ clause citations'], 150, 22, 76, 11);
  s += txt(10, 128, 'Why this order: filters shrink the pool, BM25 is cheap and catches exact legal terms, dense scoring is costly so it runs on ~100 candidates only.', { anchor: 'start', fs: 11 });
  return svgWrap(1035, 146, s);
});
addDG('memagent', 3, 'Memory-enabled OpenAI Functions agent', 'History is read into the prompt (MessagesPlaceholder) before every run and the new human/AI messages are written back after it. The system message is fixed; the tool call carries several named parameters.', () => {
  let s = box(10, 30, 120, 66, 'User input', { b: 1 });
  s += box(170, 20, 220, 86, 'Prompt\nSystemMessage (custom)\nMessagesPlaceholder("chat_history")\n{input} + agent_scratchpad', { alt: 1, fs: 10.5 });
  s += box(430, 30, 140, 66, 'OpenAI Functions\nagent (LLM)', { fs: 11.5 });
  s += box(610, 30, 160, 66, 'Tool call with\nmultiple parameters\nget_price(item, qty)', { alt: 1, fs: 11 });
  s += box(810, 30, 140, 66, 'Final answer', { b: 1 });
  s += arr(132, 63, 168, 63) + arr(392, 63, 428, 63) + arr(572, 63, 608, 63) + arr(772, 63, 808, 63);
  s += box(250, 160, 260, 54, 'Memory\nConversationBufferWindowMemory(k)', { fs: 11 });
  s += dash('M330 158 L330 108') + dash('M880 98 L880 187 L512 187');
  s += txt(336, 134, 'read history', { anchor: 'start', fs: 10.5 }) + txt(700, 176, 'save_context(input, output)', { fs: 10.5 });
  s += txt(10, 240, 'Production: window or summary-buffer memory keeps the prompt within the token limit; a plain buffer grows without bound.', { anchor: 'start', fs: 11 });
  return svgWrap(960, 256, s);
});
addDG('supportagent', 3, 'Customer-support agent: tools + short-term and long-term memory', 'AgentExecutor loops: the LLM picks a tool and arguments, the tool runs, the observation returns, until the task is done. Short-term memory is this chat; long-term memory lives in a store that survives across sessions.', () => {
  let s = box(10, 86, 130, 56, 'Customer\nmessage', { b: 1 });
  s += box(200, 56, 270, 116, 'AgentExecutor\n(OpenAI Tools / Functions agent)\nLLM decides tool + arguments\n→ observe → repeat until done', { alt: 1, fs: 11.5 });
  s += box(540, 12, 190, 52, 'SQL tool\nlook up the order', { fs: 11 }) + box(540, 82, 190, 52, 'Calculator tool\nrefund amount', { alt: 1, fs: 11 }) + box(540, 152, 190, 52, 'SMS tool\nsend confirmation', { fs: 11 });
  s += box(790, 86, 130, 56, 'Reply to\ncustomer', { b: 1 });
  s += arr(142, 114, 198, 114) + arr(472, 100, 538, 40) + arr(472, 114, 538, 108) + arr(472, 130, 538, 176) + arr(732, 108, 788, 114);
  s += box(200, 232, 270, 46, 'Short-term memory\nbuffer window: this conversation', { fs: 11 }) + box(540, 232, 250, 46, 'Long-term memory\nvector / DB: past tickets, preferences', { alt: 1, fs: 11 });
  s += dash('M335 230 L335 174') + dash('M665 230 L665 208 L440 200 L440 174');
  return svgWrap(940, 296, s);
});
addDG('totree', 3, 'Tree of Thoughts on a route-planning problem', 'Branch: propose several next steps. Evaluate: score each. Prune: drop weak ones. Continue: expand the best. Backtracking: when every child of a node is weak (A below), return to an earlier node and continue with the next-best branch (C).', () => {
  const n = (x, y, t, o = {}) => box(x, y, 120, 44, t, { fs: 11, alt: o.alt });
  let s = n(330, 8, 'Start', { alt: 1 });
  s += n(100, 96, 'A  score 0.8') + n(330, 96, 'B  score 0.3') + n(560, 96, 'C  score 0.7');
  s += arr(390, 54, 160, 94) + arr(390, 54, 390, 94) + arr(390, 54, 620, 94);
  s += n(20, 184, 'A1  0.2  ✗') + n(180, 184, 'A2  0.3  ✗');
  s += arr(150, 142, 80, 182) + arr(170, 142, 240, 182);
  s += n(520, 184, 'C1  0.9', { alt: 1 }) + n(680, 184, 'C2  0.4  ✗');
  s += arr(610, 142, 580, 182) + arr(630, 142, 740, 182);
  s += n(520, 270, 'Goal reached ✓', { alt: 1 }) + arr(580, 230, 580, 268);
  s += txt(390, 160, 'pruned ✗', { fs: 11, fill: 'var(--muted)' });
  s += dash('M140 232 C140 250 300 250 420 156 C470 120 540 110 555 118');
  s += txt(250, 262, 'dead end → backtrack to the next-best branch', { fs: 11 });
  s += txt(10, 330, 'Each level: Branch → Evaluate → Prune → Continue.   Game of 24: ToT ≈ 74% vs CoT ≈ 4%.', { anchor: 'start', fs: 11 });
  return svgWrap(820, 346, s);
});
addDG('babymon', 3, 'Monitored BabyAGI-style research agent', 'Execution, task-creation and prioritisation agents loop around a task list, with a vector DB holding results as memory. A callback handler watches every chain run.', () => {
  let s = `<rect class="nodebox" x="10" y="8" width="900" height="44" rx="9" stroke-dasharray="5 4"/>` + txt(460, 30, 'Callback handler: on_chain_start → count tasks · on_chain_error → log errors · get_openai_callback → total cost', { fs: 11.5 });
  s += box(10, 100, 150, 60, 'Task list\n(objective + queue)', { fs: 11.5 });
  s += box(220, 100, 170, 60, 'Execution agent\n(LLM runs top task)', { alt: 1, fs: 11.5 });
  s += box(450, 100, 190, 60, 'Task creation agent\n(new tasks from result)', { fs: 11.5 });
  s += box(700, 100, 210, 60, 'Prioritization agent\n(reorder the list)', { alt: 1, fs: 11.5 });
  s += arr(162, 130, 218, 130) + arr(392, 130, 448, 130) + arr(642, 130, 698, 130);
  s += dash('M805 162 L805 215 L85 215 L85 162');
  s += box(220, 190, 170, 54, 'Vector DB\n(Chroma / Weaviate)', { fs: 11.5 });
  s += arr(305, 162, 305, 188) + arr(325, 188, 325, 162);
  s += txt(560, 236, 'results stored and recalled as context', { fs: 11 });
  return svgWrap(920, 258, s);
});
addDG('optlabel', 3, 'The prompt-optimisation loop (labelled)', 'Generate → run → score → select, then repeat. Always score every candidate on the same examples so scores are comparable; keep a held-out test set for the final check.', () => {
  let s = rowf(20, ['1  Generate\ncandidate prompts', '2  Run on example\ninputs (dev set)', '3  Score outputs\nwith a metric', '4  Select: keep the\nbest or improve it'], 190, 30, 64, 12);
  s += `<path class="arrow" d="M${10 + 3 * 220 + 95} 86 L${10 + 3 * 220 + 95} 128 L105 128 L105 86" marker-end="url(#ah)" stroke-dasharray="5 4"/>` + txt(460, 118, '5  repeat with the new candidates', { fs: 11.5 });
  s += box(10, 156, 880, 50, 'Stop when: score ≥ target (good enough)  OR  no improvement for several rounds / budget (max rounds or calls) used up', { alt: 1, fs: 12 });
  return svgWrap(900, 220, s);
});
addDG('corgi', 4, 'Diffusion: encode – diffuse – decode for "a corgi on a beach"', 'Training teaches the network to predict noise given the caption. Inference starts from pure noise in latent space and removes it step by step, guided by the prompt embedding, then the decoder makes pixels.', () => {
  let s = txt(10, 12, 'Training (billions of image–caption pairs)', { anchor: 'start', b: 1, fs: 12 });
  s += rowf(26, ['Photo + caption\n"a corgi on a beach"', 'Encoder (VAE)\nimage → latent z₀', 'Forward diffusion\nadd noise step by\nstep → z_t', 'U-Net predicts the\nnoise, given caption\nembedding', 'Loss = true noise −\npredicted noise\n→ update weights'], 172, 22, 70, 11);
  s += txt(10, 128, 'Inference (generate an image)', { anchor: 'start', b: 1, fs: 12 });
  s += rowf(142, ['Prompt\n"a corgi on a beach"', 'Text encoder\n→ text embedding', 'Start: random\nnoise z_T in\nlatent space', 'Denoise T steps\n(U-Net + embedding,\nclassifier-free guidance)', 'Decoder (VAE)\nlatent → pixels\n= the image'], 172, 22, 70, 11);
  return svgWrap(1000, 232, s);
});
addDG('vidspace', 4, 'Video diffusion = image diffusion + time axis', 'Three additions to the image pipeline: a 3D VAE compresses space and time, the latent is cut into space-time patches, and attention also runs across frames (temporal attention).', () => {
  let s = rowf(24, ['Prompt (+ optional\nstart image)', 'Text encoder\n(T5 / LLM)', 'Noisy video latent\nT × H × W', 'Denoiser: space-time\npatches, spatial +\ntemporal attention', '3D VAE decoder\nlatent → frames', 'Video clip\n(+ synced audio)'], 148, 24, 76, 11);
  s += txt(10, 128, 'Training side: real video clip → 3D VAE encoder → latent → add noise → learn to remove it (same objective as image diffusion).', { anchor: 'start', fs: 11 });
  s += txt(10, 150, 'Image diffusion: 2D latent, 2D patches, spatial attention only.   Video: extra time axis, so cost and consistency requirements rise.', { anchor: 'start', fs: 11 });
  return svgWrap(1015, 168, s);
});
addDG('mjcanvas', 4, 'Midjourney consistent character on a 2:1 canvas', 'Half of the canvas always shows the finished character, so the model sees it while generating the other half. Repeat with a new angle each time, then crop.', () => {
  let s = `<rect class="nodebox" x="20" y="16" width="240" height="240" rx="6"/><rect class="nodebox alt" x="260" y="16" width="240" height="240" rx="6" stroke-dasharray="6 4"/>`;
  s += txt(140, 100, 'LEFT HALF', { b: 1, fs: 13 }) + txt(140, 140, 'finished character\n(front view, upscaled)\nkept as the reference', { fs: 11.5 });
  s += txt(380, 100, 'RIGHT HALF', { b: 1, fs: 13 }) + txt(380, 140, 'masked (Vary Region)\nreprompt: "side profile"\n→ new angle generated', { fs: 11.5 });
  s += txt(260, 274, '2 : 1 canvas  (width : height)', { fs: 11.5, b: 1 });
  s += txt(540, 30, 'Procedure', { anchor: 'start', b: 1, fs: 13 });
  ['1  Prompt "two images side by side,\n    … photo booth portrait" on 2:1', '2  Upscale the version you like', '3  Mask the other half (Vary Region)', '4  Reprompt a new angle (side profile)', '5  Repeat: three-quarter, back view;\n    keep one finished view as fixed half', '6  Crop each angle'].forEach((t, i) => { s += txt(540, 66 + i * 40, t, { anchor: 'start', fs: 11 }); });
  return svgWrap(860, 290, s);
});
addDG('ganfull', 4, 'GAN: labelled architecture and data flow', 'Z is the latent space; z is one noise vector sampled from it. G maps z to a fake sample, whose distribution is D′. Real data X has distribution D. The discriminator labels each sample real (1) or fake (0); its loss trains both networks. The aim is D′ ≈ D.', () => {
  let s = box(10, 30, 130, 56, 'Latent space Z\nnoise vector z', { alt: 1, fs: 11.5 });
  s += box(190, 30, 120, 56, 'Generator G', { b: 1 });
  s += box(360, 30, 160, 56, 'Fake sample G(z)\ndistribution D′', { alt: 1, fs: 11.5 });
  s += box(360, 150, 160, 56, 'Real data X\ndistribution D', { fs: 11.5 });
  s += box(580, 90, 150, 64, 'Discriminator\nreal or fake?', { b: 1 });
  s += box(780, 96, 130, 52, 'Output\n1 = real, 0 = fake', { alt: 1, fs: 11 });
  s += arr(142, 58, 188, 58) + arr(312, 58, 358, 58) + arr(522, 58, 578, 108) + arr(522, 178, 578, 138) + arr(732, 122, 778, 122);
  s += dash('M845 150 L845 236 L250 236 L250 88') + dash('M845 150 L845 236 L655 236 L655 156');
  s += txt(540, 252, 'loss back-propagated: updates D (to separate) and G (to fool), in alternating steps', { fs: 11 });
  s += txt(10, 284, 'Closeness of D′ to D: D(x) and D(G(z)) both near 0.5, or a divergence (JSD) between the two distributions.', { anchor: 'start', fs: 11 });
  return svgWrap(930, 300, s);
});
addDG('blog8', 4, 'Eight-stage AI blog-writing pipeline', 'Each stage is a small chain with its own prompt, so it is maintainable (change one chain), logged (inspect each step) and easy to optimise (tune each prompt separately). Read row 1 left to right, then row 2 right to left.', () => flow([
  { t: '1 Topic research\nSerpAPI, Playwright,\nsummaries' }, { t: '2 Expert interview\nInterviewChain,\nPydantic', alt: 1 }, { t: '3 Outline\nLCEL: prompt | LLM\n| parser' }, { t: '4 Text generation\nChroma retrieval,\nOnlyStoreAIMemory', alt: 1 },
  { t: '8 User interface\nGradio', alt: 1 }, { t: '7 Blog image\nmeta-prompt → SDXL' }, { t: '6 Title optimisation\nA/B votes, DSPy', alt: 1 }, { t: '5 Writing style\nstyle prompt' }], { per: 4, w: 200, h: 78, gx: 40, gy: 40, fs: 11.5, snake: 1 }));



function fillDiagrams() {
  $$('figure.diagram[data-dg]').forEach(f => { const d = DG[f.dataset.dg]; if (!d) return; f.innerHTML = `<h4>${d.title}</h4><div class="svgwrap">${d.fn()}</div><figcaption>${d.cap}</figcaption>`; });
}
function buildGallery() {
  const host = $('#gallery'); const unit = host.dataset.f || 'all';
  host.innerHTML = Object.entries(DG).filter(([, d]) => unit === 'all' || String(d.unit) === unit).map(([id, d]) => `<div style="--c:var(--u${d.unit})"><span class="pill" style="background:color-mix(in srgb,var(--u${d.unit}) 14%,var(--surface));color:var(--u${d.unit})">Unit ${d.unit}</span><figure class="diagram" data-dg="${id}" style="--c:var(--u${d.unit})"></figure></div>`).join('');
  fillDiagrams();
}
function wireGallery() { $$('#gal-filters button').forEach(b => b.onclick = () => { $$('#gal-filters button').forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); $('#gallery').dataset.f = b.dataset.f; buildGallery(); }); }

/* ---------- calculators ---------- */
function calcSoftmax() {
  const z = $('#cs-z').value.split(',').map(Number).filter(v => !isNaN(v)); const T = Number($('#cs-t').value), P = Number($('#cs-p').value), K = Number($('#cs-k').value);
  $('#cs-tv').textContent = T.toFixed(2); $('#cs-pv').textContent = P.toFixed(2);
  const p = softmax(z, T), idx = p.map((v, i) => i).sort((a, b) => p[b] - p[a]);
  let cum = 0, keepP = []; for (const i of idx) { keepP.push(i); cum += p[i]; if (cum >= P) break; }
  const keepK = idx.slice(0, K);
  $('#cs-out').innerHTML = `<div class="tablewrap"><table><tr><th>Token</th><th>Logit</th><th class="n">Prob at T</th><th>Distribution</th><th>Top-K</th><th>Top-P</th></tr>` + z.map((v, i) => `<tr><td>${'ABCDEFGH'[i]}</td><td>${v}</td><td class="n">${p[i].toFixed(4)}</td><td style="min-width:120px"><div class="bar"><i style="width:${p[i] * 100}%"></i></div></td><td>${keepK.includes(i) ? '✓' : ''}</td><td>${keepP.includes(i) ? '✓' : ''}</td></tr>`).join('') + `</table></div><p class="mini">Top-P keeps the smallest set whose cumulative probability reaches ${P.toFixed(2)} (here ${keepP.length} token${keepP.length > 1 ? 's' : ''}, mass ${cum.toFixed(4)}). After K/P filtering, probabilities are renormalised before sampling.</p>`;
}
function calcChunk() {
  const L = +$('#cc-l').value, W = +$('#cc-w').value, S = +$('#cc-s').value; if (!(L > 0 && W > 0 && S > 0)) return;
  const full = L >= W ? Math.floor((L - W) / S) + 1 : 0; const n = Math.ceil(Math.max(L - W, 0) / S) + 1; const lastStart = (n - 1) * S; const last = L - lastStart;
  const total = (n - 1) * W + Math.min(last, W);
  $('#cc-out').innerHTML = `<div class="stat"><div><b>${Math.max(W - S, 0)}</b><span>overlap tokens (${(Math.max(W - S, 0) / W * 100).toFixed(1)}%)</span></div><div><b>${full}</b><span>full chunks</span></div><div><b>${n}</b><span>chunks incl. partial</span></div><div><b>${Math.min(last, W)}</b><span>last chunk size</span></div><div><b>${total}</b><span>tokens embedded (${(total / L * 100).toFixed(0)}% of doc)</span></div></div><p class="mini">Formulas: overlap = W − S · chunks = ⌈(L − W)/S⌉ + 1 · last chunk starts at (n − 1)·S.</p>`;
}
function calcIndex() {
  const N = +$('#ci-n').value, d = +$('#ci-d').value, np = +$('#ci-np').value; const k = Math.round(Math.sqrt(N)); const per = Math.floor(N / k); const comps = k + np * per;
  $('#ci-out').innerHTML = `<div class="stat"><div><b>${(N * d * 4 / 1e9).toFixed(3)} GB</b><span>raw float32 vectors (N·d·4)</span></div><div><b>${k.toLocaleString()}</b><span>k ≈ √N clusters</span></div><div><b>${comps.toLocaleString()}</b><span>IVF distance computations</span></div><div><b>${(N / comps).toFixed(0)}×</b><span>fewer than FLAT (${N.toLocaleString()})</span></div></div><p class="mini">IVF cost ≈ k centroid comparisons + nprobe × (N/k) vectors scanned. nprobe = k becomes FLAT with 100% recall.</p>`;
}
function calcGan() {
  const dx = +$('#cg-x').value, dg = +$('#cg-g').value; if (!(dx > 0 && dx < 1 && dg > 0 && dg < 1)) { $('#cg-out').textContent = 'Enter values strictly between 0 and 1.'; return; }
  const V = Math.log(dx) + Math.log(1 - dg);
  $('#cg-out').innerHTML = `<div class="stat"><div><b>${(-V).toFixed(3)}</b><span>L_D = −[ln D(x) + ln(1 − D(G(z)))]</span></div><div><b>${(-Math.log(dg)).toFixed(3)}</b><span>L_G = −ln D(G(z))</span></div><div><b>${V.toFixed(3)}</b><span>V (D maximises, G minimises)</span></div></div><p class="mini">Equilibrium D = 0.5 everywhere gives V = 2·ln 0.5 = −1.386.</p>`;
}
function calcCos() {
  const a = $('#cv-a').value.split(',').map(Number), b = $('#cv-b').value.split(',').map(Number); if (a.length !== b.length || a.some(isNaN) || b.some(isNaN)) { $('#cv-out').textContent = 'Use two vectors of equal length, e.g. 0.8,0.4'; return; }
  const dot = a.reduce((s, v, i) => s + v * b[i], 0), na = Math.hypot(...a), nb = Math.hypot(...b), eu = Math.hypot(...a.map((v, i) => v - b[i]));
  $('#cv-out').innerHTML = `<div class="stat"><div><b>${dot.toFixed(4)}</b><span>q · d</span></div><div><b>${(dot / (na * nb)).toFixed(4)}</b><span>cosine similarity</span></div><div><b>${eu.toFixed(4)}</b><span>Euclidean distance</span></div></div>`;
}
function calcBM() {
  const N = +$('#cb-n').value, nt = +$('#cb-nt').value, f = +$('#cb-f').value, dl = +$('#cb-dl').value, av = +$('#cb-av').value, k1 = +$('#cb-k').value, b = +$('#cb-b').value;
  const idf = Math.log((N - nt + .5) / (nt + .5) + 1), K = k1 * (1 - b + b * dl / av), tf = f * (k1 + 1) / (f + K);
  $('#cb-out').innerHTML = `<div class="stat"><div><b>${idf.toFixed(3)}</b><span>IDF</span></div><div><b>${K.toFixed(3)}</b><span>K_d = k1(1−b+b|d|/avgdl)</span></div><div><b>${tf.toFixed(3)}</b><span>TF component</span></div><div><b>${(idf * tf).toFixed(3)}</b><span>contribution of this term</span></div></div><p class="mini">Sum the contributions over all query terms for the document score.</p>`;
}
function wireCalcs() {
  [['cs', calcSoftmax], ['cc', calcChunk], ['ci', calcIndex], ['cg', calcGan], ['cv', calcCos], ['cb', calcBM]].forEach(([p, fn]) => { $$(`[id^="${p}-"]`).forEach(el => { if (el.tagName === 'INPUT') el.addEventListener('input', fn); }); fn(); });
}

/* ---------- glossary + flashcards ---------- */
let glU = 'all', glQ = '';
const UC = { 1: 'var(--u1)', 2: 'var(--u2)', 3: 'var(--u3)', 4: 'var(--u4)' };
function glRender() {
  const q = glQ.trim().toLowerCase();
  const list = GLOSS.filter(g => (glU === 'all' || String(g.u) === glU) && (!q || g.t.toLowerCase().includes(q) || g.d.toLowerCase().includes(q)));
  $('#gl-count').textContent = list.length + ' of ' + GLOSS.length + ' terms';
  $('#gl').innerHTML = list.map(g => `<div class="term" style="--tc:${UC[g.u]}"><b>${esc(g.t)}</b> <span class="pill" style="background:color-mix(in srgb,${UC[g.u]} 14%,var(--surface));color:${UC[g.u]}">U${g.u}</span><p>${g.d}</p></div>`).join('') || '<p class="mini">No match. Try a shorter word.</p>';
}
function wireGloss() {
  $('#gl-q').addEventListener('input', e => { glQ = e.target.value; glRender(); });
  $$('#gl-filters button').forEach(b => b.onclick = () => { $$('#gl-filters button').forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); glU = b.dataset.u; glRender(); });
  $('#gsearch').addEventListener('keydown', e => { if (e.key === 'Enter') { glQ = e.target.value; $('#gl-q').value = glQ; glRender(); location.hash = '#keywords'; } });
  glRender();
}
let fcU = 'all', fcI = 0, fcFlip = false, fcDeck = [], known = store.get('peogai_known', {});
function fcBuild() { fcDeck = GLOSS.filter(g => fcU === 'all' || String(g.u) === fcU); fcI = 0; fcFlip = false; }
function fcRender() {
  if (!fcDeck.length) fcBuild(); const g = fcDeck[fcI]; if (!g) return;
  const strip = s => s.replace(/<[^>]+>/g, '');
  $('#fc-face').style.setProperty('--tc', UC[g.u]);
  $('#fc-face').innerHTML = fcFlip ? `<div>${g.d}</div><small>Unit ${g.u} · click to see the term</small>` : `<div style="font-family:var(--f-display);font-size:26px">${esc(g.t)}</div><small>Unit ${g.u} · click to reveal the meaning</small>`;
  $('#fc-pos').textContent = `${fcI + 1} / ${fcDeck.length} · known ${fcDeck.filter(x => known[x.t]).length}`;
}
function wireFlash() {
  $('#fc-face').onclick = () => { fcFlip = !fcFlip; fcRender(); };
  $('#fc-prev').onclick = () => { fcI = (fcI - 1 + fcDeck.length) % fcDeck.length; fcFlip = false; fcRender(); };
  $('#fc-next').onclick = () => { fcI = (fcI + 1) % fcDeck.length; fcFlip = false; fcRender(); };
  $('#fc-know').onclick = () => { known[fcDeck[fcI].t] = true; store.set('peogai_known', known); fcI = (fcI + 1) % fcDeck.length; fcFlip = false; fcRender(); };
  $('#fc-shuf').onclick = () => { for (let i = fcDeck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[fcDeck[i], fcDeck[j]] = [fcDeck[j], fcDeck[i]]; } fcI = 0; fcFlip = false; fcRender(); };
  $('#fc-reset').onclick = () => { known = {}; store.set('peogai_known', known); fcRender(); };
  $$('#fc-filters button').forEach(b => b.onclick = () => { $$('#fc-filters button').forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); fcU = b.dataset.u; fcBuild(); fcRender(); });
  document.addEventListener('keydown', e => { if (location.hash !== '#flashcards') return; if (e.key === 'ArrowRight') $('#fc-next').click(); if (e.key === 'ArrowLeft') $('#fc-prev').click(); if (e.key === ' ' && document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); $('#fc-face').click(); } });
}

/* ---------- practice papers ---------- */
function papersRender() {
  const names = { B: 'Practice paper 2', C: 'Practice paper 3', D: 'Practice paper 4', A: 'Case-study paper 5' };
  const units = ['Unit 1', 'Unit 2', 'Unit 3', 'Unit 4']; const host = $('#paperlist');
  host.innerHTML = Object.keys(names).map(k => {
    const qs = PAPERS[k]; const isCase = k === 'A';
    return `<section class="sec" id="pp-${k}" ${k !== 'B' ? 'hidden' : ''}><h2>${names[k]}</h2><p class="mini">25 marks per question, split 7 + 7 + 6 + 5. Try each part on paper first, then open the answer.</p>` + qs.map((q, qi) => `<div class="card wide" style="--c:var(--u${qi + 1});margin:12px 0"><h3 style="color:var(--u${qi + 1})">${isCase ? 'Case study ' : 'Question '}${qi + 1} <span class="pill">${units[qi]}</span></h3>${isCase ? `<div class="callout"><b class="t">Scenario</b>${q.intro}${q.data}</div>` : ''}` + q.parts.map((p, pi) => `<details class="ans"><summary>(${'abcd'[pi]}) <span class="pill">${p.m} marks</span></summary><div class="body"><p>${p.q}</p><div class="ansbox"><b>Answer.</b> ${p.a}</div></div></details>`).join('') + '</div>').join('') + '</section>';
  }).join('');
  $$('#pp-filters button').forEach(b => b.onclick = () => { $$('#pp-filters button').forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); $$('#paperlist > section').forEach(s => s.hidden = s.id !== 'pp-' + b.dataset.k); });
}

/* ---------- init ---------- */
document.addEventListener('DOMContentLoaded', () => {
  buildRail(); fillDiagrams(); buildGallery(); wireGallery(); wireCalcs(); wireGloss(); wireFlash(); papersRender(); wireDone(); wireParts();
  addEventListener('hashchange', route); route();
});
