import json,re
from qa2 import NUM
def parse_qb():
    L=json.load(open('QB_lines.json')); topics=[];cur=None;sec=None;q=None;last=0;unit=None
    for l in L:
        s=l['t']
        if re.match(r'^Page \d+|^·\s*Page',s): continue
        if l['bold'] and re.match(r'^(Unit-?\s?\d\s*:\s*)?Topic\s*[–-]\s*\d+',s):
            m=re.match(r'Unit-?\s?(\d)',s)
            if m: unit=m.group(1)
            name=re.sub(r'^(Unit-?\s?\d\s*:\s*)?Topic\s*[–-]\s*','',s)
            if not m and re.match(r'^1\. Structured Outputs',name): unit='2'
            if not m and unit in ('3','4'): unit='1'
            cur=dict(unit=unit,name=name,secs=[]); topics.append(cur); sec=None;q=None;last=0; continue
        if cur is None: continue
        if l['bold'] and re.match(r'^\d+ marker Questions',s):
            sec=dict(title=s.split()[0]+' marks',qs=[]); cur['secs'].append(sec); q=None; last=0; continue
        if l['bold'] and re.match(r'^(Question|Answer)\s*:?$',s) and q is not None: q['q']+='\n'+s; continue
        if sec is None and l['bold'] and not cur['secs'] and not NUM.match(s): cur['name']+=' '+s; continue
        if sec is None: sec=dict(title='Questions',qs=[]); cur['secs'].append(sec)
        m=NUM.match(s)
        if m and int(m.group(1))==last+1 and not l['code']:
            q=dict(n=int(m.group(1)),q=s[m.end():],len=len(s)); sec['qs'].append(q); last=q['n']; continue
        if q is None: continue
        if re.match(r'^\(?[a-z]\)\s',s) or s.startswith('•') or re.match(r'^[\-–]\s',s): q['q']+='\n'+s
        elif q['len']<85 : q['q']+='\n'+s
        else: q['q']+=' '+s
        q['len']=len(s)
    return topics
if __name__=='__main__':
    T=parse_qb()
    n=0
    for t in T:
        c=[len(s['qs']) for s in t['secs']]; n+=sum(c); print(t['unit'],t['name'][:45],c)
    print(n)
