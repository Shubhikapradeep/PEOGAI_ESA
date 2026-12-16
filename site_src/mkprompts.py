import html,re
E=html.escape
# (title, technique, settings, prompt, expect, why)
U={}
U['1']=[
("Anatomy of a good prompt: summarise an article","Instruction + context + input data + output indicator","temperature 0.2 (factual), max new tokens ~150",
"""Instruction: Summarise the article below for a first-year student.
Context: The reader knows basic AI but not transformers.
Input data: \"\"\"{article_text}\"\"\"
Output indicator: Reply as exactly 3 bullet points, each under 20 words.""",
"Three short bullets, same wording style every run.",
"Uses all four prompt elements from the Lec 5 anatomy slides. Vague prompts like \"Tell me about this article\" give vague output; adding timeframe, length and task is what makes it specific."),
("Zero-shot vs one-shot vs few-shot (sentiment)","Zero / one / few-shot prompting","temperature 0",
"""ZERO-SHOT
Classify the review as Positive, Negative or Neutral: "Battery dies by noon."

FEW-SHOT (3 examples)
"Loved the camera." -> Positive
"Arrived broken." -> Negative
"It is a phone." -> Neutral
"Battery dies by noon." ->""",
"Negative (few-shot also copies the one-word label format).",
"Zero-shot gives no examples, one-shot gives one, few-shot gives several. Examples teach the label set and format without changing the model weights (that is the difference from fine-tuning)."),
("Role + instruction prompt","Role prompting + instruction-based prompting","temperature 0.7",
"""You are a senior data-structures teacher. Explain a hash table to a Class 12 student.
Use one real-life analogy, then give a 5-line Python example.
Do not use more than 150 words.""",
"Teacher-style tone, analogy, short code, under the word limit.",
"A role sets tone and expertise; the instruction sets the task and limits. Compare with a closed prompt (\"What is the capital of France?\") that has one right answer."),
("Chain-of-thought (CoT)","Zero-shot CoT / few-shot CoT","temperature 0 (reasoning must be repeatable)",
"""A classroom has two blue chairs for every three red chairs. There are 30 chairs in total. How many are blue?
Let's think step by step.""",
"Steps: ratio 2:3 gives 5 parts, 30 / 5 = 6 per part, blue = 2 x 6 = 12. Final answer 12.",
"Asking for intermediate steps (rationale first, answer second) improves multi-step reasoning. Zero-shot CoT only adds the trigger phrase; few-shot CoT shows worked examples."),
("Tree of Thoughts (ToT) planning prompt","ToT: generate, evaluate, keep best, expand, repeat","temperature 0.8 for generating thoughts, 0 for evaluating",
"""Problem: make 24 from the numbers 4, 7, 8, 8.
Step 1: Propose 3 different first moves.
Step 2: Rate each as sure / maybe / impossible.
Step 3: Keep the best one and propose 3 next moves.
Repeat until you reach 24, then show the path.""",
"A small search tree with the dead ends pruned and one successful path.",
"ToT explores several reasoning paths and can backtrack. CoT is a single chain; GoT (graph of thoughts) lets thoughts be merged and reused."),
("Control the output with sampling settings","Temperature, Top-K, Top-P","Creative: T = 1.0-1.2, top-p 0.9. Factual: T = 0.2, top-k 5",
"""Write a 4-line poem about monsoon in Bengaluru.
(API settings: temperature=1.2, top_p=0.9, max_tokens=80)""",
"Varied, imaginative wording; running it twice gives different poems.",
"High temperature flattens the softmax (more randomness); low temperature sharpens it. Top-K keeps a fixed number of tokens; Top-P keeps the smallest set whose cumulative probability reaches P."),
("Soft vs hard prompt (prompt tuning)","Hard (text) prompt vs soft (learned vectors) prompt","Hard: just text. Soft: trainable embeddings, model frozen",
"""HARD PROMPT (what you type):
Summarise the following loan application in one sentence: {text}

SOFT PROMPT (not text):
[v1][v2][v3]...[v20] + input   <- vectors learned by gradient descent""",
"Hard prompts are readable; soft prompts are not.",
"Prompt engineering edits text, prompt tuning learns vectors with weights frozen, fine-tuning updates the model weights."),
]
U['2']=[
("Force JSON output","Structured output with schema and no commentary","temperature 0",
"""Return the current weather for New York City as JSON only.
Use exactly these keys: "city" (string), "temp_c" (number), "condition" (string).
Do not add any text before or after the JSON. Do not use markdown code fences.""",
"{\"city\": \"New York\", \"temp_c\": 21, \"condition\": \"Cloudy\"} and nothing else.",
"Output must pass json.loads(). Extra lines such as \"Sure, here is the JSON:\" make the payload invalid. State keys, types and \"JSON only\"."),
("Fix the 'list of 50 cities' problem","Constrain size and format","temperature 0",
"""List exactly 50 cities in India.
Format: one city name per line, no numbering, no commentary, no extra details.""",
"50 lines, only city names.",
"Unconstrained lists come back with an intro line, inconsistent formatting and extra detail. Restrict list size, format and extras."),
("Map-reduce summary of a long contract","Chunk, summarise each, merge","chunk ~1,000 tokens, overlap ~100; temperature 0.2",
"""MAP prompt (run on each chunk):
Summarise this contract section in 3 bullets. Keep clause numbers.
{chunk}

REDUCE prompt (run once on all chunk summaries):
Combine these section summaries into one 1-page summary under the headings Parties, Obligations, Termination, Risks.
{summaries}""",
"One structured page built from many small summaries.",
"A 200-page contract exceeds the context window, so feed it in chunks. Map-reduce can run chunks in parallel; refine is sequential and carries context forward."),
("Chunking with overlap (settings, not a prompt)","Sliding window chunking","window 200 tokens, step 50 (overlap 150)",
"""Split the text into chunks of 200 tokens.
Move the window forward by 50 tokens each time.
Count tokens with tiktoken, not by words or characters.""",
"Overlapping chunks that keep context across the boundaries.",
"Overlap preserves context across boundaries but costs extra tokens. Splitting by tokens gives precise control; tiktoken matches GPT-4's tokenizer."),
("Sentiment analysis prompt (consistent)","Clear instruction + label set + fixed format","temperature 0",
"""Classify the sentiment of the review as exactly one of: Positive, Negative, Neutral.
Then give a confidence from 0 to 1 and a reason of at most 15 words.
Reply as JSON: {"label": ..., "confidence": ..., "reason": ...}
Review: "Oh great, another 'amazing' Monday morning in the office." """,
"label Negative (sarcasm), with a short reason.",
"\"Analyze this review\" is too vague. Consistency across thousands of reviews needs a fixed label set and output format. Sarcasm is the usual failure case."),
("Reference-text grounding + self-evaluation","Prompting tactics: reference text, citations, self-check","temperature 0",
"""Answer the question using only the article between the triple quotes.
If the answer is not in the article, reply "Not found".
Quote the supporting sentence. Then review your answer and list any facts you may have missed.
Article: \"\"\"{article}\"\"\"
Question: {question}""",
"Answer, a quoted sentence, and a short self-check. \"Not found\" if absent.",
"Grounding in a reference text reduces hallucination. Other tactics from the deck: task decomposition, inner monologue (hide the reasoning from the user), majority vote."),
("Majority-vote classification","Several independent runs, take the most common label","3 or 5 runs, temperature 0.7",
"""(run the same prompt 5 times)
Classify the ticket as Billing, Technical or Other. Reply with the label only.
Ticket: "I was charged twice and the app crashes on login." """,
"Labels such as Technical, Billing, Technical, Technical, Billing -> final Technical.",
"More reliable than one run but costs more API calls."),
("LangChain prompt template + parser","PromptTemplate, ChatModel, OutputParser chained with |","temperature 0",
"""prompt = ChatPromptTemplate.from_template(
  "Write a {tone} product description for {product}. Return JSON with keys title and body.")
chain = prompt | model | StructuredOutputParser(...)
chain.invoke({"tone": "friendly", "product": "steel water bottle"})""",
"A Python dict with title and body.",
"{placeholders} are filled at run time. Order matters: model | prompt gives an error because the pipe goes prompt, then model, then parser. Use .batch() to run many inputs in parallel."),
("Prompt chaining (sequential chain)","Output of one prompt feeds the next","temperature 0.8 for ideas, 0.2 for the final edit",
"""Prompt 1: Create 3 characters for a fantasy story.            -> {characters}
Prompt 2: Using {characters}, write a one-paragraph plot.         -> {plot}
Prompt 3: Using {characters} and {plot}, describe the world.""",
"A story built step by step.",
"Chaining breaks a big task into small prompts, makes each step checkable and isolates errors."),
("Query planning prompt","Decompose a complex query into sub-queries","temperature 0",
"""Break this request into ordered sub-queries and say which depend on others:
"Summarise all PDFs, then rank them by relevance and email the top one to John."
Return JSON: [{"id": 1, "query": ..., "depends_on": []}, ...]""",
"Query 1 summarise, Query 2 rank (depends on 1), Query 3 email (depends on 2).",
"Independent sub-queries can run in parallel; dependent ones wait. Planning also helps choose which retriever or agent handles each part."),
]
U['3']=[
("RAG answer prompt","Retrieve, augment, generate","top_k 3-5, temperature 0",
"""System: Answer only from the context. If the answer is not in the context, say "I don't know".
Context:
{retrieved_chunk_1}
{retrieved_chunk_2}
{retrieved_chunk_3}
Question: {question}""",
"A grounded answer that uses only the supplied chunks.",
"RAG = retrieval + augmentation + generation. The \"I don't know\" rule protects against hallucination. Same embedding model for documents and queries."),
("Self-querying retriever","LLM splits a query into search string + metadata filter","dual-layer retrieval; query translator converts the filter to the vector store's syntax",
"""User: "Papers by Sharma on tokenization bias after 2022"
Parsed by the LLM into:
  query  = "tokenization bias"            (matched semantically)
  filter = author == "Sharma" AND year > 2022   (matched on metadata)""",
"Semantic match on the topic, exact filter on author and year.",
"The query translator turns the generic filter into the database's own syntax. Do not match \"Sharma\" semantically."),
("Vector DB query with filter (Chroma)","Embedding search with metadata filter","k = 3; filter {\"unit\": 3}",
"""results = collection.query(
    query_texts=["fast vector search"],
    n_results=3,
    where={"unit": 3})""",
"The 3 nearest chunks among those with unit = 3.",
"Pre-filtering applies the filter before search and always returns k results if enough exist. Post-filtering can return fewer than k; over-fetch (top-30, then filter) to fix it."),
("HNSW / IVF tuning cheat prompt (settings)","Index parameters","HNSW: M, ef_construct (build), ef_search (query). IVF: nprobe",
"""Need higher recall and the index cannot be rebuilt:
  HNSW -> raise ef_search  (query-time, no rebuild)
  IVF  -> raise nprobe     (nprobe = k searches every cluster, behaves like FLAT)""",
"Higher recall at the cost of slower queries.",
"M and ef_construct are build-time parameters, so changing them needs a rebuild."),
("ReAct agent prompt","Thought, Action, Observation loop","temperature 0, max_iterations set, stop on Observation",
"""Answer the question using the tools below.
Tools: search_on_google(query), calculator(expression)
Use this format:
Thought: what to do next
Action: tool name
Action Input: tool input
Observation: tool result
... (repeat) ...
Final Answer: the answer
Question: How many characters are in "supercalifragilisticexpialidocious"?""",
"Thought, then Action: count characters, Observation 34, Final Answer 34.",
"The program parses Action and Action Input with a regex, runs the tool and feeds the Observation back. OpenAI function calling is the alternative: the model returns JSON and can call functions in parallel."),
("Tool description (function calling)","Tool name + description the LLM reads","temperature 0",
"""Tool(name="Calculator",
      func=llm_math_chain.run,
      description="Useful for math questions. Input is a math expression.",
      return_direct=True)""",
"The agent picks Calculator for \"What is 5 + 5?\" and returns 10.",
"The description is the prompt the LLM uses to pick a tool; too many tools can confuse selection."),
("Plan-and-Execute agent","Planner LLM + executor LLM","planner temperature 0",
"""PLANNER: Objective: {objective}. List the ordered tasks needed.
EXECUTOR: Do task {task} using the tools. Previous results: {done}.""",
"A task list, then each task carried out in order.",
"Separates planning from execution. A single ReAct agent plans and acts one step at a time. BabyAGI adds a vector database plus execution, task-creation and prioritisation agents."),
("Memory prompt","Chat history placeholder","window memory k = 3",
"""System: You are a helpful tutor.
{chat_history}      <- last K messages (ConversationBufferWindowMemory)
Human: {input}""",
"Follow-up questions such as \"explain that again\" work because history is re-sent.",
"LLM calls are independent, so memory is read before the run and written after it. Buffer keeps everything, window keeps the last K, summary compresses, token-buffer limits by tokens."),
("DSPy: program, don't prompt","Signature + module, optimiser finds the prompt","metric defined; train / dev / test split",
"""class QA(dspy.Signature):
    \"\"\"Answer questions in a few words.\"\"\"
    question = dspy.InputField()
    answer = dspy.OutputField()
qa = dspy.ChainOfThought(QA)
optimizer = dspy.BootstrapFewShot(metric=exact_match)
compiled = optimizer.compile(qa, trainset=train)""",
"An optimised prompt with chosen few-shot examples.",
"You declare inputs and outputs; the optimiser searches for the prompt. Define a metric first; the test set gives the final unbiased score."),
("AdalFlow template + strict wording","Generator = model client + template + kwargs","temperature 0",
"""strict_template = \"\"\"
Answer with exactly one word: positive, negative or neutral.
Sentence: {{sentence}}
Answer:
\"\"\"
gen = Generator(model_client=client, model_kwargs=kwargs, template=strict_template)""",
"One word per sentence.",
"Small wording changes change the answer. Fixing prompts by hand is what the AdalFlow optimiser later automates."),
("TextGrad: loss and feedback in text","Text feedback acts like a gradient","evaluator LLM, optimiser step",
"""Loss: \"Critique this answer for correctness and concision. List what to fix.\"
Feedback ("gradient") -> optimiser rewrites the prompt / answer
Repeat for a few iterations.""",
"A revised prompt that fixes the critiqued problems.",
"TextGrad copies the backpropagation idea: the LLM's written critique plays the role of the gradient."),
]
U['4']=[
("Midjourney: subject + format + style","Structured image prompt","--ar 16:9 --v 6 (aspect ratio, version)",
"""a stock photo of a business meeting, bright office, natural light --ar 16:9""",
"A photo-like image. Changing the format modifier to \"oil painting\" changes the whole look.",
"The format modifier says what kind of image is wanted. The image carries what the format usually contains (an oil painting has no laptops). Earlier words have more effect."),
("Remove an unwanted object (--no)","Negative prompt","--no frame",
"""an oil painting of a countryside --no frame, wall""",
"No gold frame or gallery wall.",
"Concepts that are linked in the training data appear together (paintings come with frames). --no is shorthand for a weight of ::-0.5, and negative prompts are not always reliable."),
("Prompt weights with ::","Multi-prompt weighting","weights 0.8 and 0.2",
"""a lighthouse at night in the style of Van Gogh::0.8 Dali::0.2""",
"Mostly Van Gogh swirls with a touch of Dali.",
"Weights set how much each part counts. Subject first, then style."),
("Image prompt and image weight","Reference image + --iw","--iw 1.5",
"""https://example.com/ref.jpg a castle on a cliff at sunset --iw 1.5""",
"A castle that follows the reference image's look.",
"Image prompts steer style and composition; --iw sets how strongly the picture counts versus the text. Vary Region (inpainting) regenerates only a selected part."),
("Stable Diffusion: positive + negative + settings","Text-to-image with sampler, steps, CFG, seed","steps 25, CFG 7, sampler Euler a, seed 1234, 512x512 (SD 1.5) or 1024x1024 (SDXL)",
"""Prompt: portrait of an elderly fisherman, dramatic lighting, 85mm photo, highly detailed
Negative prompt: blurry, extra fingers, watermark, low quality""",
"A sharp portrait. The same seed with the same settings reproduces the image.",
"CFG (classifier-free guidance) controls how strictly the image follows the prompt: low is loose and creative, very high is rigid and over-saturated. The seed fixes the starting noise."),
("Img2Img with denoising strength","Edit an existing picture","denoising strength 0.4 (small change) ... 0.9 (big change)",
"""Input image: sketch.png
Prompt: a watercolour painting of the same scene
Denoising strength: 0.5""",
"The layout of the sketch with a watercolour look.",
"Denoising strength is how much noise is added to the base image: low keeps it, high ignores it."),
("ControlNet conditioning","Add structure control to SD","one ControlNet model per condition",
"""Prompt: a modern glass office building at dusk
Control image: line drawing of the building
ControlNet model: M-LSD (straight lines; best for architecture)""",
"The building follows the drawn lines exactly.",
"OpenPose copies a human pose, Depth keeps 3D layout, Scribble follows rough sketches, M-LSD suits straight lines."),
("Text-to-video prompt","Shot description for a video model","duration 5-8 s, 24 fps, aspect 16:9",
"""Aerial shot of a fishing village at sunrise, slow dolly-in, gulls flying over the shoreline, soft ambient sound, cinematic, 8 seconds.""",
"A short clip with camera motion and consistent frames.",
"Video prompts add camera movement, duration and action. Video is harder than images because frames must stay consistent in time. Image-to-video uses the input image as the starting frame."),
("DALL-E 3 through ChatGPT","The LLM rewrites your prompt","(no settings: ChatGPT writes the final prompt)",
"""User: A cat in a spaceship.
ChatGPT's rewritten prompt to DALL-E 3: A fluffy orange tabby cat sitting at the controls of a futuristic spaceship cockpit, stars visible through the window, warm cinematic lighting.""",
"A more detailed image than the user's short prompt.",
"In ChatGPT the LLM, not the user, writes the final prompt sent to DALL-E 3."),
("LLM-grounded diffusion","LLM plans a layout, diffusion paints it","LLM outputs boxes for objects",
"""Prompt to LLM: Place a red car left and a tree right on a street. Return bounding boxes as JSON.
Then feed the boxes + caption to the diffusion model.""",
"Objects placed where the boxes say.",
"The LLM produces boxes for each object, not pixels."),
("GAN training step (loss written out)","Generator vs discriminator","alternate G and D updates",
"""D tries to output 1 for real, 0 for fake.   G tries to make D output 1 for fakes.
D loss = -[log D(x) + log(1 - D(G(z)))]
G loss = -log D(G(z))""",
"G's fakes get harder to tell apart over time.",
"Two networks compete. Diffusion models instead learn to reverse a noising process guided by a caption."),
("Blog pipeline: interview prompt","Add unique opinions (information gain)","temperature 0.7",
"""You are an editor. Before writing, ask me 5 questions about my own experience with {topic}.
Wait for my answers. Then write the section using only my answers and the retrieved notes.""",
"Questions first, a section that contains the author's own points.",
"The pipeline interviews the user to add unique opinions; a style test measures embedding distance to a reference text (lower = closer). OnlyStoreAIMemory keeps AI sections, not the retrieved documents."),
]
names={'1':'Unit 1: LLM basics and prompting','2':'Unit 2: Structured output, chunking, LangChain','3':'Unit 3: RAG, agents, optimisation','4':'Unit 4: Image, video and GANs'}
out=['<div class="hero"><div class="eyebrow">Exam tools</div><h1>Sample prompts</h1><p>Ready-to-use prompts for every unit, each with its technique, settings, the prompt itself, what to expect and the exam point behind it. The ideas and settings come from the slides; the exact wordings and values are my worked examples, so treat them as models to adapt, not as slide quotes. Use the filter to find a technique.</p><label class="search" style="max-width:420px"><input id="pq" type="search" placeholder="Filter prompts (for example JSON, ReAct, --no)" aria-label="Filter prompts"></label><div class="toc">'+''.join(f'<a href="#prompts" data-jump="sp-u{u}">Unit {u} ({len(U[u])})</a>' for u in U)+'</div></div>']
for u in U:
    out.append(f'<section class="sec" id="sp-u{u}" style="--ac:var(--u{u})"><h2>{names[u]}</h2><div class="grid">')
    for t,tech,set_,pr,ex,why in U[u]:
        out.append(f'<div class="card sp" data-t="{E((t+" "+tech+" "+pr).lower())}"><h3>{E(t)}</h3><table class="tbl"><tr><th>Technique</th><td>{E(tech)}</td></tr><tr><th>Settings</th><td>{E(set_)}</td></tr><tr><th>Expect</th><td>{E(ex)}</td></tr></table><pre><code>{E(pr)}</code></pre><p><b>Why it works / exam point:</b> {E(why)}</p></div>')
    out.append('</div></section>')
open('t_prompts.html','w').write('\n'.join(out))
print(sum(len(v) for v in U.values()))
