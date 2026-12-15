import html
from pc import PC
E=html.escape
# each: (unit, part label, title, source, headers, rows, note)
C=[]
def add(u,p,t,src,h,rows,note=''): C.append((u,p,t,src,h,rows,note))

# ---------------- UNIT 1
add(1,'Part 1','Traditional AI vs Generative AI','Lec 1 slide 14',['','Traditional AI','Generative AI'],[
 ['What it does','Analyses and classifies data','Generates new content'],
 ['Input to output','Takes input data and categorises or predicts an outcome','Creates new possibilities, not just telling what is in the data'],
 ['Strength','Excellent at recognising patterns','Text, images, music, code from learned patterns']],'Evolution: AI → ML → DL → GenAI.')
add(1,'Part 3','Sparse vs dense vectors','Lec 2 slides 33-34, TF-IDF slide 11',['','Sparse (count / TF-IDF)','Dense (embeddings)'],[
 ['Length','Long, |V| = 20,000 to 50,000','Short, 50 to 1000'],
 ['Elements','Most are zero','Most are non-zero'],
 ['Captures','Term importance, not semantic similarity','Synonymy and semantic similarity (car ≈ automobile)'],
 ['As ML features','More weights to tune','Fewer weights, generalise better; work better in practice'],
 ['Weakness','Two similar-meaning documents with different words score low','Needs training (Word2Vec, GloVe, fastText, BERT)']])
add(1,'Part 3','Static vs contextual embeddings','Lec 2 slide 47',['','Word2Vec (static)','BERT / GPT (contextual)'],[
 ['One word','A single fixed vector regardless of context','A different vector per sentence context'],
 ['Polysemy','Cannot separate meanings of "bank"','Handles multiple meanings'],
 ['Learns from','Context windows during training','Whole-sentence attention']])
add(1,'Part 3','CBOW vs Skip-gram (Word2Vec)','Lec 2 slide 43',['','CBOW','Skip-gram'],[
 ['Input','Context words (e.g. w(t−2), w(t−1), w(t+1), w(t+2))','Centre word w(t)'],
 ['Output','Predicts the centre word','Predicts each context word'],
 ['Network','Shallow: input, projection (one hidden layer), output','Same shallow network'],
 ['Example "The dog barked loudly"','{The, barked} → dog','dog → {The, barked}']])
add(1,'Part 4','RNN vs LSTM/GRU vs Transformer','Lec 3 slides 12-17',['','RNN','LSTM / GRU','Transformer'],[
 ['Era','2000s','2010s','2017 onwards'],
 ['Processing','One step at a time (sequential)','Still sequential','All words at once (parallel)'],
 ['Memory / window','Short reference window; vanishing gradient','Gates (input, forget, output) and cell state; slightly longer window','Attention window covers every word'],
 ['Long-range ("it" → "animal")','Fades','Better, still limited','Direct high attention weight'],
 ['Speed on long text','Slow, not parallelisable','Slow, hard to parallelise','Fast, parallel; scales to massive data']])
add(1,'Part 4','Self-attention vs cross-attention vs masked attention','Lec 3 slides 18, 54-57',['','Self-attention','Masked self-attention','Cross-attention'],[
 ['Between','Words of the same sentence','Decoder words, past only','Words of different sentences / modules'],
 ['Q, K, V from','All from the same input','Decoder input','Q from decoder; K, V from encoder'],
 ['Mask','None','−∞ after scaling, before softmax, hides future','None'],
 ['Used in','Encoder','Decoder (teacher forcing)','Decoder, second attention block'],
 ['Slide example','"its" → "Law"','Row for "the" sees only <start>, crossed, the','"I want to eat" vs "main khana chahta hoon"']])
add(1,'Part 4','Transformer training vs inference','Lec 3 slides 31-33',['','Training','Inference'],[
 ['Decoder input','Ground-truth words (teacher forcing)','Its own previously predicted word'],
 ['Why','A wrong word ("touched") would corrupt later words','No ground truth available'],
 ['Start / stop','<start> … <end>','<start> until <end> is chosen (auto-regressive)'],
 ['Future words','Hidden by the mask','Do not exist yet']])
add(1,'Part 5','Encoder-only vs decoder-only vs encoder-decoder','Lec 3 slides 60-63; Lec 4 slides 5-23',['','Encoder-only','Decoder-only','Encoder-decoder'],[
 ['Examples','BERT, RoBERTa, MT-DNN','GPT family, GROVER','T5, BART, MarianMT, mBART'],
 ['Attention','Bidirectional, all words both sides','Masked, left-to-right','Bidirectional encoder + left-to-right decoder'],
 ['Training task','Masked LM (hide a word, predict from both sides)','Next-token prediction (autoregressive)','Reconstruct text from corrupted input (BART) / text-to-text (T5)'],
 ['Strength','Understanding and representation; not generative','Text generation','Sequence-to-sequence'],
 ['Use cases','Classification, NER, POS tagging, MLM, QA','Text/code generation, language modelling, dialogue','Translation, summarisation, text-to-text, speech-to-text'],
 ['Workflow','Tokens → embeddings → self-attention → contextual representation','Previous tokens → masked self-attention → FFN → next token','Tokens → encoder → context → decoder → tokens']])
add(1,'Part 5','BERT vs GPT vs BART','Lec 4 slides 6-23 (BART pre-training data row is not given on the slides)',['','BERT','GPT','BART'],[
 ['Type','Encoder-only','Decoder-only (GPT-1, 2018)','Encoder + decoder'],
 ['Pre-training data','Wikipedia (2.5B words) + BookCorpus (800M words)','BookCorpus, about 7,000 books (GPT-1)','Corrupted documents reconstructed'],
 ['Fine-tuning','Update all parameters on downstream tasks (sentiment, QA/SQuAD, NER, POS)','Prompting / fine-tuning','Classification, generation, translation (new encoder)'],['Parameters (slide)','','117 million (GPT-1)','']])
add(1,'Part 5','BART noise functions','Lec 4 slides 21-22',['Noise','What happens','Example'],[
 ['Token masking','Random tokens → [MASK]','The quick [MASK] fox jumps [MASK] the lazy dog'],
 ['Token deletion','Random tokens removed','The quick fox jumps the lazy dog'],
 ['Text infilling','A span → a single [MASK]','The quick [MASK] the lazy dog'],
 ['Sentence permutation','Sentences shuffled','S2. S3. S1.'],
 ['Document rotation','Circular shift around a random token','fox jumps over the lazy dog The quick brown']])
add(1,'Part 5','Open-weight vs closed LLMs','Lec 4 slides 24-25',['','Open-weight (Llama, Qwen, DeepSeek)','Closed (GPT, Gemini, Claude)'],[
 ['Allows','Fine-tuning, local deployment, transparency','Polished APIs, strong integration, enterprise support'],
 ['Favoured by','Researchers and enterprises needing customisation','Teams needing reliability'],
 ['Trade-off','Slower release cycles, less polished APIs','Limited transparency and customisation'],
 ['Often lead in','','Multimodal capabilities and safety alignment']],'Effective context is not advertised context: retrieval quality degrades beyond 50-80% of the maximum.')
add(1,'Part 5','LLM landscape and context windows (slide table)','Lec 4 slide 24',['Model','Vendor','Open vs closed','Advertised context','Effective','Primary use'],[
 ['GPT-5.6 Pro','OpenAI','Closed','256K','~200K','General text, coding, enterprise AI'],
 ['Gemini 3.2 Pro','Google','Closed','2M','~1.6M','Search integration, multimodal reasoning'],
 ['Llama 4.5 Scout','Meta','Open-weight','10M','~5-8M','Research, fine-tuning, open deployments'],
 ['Claude Opus 4.7','Anthropic','Closed','1M','~600-800K','Long-form synthesis, safety-aligned tasks'],
 ['Qwen 3.7','Alibaba','Hybrid','1M','~700K','Multilingual, enterprise AI'],
 ['DeepSeek V4.1','DeepSeek','Hybrid','1M','~700K','RAG + long-context reasoning']])
add(1,'Part 6','Zero-shot vs one-shot vs few-shot','Lec 5 slides 11-14',['','Zero-shot','One-shot','Few-shot'],[
 ['Examples in prompt','None','One','Two or three'],
 ['Relies on','Pre-trained knowledge only','A single template','Patterns across examples'],
 ['Best for','Simple factual queries','Adopting a format, tone or structure','Complex or structured tasks'],
 ['Slide example','Capital of Karnataka → Bengaluru','Translate with one French example','Two examples then "She loves to read books"']],'All three are In-Context Learning: no parameters are updated.')
add(1,'Part 6','Open vs closed prompt, hard vs soft prompt','Lec 5 slides 18-25',['','Open','Closed','Hard','Soft'],[
 ['Refers to','Type of output','Type of output','How the prompt is represented','How the prompt is represented'],
 ['Meaning','Free-form response','Restricted answers','Human-written text','Learnable embeddings'],
 ['Traits','Many correct answers, creative, flexible length','Limited answer space, short, low creativity','Natural language, discrete tokens, fixed','Not readable, vector space, learned in training'],
 ['Examples / uses','Idea generation, creative writing','MCQ, yes/no, fact checking, automated evaluation','ChatGPT, zero/few-shot','Prompt tuning, parameter-efficient fine-tuning']])
add(1,'Part 6','Prompt engineering vs prompt tuning vs fine-tuning','Lec 5 slides 8-24, 11 (BERT)',['','Prompt engineering','Prompt tuning','Fine-tuning'],[
 ['What changes','The wording of the prompt','Learnable soft prompt vectors','All model parameters'],
 ['Model weights','Frozen','Frozen (only soft prompts trained)','Updated'],
 ['Cost','None to train','Far cheaper than full fine-tuning','Highest'],
 ['At inference','Hand-written text','Soft prompts prepended to input','Updated model runs']])
add(1,'Part 6','Greedy vs random vs Top-K vs Top-P vs temperature','Lec 5 slides 31-36',['Method','How the next token is chosen','Slide example'],[
 ['Greedy','Highest-probability token','Cake (20%) always'],
 ['Random-weighted','Sample by probability, may pick a low one','Banana can be chosen'],
 ['Top-K','Sample only from the K most probable','K = 3: cake, donut, banana; apple never'],
 ['Top-P','Sample from top words with cumulative probability ≤ P (implementation: add until ≥ P)','P = 0.30: cake 0.20 + donut 0.10'],
 ['Temperature','Scales the final softmax; T<1 peaked, T>1 flat, T=1 unchanged','T = 0 or ≈ 0.1 deterministic; APIs allow [0,2] or [0,5]; beyond ~2 degrades']])
add(1,'Part 7','Standard vs CoT vs ToT vs GoT','Lec 6 slides 4-22',['','CoT','ToT','GoT'],[
 ['Structure','Linear chain of steps','Tree: several paths, evaluate, prune, backtrack','Graph: nodes = thoughts, edges = links, fork and merge'],
 ['Idea','Think step by step','Generate → Evaluate → Keep best → Expand → Repeat','Combine thoughts, feedback loops; two stages (rationale then answer)'],
 ['Run by','One prompt','External controller code: BFS/DFS/beam search, scoring, stopping, memory (not learned)','Graph encoder, cross-attention and gated fusion'],
 ['Pros','Transparency, multi-step reasoning, diversity','Better problem solving, handles uncertainty','More flexible, handles non-sequential thinking'],
 ['Cons','Quality control, compute, overfitting','Computational overhead, implementation complexity','Heavier; text-only tasks omit image parts'],
 ['Example','Roger tennis balls; 18/3 step by step','Game of 24 with 4 9 10 13','Multimodal GoT with text, vision, graph encoders']])
add(1,'Part 7','RLHF vs RLAIF','Lec 6 slides 26-29',['','RLHF (OpenAI)','RLAIF (Anthropic)'],[
 ['Feedback from','Humans rank responses','Another AI guided by Constitutional AI principles'],
 ['Steps','Rank → train reward model → reinforcement learning to maximise reward','AI feedback against a predefined set of principles'],
 ['Scale','Slower (human ranking)','Faster, AI feedback is easier to obtain'],
 ['Used in','ChatGPT','Claude']])

# ---------------- UNIT 2
add(2,'Part 1','Extractive vs abstractive summarisation','Lec 1 slides 18-20',['','Extractive','Abstractive'],[
 ['How','Selects important sentences directly from the text','Generates new sentences, rewriting'],
 ['New words','None','Yes'],
 ['Complexity','Simpler','Uses deep learning models, more human-like'],
 ['Slide example','Picks the sentence about improving diagnosis accuracy','"AI improves healthcare by helping doctors make better decisions..."']])
add(2,'Part 1','JSON output: incorrect vs correct','Lec 1 slide 11',['','Incorrect','Correct'],[
 ['Extra text','"Sure, here\'s the JSON:"','Only the JSON object'],
 ['Formatting','Wrapped in ```json fences','No markdown'],
 ['Validity','{"Name": "John Smith", "some_key":}','{"Name": "John Smith"}'],
 ['Parsing','Fails json.loads()','Parses to a Python dict']])
add(2,'Part 3','Sentiment vs emotion classification','Lec 3 slide 5',['Aspect','Sentiment classification','Emotion classification'],[
 ['Definition','Determines the polarity of text','Identifies the specific emotion expressed'],
 ['Output categories','2 or 3 classes (positive, negative, neutral)','Multiple fine-grained emotions (joy, anger, fear)'],
 ['Granularity','Coarse (general opinion)','Fine-grained (precise emotional state)'],
 ['Example','"This phone is great!" → Positive','"I\'m absolutely furious about the delay." → Anger'],
 ['Use cases','Product reviews, market analysis, feedback sorting','Mental health tracking, chatbots, emotional AI']])
add(2,'Part 7','Single prompt vs prompt chaining','Lec 8 slide 5',['','Single prompt','Prompt chaining'],[
 ['Approach','All at once','Step by step (take order, check ingredients, cook, serve and get feedback)'],
 ['Risk','Mixed-up orders, stressed and rushed','Organised process'],
 ['Outcome','Errors and omissions','Accurate and smooth']])
add(2,'Part 7','Document chains comparison','Lec 8 slides 19-25',['','Stuff','Map-reduce','Refine','Map re-rank'],[
 ['Idea','Concatenate all docs into one prompt','Map: summarise each doc; Reduce: merge (compress if needed)','Start with first doc, refine with each next doc','Run the same prompt on each doc, give answer + confidence score, pick the best'],
 ['LLM calls (n chunks)','1','n + 1 (more if reduce overflows)','n, sequential','n'],
 ['Parallel','n/a','Yes (map step)','No','Yes'],
 ['Best for','Short documents, quick summaries, small Q&A','Large sets exceeding the context window','Cumulative understanding, progressive summarisation','Q&A where precision matters over coverage'],
 ['Weak point','May exceed the context window','Loses cross-chunk detail','Slow','Cannot combine chunks; returns a single answer']])

# ---------------- UNIT 3
add(3,'Part 1','Traditional database vs vector database','Lec 1 slide 4',['Aspect','Traditional DB','Vector DB'],[
 ['Search type','Exact match','Similarity search (nearest neighbours)'],
 ['Index','SQL / B-tree','ANN (HNSW / PQ / IVF)'],
 ['Data','Structured','Embeddings (high-dim vectors) + metadata'],
 ['Query','Match a value exactly (name = \'car\')','Find vectors closest to the query'],
 ['Result','Rows that match exactly','Top-k ranked by cosine / L2 distance'],
 ['Synonyms?','No: "car" ≠ "automobile"','Yes: meaning is captured in the vector']],'Keyword search for "automobile" misses a "Car insurance guide"; meaning search returns it plus "Vehicle loans" and "Truck rental".')
add(3,'Part 1','FLAT vs IVF vs HNSW','Lec 1 slide 44',['Property','FLAT','IVF','HNSW'],[
 ['Search type','Exact','Approximate','Approximate'],
 ['Query speed','O(N·d), slow','O(√N·d)','O(log N)'],
 ['Recall','100%','80-95%','95-99%'],
 ['Memory','O(N·d)','O(N·d)','O(N·d) + graph'],
 ['Build time','None','Medium','Slow'],
 ['Scalability','< 50K','100K to 10M','1M to 100M'],
 ['FAISS class','IndexFlatL2','IndexIVFFlat','IndexHNSWFlat']])
add(3,'Part 1','Brute-force search cost (why ANN)','Lec 1 slides 13-14',['Documents','Brute-force query time','Verdict'],[
 ['1K','instant','OK'],['100K','~0.5 s','Slow'],['1M','~5 s','Unacceptable'],['10M','~50 s','Unusable']],'1M × 1536-d float32 ≈ 6 GB (OpenAI ada-002).')
add(3,'Part 1','FAISS: exact vs approximate search','Lec 1 slide 48',['','IndexFlatL2 (exact)','IndexHNSWFlat (approximate)'],[
 ['Method','Compare query with every vector (brute force)','Multi-layer graph; M links per node (e.g. 32); coarse to fine navigation'],
 ['Recall','100%','95-99%'],
 ['Cost','O(N·d) per query, linear','Sub-millisecond queries; more memory'],
 ['Best for','Small collections (< 50K) or as a benchmark','Default for production RAG']])
add(3,'Part 1','Metadata filtering: pre-filter vs post-filter','Lec 1 slide 57',['','Pre-filter','Post-filter'],[
 ['Order','Filter first (1,200 of 100,000 left), then ANN inside','ANN over all 100,000, then drop non-matches'],
 ['Result count','Always k matching results','May return fewer than k (maybe 1 of 3)'],
 ['Catch','Filter must be supported inside the index','Fix by over-fetching (top-30 then filter)']],'Example: "laptop battery reviews", top_k = 3, filter year = 2024.')
add(3,'Part 1','Pinecone vs Milvus vs ChromaDB','Lec 1 slides 59-66',['','Pinecone','Milvus','ChromaDB'],[
 ['Type','Managed SaaS (paid, cloud-native)','Self-hosted / cloud, free, open source','Self-hosted / open source'],
 ['License','Proprietary','Apache 2.0 (Linux Foundation AI & Data)','Apache 2.0'],
 ['Index types','HNSW (optimised)','HNSW, IVF, PQ, SCANN','HNSW (hnswlib)'],
 ['Scale','Billions (managed)','Billions (distributed)','Millions (local/server)'],
 ['Best use','Production RAG/AI','Large-scale enterprise','Prototyping, LLM apps'],
 ['Who runs it','They manage it','You manage the distributed architecture','You']])
add(3,'Part 2','Sparse (BM25) vs dense (ColBERT) retrieval','Lec 2 slide 6',['','Sparse (BM25)','Dense (ColBERT)'],[
 ['Matches by','Keyword matching (lexical)','Semantic similarity in vector space'],
 ['Strength','Lexical precision','Semantic understanding'],
 ['Misses','Synonyms and paraphrases','Rare exact terms and IDs'],
 ['Slide picture','Query and document linked by matching terms','Query and document close on a semantic path']],'The slide labels the contrast "Lexical precision vs semantic understanding".')
add(3,'Part 3','RAG phases','Lec 3-4 slides',['Phase','Steps','Notes'],[
 ['A. Ingestion','Chunking → embedding → indexing','Same embedding model later used for the query'],
 ['B. Retrieval','Query → query conversion → vector comparison → top-K → data retrieval','Cosine similarity etc.'],
 ['C. Synthesis','LLM answers using retrieved context','May cite sources']])
add(3,'Part 3','Parametric vs non-parametric memory (RAG)','Lec 3 slide 7 (definitions); the Updates row is added',['','Parametric','Non-parametric'],[
 ['Where','Model weights','External retrieved documents'],
 ['Updates','Needs retraining','Update the knowledge base'],
 ['Role in RAG','Model\'s prior knowledge','Fresh, verifiable facts']])
add(3,'Part 4','OpenAI Functions vs ReAct agents','Lec 5 slide 30',['Feature','Functions','ReAct'],[
 ['Runtime decision making','✓','✓'],['Single tool execution','✓','✓'],['Ease of implementation','✓','✗'],['Parallel function calling','✓','✗'],['Multi-intent handling','✓','✓'],['Customisable prompt','✓','✓'],
 ['Use when','Definitive actions (search, extraction); more stable','Sequential tools + introspection']])
add(3,'Part 4','Single agent (ReAct) vs Plan-and-Execute','Lec 7 slide 6',['','Single agent (ReAct)','Plan-and-Execute'],[
 ['Who plans?','The same LLM, one step at a time','A dedicated planning module'],
 ['Who executes?','The same LLM','A separate execution module'],
 ['LLMs used','One','One per module'],
 ['Context shared','Scratchpad of steps','Objective, current and completed tasks']],'Popular versions: BabyAGI and AutoGPT.')
add(3,'Part 4','Chain-of-Thought vs Tree of Thoughts (agents unit)','Lec 7 slide 15',['','CoT','ToT'],[
 ['Reasoning paths','One','Many (a tree)'],['Self-evaluation','No','Yes, each step'],['Backtracking','No','Yes'],['Planning','Step by step','Forward planning + overarching choices'],['Best for','Straightforward reasoning','Planning and search problems']])
add(3,'Part 5','Short-term vs long-term memory','Lec 5 slide 37 (image)',['','Long-term: the "library"','Short-term: the "workspace"'],[
 ['Holds','Vector databases (indexed text retrieved by similarity), self-reflection insights, custom retrievers (relevance, recency, utility)','Conversation history across exchanges; repetition avoidance'],
 ['Example','User likes fantasy books → retrieve similar books later','Electronics: 30 days → "What about clothing?" → 45 days']])
add(3,'Part 5','Window vs token memory; three memory levels','Lec 6 slides 27, memory levels',['','Window memory','Token memory'],[
 ['Limit by','Number of interactions (K)','Number of tokens'],
 ['Precision','Rough: messages vary in length','Exact control of prompt size'],
 ['Old messages','Dropped','Dropped'],
 ['Parameter','k','max_token_limit']],'Levels: Basic (latest messages) · Nuanced (summary) · Advanced (entity facts). In-memory lasts until the process ends; a database (MongoDB etc.) is permanent.')
add(3,'Part 6','Manual vs programmatic prompt optimisation','Lec 8 slide 12',['','Manual','Programmatic'],[
 ['Who improves it','A person','Code (+ an LLM)'],['Evaluation','A few outputs by eye','Metric on a dataset'],['Speed at scale','Slow','Fast, automated'],['Best for','Quick one-off tasks','Production prompts']])
add(3,'Part 6','DSPy vs AdalFlow vs TextGrad','Lec 9-11',['','DSPy','AdalFlow','TextGrad'],[
 ['You write','The task shape (Signature)','The prompt template','A variable (text) and a loss in words'],
 ['Prompt written by','DSPy','You','LLM rewrites it from feedback'],
 ['Building blocks','Signature, Module (Predict, ChainOfThought), Trainset, Metric, Optimizer (BootstrapFewShot)','Template ({{blank}}), Generator, Component','Variable, BlackboxLLM, TextLoss, TGD optimiser'],
 ['Idea','Searches for best prompt and few-shot examples','More control, more transparency','Backprop with words: critique (loss), feedback, rewrite'],
 ['Inspect prompt','dspy.inspect_history','print_prompt','answer.gradients']],'Different tools, same goal: better LLM outputs.')

# ---------------- UNIT 4
add(4,'Part 1','DALL-E vs Midjourney vs Stable Diffusion','Lec 1 slides 12-19',['','DALL-E 3','Midjourney','Stable Diffusion'],[
 ['Best at','Composition; convenient','Aesthetics (fantasy, photorealism)','Flexibility and extensibility'],
 ['Where to use','ChatGPT, API','Discord only (no API)','Your own machine, any UI'],
 ['Use when','Quick, well-composed images','Visual quality matters most','You need control or are building a product'],
 ['History','Jan 2021; DALL-E 2 in 2022; DALL-E 3 in ChatGPT','Open beta July 2022; subscription + licence','Open source Aug 2022']])
add(4,'Part 1','Stable Diffusion versions','Lec 1 slide 18',['Version','Released','Key points'],[
 ['SD 1.5','Oct 2022','0.98B parameters; still in use; basis for ControlNet examples'],
 ['SD 2.0','Nov 2022','Aesthetic LAION-5B subset, NSFW filtered; complaints of censorship and weaker anatomy'],
 ['DeepFloyd','—','Better at generating real text on images'],
 ['SDXL 1.0','—','6.6B parameters; won back the community']])
add(4,'Part 2','Text-to-video vs image-to-video vs first/last frame','Lec 2 slide 7',['','Text-to-video','Image-to-video','First / last frame'],[
 ['Input','Prompt only','Start frame + motion prompt','Fixed start and end, or restyle footage'],
 ['Control','Least; the model invents everything','Locks look, character and layout','Most control'],
 ['Use for','Fast exploration','Consistent subject','Precise results']])
add(4,'Part 2','Image generation vs video generation','Lec 2 slide 4 (video column); image column added for contrast',['Challenge','Image','Video'],[
 ['Time axis','None','5 s at 24 fps = 120 frames'],['Consistency','Single frame','Same face, clothes, background in every frame'],['Motion','None','Believable motion and physics'],['Compute','Lower','Far more data per sample'],['Audio','None','Newer models generate synced audio'],['Length','n/a','Usually ~5-15 s per generation']])
add(4,'Part 4','Fine-tuning methods compared','Lec 4 slide 20',['Method','How it works','Notes'],[
 ['DreamBooth','Updates model weights','Most common; ~2 GB model'],
 ['Textual Inversion','Finds a new token embedding; weights unchanged','Older; performs far worse'],
 ['LoRA','Adds small low-rank layers and trains only those','Promising, cheap (Hu et al., 2021)'],
 ['Hypernetworks','Trains a network that generates new layers','Experimental, lower ratings']])
add(4,'Part 4','SD 1.5 vs SDXL','Lec 4 slides 21-22',['','SD 1.5','SDXL'],[
 ['Parameters','0.98B','6.6B (base + refiner)'],
 ['Text understanding','CLIP','OpenCLIP ViT-G/14 + OpenAI CLIP ViT-L'],
 ['1:1 square','512 × 512','1024 × 1024'],['3:2 landscape','768 × 512','1216 × 832'],['9:16 portrait','403 × 716','768 × 1344'],
 ['Refiner','—','Base sets composition; refiner adds detail; switch at 0.6 with 30 steps works best']])
add(4,'Part 4','CFG scale guide','Lec 4 slide 9',['CFG','Behaviour'],[['1','Mostly ignores the prompt'],['3','Free to be creative'],['7','Good balance (default)'],['15','Adheres to the prompt'],['30','Strictly follows the prompt']])
add(4,'Part 4','Samplers','Lec 4 slide 9',['Sampler','Notes'],[
 ['Euler','Simplest sampler'],['DDIM','First built for diffusion models'],['Names ending in "a" (Euler a)','Ancestral: inject noise, less reproducible'],['DPM++ 2M Karras, UniPC','20-30 steps, robust and reproducible'],['DPM++ SDE Karras, DDIM','10-15 steps, higher quality, slower, more random']])
add(4,'Part 4','ControlNet models','Lec 4 slide 16',['Model','Extracts','Best for'],[
 ['Canny','Sharp edge outlines','High-detail restyling (skyline → Studio Ghibli)'],['SoftEdge (HED)','Smoother edges','Stylising, recolouring, faces'],['Depth','Near = white, far = black','Keeping layout (band → soldiers)'],['Normal','Surface orientation (RGB map)','Textures and lighting'],['OpenPose','Body skeleton, hands, face','Copying a pose']])
add(4,'Part 3','Midjourney weights and negatives vs A1111 weights','Lec 3 slides 9-10; Lec 4 slide 10',['','Midjourney','AUTOMATIC1111'],[
 ['Emphasis','word::1.5 (:: sets weight; default 1)','(word:1.5) exact; (word) × 1.1; ((word)) × 1.21'],
 ['De-emphasis','::0.5 or negative; --no = ::-0.5','[word] × 0.9'],
 ['Negative','--no frame','Negative prompt box'],
 ['Timing control','—','[cat:dog:0.5] switch at 50% of steps; [cat|dog] alternate']])
add(4,'Part 4','Prompt variants compared (writing-style step)','Lec 6 slide 20',['ID','Approach','How it works'],[
 ['A','Control','Standard style prompt'],['B','One-shot writing sample','One text sample; GPT-4 describes the style'],['C','Three-shot rewriting example','Three inputs and their rewrites; GPT-4 describes the style'],['D','Three-shot writing sample','As C but only the final samples, no input text']],'Best prompt wins and becomes the final style prompt; this is the only step needing the larger model (GPT-4).')
add(4,'Part 5','Generator vs discriminator (GAN)','Lec 5',['','Generator G','Discriminator D'],[
 ['Input','Random noise z from Z','Real x from D or fake G(z)'],
 ['Output','G(z), samples forming D′ close to the real distribution','Probability real (1) or fake (0)'],
 ['Goal','Fool the discriminator','Tell real from fake'],
 ['Loss','Maximise D(G(z)) (non-saturating: minimise −log D(G(z)))','BCE: −[log D(x) + log(1 − D(G(z)))]'],
 ['Feedback','Backpropagation through both networks','Backpropagation']],'Optimal discriminator D* = p_data / (p_data + p_g); equilibrium value −ln 4.')
add(4,'Part 5','GAN vs diffusion','Not a slide table: summary of standard differences, added',['','GAN','Diffusion'],[
 ['Generation','One forward pass from noise','Many denoising steps'],
 ['Training','Adversarial min-max game','Predict the added noise'],
 ['Strengths','Fast sampling','Image quality, prompt control (CFG)'],
 ['Weakness','Unstable training, mode collapse','Slower sampling']])

# ---------------- render
def tbl(h,rows):
    th=''.join(f'<th>{E(x)}</th>' for x in h)
    tr=''.join('<tr>'+''.join(f'<td>{"<b>"+E(c)+"</b>" if j==0 and h[0] in ("","Aspect","Property","Feature","Method","Model","Noise") else E(c)}</td>' for j,c in enumerate(r))+'</tr>' for r in rows)
    return f'<div class="tablewrap"><table><tr>{th}</tr>{tr}</table></div>'
def pcs(t):
    rows=PC.get(t)
    if not rows: return ''
    tr=''.join(f'<tr><td><b>{E(o)}</b></td><td>{E(a)}</td><td>{E(d)}</td><td><span class="pill">{ {"S":"slide","A":"added","S/A":"slide + added"}[b] }</span></td></tr>' for o,a,d,b in rows)
    return f'<h4 class="pch">Advantages and disadvantages</h4><div class="tablewrap"><table><tr><th>Option</th><th>Advantages</th><th>Disadvantages</th><th>Basis</th></tr>{tr}</table></div>'
names={1:'Unit 1 · LLMs, embeddings, Transformers, prompting',2:'Unit 2 · Structured output, chunking, LangChain',3:'Unit 3 · Vector DBs, RAG, agents, optimisation',4:'Unit 4 · Image, video and GANs'}
toc=''.join(f'<a href="#compare" data-jump="cmp-u{u}">{names[u].split(" · ")[0]} ({sum(1 for c in C if c[0]==u)})</a>' for u in (1,2,3,4))
out=f'<div class="hero"><div class="eyebrow">Exam tools</div><h1>Comparisons</h1><p>Every "X vs Y" from the slides as a table, in unit and part order. {len(C)} comparisons. Each one also lists advantages and disadvantages. <span class="pill">slide</span> = stated on the slides, <span class="pill">added</span> = standard knowledge I added (not on the slides), <span class="pill">slide + added</span> = part from the slides. Use the box to filter (for example "BM25" or "BERT").</p><label class="search" style="max-width:420px"><input id="cq" type="search" placeholder="Filter comparisons" aria-label="Filter comparisons"></label><div class="toc">{toc}</div></div>'
for u in (1,2,3,4):
    out+=f'<section class="sec" id="cmp-u{u}" style="--c:var(--u{u})"><h2>{names[u]}</h2><div class="grid cmpgrid">'
    for (uu,p,t,src,h,rows,note) in [c for c in C if c[0]==u]:
        out+=f'<div class="card wide cmp" data-t="{E((t+" "+" ".join(h)+" "+" ".join(" ".join(r) for r in rows)).lower())}"><h3>{E(t)}</h3><p class="mini"><span class="pill">{E(p)}</span> {E(src)}</p>{tbl(h,rows)}'+(f'<p class="mini">{E(note)}</p>' if note else '')+pcs(t)+'</div>'
    out+='</div></section>'
open('t_compare.html','w').write(out); print(len(C),len(out))
