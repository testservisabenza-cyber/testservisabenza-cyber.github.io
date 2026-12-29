'use strict';
const one = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
const root = document.documentElement, nav = one('#nav'), menu = one('#menu'), q = one('#q'), results = one('#results');
one('[data-current="page"]').setAttribute('aria-current','page');
const theme = one('#theme');
function themeLabel() {
  const name = root.dataset.theme === 'dark' ? 'Светлая тема' : 'Тёмная тема';
  theme.title = name;
  theme.setAttribute('aria-label', name);
}
themeLabel();
theme.onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('pro-guide-theme',root.dataset.theme); } catch (e) {}
  themeLabel();
};
function revealActive() {
  let link = nav.querySelector('[aria-current]');
  if(link && nav.clientHeight && (link.getBoundingClientRect().bottom > nav.getBoundingClientRect().bottom || link.getBoundingClientRect().top < nav.getBoundingClientRect().top)) {
    nav.scrollTop += link.getBoundingClientRect().top - nav.getBoundingClientRect().top - nav.clientHeight / 3;
  }
}
function drawer(show) {
  root.classList.toggle('drawer',show);
  menu.setAttribute('aria-expanded', String(show));
  if(show) revealActive();
}
revealActive();
menu.onclick = () => drawer(!root.classList.contains('drawer'));
one('#shade').onclick = () => drawer(false);
nav.addEventListener('click',e=>{ if(e.target.closest('a')) drawer(false); });
window.addEventListener('resize',()=>{ if(window.innerWidth>1120) drawer(false); });
window.addEventListener('pageshow',()=>{ drawer(false); closeSearch(); });
all('.contents a').forEach(a=>a.onclick=()=>{a.closest('details').open=false;});
all('.all,.brand').forEach(a=>a.addEventListener('click',()=>drawer(false)));

// Индекс и поиск находятся в архиве. Сетевые запросы не нужны.
function normalize(s) {
  return s.toLowerCase().replace(/ё/g,'е').replace(/е(?=\s*0\d{3})/g,'e').replace(/e\s+(?=\d)/g,'e').replace(/[^a-zа-я0-9]+/g,' ').trim();
}
const index = articles.map(([slug,title,group,tags,body])=>({
  slug,title,group,label:normalize(title),tags:normalize(tags),text:normalize(title+' '+group+' '+tags+' '+body)
}));
function score(item,str,tokens) {
  if(item.label===str)return 1000;
  if(item.label.startsWith(str+' '))return 600;
  if(item.label.includes(str))return 500;
  if(tokens.every(w=>item.label.includes(w)))return 400;
  if(item.tags.includes(str))return 350;
  return tokens.reduce((v,w)=>v+(item.label.includes(w)?40:item.tags.includes(w)?30:0),0);
}
let selected=-1;
const clear = one('#clear');
function closeSearch() {
  results.hidden=true; selected=-1; q.setAttribute('aria-expanded','false'); q.removeAttribute('aria-activedescendant');
}
function pick(n) {
  const links=results.querySelectorAll('a');
  if(!links.length)return;
  selected=(n+links.length)%links.length;
  links.forEach((a,i)=>a.setAttribute('aria-selected',String(selected===i)));
  const a=links[selected];
  q.setAttribute('aria-activedescendant',a.id);
  if(a.offsetTop<results.scrollTop)results.scrollTop=a.offsetTop-4;
  if(a.offsetTop+a.offsetHeight>results.scrollTop+results.clientHeight)results.scrollTop=a.offsetTop+a.offsetHeight-results.clientHeight+4;
}
function search() {
  drawer(false);closeSearch();
  clear.hidden=!q.value.length;one('kbd').hidden=!clear.hidden;
  const str=normalize(q.value);
  results.textContent='';results.scrollTop=0;
  if(!str)return;
  let tokens=str.split(' ').filter(w=>!['как','где','мне','почему','что','можно','в','на','для'].includes(w));
  if(!tokens.length)tokens=str.split(' ');
  let found=index.filter(a=>tokens.every(w=>a.text.includes(w)));
  if(!found.length)found=index.filter(a=>tokens.every(w=>a.text.includes(w.length>4?w.replace(/(ами|ями|ому|ему|ам|ям|ая|ый|ой|ые|ов|ах|ях|а|у|е|ы|и|я|ю)$/ ,''):w)));
  found.sort((a,b)=>score(b,str,tokens)-score(a,str,tokens));
  for (const [j,item] of found.entries()) {
    const a=document.createElement('a'),caption=document.createElement('small');
    a.id='option-'+j;a.setAttribute('role','option');a.tabIndex=-1;
    a.href=item.slug+'.html';
    a.textContent=item.title;caption.textContent=item.group;a.appendChild(caption);results.appendChild(a);
  }
  if(!found.length) {
    const p=document.createElement('p');p.textContent='Ничего не найдено. Попробуйте другое слово или код ошибки.';results.appendChild(p);
  }
  results.hidden=false;q.setAttribute('aria-expanded','true');
}
q.addEventListener('input',search);q.addEventListener('focus',search);q.addEventListener('click',()=>{if(results.hidden)search()});
clear.onclick=()=>{q.value='';q.focus();search()};
q.onkeydown=e=>{
  if(e.key==='Escape'){e.preventDefault();closeSearch();q.blur();return}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault();if(results.hidden)search();
    pick(selected<0?(e.key==='ArrowUp'?-1:0):selected+(e.key==='ArrowDown'?1:-1));
  } else if(e.key==='Enter'&&!results.hidden){
    e.preventDefault();const link=results.querySelectorAll('a')[Math.max(selected,0)];
    if(link)link.click();
  } else if(e.key==='Tab')closeSearch();
};
document.addEventListener('click',e=>{if(!e.target.closest('.search'))closeSearch();});
document.addEventListener('focusin',e=>{if(!e.target.closest('.search'))closeSearch();if(!e.target.closest('header,#nav'))drawer(false)});

// Обзор сервиса. В каждой теме несколько снимков.
const slides=all('.slide'),tabs=all('[data-topic]');
let current=0;
function showSlide(n) {
  current=(n+slides.length)%slides.length;
  let active=slides[current].dataset.group;
  tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.topic===active)));
  slides.forEach((e,i)=>e.hidden=i!==current);
  const group=slides.filter(s=>s.dataset.group===active);
  one('#count').textContent=(group.indexOf(slides[current])+1)+' / '+group.length;
}
if(slides.length){
  for(const tab of tabs)tab.onclick=()=>showSlide(slides.findIndex(s=>s.dataset.group===tab.dataset.topic));
  one('#back').onclick=()=>showSlide(current-1);
  one('#forward').onclick=()=>showSlide(current+1);
  one('#overview').onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();showSlide(current+(e.key==='ArrowLeft'?-1:1));
      if(e.target.matches('[data-topic]'))one('[data-topic][aria-pressed=true]').focus({preventScroll:true});
      if(e.target.matches('.preview'))one('.slide:not([hidden]) .preview').focus({preventScroll:true});
    }
  };
  showSlide(0);
}
function swipe(el,move) {
  let x=0,y=0;
  el.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
  el.addEventListener('touchend',e=>{
    const dx=x-e.changedTouches[0].clientX,dy=y-e.changedTouches[0].clientY;
    if(Math.abs(dx)>55&&Math.abs(dx)>1.4*Math.abs(dy))move(Math.sign(dx));
  },{passive:true});
}
if(slides.length)swipe(one('#overview'),delta=>showSlide(current+delta));

// Просмотр иллюстраций. При открытии загружается исходный файл.
const dialog=one('#zoom'),viewer=one('.image-view'),pictures=all('.preview,.kb-screenshot');
let photo=0,openedAt=0;
function renderPhoto(n) {
  photo=(n+pictures.length)%pictures.length;
  const source=pictures[photo].querySelector('img');
  const pic=new Image();pic.alt=source.alt;pic.src=source.src;
  viewer.classList.remove('enlarged');viewer.textContent='';viewer.appendChild(pic);
  viewer.scrollLeft=0;viewer.scrollTop=0;
  one('#cap').textContent=pic.alt+' · '+(photo+1)+' / '+pictures.length;
  one('#prev').hidden=one('#next').hidden=pictures.length<2;
  pic.onclick=()=>{
    viewer.style.setProperty('--magnify',Math.max(pic.naturalWidth*1.65,pic.width*1.8)+'px');
    viewer.classList.toggle('enlarged');
  };
}
pictures.forEach((b,i)=>b.onclick=()=>{
  if(!dialog.showModal){location.href=b.querySelector('img').src;return}
  openedAt=i;renderPhoto(i);dialog.showModal();document.body.classList.add('modal');one('#exit').focus();
});
one('#exit').onclick=()=>dialog.close();
one('#prev').onclick=()=>renderPhoto(photo-1);
one('#next').onclick=()=>renderPhoto(photo+1);
viewer.onclick=e=>{if(e.target===viewer)dialog.close()};
swipe(viewer,d=>{if(!viewer.classList.contains('enlarged'))renderPhoto(photo+d)});
dialog.onclose=()=>{
  document.body.classList.remove('modal');
  if(slides.length) showSlide(photo);
  pictures[slides.length?photo:openedAt].focus({preventScroll:true});
};
document.addEventListener('keydown',e=>{
  if(dialog.open){
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();renderPhoto(photo+(e.key==='ArrowLeft'?-1:1))}return;
  }
  if(e.key==='Escape'){closeSearch();if(root.classList.contains('drawer')){drawer(false);menu.focus()}}
  if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&document.activeElement!==q){e.preventDefault();q.focus();q.select()}
});
const up=one('#up'),progress=one('#progress');
function position() {
  up.classList.toggle('visible',window.scrollY>550);
  progress.style.width=Math.max(0,Math.min(100,window.scrollY*100/Math.max(1,root.scrollHeight-window.innerHeight)))+'%';
}
window.addEventListener('scroll',position,{passive:true});window.addEventListener('resize',position);position();

