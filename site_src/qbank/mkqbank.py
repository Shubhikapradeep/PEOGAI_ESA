import json,re,html,collections
from qa2 import split_topics,parse_topic
from qb2 import parse_qb
from build_qbank import fx
E=lambda s:html.escape(s)
def paras(items):
    out=[];buf=[];prev=999
    def fl():
        nonlocal buf
        if buf: out.append('<p>'+E(fx(' '.join(buf)))+'</p>'); buf=[]
    for k,t in items:
        if k=='t':
            buf.append(t)
            if len(t)<88: fl()
        elif k=='li':
            fl(); out.append('<ul><li>'+E(fx(t))+'</li></ul>')
        elif k=='code':
            fl(); out.append(('CODE',t))
    fl()
    # merge code lines & adjacent lists
    res=[];code=[]
    for o in out:
        if isinstance(o,tuple): code.append(o[1])
        else:
            if code: res.append('<pre><code>'+E('\n'.join(code))+'</code></pre>'); code=[]
            res.append(o)
    if code: res.append('<pre><code>'+E('\n'.join(code))+'</code></pre>')
    h=''.join(res).replace('</ul><ul>','')
    return h
def qhtml(q):
    t=fx(q); t=re.sub(r'\n\s*','\n',t)
    return E(t).replace('\n','<br>')
def unit_of_qa(i):
    return '3' if i<11 else '4' if i<17 else '1' if i<27 else '2'
QA=[]
L=json.load(open('QA_lines.json'))
for i,t in enumerate(split_topics(L)):
    st,items=parse_topic(t); t['items']=items; t['u']=unit_of_qa(i); QA.append(t)
QB=parse_qb()
name_clean=lambda n:re.sub(r'^\d+\s*\.?\s*','',n).replace('_',' ').strip()
out=[]
nqa=sum(len(t['items']) for t in QA if t['name'].find('RAG contd')<0)
nqb=sum(len(q['qs']) for t in QB for q in t['secs'])
out.append(f'<div class="hero"><div class="eyebrow">Exam tools</div><h1>Question bank</h1><p>From the PES course question bank (QB) and question-and-answer (QA) PDFs: <b>{nqa} questions with model answers</b> (QA) and <b>{nqb} mark-wise practice questions</b> (QB: 4, 6 and 8 marks, no answers given), by unit and topic. Text was extracted from the PDFs and re-flowed, so tables and a few answers can look rougher than the original; the PDF is the reference. Questions marked "no model answer found" had no answer text that could be extracted. Use the filter to search all of them.</p><label class="search" style="max-width:420px"><input id="qq" type="search" placeholder="Filter questions (for example HNSW, BERT, BM25)" aria-label="Filter questions"></label><div class="toc">'+''.join(f'<a href="#qbank" data-jump="qb-u{u}">Unit {u}</a>' for u in '1234')+'</div></div>')
for u in '1234':
    qa=[t for t in QA if t['u']==u and 'RAG contd' not in t['name']]
    qb=[t for t in QB if t['unit']==u]
    out.append(f'<section class="sec" id="qb-u{u}" style="--ac:var(--u{u})"><h2>Unit {u}</h2>')
    out.append(f'<h3 style="margin:1rem 0 .4rem">Questions with model answers (QA): {sum(len(t["items"]) for t in qa)}</h3>')
    for t in qa:
        out.append(f'<details class="qtopic card"><summary><b>{E(name_clean(t["name"]))}</b> <span class="muted">({len(t["items"])} questions)</span></summary>')
        for it in t['items']:
            a=paras(it['a']) if it['a'] else '<p class="muted">No model answer found in the PDF text for this question.</p>'
            out.append(f'<details class="qitem"><summary>Q{it["n"]}. {qhtml(it["q"])}</summary><div class="qans">{a}</div></details>')
        if t.get('check'):
            out.append('<h4>Revision checklist</h4><ul>'+''.join(f'<li>{E(c)}</li>' for c in t['check'])+'</ul>')
        out.append('</details>')
    out.append(f'<h3 style="margin:1.4rem 0 .4rem">Mark-wise practice questions (QB): {sum(len(q["qs"]) for t in qb for q in t["secs"])}</h3>')
    for t in qb:
        out.append(f'<details class="qtopic card"><summary><b>{E(name_clean(t["name"]))}</b></summary>')
        for sec in t['secs']:
            if not sec['qs']: continue
            out.append(f'<h4>{E(sec["title"])}</h4>')
            for q in sec['qs']:
                out.append(f'<div class="qitem qbq"><b>Q{q["n"]}.</b> {qhtml(q["q"])}</div>')
        out.append('</details>')
    out.append('</section>')
open('../site/t_qbank.html','w').write('\n'.join(out))
print(nqa,nqb,len('\n'.join(out)))
