(function(){const K='peogai_rev',F='peogai_qfs';let S={};try{S=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
function upd(){document.querySelectorAll('.tabpage').forEach(p=>{const cs=p.querySelectorAll('.rvc');if(!cs.length)return;let n=0;cs.forEach(c=>{if(c.checked)n++});const pr=p.querySelector('.qprog');if(pr)pr.textContent=n+' of '+cs.length+' revised'})}
document.querySelectorAll('.rvc').forEach(c=>{c.checked=!!S[c.dataset.k];c.closest('.qitem').classList.toggle('done',c.checked)});upd();
document.addEventListener('change',e=>{const t=e.target;if(t.classList&&t.classList.contains('rvc')){const k=t.dataset.k;if(t.checked)S[k]=1;else delete S[k];try{localStorage.setItem(K,JSON.stringify(S))}catch(x){}document.querySelectorAll('.rvc').forEach(c=>{if(c.dataset.k===k){c.checked=t.checked;c.closest('.qitem').classList.toggle('done',t.checked)}});upd()}
if(t.classList&&t.classList.contains('hdone'))t.closest('.tabpage').classList.toggle('hidedone',t.checked)});
let fs=parseFloat(localStorage.getItem(F))||15.5;function sf(){document.documentElement.style.setProperty('--qfs',fs+'px')}sf();
document.addEventListener('click',e=>{const r=e.target.closest('.rv');if(r){e.stopPropagation();return}const b=e.target.closest('[data-fs]');if(!b)return;fs=Math.min(22,Math.max(13,fs+Number(b.dataset.fs)));try{localStorage.setItem(F,fs)}catch(x){}sf()},true);})();
