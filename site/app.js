const {profile, data, report, photo} = window.snapshot;
const select = selector => document.querySelector(selector);
const account = 'https://github.com/'+profile.account;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const filters = document.querySelectorAll('.filters button');
const language = select('select');
const modal = select('dialog');
const grid = select('#projects');
const labels = new Map(profile.projects.map(item=>[item.repo,item]));
let projects = data.repos;
let mode = 'Featured';

function add(parent,tag,value) {
  const node = document.createElement(tag);
  node.textContent = value;
  parent.append(node);
  return node;
}

function link(parent,repo) {
  const anchor = add(parent,'a','Repository ↗');
  anchor.href = account+'/'+encodeURIComponent(repo.name);
}

function showDetails(repo) {
  const detail = select('#detail');
  detail.replaceChildren();
  const label = labels.get(repo.name);
  add(detail,'h3',label?.name ?? repo.name);
  add(detail,'p',label?.category ?? repo.name);
  add(detail,'p',repo.language+' · '+repo.stars+' stars · '+(repo.forks??'—')+' forks');
  const latest=add(detail,'p','Last push '+repo.pushed.slice(0,10));
  fetch('https://api.github.com/repos/'+profile.account+'/'+encodeURIComponent(repo.name)+'/commits?per_page=1',{signal:AbortSignal.timeout(6500)})
    .then(response=>response.ok?response.json():[])
    .then(([commit])=>{
      if (!commit || !/^[a-f0-9]{40}$/.test(commit.sha)) return;
      const date=new Date(commit.commit.committer.date).toISOString().slice(0,10);
      latest.replaceChildren();
      add(latest,'a','Latest commit · '+date+' · '+commit.sha.slice(0,7)).href=account+'/'+repo.name+'/commit/'+commit.sha;
    }).catch(()=>{ /* Last push remains available offline. */ });
  if (repo.name===profile.account) {
    const preview=add(detail,'img','');
    preview.src='identity.svg';
    preview.alt='Holographic GitHub profile banner';
    preview.style.width='100%';
    const demo=add(detail,'a','Explore the activity charts ↓');
    demo.href='#activity';
    demo.onclick=()=>modal.close();
    add(detail,'p','');
  }
  link(detail,repo);
  modal.showModal();
}

function showProjects() {
  grid.replaceChildren();
  const visible = projects.filter(r=>r.language && !r.fork);
  let rows = visible.filter(r=>labels.has(r.name));
  if (mode==='Recent') rows=visible.slice(0,6);
  if (language.value) rows=visible.filter(r=>r.language===language.value);
  for (const button of filters) button.setAttribute('aria-pressed',String(!language.value && button.textContent===mode));
  grid.classList.toggle('four',rows.length===4);
  for (const repo of rows) {
    const item = labels.get(repo.name);
    const card=add(grid,'article','');
    card.className='card';
    add(card,'span','</>  '+repo.language);
    add(card,'h3',item?.name??repo.name);
    add(card,'p',item?.category??'Public repository');
    add(card,'p','★ '+repo.stars+'  ·  '+(repo.forks??'—')+' forks  ·  '+repo.pushed.slice(0,10));
    const actions=add(card,'div','');
    add(actions,'button','Details +').onclick=()=>showDetails(repo);
    link(actions,repo);
    card.onpointermove=event=>{
      if (reduced.matches || event.pointerType==='touch') return;
      const bounds=card.getBoundingClientRect();
      const x=(event.clientX-bounds.left)/bounds.width;
      const y=(event.clientY-bounds.top)/bounds.height;
      card.style.setProperty('--x',x*100+'%');
      card.style.setProperty('--y',y*100+'%');
      card.style.transform='rotateX('+(0.5-y)*7+'deg) rotateY('+(x-0.5)*7+'deg)';
    };
    card.onpointerleave=()=>card.removeAttribute('style');
  }
  if (!rows.length) add(grid,'p','No projects in this selection.');
}

function render() {
  const selected = language.value;
  language.length=1;
  for (const name of [...new Set(projects.filter(r=>!r.fork).map(r=>r.language).filter(Boolean))].sort()) {
    language.add(new Option(name,name));
  }
  language.value=selected;
  showProjects();
  const metrics=select('#metrics');
  metrics.replaceChildren();
  for (const [label,value] of [
    ['Public repositories',projects.length],['Stars received',projects.reduce((n,r)=>n+r.stars,0)],
    ['Visible contributions',report.total],['Active days',data.days.filter(d=>d.count).length],
    ['Current streak',report.current+' d'],['Longest streak',report.longest+' d'],
    ['Commit contributions',data.commits],['Followers',data.followers]
  ]) {
    if (value==null) continue;
    const block=add(metrics,'div','');
    add(block,'strong',value);
    add(block,'span',label);
  }
}

for (const button of filters) button.onclick=()=>{
  mode=button.textContent;
  language.value='';
  showProjects();
};
language.onchange=showProjects;
select('#close').onclick=()=>modal.close();
select('#change').onclick=()=>{
  const atlas=select('#atlas');
  const name=atlas.alt.endsWith('city')?'snake':'city';
  select('source').srcset=name+'-compact.svg';
  atlas.src=name+'.svg';
  atlas.alt='Contribution '+name;
  select('#change').textContent=name==='city'?'Show snake':'Show city';
};
if (photo) {
  select('#mark').style.backgroundImage='url(avatar.jpg)';
  select('#mark').textContent='';
}
select('#bio').textContent=profile.intro.join(' ');
select('#degree').textContent=profile.education.degree+' · '+profile.education.institution+' · '+profile.education.period;
select('#skills').textContent=profile.skills.flatMap(s=>s.items.map(([label])=>label)).join(' · ');
for (const job of profile.experience) add(select('#jobs'),'p',[job.role,job.organization,job.detail].filter(Boolean).join(' · '));
select('#updated').textContent='Calendar through '+data.days.at(-1).date;
const maximum=Math.max(...Object.values(report.months),1);
for (const [key,value] of Object.entries(report.months)) {
  const date=new Date(key+'-01T00:00:00Z');
  const name=date.toLocaleDateString('en-US',{month:'short',timeZone:'UTC'});
  const button=add(select('#bars'),'button','');
  const info=name+' '+key.slice(0,4)+' · '+value+' contributions';
  button.setAttribute('aria-label',info);
  button.onclick=button.onfocus=button.onmouseenter=()=>select('#month').textContent=info;
  add(button,'i','').style.height=Math.max(2,value/maximum*82)+'%';
  add(button,'span',innerWidth<540?name[0]:name);
  select('#month').textContent=info;
}
if (data.previous!=null) select('#comparison').textContent='Last 365 days: '+report.total+' contributions. Previous 365 days: '+data.previous+'.';
render();
async function refresh() {
  try {
    const response=await fetch('https://api.github.com/users/'+profile.account+'/repos?type=owner&per_page=100&sort=pushed',{signal:AbortSignal.timeout(6000)});
    if (!response.ok || response.headers.get('link')?.includes('rel="next"')) return;
    const rows=await response.json();
    if (!Array.isArray(rows)||!rows.length||!rows.every(r=>r.owner.login===profile.account && r.private===false && r.pushed_at && Number.isInteger(r.stargazers_count))) return;
    projects=rows.map(r=>({name:r.name,language:r.language,fork:r.fork,forks:r.forks_count,stars:r.stargazers_count,pushed:r.pushed_at}));
    render();
  } catch { /* Retain the published snapshot when anonymous GitHub requests are limited. */ }
}
if (location.protocol!=='file:') {
  refresh();
  setInterval(()=>{if (!document.hidden) refresh();},600000);
  import('./sculpture.js').catch(()=>select('canvas').hidden=true);
}
