import html,re
E=html.escape
secs=[('own','Build your own: tools, callbacks, memory, loaders, parsers, DSPy and AdalFlow components'),('u1','Unit 1: sampling, attention, positional encoding, embeddings'),('u2','Unit 2: structured output, chunking, LangChain basics'),('u3','Unit 3: vector search, RAG, agents, memory, optimisation'),('u4','Unit 4: diffusion, GANs, blog pipeline')]
blocks=re.split(r'^### ',open('code_data.txt').read(),flags=re.M)[1:]
D={k:[] for k,_ in secs}
for b in blocks:
    head,_,rest=b.partition('\n'); sec,title,src,note=head.split('|',3)
    D[sec].append((title,src,note,rest.rstrip()))
n=sum(len(v) for v in D.values())
out=[f'<div class="hero"><div class="eyebrow">Exam tools</div><h1>Code</h1><p>{n} code examples, starting with how to <b>define your own LangChain tool</b> (and your own callback, memory, loader, parser, DSPy signature and AdalFlow component), then each unit\'s code. <span class="pill">slide</span> = the code is on the slides (the deck and slide number are in the note), <span class="pill">added</span> = standard code I wrote that is not on the slides. LangChain, DSPy and diffusers change often: the slide versions use the older imports shown on the slides, so check the current docs before running them. None of this code was run here (I only checked that it parses as valid Python).</p><label class="search" style="max-width:420px"><input id="kq" type="search" placeholder="Filter code (for example Tool, FAISS, memory)" aria-label="Filter code"></label><div class="toc">'+''.join(f'<a href="#code" data-jump="cd-{k}">{t.split(":")[0]} ({len(D[k])})</a>' for k,t in secs)+'</div></div>']
for k,t in secs:
    u=k[1] if k!='own' else '3'
    out.append(f'<section class="sec" id="cd-{k}" style="--ac:var(--u{u})"><h2>{E(t)}</h2>')
    for title,src,note,code in D[k]:
        out.append(f'<div class="card kc" data-t="{E((title+" "+code).lower())}"><h3>{E(title)} <span class="pill">{E(src)}</span></h3><p>{E(note)}</p><pre><code>{E(code)}</code></pre></div>')
    out.append('</section>')
open('t_code.html','w').write('\n'.join(out)); print(n)
