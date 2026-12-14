import {at,c,group,lines,path,rect,typography as text,svg,circle,fonts} from './svg.mjs';
import {avatar,glassCard,graduationCrystal,particles,ribbon,light,flare} from './glass.mjs';
import {divider,heading,icon,orb} from './components.mjs';

export const usableProjects = (profile,data) => profile.projects.filter(project =>
  data.repos.some(repo => repo.name.toLowerCase() === project.repo.toLowerCase()));

export function stats(data) {
  return [
    ['github',data.repos.length,'Public repositories'],
    ['git',data.days.reduce((sum,d)=>sum+d.count,0),'Contributions'],
    ['star',data.repos.reduce((sum,r)=>sum+r.stars,0),'Stars received'],
    ['activity',data.days.filter(d=>d.count).length,'Active days']
  ];
}

function wrap(value,limit) {
  const rows=[''];
  for (const word of value.split(' ')) {
    if ((rows.at(-1)+' '+word).length>limit) rows.push(word);
    else rows[rows.length-1]=(rows.at(-1)+' '+word).trim();
  }
  return rows;
}

function aurora(def,m,w,h) {
  const clip=def('sky-cut','clipPath',{},rect(7,15,w-14,h-22,34));
  const silk=Array.from({length:21},(_,i)=>{
    const d=`M-30 ${h*.52+i*3} C ${w*.23} ${h*1.34-i*2} ${w*.67} ${h*.32+i*7} ${w+40} ${h*.71-i*8}`;
    return path(d,{fill:'none',stroke:m.spectrum,'stroke-width':i===3?3:1,opacity:.1+i*.009});
  }).join('');
  return group(group(light(m,125,w<500?85:136,244,w<500?125:200,true)
    +light(m,w*.83,90,234,165)+silk,{class:'drift',opacity:w<500?.57:.86}),{'clip-path':clip});
}

function pill(m,x,y,w,h,body) {
  const outline = {fill:m.capsule,stroke:m.spectrum,'stroke-width':1.4};
  return at(x,y,rect(0,0,w,h,h/2,{...outline,filter:m.bloom,opacity:.55})
    +rect(0,0,w,h,h/2,outline)+light(m,18,h-3,24,6)+body);
}

export function hero(def,m,b,p,data) {
  const {w,h}=b;
  const small=w<500;
  const x=small?23:328;
  const metrics=stats(data).map(([symbol,value,label],i)=>{
    const left=small?18+(i%2)*161:w-258;
    const top=small?351+Math.floor(i/2)*61:35+i*61;
    return pill(m,left,top,small?155:223,53,
      orb(m,symbol,small?24:40,26,small?18:23)
      +text(small?48:82,22,value,{size:22,weight:700,class:'figure'})
      +text(small?48:82,43,label,{size:small?11:14}));
  }).join('');
  const strip=small?[[16,'pin',p.location],[102,'github',p.account]]:
    [[42,'pin',p.location],[205,'github','github.com/'+p.account],[560,'code','Web development'],[764,'terminal','Automation']];
  const info=strip.map(([left,symbol,label],i)=>
    (i?path(`M${left-18} 14v16`,{stroke:c.silver}):'')
    +icon(symbol,left,11,22,i%2?c.pink:c.cyan)+text(left+30,27,label,{size:small?13:15,weight:550})).join('');
  const intro=wrap(p.intro.join(' '),small?45:51);
  return glassCard(m,b,aurora(def,m,w,h)+particles(m,w,h)
    +ribbon(def,m,small?10:4,small?28:154,small?305:299,small?144:173,.94)
    +avatar(m,small?w/2:169,small?89:148,small?65:119,p.monogram)
    +text(x,small?178:41,p.studio,{size:small?12:16,spacing:3,weight:550})
    +text(x-3,small?236:127,p.name,{size:small?49:77,spacing:small?0:1,weight:750,fill:m.spectrum,stroke:c.pearl,'stroke-width':.8})
    +text(x,small?265:169,p.role.toUpperCase(),{size:small?13:18,spacing:small?.65:1.05,weight:550})
    +lines(x,small?287:196,intro,{size:small?13.5:17},small?17:22)
    +metrics+pill(m,small?16:46,h-61,w-(small?32:92),45,info)
    +light(m,w*.57,3,54,10)+light(m,w*.79,h-5,65,11,true)
    +flare(w*.57,4,8,m),{hero:true});
}

export function skills(m,b,p) {
  let top=73;
  let body=heading(m,'Skills & technologies','layers');
  for(const category of p.skills) {
    const inline=category.items.length===1;
    body+=text(25,top,category.name,{size:14,weight:650});
    let x=inline?116:25;
    let y=inline?top-21:top+9;
    for(const [label,symbol] of category.items) {
      const name=label==='Tailwind CSS'?'Tailwind':label;
      const width=Math.round(name.length*6+35+(['MySQL','HTML','PHP','VS Code'].includes(name)?6:0));
      if(x+width>b.w-12) { x=25; y+=37; }
      body+=rect(x,y+3,width,32,8,{fill:c.black})
        +rect(x,y,width,32,7,{fill:c.navy,'fill-opacity':.78,stroke:c.rim})
        +rect(x+1,y+1,width-2,30,6,{fill:m.capsule,opacity:.48})
        +circle(x+16,y+16,12,{fill:c.tech[symbol]??c.sky,opacity:.14})
        +icon(symbol,x+5,y+5,22,c.tech[symbol]??c.pearl)
        +text(x+29,y+21,name,{size:12,weight:600});
      x+=width+5;
    }
    top=y+(inline?54:56);
  }
  return glassCard(m,b,body);
}

function node(m,x,y) {
  return circle(x,y,11,{fill:m.prism,class:'node-light'})
    +circle(x,y,6.4,{fill:m.spectrum,stroke:c.pearl,'stroke-width':1.4});
}

export function experience(m,b,p,def) {
  const small=b.w<400;
  const left=small?19:41;
  const start=small?79:94;
  const step=small?91:82;
  const body=p.experience.map((entry,i)=>{
    const y=start+i*step;
    const x=small?87:151;
    return node(m,left,y)+orb(m,entry.icon,small?55:97,y+3,small?21:29)
      +text(x,y,entry.role,{size:small?15.3:20,weight:650})
      +lines(x,y+21,[entry.organization,entry.detail,entry.date].filter(Boolean),{size:small?13:15},18)
      +(i<2?divider(x,y+54,b.w-x-25):'');
  }).join('');
  return glassCard(m,b,heading(m,'Experience timeline','terminal')
    +path(`M${left} ${start}v${step*2}`,{stroke:c.lavender,'stroke-width':1.7})
    +path(`M${left} ${start}v${step*2}`,{stroke:c.pearl,'stroke-width':3,'stroke-dasharray':'25 175',class:'tracer'})
    +ribbon(def,m,b.w-237,b.h-87,225,82,.98)+body);
}

export function education(def,m,b,p) {
  const small=b.w<400;
  const e=p.education;
  const entries=[e.degree,'Higher secondary','Secondary school'];
  const rows=entries.map((label,i)=>{
    const y=(small?100:74)+i*36;
    const x=small?35:159;
    const score=b.w-(small?108:277);
    const [tag,value]=e.metrics[i];
    return node(m,small?19:39,y-5)
      +text(x,y,small&&i===0?'B.E. Computer Science':label,{size:small?13:14.4,weight:550})
      +rect(score,y-20,91,26,6,{fill:c.navy,stroke:m.spectrum})
      +text(score+45,y-2,tag+' '+value,{size:13,weight:600,anchor:'middle'})
      +(i<2?divider(x,y+11,score-x+90):'');
  }).join('');
  return glassCard(m,b,heading(m,'Education','education')
    +text(small?35:60,small?70:74,e.period,{size:14,weight:600})
    +path(small?'M19 95v72':'M39 69v72',{stroke:c.lavender})
    +rows+graduationCrystal(def,m,b.w-(small?86:163),small?10:18,small?58:134));
}

function list(m,b,title,symbol,items) {
  const step=(b.h-59)/items.length;
  return glassCard(m,b,heading(m,title,symbol)+items.map(([glyph,label,detail],i)=>{
    const y=67+i*step;
    return orb(m,glyph,42,y+5,18)
      +text(73,y+2,label,{size:14,weight:650})
      +text(73,y+20,detail,{size:13.2})
      +(i?divider(72,y-14,b.w-101):'');
  }).join(''));
}

export function training(m,b,p) {
  const items=[...p.certifications,...p.training].map((title,i)=>[i?'python':'layers',title.replace(/ internship$/,''),title.endsWith('internship')?'Internship':'Certification']);
  items.push(['terminal','Developer tools',p.skills.at(-1).items.map(item=>item[0]).join(' · ')]);
  return list(m,b,'Training & tools','badge',items);
}

export function projects(m,b,p,data) {
  const items=usableProjects(p,data).slice(0,3).map(({name,category},i)=>[['code','database','layers'][i],name,category]);
  if (!items.length) items.push(['code','Web development',p.strengths[0]]);
  return list(m,b,'Projects & strengths','star',items);
}

export function achievements(m,b,p,data) {
  return list(m,b,'Achievements','star',[
    ['github','GitHub contributor',stats(data)[1][1]+' visible contributions'],
    ['education','Engineering graduate',p.education.institution],
    ['layers','Full-stack development',p.strengths[1]],
    ['terminal','Software quality',p.strengths[2]]
  ]);
}

export function signature(def,m,b,p) {
  const small=b.w<400;
  const quotes=small?wrap(p.signature.replaceAll('\n',' '),26):p.signature.split('\n');
  const offset=small?8:50;
  return glassCard(m,b,pill(m,offset,2,b.w-2*offset,b.h-4,
    [0,1].map(i=>text(i?b.w-2*offset-(small?30:86):small?11:42,small?56:64,i?'”':'“',
      {size:small?32:62,fill:m.spectrum,family:fonts.signature})).join('')
    +lines((b.w-2*offset)/2,small?28:27,quotes.map(q=>q.toUpperCase()),
      {size:small?13:18,spacing:small?1:3,weight:650,anchor:'middle',fill:m.spectrum},small?21:27)));
}
