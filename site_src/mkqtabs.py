import json,re,html,sys
from qb2 import parse_qb
from build_qbank import fx
E=lambda s:html.escape(s,quote=False)
QB=parse_qb()
name_clean=lambda n:re.sub(r'^\d+\s*\.?\s*','',n).replace('_',' ').strip()
def qhtml(q):
    t=fx(q); t=re.sub(r'\n\s*',' ',t)
    t=re.sub(r'\s+',' ',t)
    parts=re.split(r'\s+[•·]\s+',t)
    head=parts[0]; bl=parts[1:]; tail=''
    if bl:
        mm=re.search(r'\s(Question:|Answer the following:|Explain:)\s',bl[-1])
        if mm: tail=bl[-1][mm.start():].strip(); bl[-1]=bl[-1][:mm.start()]
    m=re.search(r'\s(Question:|Answer the following:|Explain:)\s',head)
    h=E(head)
    h=re.sub(r'\s(Question:|Answer the following:)\s',r' <br><b>\1</b> ',h)
    h=re.sub(r' (\([a-e]\)|[a-e]\)) ',r'<br>\1 ',h) if bl==[] and False else h
    if bl: h+='<span class="qb">'+''.join('<span class="qbi">'+E(x)+'</span>' for x in bl)+'</span>'
    if tail: h+='<br><b>'+E(tail)+'</b>'
    return h

# ---------- answer renderer ----------
LEAD=r"(?:\([a-f]\)|[a-f]\)|\([ivx]+\)|\(\d\)|[A-Z][A-Za-z\-/&' ]{2,38}:)"
def rich(t):
    t=E(t)
    t=re.sub(r'`([^`\n]+)`',r'<code>\1</code>',t)
    return t
def lead(seg):
    m=re.match(r'^(\([a-f]\)|[a-f]\)|\([ivx]+\)|\(\d\)|[A-Z][A-Za-z\-/&\' ]{2,38}:)\s*(.*)$',seg,flags=re.S)
    if m: return '<b class="ld">'+rich(m.group(1))+'</b> '+rich(m.group(2))
    return rich(seg)
def para(line):
    segs=re.split(r'(?<=[.;?)"”]) (?='+LEAD+r' )',line)
    segs=[x for x in segs if x.strip()]
    nlead=sum(1 for x in segs if re.match(r'^'+LEAD,x))
    if len(segs)>=3 and nlead>=2:
        head=''
        if not re.match(r'^'+LEAD,segs[0]): head='<p>'+rich(segs[0])+'</p>'; segs=segs[1:]
        return head+'<ul class="parts">'+''.join('<li>'+lead(x)+'</li>' for x in segs)+'</ul>'
    if len(line)>240:
        sn=re.split(r'(?<=[.?!]) (?=[A-Z(])',line); g=[];cur=''
        for x in sn:
            if cur and len(cur)+len(x)>230: g.append(cur); cur=x
            else: cur=(cur+' '+x).strip()
        if cur: g.append(cur)
        return ''.join('<p>'+rich(x)+'</p>' for x in g)
    return '<p>'+rich(line)+'</p>'
def table(lines):
    rows=[[c.strip() for c in l.strip().strip('|').split('|')] for l in lines]
    rows=[r for r in rows if not all(re.fullmatch(r':?-{2,}:?',c) for c in r if c) ]
    h=rows[0]; b=rows[1:]
    return '<table><thead><tr>'+''.join(f'<th>{rich(c)}</th>' for c in h)+'</tr></thead><tbody>'+''.join('<tr>'+''.join(f'<td>{rich(c)}</td>' for c in r)+'</tr>' for r in b)+'</tbody></table>'
def render(text):
    out=[]
    parts=re.split(r'```[a-zA-Z]*\n?(.*?)```',text,flags=re.S)
    for i,p in enumerate(parts):
        if i%2==1:
            out.append('<pre><code>'+E(p.rstrip('\n'))+'</code></pre>'); continue
        lines=p.split('\n'); buf=[]
        def fl():
            nonlocal buf
            if buf: out.append(table(buf) if buf[0].lstrip().startswith('|') else para(' '.join(buf))); buf=[]
        tab=False
        for l in lines:
            if not l.strip(): fl(); continue
            is_t=l.lstrip().startswith('|')
            if buf and is_t!=buf[0].lstrip().startswith('|'): fl()
            if is_t: buf.append(l)
            else:
                fl(); out.append(para(l.strip()))
        fl()
    return ''.join(out)

# ---------- load questions and answers ----------
TOP=[]   # list of dict per topic
for i,t in enumerate(QB):
    qs=[]
    for ln in open(f'../qbq/T{i:02d}.txt').read().split('\n'):
        if not ln.strip(): continue
        n,title,q=ln.split('\t',2); qs.append({'pos':len(qs)+1,'marks':title.split()[0],'q':q})
    ans={}
    raw=open(f'../qba/T{i:02d}.txt').read()
    for blk in re.split(r'^@@ ',raw,flags=re.M)[1:]:
        k,_,body=blk.partition('\n'); ans[int(k)]=body.strip()
    assert len(ans)==len(qs),(i,len(ans),len(qs))
    items=[]; skip=set()
    for q in qs:
        k=q['pos']
        if ans[k]=='=MERGE':
            nxt=qs[k]; nxt['q']=q['q']+' '+nxt['q']; continue
        q['a']=ans[k]; items.append(q)
    TOP.append({'i':i,'unit':t['unit'],'name':name_clean(t['name']),'items':items})

def TOOLS(p):
    tab={'qc':'qbclaude','qt':'qtop'}[p]
    return ('<div class="qtools"><span class="muted">Jump to</span>'+''.join(f'<a class="pill" href="#{tab}" data-jump="{p}-u{u}">Unit {u}</a>' for u in '1234')+
      '<button type="button" class="pill" onclick="this.closest(\'.tabpage\').querySelectorAll(\'details\').forEach(d=>d.open=true)">Open all</button>'
      '<button type="button" class="pill" onclick="this.closest(\'.tabpage\').querySelectorAll(\'details\').forEach(d=>d.open=false)">Close all</button>'
      '<label class="pill"><input type="checkbox" class="hdone"> Hide revised</label>'
      '<span class="pill fs"><button type="button" data-fs="-1" aria-label="Smaller text">A−</button><button type="button" data-fs="1" aria-label="Larger text">A+</button></span>'
      '<span class="qprog"></span></div>')
# ---------- tab 2: QB with Claude answers ----------

# k (index in top list) -> diagram ids shown above the answer
_M={0:['indexchoice','hnsw'],1:['embspace'],2:['embspace'],3:['rag'],4:['rag'],5:['rag'],6:['embspace'],7:['hybrid'],8:['rag'],9:['rag'],10:['rag'],11:['rag'],
12:['hybrid'],13:['retevo'],14:['hybrid'],15:['hybrid','rag'],16:['memory'],17:['memory'],18:['memory'],19:['memory'],20:['react'],21:['hotpot','react'],22:['react'],23:['react'],
24:['plan'],25:['plan'],26:['plan'],27:['ladder'],28:['optloop'],29:['optloop'],30:['optloop'],31:['optloop'],32:['dspy'],33:['dspy'],34:['dspy'],35:['dspy'],
36:['adal'],37:['adal'],38:['adal'],39:['adal'],40:['textgrad'],41:['textgrad'],42:['textgrad'],43:['textgrad'],44:['diffusion','sd'],45:['diffusion'],46:['diffusion'],
48:['video'],49:['video'],50:['video'],51:['video'],52:['mj'],53:['inpaint'],55:['mj'],56:['controlnet'],57:['promptedit'],58:['sd'],
60:['gan'],61:['gan'],62:['gan'],63:['gan'],64:['blog'],65:['blog'],66:['blog'],67:['blog'],68:['textpipe'],69:['tempbars'],70:['textpipe'],71:['textpipe'],
72:['tokpipe'],73:['sparsedense'],74:['tokpipe'],75:['cbow'],76:['cbow'],77:['embspace'],78:['cbow'],79:['bertin'],80:['transformer'],81:['transformer'],82:['attnwin'],83:['attnarrows'],
84:['decgen'],85:['decgen'],86:['decgen'],87:['decgen'],88:['archs'],89:['gptarch'],90:['gptarch'],91:['gptarch'],96:['icl'],97:['icl'],98:['icl'],100:['ladder'],102:['ladder'],103:['icl'],
104:['parserflow'],105:['parserflow'],106:['parserflow'],107:['parserflow'],112:['chunktypes'],113:['slide'],114:['chunktypes'],115:['chunktrade'],116:['ground'],117:['ground'],118:['ground'],
120:['icl'],122:['lcparts'],123:['lcparts'],124:['lcparts'],125:['parserflow'],126:['parserflow'],127:['parserflow'],128:['qplan'],129:['qplan'],130:['qplan'],
131:['loaders'],132:['loaders'],133:['loaders'],134:['chunktrade'],135:['slide'],136:['chunktrade'],137:['chains','lcel'],138:['chains'],139:['chains']}
_U={'indexchoice':3,'hnsw':3,'embspace':1,'rag':3,'hybrid':3,'retevo':3,'memory':3,'react':3,'hotpot':3,'plan':3,'ladder':1,'optloop':3,'dspy':3,'adal':3,'textgrad':3,'diffusion':4,'sd':4,'video':4,'mj':4,'inpaint':4,'controlnet':4,'promptedit':4,'gan':4,'blog':4,'textpipe':1,'tempbars':1,'tokpipe':1,'sparsedense':1,'cbow':1,'bertin':1,'transformer':1,'attnwin':1,'attnarrows':1,'decgen':1,'archs':1,'gptarch':1,'icl':1,'parserflow':2,'chunktypes':2,'slide':2,'chunktrade':2,'ground':2,'lcparts':2,'qplan':3,'loaders':2,'chains':2,'lcel':2}

_S={(1,15):['embpipe'],(2,16):['ragdeck'],(3,20):['legalrag'],(4,20):['memagent'],(5,20):['supportagent'],(6,11):['totree'],(6,20):['babymon'],(7,8):['optlabel'],(10,8):['textgrad'],(11,15):['corgi','diffusion'],(12,15):['vidspace','video'],(13,16):['mjcanvas'],(15,15):['ganfull'],(16,15):['blog8'],(21,26):['transformer','tfarch'],(21,22):['attnarrows']}
_U.update({'embpipe':3,'ragdeck':2,'legalrag':3,'memagent':3,'supportagent':3,'totree':3,'babymon':3,'optlabel':3,'corgi':4,'vidspace':4,'mjcanvas':4,'ganfull':4,'blog8':4,'tfarch':1})
_K0={(d['ti'],d['pos']):d['k'] for d in json.load(open('top_full.json'))}
def dgsel(ti,pos):
    return _S.get((ti,pos)) or (_M.get(_K0[(ti,pos)]) if (ti,pos) in _K0 else None)
DGMAP={}
def dgfig(ids):
    return ''.join(f'<figure class="diagram" data-dg="{d}" style="--c:var(--u{_U[d]})"></figure>' for d in ids)
def item(q,tag='',ti=0,dg=None):
    return (f'<details class="qitem"><summary><label class="rv" title="Mark as revised"><input type="checkbox" class="rvc" data-k="q{ti}.{q["pos"]}"><span>Revised</span></label><span class="mk m{q["marks"]}">{q["marks"]}m</span>{tag} {qhtml(q["q"])}</summary>'
            f'<div class="qans">'+(('<div class="drawit"><span class="pill">Draw this in the exam</span></div>'+dgfig(dg)) if dg else '')+f'{render(q["a"])}</div></details>')
n_all=sum(len(t['items']) for t in TOP)
o=[f'<div class="hero"><div class="eyebrow">Exam tools</div><h1>QB with Claude answers</h1><p><b>{n_all} practice questions</b> (4, 6 and 8 marks) from the PES course question bank. The PDF gives questions only, so every answer here was <b>written by Claude</b> from the slide content and standard references. They are study answers, not faculty-approved model answers: cross-check numbers and code, and add slide-specific wording where your lecturer used it.</p>'
   '<label class="search" style="max-width:420px"><input id="qq" type="search" placeholder="Filter questions (for example HNSW, BERT, BM25)" aria-label="Filter questions"></label>'+TOOLS('qc')+'</div>']
for u in '1234':
    ts=[t for t in TOP if t['unit']==u]
    o.append(f'<section class="sec" id="qc-u{u}" style="--c:var(--u{u})"><h2>Unit {u} <span class="muted">({sum(len(t["items"]) for t in ts)} questions)</span></h2>')
    for t in ts:
        o.append(f'<details class="qtopic card"><summary><b>{E(t["name"])}</b> <span class="muted">({len(t["items"])} questions)</span></summary>')
        cur=None
        for q in t['items']:
            if q['marks']!=cur: cur=q['marks']; o.append(f'<h4>{cur} marks</h4>')
            o.append(item(q,ti=t['i'],dg=dgsel(t['i'],q['pos'])))
        o.append('</details>')
    o.append('</section>')
open('../site/t_qbclaude.html','w').write('\n'.join(o))

# ---------- tab 3: top expected ----------
KW=re.compile(r'calculat|python|code|pseudocode|write the|design|trace|compare|differentiate',re.I)
picked=[]
for t in TOP:
    its=t['items']; chosen=[]
    def first(marks,pred=None):
        for q in its:
            if q['marks']==marks and (pred is None or pred(q)) and q not in chosen: return q
    c=[first('8',None), first('6',lambda q:KW.search(q['q'])) or first('6'), first('4')]
    chosen=[q for q in c if q]
    extra=first('8',lambda q:KW.search(q['q']))
    if extra: chosen.append(extra)
    for q in chosen: picked.append((t,q))
print('picked',len(picked))
# trim to 140: drop the 4th pick of the last topics in each unit order until size ok
LIM=140
if len(picked)>LIM:
    by={}
    for t,q in picked: by.setdefault(t['i'],[]).append((t,q))
    order=sorted(by,key=lambda i:-i)
    for i in order:
        if len(picked)<=LIM: break
        if len(by[i])>3:
            drop=by[i][-1]; picked.remove(drop); by[i].pop()
print('final',len(picked))
_K={(t['i'],q['pos']):n for n,(t,q) in enumerate(picked)}
o=[f'<div class="hero"><div class="eyebrow">Exam tools</div><h1>Top {len(picked)} expected questions</h1><p>A shortlist from the question bank, chosen so that <b>every topic is covered</b> and each topic has one 8-mark core question, one 6-mark applied question, one 4-mark short question and, where the topic has numbers or code, one extra practical question. Many QB questions are the same idea at 4, 6 and 8 marks, so learning these also covers their variants. This is my estimate of likely questions, not a leaked paper. Answers are Claude-generated.</p>'
   '<label class="search" style="max-width:420px"><input id="qq" type="search" placeholder="Filter questions (for example HNSW, BERT, BM25)" aria-label="Filter questions"></label>'+TOOLS('qt')+'</div>']
for u in '1234':
    ps=[(t,q) for t,q in picked if t['unit']==u]
    o.append(f'<section class="sec" id="qt-u{u}" style="--c:var(--u{u})"><h2>Unit {u} <span class="muted">({len(ps)} questions)</span></h2>')
    cur=None
    for t,q in ps:
        if t['i']!=cur:
            if cur is not None: o.append('</details>')
            cur=t['i']; o.append(f'<details class="qtopic card" open><summary><b>{E(t["name"])}</b></summary>')
        o.append(item(q,ti=t['i'],dg=dgsel(t['i'],q['pos'])))
    if cur is not None: o.append('</details>')
    o.append('</section>')
open('../site/t_qtop.html','w').write('\n'.join(o))
json.dump([[t['i'],q['pos'],q['marks']] for t,q in picked],open('top_picks.json','w'))
print('done',n_all)
json.dump([{'k':n,'ti':t['i'],'pos':q['pos'],'m':q['marks'],'topic':t['name'],'q':re.sub(r'\s+',' ',q['q'])} for n,(t,q) in enumerate(picked)],open('top_full.json','w'),indent=0)
json.dump([{'ti':t['i'],'pos':q['pos'],'m':q['marks'],'topic':t['name'],'q':re.sub(r'\s+',' ',q['q'])} for t in TOP for q in t['items']],open('all_q.json','w'))
