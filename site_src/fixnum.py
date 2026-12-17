import re,html
s=open('t_numericals.html').read()
s=re.sub(r'<div class="fline">.*?</div>\n?','',s)   # idempotent
M={
"Softmax with temperature: logits":[r"P_i=\frac{e^{z_i/T}}{\sum_j e^{z_j/T}}"],
"Top-K / Top-P on the T = 1":[r"\text{Top-K: keep the K largest};\quad \text{Top-P: keep until }\textstyle\sum p\ge P;\quad \text{then renormalise}"],
"Practice self-attention":[r"Z=\mathrm{softmax}\!\left(\frac{QK^{\top}}{\sqrt{d_k}}\right)V"],
"Positional encoding, pos = 2":[r"PE_{(pos,2i)}=\sin\!\left(\frac{pos}{10000^{2i/d}}\right),\quad PE_{(pos,2i+1)}=\cos\!\left(\frac{pos}{10000^{2i/d}}\right)"],
"Practice layer norm":[r"\hat x=\frac{x-\mu}{\sqrt{\sigma^2+\epsilon}}"],
"Sliding window: L":[r"\text{overlap}=W-S,\qquad \text{chunks}=\left\lceil\frac{L-W}{S}\right\rceil+1"],
"Map-reduce: 200 pages":[r"\text{map calls}=\left\lceil\frac{\text{pages}}{\text{pages per call}}\right\rceil"],
"Majority vote, p = 0.7":[r"P=3p^2(1-p)+p^3"],
"Compression ratio":[r"\text{ratio}=\frac{\text{original}}{\text{summary}},\quad \text{reduction}=\left(1-\frac{1}{\text{ratio}}\right)\times100\%"],
"Cosine ranking of four":[r"\cos(q,d)=\frac{q\cdot d}{\|q\|\,\|d\|}"],
"IVF: centroids A":[r"\text{assign each point to its nearest centroid, then search only the }nprobe\text{ nearest clusters}"],
"HNSW layer assignment":[r"m_L=\frac1{\ln M},\qquad \ell=\lfloor-\ln(u)\,m_L\rfloor"],
"Memory and k: 1M":[r"\text{bytes}=N\times d\times4,\qquad k\approx\sqrt N"],
"BM25 for":[r"score=\sum_t IDF(t)\frac{f(k_1+1)}{f+k_1(1-b+b\,|d|/avgdl)},\quad IDF=\ln\!\left(\frac{N-n+0.5}{n+0.5}+1\right)"],
"GAN: D(x) = 0.9":[r"V=\ln D(x)+\ln(1-D(G(z)))"],
"GAN: D(x) = 0.8":[r"L_D=-[\ln D(x)+\ln(1-D(G(z)))],\quad L_G=-\ln D(G(z))"],
"Midjourney weights: Van":[r"\text{share}=\frac{\text{weight}}{\sum\text{weights}}"],
}
n=0
for k,ls in M.items():
    i=s.find('<summary>'+k)
    if i<0: i=s.find('<summary><b>'+k)
    if i<0: print('miss',k); continue
    j=s.index('<div class="body">',i)+len('<div class="body">')
    ban='<div class="fline">'+''.join('$$'+html.escape(l,quote=False)+'$$' for l in ls)+'</div>'
    s=s[:j]+ban+s[j:]; n+=1
open('t_numericals.html','w').write(s); print(n)
