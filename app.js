const USER='aGAMING44T';
const $=id=>document.getElementById(id);
const pick=$('theme');
pick.value=document.documentElement.dataset.theme||'arcade';
pick.onchange=()=>{
  document.documentElement.dataset.theme=pick.value;
  try{localStorage.setItem('theme',pick.value)}catch(e){}
};
function el(tag,text,parent){
  const e=document.createElement(tag);
  e.textContent=text;
  parent.appendChild(e);
  return e;
}
async function api(path){
  const r=await fetch('https://api.github.com/users/'+USER+path);
  if(!r.ok)throw new Error(r.status);
  return r.json();
}
async function projects(){
  try{
    let repos=[],page=1,batch;
    do{
      batch=await api('/repos?per_page=100&sort=updated&page='+page++);
      repos=repos.concat(batch);
    }while(batch.length===100);
    let lang='All';
    const cards=repos.map(p=>{
      const c=el('article','',$('list'));
      c.dataset.lang=p.language||'';
      el('h3',p.name,c);
      el('p',p.description||'No description yet.',c);
      el('p',[p.language,'★ '+p.stargazers_count,p.fork?'Fork':''].filter(Boolean).join(', '),c);
      const links=el('div','',c);
      el('a','View code',links).href=p.html_url;
      if(/^https?:\/\//.test(p.homepage||''))el('a','Open site',links).href=p.homepage;
      return c;
    });
    const filter=()=>{
      const q=$('search').value.trim().toLowerCase();
      let n=0;
      for(const c of cards){
        c.hidden=!(c.textContent.toLowerCase().includes(q)&&(lang==='All'||c.dataset.lang===lang));
        if(!c.hidden)n++;
      }
      $('status').textContent=n?'Showing '+n:repos.length?'No projects match. Clear the search or choose All.':'No public projects yet.';
    };
    for(const name of ['All',...new Set(repos.map(p=>p.language).filter(Boolean))]){
      const b=el('button',name,$('filters'));
      b.setAttribute('aria-pressed',name===lang);
      b.onclick=()=>{
        lang=name;
        for(const x of $('filters').children)x.setAttribute('aria-pressed',x===b);
        filter();
      };
    }
    $('search').oninput=filter;
    filter();
  }catch(e){
    $('status').textContent='Couldn’t load projects right now. Try again later or visit my GitHub.';
  }
}
async function about(){
  try{
    const u=await api('');
    $('avatar').src=u.avatar_url;
    $('avatar').hidden=false;
    if(u.bio)$('bio').textContent=u.bio;
    $('count').textContent='Public projects: '+u.public_repos;
  }catch(e){}
}
if($('list'))projects();
if($('avatar'))about();
for(const b of document.querySelectorAll('#tabs button'))b.onclick=()=>{
  $('player').src='https://www.youtube.com/embed/videoseries?list='+b.dataset.list;
  for(const x of $('tabs').children)x.setAttribute('aria-pressed',x===b);
};
