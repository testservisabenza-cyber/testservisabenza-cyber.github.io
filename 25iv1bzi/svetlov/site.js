const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const root=document.documentElement;
try {root.dataset.theme=localStorage.getItem('pro-guide-theme')||'light'}catch(e){}
function setTheme(){ $('#theme').textContent=root.dataset.theme==='dark'?'Светлая тема':'Тёмная тема' }
setTheme();
$('#theme').onclick=()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';setTheme();try{localStorage.setItem('pro-guide-theme',root.dataset.theme)}catch(e){}};
function menuTop(){root.style.setProperty('--navtop',Math.ceil($('.kb-header').getBoundingClientRect().bottom)+'px')}
window.addEventListener('resize',menuTop);
$('#menu').onclick=()=>{menuTop();root.classList.toggle('showmenu')};
$('main').addEventListener('click',()=>root.classList.remove('showmenu'));
all('#kb-sidebar button').forEach(b=>{let box=b.nextElementSibling;if(!box)return;
 b.onclick=()=>{let on=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',on);box.dataset.open=String(on);box.setAttribute('aria-hidden',!on)}});
let current=$('#kb-sidebar a[aria-current=page]');if(current)current.scrollIntoView({block:'nearest'});
const input=$('.kb-search input'),results=$('#results');
function norm(s){return s.toLowerCase().replace(/ё/g,'е').trim()}
function search(){root.classList.remove('showmenu');let q=norm(input.value);results.replaceChildren();results.scrollTop=0;results.hidden=!q;if(!q)return;
function score(a){let title=norm(a[1]);return 4*Number(title===q)+2*Number(title.includes(q))+Number(words.every(w=>title.includes(w)))}
let words=q.split(/\s+/);let found=catalog.filter(a=>words.every(w=>norm(a[1]+' '+a[2]).includes(w))).sort((a,b)=>score(b)-score(a));
for(let a of found){let el=document.createElement('a');el.href=a[0]+'.html';el.textContent=a[1];results.append(el)}
if(!found.length)results.textContent='Ничего не найдено'}
input.oninput=input.onfocus=search;
input.onkeydown=e=>{if(e.key==='Enter'&&!results.hidden&&results.firstElementChild)results.firstElementChild.click()};
document.addEventListener('click',e=>{if(!e.target.closest('.kb-search-wrap'))results.hidden=true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){root.classList.remove('showmenu');results.hidden=true}});
const zoom=$('#zoom');
all('.kb-screenshot').forEach(b=>b.onclick=()=>{let img=b.querySelector('img');if(!img)return;zoom.querySelector('img')?.remove();zoom.append(img.cloneNode());zoom.showModal()});
zoom.onclick=e=>{if(e.target.tagName==='IMG')zoom.classList.toggle('full');else zoom.close()};
zoom.onclose=()=>zoom.classList.remove('full');
if($('.hp-gallery')){
 let tabs=all('.hp-choices button'),frames=all('.hp-window'),idx=0;
 function show(n){idx=(n+frames.length)%frames.length;let group=0,j=idx;
 while(j>=slides[group][1])j-=slides[group++][1];
 tabs.forEach((b,k)=>b.setAttribute('aria-pressed',k===group));
 frames.forEach((f,k)=>{f.hidden=k!==idx;f.setAttribute('aria-hidden',k!==idx)});
 $('.hp-caption').outerHTML=slides[group][0];
 let progress=$('.hp-progress');progress.replaceChildren();
 for(let k=0;k<slides[group][1];k++){let b=document.createElement('button'),v=idx-j+k;b.setAttribute('aria-label',frames[v].querySelector('img')?.alt||'Настройки опроса контроллера');b.setAttribute('aria-current',k===j);b.onclick=()=>show(v);progress.append(b)}
 }
 tabs.forEach((b,k)=>b.onclick=()=>show(slides.slice(0,k).reduce((a,v)=>a+v[1],0)));
 all('.hp-pager button').forEach((b,k)=>b.onclick=()=>show(idx+(k?1:-1)));
 $('.hp-swipe').onkeydown=e=>{if(e.key==='ArrowRight')show(idx+1);if(e.key==='ArrowLeft')show(idx-1)};
 let start;$('.hp-swipe').ontouchstart=e=>start=e.touches[0].clientX;
 $('.hp-swipe').ontouchend=e=>{let delta=start-e.changedTouches[0].clientX;if(Math.abs(delta)>45)show(idx+Math.sign(delta))};
 show(0);
}
