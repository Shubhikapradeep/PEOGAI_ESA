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
