(function(){const K='peogai_rev',F='peogai_qfs';let S={};try{S=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
function upd(){document.querySelectorAll('.tabpage').forEach(p=>{const cs=p.querySelectorAll('.rvc');if(!cs.length)return;let n=0;cs.forEach(c=>{if(c.checked)n++});const pr=p.querySelector('.qprog');if(pr)pr.textContent=n+' of '+cs.length+' revised'})}
document.querySelectorAll('.rvc').forEach(c=>{c.checked=!!S[c.dataset.k];c.closest('.qitem').classList.toggle('done',c.checked)});upd();
document.addEventListener('change',e=>{const t=e.target;if(t.classList&&t.classList.contains('rvc')){const k=t.dataset.k;if(t.checked)S[k]=1;else delete S[k];try{localStorage.setItem(K,JSON.stringify(S))}catch(x){}document.querySelectorAll('.rvc').forEach(c=>{if(c.dataset.k===k){c.checked=t.checked;c.closest('.qitem').classList.toggle('done',t.checked)}});upd()}
if(t.classList&&t.classList.contains('hdone'))t.closest('.tabpage').classList.toggle('hidedone',t.checked)});
let fs=parseFloat(localStorage.getItem(F))||15.5;function sf(){document.documentElement.style.setProperty('--qfs',fs+'px')}sf();
document.addEventListener('click',e=>{const r=e.target.closest('.rv');if(r){e.stopPropagation();return}const b=e.target.closest('[data-fs]');if(!b)return;fs=Math.min(22,Math.max(13,fs+Number(b.dataset.fs)));try{localStorage.setItem(F,fs)}catch(x){}sf()},true);})();
/* ---- stars: star topics and questions, Starred tab ---- */
(function(){const K='peogai_star';let S={};try{S=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
const PAGES=['qtop','qbclaude','qbank'];
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
function qkey(d,pg,i){const c=d.querySelector('.rvc');return c?c.dataset.k:'p'+i}
function tkey(d,pg){const b=d.querySelector('summary b');return pg+':'+(b?b.textContent.trim():'')}
function mk(){const b=document.createElement('button');b.type='button';b.className='star';b.title='Star this';b.setAttribute('aria-label','Star');b.textContent='☆';return b}
PAGES.forEach(pg=>{const page=document.getElementById('tab-'+pg);if(!page)return;
 page.querySelectorAll('.qitem').forEach((d,i)=>{const s=d.querySelector(':scope>summary');if(!s)return;const k=qkey(d,pg,i);d.dataset.sk=k;const b=mk();s.insertBefore(b,s.firstChild)});
 page.querySelectorAll('.qtopic').forEach(d=>{const s=d.querySelector(':scope>summary');if(!s)return;const k=tkey(d,pg);d.dataset.sk=k;d.dataset.pg=pg;const b=mk();b.classList.add('tstar');s.insertBefore(b,s.firstChild)});
 let t=page.querySelector('.qtools');if(!t){t=document.createElement('div');t.className='qtools';const h=page.querySelector('.hero');if(h)h.after(t);else page.prepend(t)}
 const l=document.createElement('label');l.className='pill';l.innerHTML='<input type="checkbox" class="onlystar"> Starred only';t.appendChild(l);
 const c=document.createElement('span');c.className='starcnt';t.appendChild(c)});
function paint(){document.querySelectorAll('[data-sk]').forEach(d=>{const on=!!S[d.dataset.sk];d.classList.toggle('starred',on);const b=d.querySelector(':scope>summary>.star');if(b)b.textContent=on?'★':'☆'});
 PAGES.forEach(pg=>{const page=document.getElementById('tab-'+pg);if(!page)return;page.querySelectorAll('.qtopic').forEach(t=>t.classList.toggle('hasstar',!!t.querySelector('.qitem.starred')));
  const n=page.querySelectorAll('.qitem.starred').length,m=page.querySelectorAll('.qtopic.starred').length;const c=page.querySelector('.starcnt');if(c)c.textContent='★ '+n+' questions, '+m+' topics'});
 if(location.hash==='#starred')build()}
function build(){const h=document.getElementById('starhost');if(!h)return;h.innerHTML='';
 const ts=[],qs=[],seen={};
 PAGES.forEach(pg=>{const page=document.getElementById('tab-'+pg);if(!page)return;page.querySelectorAll('.qtopic.starred').forEach(t=>ts.push(t));page.querySelectorAll('.qitem.starred').forEach(q=>{if(seen[q.dataset.sk])return;seen[q.dataset.sk]=1;qs.push([pg,q])})});
 const nm={qtop:'Top expected',qbclaude:'QB with Claude answers',qbank:'QB answered (PES)'};
 let o='<section class="sec"><h2>Starred topics <span class="muted">('+ts.length+')</span></h2>';
 if(!ts.length)o+='<p class="muted">No starred topics yet. Tap the ☆ on a topic heading in any question tab.</p>';
 else o+='<div class="starlist">'+ts.map(t=>'<a class="pill" href="#'+t.dataset.pg+'" data-gotopic="'+t.dataset.sk.replace(/"/g,'&quot;')+'">★ '+t.querySelector('summary b').textContent+' <span class="muted">· '+nm[t.dataset.pg]+'</span></a>').join('')+'</div>';
 o+='</section><section class="sec"><h2>Starred questions <span class="muted">('+qs.length+')</span></h2>'+(qs.length?'':'<p class="muted">No starred questions yet. Tap the ☆ at the left of any question.</p>')+'<div id="starqs"></div></section>';
 h.innerHTML=o;const box=document.getElementById('starqs');
 qs.forEach(([pg,q])=>{const c=q.cloneNode(true);c.removeAttribute('open');c.classList.add('stclone');const p=document.createElement('div');p.className='srcpill muted';p.textContent=nm[pg];box.appendChild(p);box.appendChild(c)});
 document.querySelectorAll('.rvc').forEach(c=>{const k=c.dataset.k;try{const R=JSON.parse(localStorage.getItem('peogai_rev')||'{}');c.checked=!!R[k];c.closest('.qitem').classList.toggle('done',c.checked)}catch(e){}})}
document.addEventListener('click',e=>{const b=e.target.closest('.star');if(b){e.preventDefault();e.stopPropagation();const d=b.closest('[data-sk]');const k=d.dataset.sk;if(S[k])delete S[k];else S[k]=1;save();paint();return}
 const g=e.target.closest('[data-gotopic]');if(g){const k=g.dataset.gotopic;setTimeout(()=>{const t=[...document.querySelectorAll('.qtopic')].find(x=>x.dataset.sk===k);if(t){t.open=true;t.scrollIntoView({behavior:'smooth',block:'start'})}},250)}},true);
document.addEventListener('change',e=>{if(e.target.classList&&e.target.classList.contains('onlystar'))e.target.closest('.tabpage').classList.toggle('onlystar',e.target.checked)});
addEventListener('hashchange',()=>{if(location.hash==='#starred')build()});
paint();})();
