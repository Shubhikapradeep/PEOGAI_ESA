import html
U=[
("Unit 1","u1",[
("Softmax with temperature",[r"P_i=\frac{e^{z_i/T}}{\sum_j e^{z_j/T}}"],"Low T sharpens the distribution, high T flattens it. T→0 is greedy."),
("Attention",[r"\mathrm{Attention}(Q,K,V)=\mathrm{softmax}\left(\frac{QK^{\top}}{\sqrt{d_k}}\right)V",r"Q=XW_q,\quad K=XW_k,\quad V=XW_v"],"Divide by √d_k so the dot products do not grow with dimension."),
("Positional encoding",[r"PE_{(pos,2i)}=\sin\left(\frac{pos}{10000^{2i/d}}\right)",r"PE_{(pos,2i+1)}=\cos\left(\frac{pos}{10000^{2i/d}}\right)"],"Even dimensions use sin, odd use cos. Slide d=4: dims 0,1 divisor 1; dims 2,3 divisor 100. pos 1 = [0.8415, 0.5403, 0.0100, 0.9999]; pos 2 = [0.9093, −0.4161, 0.0200, 0.9998]. Input = embedding + PE."),
("Layer norm",[r"\mu=\frac1d\sum_i x_i,\qquad \sigma^2=\frac1d\sum_i (x_i-\mu)^2",r"\hat x=\frac{x-\mu}{\sqrt{\sigma^2+\epsilon}},\qquad y=\gamma\hat x+\beta"],""),
("Multi-head attention",[r"\mathrm{head}_i=\mathrm{Attention}(QW^Q_i,\,KW^K_i,\,VW^V_i)",r"\mathrm{MHA}=\mathrm{Concat}(\mathrm{head}_1,\dots,\mathrm{head}_h)\,W_O,\qquad d_k=\frac{d_{model}}{h}"],""),
("Feed-forward network",[r"\mathrm{FFN}(x)=\max(0,\;xW_1+b_1)\,W_2+b_2"],""),
("TF-IDF (slide version)",[r"TF_{t,d}=f_{t,d}\quad\text{(raw count)}",r"TF_{t,d}=\begin{cases}1+\log f_{t,d}&f_{t,d}>0\\0&\text{otherwise}\end{cases}",r"IDF_t=\log_2\frac{N}{n_t}",r"\text{TF-IDF}_{t,d,D}=TF_{t,d}\cdot IDF_{t,D}"],"The log form of TF is used when there are very many docs. N = total documents in the corpus D; n_t = number of documents containing t. A high TF-IDF means the term is frequent within the document and rare in the corpus. Slide example (N=4): IDF(the)=log2(4/4)=0, IDF(lazy)=log2(4/3)=0.415, TF-IDF(lazy,D1)=0.415."),
("Co-occurrence cosine (slide)",[r"\cos(a,b)=\frac{a\cdot b}{\|a\|\,\|b\|}",r"\cos(\text{apple},\text{fruit})=\frac{10\cdot7+0\cdot5+0\cdot0+8\cdot5}{\sqrt{10^2+8^2}\,\sqrt{7^2+5^2+5^2}}"],"Apple = [10, 0, 0, 8], fruit = [7, 5, 0, 5] over documents D1 to D4. Result = 110/(√164·√99) = 0.863."),
("Masked and cross attention",[r"\text{masked: future scores}\to-\infty\Rightarrow\text{weight }0",r"\text{cross: }Q\text{ from decoder},\;K,V\text{ from encoder output}"],"Each softmax row still sums to 1 after masking."),
("Add and norm (residual)",[r"y=\mathrm{LayerNorm}\big(x+\mathrm{Sublayer}(x)\big)"],"Sublayer is attention or the FFN."),
("Final layer",[r"\mathrm{logits}=h\,W_D\;\;(d_{model}\times|V|),\qquad P(\text{next word})=\mathrm{softmax}(\mathrm{logits})"],""),
("Word analogy",[r"\vec{king}-\vec{man}+\vec{woman}\approx\vec{queen}"],"Answer = nearest vector by cosine similarity."),
("PMI / PPMI",[r"PMI(w,c)=\log_2\frac{P(w,c)}{P(w)\,P(c)},\qquad PPMI=\max(PMI,0)"],""),
("Top-P (nucleus)",[r"\text{keep top tokens until }\textstyle\sum p\ge P"],"Renormalise the kept tokens before sampling."),
]),
("Unit 2","u2",[
("Sliding window",[r"\text{overlap}=W-S",r"\text{chunks}=\left\lceil\frac{L-W}{S}\right\rceil+1,\qquad \text{full chunks}=\left\lfloor\frac{L-W}{S}\right\rfloor+1"],"L = document length, W = window size, S = step."),
("Majority vote (3 runs)",[r"P=3p^2(1-p)+p^3"],"p = chance a single run is correct."),
("Chain call counts",[r"\text{stuff}=1,\quad \text{map-reduce}=n+(\text{reduce calls}),\quad \text{refine}=n,\quad \text{map re-rank}=n"],"n = number of chunks or documents."),
("Compression",[r"\text{ratio}=\frac{\text{original}}{\text{summary}},\qquad \text{reduction}\,\%=\left(1-\frac{\text{summary}}{\text{original}}\right)\times100"],""),
]),
("Unit 3","u3",[
("Similarity",[r"\cos(q,d)=\frac{q\cdot d}{\|q\|\,\|d\|}",r"L2=\sqrt{\sum_i (q_i-d_i)^2}"],""),
("FLAT memory and cost",[r"\text{bytes}=N\times d\times4,\qquad \text{cost}=O(N\cdot d)"],"float32 = 4 bytes per dimension."),
("IVF",[r"k\approx\sqrt N,\qquad \text{comparisons}\approx k+nprobe\times\frac{N}{k}"],""),
("HNSW level",[r"m_L=\frac{1}{\ln M},\qquad \ell=\left\lfloor-\ln(u)\times m_L\right\rfloor"],"u is a uniform random number in (0,1)."),
("BM25",[r"IDF=\ln\left(\frac{N-n+0.5}{n+0.5}+1\right)",r"score(d,q)=\sum_{t\in q} IDF(t)\cdot\frac{f\,(k_1+1)}{f+k_1\left(1-b+b\,\frac{|d|}{avgdl}\right)}"],"f = term frequency in d, |d| = document length, avgdl = average length."),
("Metadata over-fetch",[r"\text{fetch}\approx\frac{k}{\text{fraction matching}}"],""),
("Recall@k",[r"\text{recall}=\frac{\text{true neighbours found}}{k}"],""),
]),
("Unit 4","u4",[
("GAN value function",[r"V=\ln D(x)+\ln\big(1-D(G(z))\big),\qquad \min_G\max_D V"],""),
("GAN losses",[r"L_D=-\big[\ln D(x)+\ln(1-D(G(z)))\big]",r"L_G=-\ln D(G(z))"],""),
("GAN optimal discriminator and equilibrium (derived)",[r"D^*(x)=\dfrac{p_{\text{data}}(x)}{p_{\text{data}}(x)+p_g(x)}",r"V(G,D^*)=-\ln4+2\,\mathrm{JSD}(p_{\text{data}}\|p_g)"],"At p_g = p_data: D* = 1/2, V = -ln 4 = -1.386"),
("Equilibrium",[r"D^*=0.5\;\Rightarrow\;V=2\ln0.5=-1.386"],""),
("Midjourney weights",[r"\text{share}=\frac{\text{weight}}{\sum\text{weights}},\qquad \text{(--no x)}\equiv\text{(x::-0.5)}"],""),
("Denoising strength",[r"\text{effective steps}\approx\text{steps}\times\text{strength}"],""),
]),
]
o=['<div class="hero"><div class="eyebrow">Exam tools</div><h1>Formula sheet</h1><p>Every formula from the four units on one page. Write the formula first in the exam; marks follow the method.</p></div>']
for t,c,cards in U:
    o.append(f'<section class="sec" style="--c:var(--{c})"><h2>{t}</h2><div class="fgrid">')
    for name,ls,note in cards:
        ls2=[]
        for l in ls:
            if len(l)>55 and ('\\qquad' in l):
                ls2+= [p.strip().rstrip(',') for p in l.split('\\qquad')]
            elif len(l)>70 and ',\\quad' in l:
                ls2+= [p.strip() for p in l.split(',\\quad')]
            else: ls2.append(l)
        ls=[]
        for l in ls2:
            if r'\Rightarrow' in l and len(l)>60: ls+= [p.strip() for p in l.split(r'\;\Rightarrow\;')]
            else: ls.append(l)
        m=''.join(f'<div class="fm">$${html.escape(l,quote=False)}$$</div>' for l in ls)
        n=f'<p class="fnote">{html.escape(note,quote=False)}</p>' if note else ''
        o.append(f'<div class="card fcard"><h3>{name}</h3>{m}{n}</div>')
    o.append('</div></section>')
open('t_formulas.html','w').write('\n'.join(o)+'\n')
