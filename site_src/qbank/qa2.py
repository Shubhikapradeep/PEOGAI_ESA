import json,re
from build_qbank import fx,para
NUM=re.compile(r'^(?:Q\s*)?(\d+)\s*(?:[\.\)]\s*|\s+|(?=[A-Z]))(?=\S)')
def split_topics(L,hdr=r'^(Unit-?\s?\d\s*:\s*)?Topic\s*[–-]\s*\d*'):
    tp=[];cur=None
    for l in L:
        if l['bold'] and re.match(hdr,l['t']) and re.match(r'^(Unit-?\s?\d\s*:\s*)?Topic',l['t']):
            name=re.sub(r'^(Unit-?\s?\d\s*:\s*)?Topic\s*[–-]\s*','',l['t'])
            cur=dict(name=name,lines=[],unit=re.match(r'Unit-?\s?(\d)',l['t']).group(1) if re.match(r'Unit-?\s?(\d)',l['t']) else None); tp.append(cur)
        elif cur is not None: cur['lines'].append(l)
    return tp
def style(lines):
    if any(re.match(r'^Q\d+\.',l['t']) for l in lines): return 'Q'
    if any(l['bold'] and re.match(r'^(Solution|Answer)',l['t']) for l in lines): return 'sol'
    if sum(1 for l in lines if l['bold'] and NUM.match(l['t']))>=5: return 'bold'
    return 'plain'
def parse_topic(t):
    L=t['lines']; st=style(L); items=[]; sect=None; last=0; q=None; mode=None
    cur_bold=False
    def newq(n,text):
        nonlocal q,last,mode
        q=dict(n=n,q=text,a=[],sect=sect,qb=bool(cur_bold)); items.append(q); last=n; mode='q'
    for l in L:
        s=l['t']
        if re.match(r'^·\s*Page \d+',s) or re.match(r'^Page \d+$',s): continue
        if l['bold'] and re.match(r'^\d+ marker Questions',s): sect=s.split()[0]+' marks'; last=0; q=None; mode=None; continue
        if l['bold'] and re.match(r'^Revision Checklist',s): sect='check'; q=None; mode='check'; t.setdefault('check',[]); continue
        if mode=='check':
            t['check'].append(fx(s.lstrip('•● ').strip())); continue
        m=NUM.match(s)
        cand=None
        if m and int(m.group(1)) in (last+1,) :
            if st=='bold' and l['bold']: cand=m
            elif st=='Q' and s.startswith('Q'): cand=m
            elif st=='sol' and (mode in(None,'a')) and not re.match(r'^(Solution|Answer)',s): cand=m
            elif st=='plain' and mode in (None,'q','a') and not l['bold']: cand=m
        if cand: cur_bold=l['bold']; newq(int(cand.group(1)),s[cand.end():]); continue
        if q is None: continue
        if mode=='q':
            if st=='bold':
                if l['bold'] and not q['q'].rstrip().endswith('?') and not s.startswith('•'): q['q']+=' '+s; continue
                mode='a'
            elif st=='Q':
                if l['code'] or (q['qb'] and not l['bold']) or (q['q'].rstrip().endswith('?') and q['qb']):
                    mode='a'
                    q['a'].append(('code',l['raw'].rstrip('\n')) if l['code'] else ('t',re.sub(r'^Answer\s*[:\-]\s*','',s)))
                    continue
                am=re.match(r'^(?:Answer\s*[:\-]|Solution\b\s*[:\-]?)\s*(.*)',s)
                if am: mode='a'; 
                if am:
                    if am.group(1): q['a'].append(('t',am.group(1)))
                    continue
                q['q']+=' '+s; continue
            elif st=='sol':
                if re.match(r'^(Solution|Answer)\b',s) and (l['bold'] or re.match(r'^Solution\s*:',s)): mode='a'; rest=re.sub(r'^(Solution|Answer)\s*[:\-]?\s*','',s); 
                else: q['q']+=' '+s; continue
                if rest: q['a'].append(('t',rest))
                continue
            else: # plain: question only, but continuation lines
                q['q']+=' '+s if not s.startswith('(') else '\n'+s; continue
        # answer mode
        if l['code']: q['a'].append(('code',l['raw'].rstrip('\n')))
        elif s[:1] in '•●▪' or re.match(r'^[-–]\s',s): q['a'].append(('li',s.lstrip('•●▪-– ').strip()))
        else: q['a'].append(('t',s))
    return st,items
if __name__=='__main__':
    L=json.load(open('QA_lines.json'))
    for t in split_topics(L):
        st,items=parse_topic(t); t['st']=st; t['items']=items
        mx=max([i['n'] for i in items] or [0])
        print(st,len(items),'ans' if sum(1 for i in items if i['a']) else 'noans',sum(1 for i in items if i['a']),t['name'][:50],len(t.get('check',[])))
