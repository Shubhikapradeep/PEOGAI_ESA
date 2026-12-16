import pypdf,re,json,sys,os
D=os.path.expanduser('~/Downloads/Prompt_Engineering_and_Optimization_for_Generative_AI/')
def lines(path):
    r=pypdf.PdfReader(path); out=[]
    for pi,pg in enumerate(r.pages):
        seq=[]
        def v(text,cm,tm,fd,fs):
            if text=='': return
            n=((fd or {}).get('/BaseFont','') or '').split('+')[-1]
            seq.append((n,text))
        pg.extract_text(visitor_text=v)
        cur=[];  # list of (style,text)
        def flush():
            if not cur: return
            t=''.join(x for _,x in cur)
            if t.strip():
                styles=[s for s,x in cur if x.strip()]
                b=sum(len(x) for s,x in cur if 'Bold' in s and x.strip()); tot=sum(len(x) for s,x in cur if x.strip())
                c=sum(len(x) for s,x in cur if 'Consolas' in s or 'Courier' in s and x.strip())
                out.append(dict(t=re.sub(r'\s+',' ',t).strip() if not c>tot/2 else t.rstrip(),bold=b>tot*0.6,code=c>tot*0.5,page=pi+1,raw=t))
            cur.clear()
        for s,x in seq:
            if x=='\n': flush()
            else: cur.append((s,x))
        flush()
    return out
JUNK=re.compile(r'^(PES UNIVERSITY|\(Established under|100-ft Ring Road|DEPARTMENT OF CSE|Course Name|Generative AI$|Course Code)',re.I)
def clean(L):
    return [l for l in L if not JUNK.match(l['t'])]
def fixspace(t):
    t=re.sub(r' ([\-–]) ?(?=\w)',lambda m:m.group(1) if m.group(1)=='-' else ' '+m.group(1)+' ',t)
    t=t.replace(' -','-') if False else t
    return t
if __name__=='__main__':
    for nm in ('QA','QB'):
        L=clean(lines(D+f'{nm}/UE24AM343AB5_Merged_{nm}.pdf'))
        json.dump(L,open(f'pq/{nm}_lines.json','w'),ensure_ascii=False)
        print(nm,len(L))
