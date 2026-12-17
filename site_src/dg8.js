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
