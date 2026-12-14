import {createHash} from 'node:crypto';
import {document,layout,rect,c,escapeXml} from './svg.mjs';
import {glassMaterial} from './glass.mjs';
import * as profile from './profile.mjs';
import * as charts from './analytics.mjs';

export function compose(p,data,compact) {
  const width = compact ? layout.compact : layout.wide;
  const rail = layout.rail;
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
  const panel = render => (m,b)=>render(m,b,p,data);
  const chart = render => (m,b)=>render(m,b,data);
  const education = (m,b,d)=>profile.education(d,m,b,p);
  const skills = panel(profile.skills);
  const experience = panel(profile.experience);
  const languages = chart(charts.languages);
  const training = panel(profile.certifications);
  const projects = panel(profile.projects);
  const strengths = panel(profile.strengths);
  const milestones = panel(profile.achievements);
  const solo = (height,render)=>[height,[[render]]];
  section('identity',p.name+' · '+p.role,[solo(compact?500:329,(m,b,d)=>profile.hero(d,m,b,p,data))]);
  section('profile','Skills, work experience, programming languages and education',compact?
    [solo(352,skills),solo(320,experience),solo(193,languages),solo(191,education)]:
    [[348,[[skills,430],[experience,full-430-gap]]],[193,[[languages,430],[education,full-430-gap]]]]);
  function trainingAndStrengths(m,b) {
    return training(m,{...b,h:171})+strengths(m,{...b,y:b.y+gap+171,h:164});
  }
  section('showcase','Training, selected projects, strengths and milestones',compact?
    [solo(171,training),solo(274,projects),solo(164,strengths),solo(231,milestones)]:
    [[351,[[trainingAndStrengths,272],[projects,416],[milestones,full-688-2*gap]]]]);
  section('signature',p.signature,[solo(106,(m,b,d)=>profile.signature(d,m,b,p))]);
  section('activity','GitHub activity and latest public repositories',compact?
    [solo(245,chart(charts.activity)),solo(254,chart(charts.repositoryIndex))]:
    [[254,[[chart(charts.activity),540],[chart(charts.repositoryIndex),full-540-gap]]]]);
  section('city','Isometric contribution city',[solo(compact?194:349,chart(charts.contributionCity))]);
  section('snake','Animated contribution calendar',[solo(compact?145:226,chart(charts.contributionSnake))]);
  return assets;
}

export function pages(p,data,assets,compact = compose(p,data,true)) {
  const url = 'https://github.com/'+p.account;
  const projects = profile.usableProjects(p,data);
  const link = (href,label)=>`<a href="${href}">${escapeXml(label)}</a>`;
  const exploration = data.repos.some(r=>r.name==='mission-control-nai' && r.fork)
    ? [link(url+'/mission-control-nai','AI agent orchestration (fork)')] : [];
  const links = [...exploration,...projects.map(r=>link(url+'/'+r.repo,r.name)),link(url+'?tab=repositories','All repositories')].join(' · ');
  const assetRoot = `https://raw.githubusercontent.com/${p.account}/${p.account}/main/assets/`;
  const images = Object.entries(assets).map(([id,source])=>{
    const version = createHash('sha256').update(source).update(compact[id]).digest('hex').slice(0,12);
    const alt = source.match(/<title[^>]*>(.*?)<\/title>/)[1];
    return `<picture>
  <source media="(max-width: 700px)" srcset="${assetRoot}generated/${id}-compact.svg?v=${version}">
  <img src="${assetRoot}generated/${id}.svg?v=${version}" width="100%" alt="${alt}">
</picture>`;
  }).join('\n');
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
  const readme = `<div align="center">
${images}
<p>${links}</p>
</div>

${details}
`;
  const preview = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeXml(p.name)} — GitHub profile</title><style>
body{margin:0 auto;max-width:1024px;background:${c.black};color:${c.pearl};font:16px/1.6 system-ui}
picture,img{display:block;width:100%;height:auto}a{color:${c.cyan}}p,details{padding:0 16px}summary{cursor:pointer}
</style><body>${readme.replaceAll(assetRoot,'../assets/')}</body></html>`;
  return {readme,preview};
}
