import re
from bs4 import BeautifulSoup, Tag

# (title, blurb, [(deck label, slides, words)], [keys])  keys: h3 titles (startswith) or 'fig:id'
PARTS = {
'1': [
 ('Generative AI and LLM fundamentals', 'What GenAI is, LLM types, why they matter, how they are trained, and the 2023-2026 landscape.',
  [('Lec 1 · Basics of Generative AI + LLM fundamentals', 40, 2649)],
  ['fig:nested','Generative AI','LLM types','Why LLMs matter','Training story','GenAI vs traditional AI','GenAI model families','Interfacing with LLMs','GenAI timeline']),
 ('Tokens, text generation and decoding', 'Tokenisation and BPE, how the next token is chosen, temperature and generation settings.',
  [('Lec 2 · Tokenization + text generation (slides 1-13, plus BPE slides 19-22)', 17, 495)],
  ['fig:tokpipe','fig:bpeflow','fig:textpipe','fig:tempbars','Tokenization and BPE','Choosing the next token','Temperature','Settings outside the prompt','BPE worked example']),
 ('Word embeddings', 'One-hot, sparse vs dense, TF-IDF, Word2Vec (CBOW, skip-gram), GloVe, PMI, fastText.',
  [('Lec 2 · Word embeddings (slides 14-74, less BPE)', 57, 4018)],
  ['fig:cbow','fig:embspace','Why embeddings','Sparse vs dense','Word2Vec','Methods to train word embeddings','Why dense vectors','GloVe, PMI','Embedding limits','Distributional and static']),
 ('Transformer and attention', 'RNN, LSTM and why attention; Q, K, V; scaled dot-product and multi-head attention; encoder and decoder blocks; worked example.',
  [('Lec 3 · Transformer + Attention', 73, 4167)],
  ['fig:nlpline','fig:attnwin','fig:seqpar','fig:tfarch','fig:attnarrows','fig:qkv','fig:attention','fig:transformer','Self-attention','Multi-head attention','Positional encoding','Residual, LayerNorm','Masked self-attention','Why Transformers beat RNNs','RNN: sequential','LSTM: memory','Transformers: parallel','Why positional encoding','Training vs inference','Encoder and decoder components','Evolution of NLP','Attention intuition']),
 ('LLM architectures and models', 'Encoder-only (BERT), decoder-only (GPT), encoder-decoder (BART, T5); BERT input; model families.',
  [('Lec 4 · LLM architectures and models', 34, 2079)],
  ['fig:bertarch','fig:gptarch','fig:bartarch','fig:bartnoise','fig:bartft','fig:bertin','fig:archs','BERT (encoder-only)','GPT (decoder-only)','BART / T5','Pick the model','BERT input','Why BERT','BART in detail','Three architectures','Transformer types']),
 ('Basic prompting techniques', 'Prompt anatomy, zero/one/few-shot, role prompting, open vs closed, hard vs soft, prompt tuning, context window and sampling.',
  [('Lec 5 · Basic prompting techniques', 47, 3739)],
  ['fig:ladder','Anatomy of a prompt','Shot styles','Open / closed','Best practices','What is a prompt','Prompt engineering: what','In-Context Learning','Zero, one and few','Instruction-based','Role-based','Open vs Closed','Prompt tuning','Context window, max','Sampling in one view','Slide quiz answers','Prompt issues','Best practices (OpenAI']),
 ('Advanced prompting and alignment', 'Chain, Tree and Graph of Thought, APE, self-consistency, CoVe, RLHF vs RLAIF.',
  [('Lec 6 · Advanced prompting (CoT, ToT, GoT)', 37, 2448)],
  ['fig:rlhf','Chain of Thought','Tree of Thoughts','Graph of Thoughts','ToT is an external','Effective prompts','Alignment','Slide quizzes','Standard vs CoT','ToT worked example','Advanced prompting techniques']),
],
'2': [
 ('Structured output and summarisation', 'Lists, JSON and CSV output rules, summarisation (extractive vs abstractive).',
  [('Lec 1 · Structured outputs + Summarization', 32, 2138)],
  ['Structured output','Text summarisation','Pitfalls of generated lists','Lists: prompt','JSON output rules','CSV from LLM']),
 ('Chunking text', 'Why chunk, fixed, sentence, recursive and semantic chunking, overlap and sliding-window maths.',
  [('Lec 2 · Chunking text', 39, 1719)],
  ['fig:slide','fig:chunktypes','fig:recchunk','fig:semshift','fig:chunktrade','Why chunk','Sliding window maths','Chunking: guidelines']),
 ('Sentiment analysis', 'Sentiment vs emotion, challenges (sarcasm, domain), pre-processing, prompts.',
  [('Lec 3 · Sentiment analysis', 26, 1402)],
  ['Sentiment analysis','Sentiment vs emotion','Challenges in sentiment','Sentiment pre-processing','Sentiment: sarcasm']),
 ('Prompting tactics and classification', 'Reliability tactics: majority vote, inner monologue, hallucination controls, classification with LLMs.',
  [('Lec 4 · Prompting tactics + Classification of LLMs', 34, 2519)],
  ['Prompting tactics','Majority vote','Hallucination controls','Inner monologue','Classification with LLMs','Avoiding hallucination']),
 ('LangChain and chat models', 'LangChain basics, models and messages, prompt templates, LCEL, streaming and batch.',
  [('Lec 5 · Text generation with LangChain + Chat models', 56, 2922)],
  ['fig:lcel','Models and messages','Prompt templates','LCEL','LangChain extras','LangChain basics']),
 ('Output parsers, query planning, loaders and splitters', 'Parser types, query planning, document loaders and text splitters.',
  [('Lec 6 · Output parsers + Query planning', 23, 1391),('Lec 7 · Document loaders + Text splitters', 33, 1620)],
  ['Output parsers','Query planning','Loaders and splitters','Document loader categories']),
 ('Prompt chaining and document chains', 'Single prompt vs chaining, sequential chains, Stuff, Map-reduce, Refine, Map re-rank.',
  [('Lec 8 · Prompt chaining', 33, 1659)],
  ['fig:chains','Sequential chains']),
],
'3': [
 ('Vector databases and ANN indexes', 'Traditional vs vector DB, similarity measures, FLAT, IVF, HNSW, FAISS, metadata filtering, Pinecone / Milvus / Chroma.',
  [('Lec 1 · Vector databases', 77, 5867)],
  ['fig:indexchoice','fig:ivf','fig:hnsw','Vector database','Similarity measures','FLAT','IVF','HNSW','Why vector DBs (scale','Real-world uses','Why vector DBs in RAG','Challenges and trends','Pinecone vs Milvus']),
 ('Embedding search and retrieval methods', 'Pooling, TF-IDF to BM25, sparse vs dense retrieval, choosing a method.',
  [('Lec 2 · Embedding search', 30, 1520)],
  ['Embedding search','BM25','BM25 vs dense','TF-IDF to BM25','Choosing a retrieval','Contextual embeddings']),
 ('RAG and self-querying', 'RAG definition, ingestion / retrieval / synthesis, self-querying retrievers.',
  [('Lec 3 · RAG with LangChain', 25, 1436),('Lec 4 · RAG continued', 26, 1471)],
  ['fig:rag','RAG why','RAG:','RAG pipeline','Self-querying']),
 ('Agents, tools and callbacks', 'Agent loop, ReAct, tools and toolkits, agent types, plan-and-execute, Tree of Thoughts, token counting and callbacks.',
  [('Lec 5 · Agents with tools', 40, 2983),('Lec 7 · Advanced agent frameworks', 34, 1839)],
  ['fig:react','fig:hotpot','fig:plan','ReAct','Agent pieces','Plan-and-Execute','Advanced agents','CoT foundation','Agent components','Agent loop','LangChain agent types','Tools and toolkits','Callbacks in detail','Token counting']),
 ('Memory in LangChain', 'Short vs long-term memory, three memory levels, buffer / window / token memory, persistent history.',
  [('Lec 6 · Memory in LangChain', 32, 1829)],
  ['fig:memory','Memory: three','ConversationBufferMemory','MongoDBChatMessageHistory']),
 ('Programmatic prompt optimisation', 'Manual vs programmatic, data splits, DSPy, AdalFlow, TextGrad.',
  [('Lec 8 · Programmatic prompt optimisation', 14, 675),('Lec 9 · DSPy', 17, 911),('Lec 10 · AdalFlow', 17, 754),('Lec 11 · TextGrad', 15, 597)],
  ['fig:optloop','Data splits','DSPy','AdalFlow','TextGrad']),
],
'4': [
 ('Diffusion models and image generation', 'How diffusion models are trained, latent space, DALL-E vs Midjourney vs Stable Diffusion.',
  [('Lec 1 · Diffusion models: image generation', 22, 1472)],
  ['fig:diffusion','Diffusion','What a diffusion model','Latent space and prompt','DALL-E, Midjourney']),
 ('Text-to-video generation', 'Video diffusion, text-to-video vs image-to-video, prompting for video, limits and ethics.',
  [('Lec 2 · Text-to-video generation', 12, 820)],
  ['fig:video','Core ideas','Consistent face workflow','Text-to-video']),
 ('Midjourney: standard practices', 'Ten core techniques: format, style, /describe, boosters, negatives, weights, image prompts, inpainting, outpainting, consistent characters.',
  [('Lec 3 · Standard practices', 19, 1281)],
  ['fig:mj','Prompt modifiers','Parameters','Reverse and image','Edit tools','LLM-native images','Midjourney: ten']),
 ('Stable Diffusion, ControlNet and fine-tuning', 'Seeds, CFG, samplers, AUTOMATIC1111, ControlNet, SDXL, SAM, DreamBooth and other training methods.',
  [('Lec 4 · Advanced techniques for image generation', 29, 2274)],
  ['fig:sd','fig:ft','Seed and','CFG scale','Other controls','ControlNet','Text encoders','Segment Anything','SDXL','Fine-tuning facts','LLM as prompt engineer','Stable Diffusion parameters','AUTOMATIC1111']),
 ('GANs', 'Generator vs discriminator, losses, worked numbers, GAN vs diffusion.',
  [('Lec 5 · GANs', 27, 1763)],
  ['fig:gan','Players','Losses','Worked','GAN vs diffusion','GAN intro']),
 ('Building AI-powered applications (blog pipeline)', 'Five prompting principles applied to an eight-step blog and image pipeline.',
  [('Lec 6 · Building AI-powered applications', 30, 2484)],
  ['fig:blog','The five principles','Blog pipeline','Blog-image pipeline']),
],
}

def part_of(unit, key, h2):
    if key is None: return None
    for idx, (_, _, _, keys) in enumerate(PARTS[unit]):
        for k in keys:
            if key == k or key.startswith(k): return idx
    return None

H2_DEFAULT = {'1':{'1':0,'2':1,'3':2,'4':3,'5':4,'6':5,'7':6,'Unit 1 slides: RNN':3,'Unit 1 Lec 5':5,'Unit 1 Lec 6':6,'Unit 1 slides, more':3,'Also in the slides':0},
 '2':{'1':0,'2':1,'3':3,'4':4,'5':6,'Unit 2 slides':3,'Also in the slides':3},
 '3':{'1':0,'2':2,'3':3,'4':4,'5':5,'Unit 3 slides, RAG':2,'Unit 3 slides, APIs':3,'Also in the slides':3},
 '4':{'1':3,'2':2,'3':1,'4':4,'5':5,'Unit 4 slides':3,'Also in the slides':3}}

def reorganise(unit, html, report=None):
    soup = BeautifulSoup(html, 'html.parser')
    hero = soup.select_one('div.hero')
    if hero:
        toc = hero.select_one('.toc')
        if toc: toc.decompose()
        hero.extract()
    for b in soup.select('button[data-done]'):
        (b.parent if b.parent.name == 'p' else b).decompose()
    n = len(PARTS[unit]); buckets = [[] for _ in range(n)]
    for sec in soup.find_all('section', class_='sec'):
        h2 = sec.find('h2'); h2t = h2.get_text(' ', strip=True) if h2 else ''
        dflt = None
        for pre, ix in H2_DEFAULT[unit].items():
            if h2t.startswith(pre) or h2t.startswith(pre + ' ·'): dflt = ix; break
        last = dflt
        blocks = []
        for ch in list(sec.children):
            if not isinstance(ch, Tag) or ch.name == 'h2': continue
            if 'grid' in (ch.get('class') or []): blocks += [c for c in ch.children if isinstance(c, Tag)]
            else: blocks.append(ch)
        for b in blocks:
            key = None
            if b.name == 'figure' and b.get('data-dg'): key = 'fig:' + b['data-dg']
            else:
                h3 = b.find('h3')
                if h3: key = h3.get_text(' ', strip=True)
            ix = part_of(unit, key, h2t)
            if ix is None:
                ix = last if last is not None else 0
                if report is not None and key: report.append((unit, h2t, key, ix))
            else: last = ix
            buckets[ix].append(b)
    out = []
    nav = ['<div class="partnav" data-unit="%s" role="tablist" aria-label="Parts of this unit"><button type="button" class="pill" data-part="all">All parts</button>' % unit]
    for i, (title, blurb, decks, _) in enumerate(PARTS[unit], 1):
        sl = sum(d[1] for d in decks); wd = sum(d[2] for d in decks)
        meta = f'{sl} slides'
        nav.append(f'<button type="button" class="pill" data-part="{i}" data-doneid="unit-{unit}-p{i}"><span class="pn">{i}</span><span class="pt">{title}</span><small>{meta}</small></button>')
    nav.append('</div>')
    body = []
    for i, (title, blurb, decks, _) in enumerate(PARTS[unit], 1):
        srcs = ' · '.join(f'{d[0]}' + (f' ({d[1]} slides, {d[2]:,} words)' if d[1] else '') for d in decks)
        blocks = buckets[i - 1]
        figs = [b for b in blocks if b.name == 'figure']
        rest = [b for b in blocks if b.name != 'figure']
        inner = ''.join(str(f) for f in figs)
        grid = []
        def flush():
            nonlocal inner, grid
            if grid: inner += '<div class="grid">' + ''.join(grid) + '</div>'; grid = []
        for b in rest:
            if 'card' in (b.get('class') or []): grid.append(str(b))
            else: flush(); inner += str(b)
        flush()
        nxt = f'<button type="button" class="btn next" data-gopart="{i+1}">Next: Part {i+1} · {PARTS[unit][i][0]} →</button>' if i < n else ''
        body.append(f'<section class="part" id="u{unit}-p{i}" data-part="{i}"><div class="parthead"><span class="pn">Part {i} of {n}</span><h2>{title}</h2><p>{blurb}</p><div class="srcs">From: {srcs}</div></div>{inner}<div class="partfoot"><button class="btn" data-done="unit-{unit}-p{i}" data-label="Mark part {i} as revised" type="button">Mark part {i} as revised</button>{nxt}</div></section>')
    done = f'<section class="sec"><p><button class="btn" data-done="unit-{unit}" type="button">Mark whole unit as revised</button></p></section>'
    return (str(hero) if hero else '') + ''.join(nav) + ''.join(body) + done
