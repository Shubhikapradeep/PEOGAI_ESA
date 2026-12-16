import json,re,html
e=lambda s:html.escape(s)
def fx(t):
    t=re.sub(r'(\w) -(\w)',r'\1-\2',t); t=re.sub(r'(\w)- (?=[a-z])',r'\1-',t) if False else t
    t=re.sub(r'(\S) ([–—]) ?(?=\S)',lambda m:m.group(0),t)
    t=re.sub(r' -([A-Za-z0-9])',r'-\1',t)
    t=re.sub(r'(\d) –(\d)',r'\1–\2',t); t=re.sub(r'\s+([,.;:?)])',r'\1',t)
    return t.strip()
def para(items):
    # items: list of ('t',text)|('code',text)|('li',text)
    out=[];buf=[];li=None
    def fl():
        nonlocal buf
        if buf: out.append(('p',fx(' '.join(buf)))); buf=[]
    for k,t in items:
        if k=='t': buf.append(t)
        elif k=='code':
            fl(); 
            if out and out[-1][0]=='code': out[-1]=('code',out[-1][1]+'\n'+t)
            else: out.append(('code',t))
        elif k=='li': fl(); out.append(('li',fx(t)))
    fl(); return out
UNITS=[('3',0,'Vector'),('4',0,'Diffusion'),('1',0,'Basics Generative'),('2',0,'Structured')]
def topics_QA():
    L=json.load(open('QA_lines.json'))
    tp=[];cur=None
    for l in L:
        t=l['t']
        if l['bold'] and re.match(r'^(Unit-?\s?\d\s*:\s*)?Topic\s*[–-]\s*\d+',t):
            name=re.sub(r'^(Unit-?\s?\d\s*:\s*)?Topic\s*[–-]\s*','',t)
            cur=dict(name=name,qa=[],check=[],marks=[],items=[]); tp.append(cur); mode=None; q=None; continue
        if cur is None: continue
        if l['bold'] and re.match(r'^\d+ marker Questions',t):
            cur['items'].append(('mark',t)); continue
        if l['bold'] and re.match(r'^Revision Checklist',t):
            cur['items'].append(('check',t)); continue
        m=re.match(r'^(\d+)\.\s+(.*)',t)
        if l['bold']:
            if m and (not cur['items'] or cur['items'][-1][0]!='q' or cur['items'][-1][2]) :
                cur['items'].append(['q',m.group(2),[]]) 
            elif cur['items'] and cur['items'][-1][0]=='q' and not cur['items'][-1][2]: cur['items'][-1][1]+=' '+t
            else: cur['items'].append(('h',t))
        else:
            if cur['items'] and cur['items'][-1][0]=='q': 
                kind='code' if l['code'] else ('li' if t.startswith('•') else 't')
                cur['items'][-1][2].append((kind,l['raw'].rstrip('\n') if kind=='code' else t.lstrip('• ').strip() if kind=='li' else t))
            elif cur['items']:
                cur['items'].append(('x',t))
            else: pass
    return tp
if __name__=='__main__':
    tp=topics_QA()
    for t in tp: print(len(t['items']),sum(1 for i in t['items'] if i[0]=='q'),t['name'][:60])
