import json,re,sys
sys.path.insert(0,'.')
import parts as P
r=lambda f:open(f).read()
tabs=[('home','t_home.html'),('unit-1','t_u1.html'),('unit-2','t_u2.html'),('unit-3','t_u3.html'),('unit-4','t_u4.html'),('formulas','t_formulas.html'),('numericals','t_numericals.html'),('derivations','t_deriv.html'),('models','t_models.html'),('compare','t_compare.html'),('quiz','t_quiz.html'),('qbank','t_qbank.html'),('qbclaude','t_qbclaude.html'),('qtop','t_qtop.html'),('abbr','t_abbr.html'),('prompts','t_prompts.html'),('code','t_code.html'),('cases','t_cases.html'),('starred','t_starred.html')]
def page(i,f):
    c=r(f)
    if i.startswith('unit-'):
        u=i[-1]
        c=P.reorganise(u,c+r('x'+u+'.html')+r('y'+u+'.html'))
    return f'<section class="tabpage" id="tab-{i}" hidden>{c}</section>'
body=''.join(page(i,f) for i,f in tabs)+r('t_rest.html')
body=re.sub(r'<a href="#unit-(\d)" data-jump="([^"]+)">',r'<a href="#unit-\1" data-jump="\2">',body)
papers=r('papers.json')
html=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>PEOGAI master revision</title>
<meta name="claude:search" content="PEOGAI prompt engineering revision: notes, diagrams, formulas, numericals, case studies, keywords, flashcards, practice papers">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700&family=IBM+Plex+Mono&family=IBM+Plex+Sans:wght@400;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css"><style>{r('style.css')}</style></head><body>
<div class="app"><nav class="rail" id="rail" aria-label="Sections"></nav><main>
<div class="topbar"><label class="search"><input id="gsearch" type="search" placeholder="Search keywords, press Enter" aria-label="Search keywords"></label></div>
{body}</main></div>
<script defer src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js"></script><script defer src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/contrib/auto-render.min.js"></script>
<script>const PAPERS={papers};</script><script>{r('gloss.js')}</script><script>{r('app.js')}</script>
<script>document.addEventListener('click',e=>{{const a=e.target.closest('a[data-jump]');if(!a)return;e.preventDefault();const t=document.getElementById(a.dataset.jump);if(t)t.scrollIntoView({{behavior:'smooth'}});}});</script>
<script>document.addEventListener('input',e=>{{if(e.target.id==='kq'){{const q=e.target.value.toLowerCase();document.querySelectorAll('#tab-code .kc').forEach(c=>{{c.hidden=!!q&&!c.dataset.t.includes(q);}});return;}}if(e.target.id==='pq'){{const q=e.target.value.toLowerCase();document.querySelectorAll('#tab-prompts .sp').forEach(c=>{{c.hidden=!!q&&!c.dataset.t.includes(q);}});return;}}if(e.target.id==='qq'){{const q=e.target.value.toLowerCase();const pg=e.target.closest('.tabpage')||document;pg.querySelectorAll('.qitem').forEach(c=>{{c.hidden=!!q&&!c.textContent.toLowerCase().includes(q);}});pg.querySelectorAll('.qtopic').forEach(d=>{{const any=[...d.querySelectorAll('.qitem')].some(x=>!x.hidden);d.hidden=!!q&&!any;if(q&&any)d.open=true;}});return;}}if(e.target.id==='cq'){{const q=e.target.value.toLowerCase();document.querySelectorAll('#tab-compare .cmp').forEach(c=>{{c.hidden=!!q&&!c.dataset.t.includes(q);}});return;}}if(e.target.id!=='mq')return;const q=e.target.value.toLowerCase();document.querySelectorAll('#tab-models tr').forEach((r,i)=>{{if(r.querySelector('th'))return;r.hidden=q&&!r.textContent.toLowerCase().includes(q)}});}});</script>
<script>{r('rev.js')}</script><script>addEventListener('load',()=>{{try{{renderMathInElement(document.body,{{delimiters:[{{left:'$$',right:'$$',display:true}},{{left:'\\\\(',right:'\\\\)',display:false}}],throwOnError:false}})}}catch(e){{}}}});</script>
</body></html>'''
open('index.html','w').write(html);print(len(html))
