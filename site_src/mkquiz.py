import json,html,collections,re
Q=json.load(open('../quiz.json'))
e=lambda s:html.escape(s.strip())
by=collections.defaultdict(list)
for r in Q: by[r['unit']].append(r)
out=['<div class="hero"><div class="eyebrow">Exam tools</div><h1>Slide quizzes</h1><p>%d multiple-choice questions from the four decks (the "quick recap" and quiz slides), duplicates merged. Click "Show answer" to check yourself. Answers are as marked on the slides (bold option or an "Ans" line). Four were not marked in the slide text I extracted, so I filled them in from the slide wording; treat those four as likely, not confirmed.</p><div class="toc">%s</div></div>'%(len(Q),''.join(f'<a href="#quiz" data-jump="qz-u{u}">Unit {u} ({len(by[u])})</a>' for u in '1234'))]
for u in '1234':
    out.append(f'<section class="sec" id="qz-u{u}" style="--ac:var(--u{u})"><h2>Unit {u} ({len(by[u])} questions)</h2>')
    for i,r in enumerate(by[u],1):
        q=re.sub(r'^\d+\.\s*','',r['q'])
        opts=''.join(f'<li><b>{l}.</b> {e(t)}</li>' for l,t in r['opts'])
        fa=r['final']; ft=dict(r['opts']).get(fa,'')
        ex=r['expl'].strip().lstrip('.:; ')
        out.append(f'<div class="card"><h3>Q{i}. {e(q)}</h3><ul style="list-style:none;padding-left:0">{opts}</ul><details><summary>Show answer</summary><p><b>{fa}. {e(ft)}</b></p>'+(f'<p>{e(ex)}</p>' if ex else '')+f'<p class="muted" style="font-size:.8em">{e(r["deck"][:48])}, slide {r["slide"]}</p></details></div>')
    out.append('</section>')
open('t_quiz.html','w').write('\n'.join(out))
