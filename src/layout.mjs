import {gallery} from './previews.mjs';
import {insights,projectRows} from './insights.mjs';
import {createHash} from 'node:crypto';
import {document,layout,rect,c,escapeXml} from './svg.mjs';
import {glassMaterial} from './glass.mjs';
import * as profile from './profile.mjs';
import * as charts from './analytics.mjs';

export function compose(p,data,compact) {
  const width = compact ? layout.compact : layout.wide;
  const rail = compact ? 10 : layout.rail;
  const gap = layout.gap;
  const full = width-2*rail;
  const assets = {};
  function section(id,title,rows) {
    const h = rows.reduce((sum,[height])=>sum+height+gap,0);
    assets[id] = document(width,h,title,title+' · '+p.name,def=>{
      const m = glassMaterial(def);
      let y = gap/2;
      let body = rect(0,0,width,h,0,{fill:c.black});
      for (const [height,cards] of rows) {
        let x = rail;
        for (const [render,w=full] of cards) {
          const box = {x,y,w,h:height};
          body += render(m,box,def);
          x += w+gap;
        }
        y += height+gap;
      }
      return body;
    });
  }
  const panel = render => (m,b,d)=>render(m,b,p,data,d);
  const chart = render => (m,b)=>render(m,b,data);
  const education = (m,b,d)=>profile.education(d,m,b,p);
  const solo = (height,render)=>[height,[[render]]];
  function row(height,cards) {
    return compact ? cards.map(([render,,mobileHeight])=>solo(mobileHeight??height,render)) : [[height,cards]];
  }
  section('identity',p.name+' · '+p.role,[solo(compact?536:346,(m,b,d)=>profile.hero(d,m,b,p,data))]);
  section('profile','Skills, experience, programming languages and education',[
    ...row(314,[[panel(profile.skills),422,356],[(m,b,d)=>profile.experience(m,b,p,d),602,340]]),
    ...row(170,[[chart(charts.languages),339],[education,685,202]])
  ]);
  const dashboard=data.repos.some(r=>r.name==='glassmorphism-dashboard');
  section('work','Portfolio preview and dashboard architecture',[
    solo(compact?(dashboard?628:307):352,(m,b,d)=>gallery(m,b,d,dashboard))]);
  section('showcase','Training, projects, strengths and achievements',
    row(225,[[panel(profile.training),339],[panel(profile.projects),340],[panel(profile.achievements),331]]));
  section('signature',p.signature.replaceAll('\n',' '),[solo(compact?110:75,(m,b,d)=>profile.signature(d,m,b,p))]);
  section('activity','GitHub statistics, languages and contributions',
    row(167,[[chart(charts.summary),332],[chart(charts.distribution),337],[chart(charts.calendar),341]]));
  section('city','Isometric contribution city',[solo(compact?194:349,chart(charts.contributionCity))]);
  section('snake','Animated contribution calendar and recent repositories',[
    solo(compact?145:226,chart(charts.contributionSnake)),solo(254,chart(charts.repositoryIndex))]);
  return assets;
}

export function assetFile(id,source) {
  const hash=createHash('sha256').update(source).digest('hex').slice(0,12);
  return 'assets/generated/'+id+'-'+hash+'.svg';
}

export function pages(p,data,assets,compact = compose(p,data,true)) {
  const url = 'https://github.com/'+p.account;
  const projects = profile.usableProjects(p,data);
  const link = (href,label)=>`<a href="${href}">${escapeXml(label)}</a>`;
  const exploration = data.repos.some(r=>r.name==='mission-control-nai' && r.fork)
    ? [link(url+'/mission-control-nai','AI agent orchestration (fork)')] : [];
  const featured = projects.filter(r=>r.repo==='glassmorphism-dashboard');
  const links = [link('https://sriram6369791334.github.io/SRIRAM6369791334/','Open portfolio ↗'),
    ...featured.map(r=>link(url+'/'+r.repo,'Dashboard source ↗')),
    link(url+'?tab=repositories','All repositories ↗')].join('　 · 　');
  const otherLinks = [...exploration,...projects.filter(r=>!featured.includes(r)).map(r=>link(url+'/'+r.repo,r.name))];
  const assetRoot = `https://raw.githubusercontent.com/${p.account}/${p.account}/main/`;
  const images = Object.fromEntries(Object.entries(assets).map(([id,source])=>{

    const alt = source.match(/<title[^>]*>(.*?)<\/title>/)[1];
    return [id,`<picture>
  <source media="(max-width: 700px)" srcset="${assetRoot}${assetFile(id+'-compact',compact[id])}">
  <img src="${assetRoot}${assetFile(id,source)}" width="100%" alt="${alt}">
</picture>`];
  }));
  const e = p.education;
  const info = [p.name+' · '+p.role,p.intro.join(' '), ...p.skills.map(s=>s.name+' — '+s.items.map(i=>i[0]).join(', ')),
    ...p.experience.map(r=>[r.role,r.organization,r.detail,r.date].filter(Boolean).join(' · ')),
    [e.degree,e.institution,e.period,...e.metrics.map(pair=>pair.join(' '))].join(' · '),
    ...p.training,...p.certifications,...p.strengths,...p.milestones,p.signature,
    `${data.repos.length} public repositories · ${data.repos.reduce((n,r)=>n+r.stars,0)} stars · ${data.days.reduce((n,d)=>n+d.count,0)} visible contributions from ${data.days[0].date} to ${data.days.at(-1).date}`];
  const details = `<details>
<summary>Read the profile as text</summary>
${info.map(line=>'<p>'+escapeXml(line)+'</p>').join('\n')}
</details>`;
  const {current,longest,total} = insights(data);
  const date = data.updated ? new Date(data.updated).toISOString().slice(0,16).replace('T',' ')+' UTC' : data.days.at(-1).date;
  const metrics = [
    data.followers != null && data.followers+' followers',
    data.commits != null && data.commits+' commit contributions',
    'Current streak '+current+' days', 'Longest streak '+longest+' days',
    data.previous != null && total+' contributions vs '+data.previous+' in the prior 365 days'
  ].filter(Boolean).join(' · ');
  const recent = projectRows(data).map(r=>`<li>${link(url+'/'+r.name,r.name)} · ${escapeXml(r.language)} · ★ ${r.stars} · ${r.forks??'—'} forks · Last push ${r.pushed.slice(0,10)}</li>`).join('\n');
  const readme = `<div align="center">
${images.identity}${images.profile}
${images.work}
<p>${links}</p>
${images.showcase}${images.signature}${images.activity}${images.city}
<p>Snapshot · ${date}</p>
</div>

<details>
<summary>Contribution snake, streaks and recent repositories</summary>
<p>${metrics}</p>
<p>${otherLinks.join(' · ')}</p>
${images.snake}
<ul>${recent}</ul>
</details>

${details}
`;
  const preview = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeXml(p.name)} — GitHub profile</title><style>
body{margin:0 auto;max-width:1024px;background:${c.black};color:${c.pearl};font:16px/1.6 system-ui}
picture,img{display:block;width:100%;height:auto}a{color:${c.cyan}}p,summary{padding:0 16px}summary{cursor:pointer}
</style><body>${readme.replaceAll(assetRoot,'../')}</body></html>`;
  return {readme,preview};
}
