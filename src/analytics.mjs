import {c,fonts,path,rect,group,typography as text,trim,circle} from './svg.mjs';
import {heading,divider,icon} from './components.mjs';
import {glassCard} from './glass.mjs';
import {stats} from './profile.mjs';

export function contributionCity(m,box,{days}) {
  const peak = Math.max(1,...days.map(d => d.count));
  const offset = new Date(days[0].date).getUTCDay();
  const buildings = days.map(({count},i) => {
    const week = Math.floor((i+offset)/7);
    const row = (i+offset)%7;
    const x = 13+week*16+row*8;
    const y = 151+row*12-week*.8;
    const h = Math.round(Math.sqrt(count/peak)*96);
    const roof = path(`M${x} ${(y-h).toFixed(1)}l8 -4 8 4 -8 4z`,{fill:count?c.cyan:c.rim,opacity:count?1:.4});
    if (!count) return roof;
    const windows = [];
    for (let floor=7;floor<h-2;floor+=8) {
      windows.push('M'+(x+2)+' '+(y-floor).toFixed(1)+'l4 2');
    }
    return group(path(`M${x} ${(y-h).toFixed(1)}l8 4v${h}l-8 -4z`,{fill:m.rim})
      + (windows.length ? path(windows.join(''),{stroke:c.pearl,opacity:.65}) : '')
      + path(`M${x+8} ${(y-h+4).toFixed(1)}l8 -4v${h}l-8 4z`,{fill:h>50?c.violet:c.sky,opacity:.84}) + roof,{class:h>35?'tower':undefined,style:'animation-delay:-'+(i%7)+'s'});
  }).join('');
  const scale = (box.w-36)/930;
  return glassCard(m,box,heading(m,'Contribution city','layers')
    + text(24,79,'One tower per day. Taller towers show more activity.',{size:box.w<400?12:14,fill:c.silver})
    + group(buildings,{transform:`translate(17 91) scale(${scale})`}));
}

export function contributionSnake(m,box,{days}) {
  const offset = new Date(days[0].date).getUTCDay();
  const peak = Math.max(1,...days.map(d => d.count));
  const step = (box.w-44)/Math.ceil((days.length+offset)/7);
  const route = [];
  const cells = days.map(({count},i) => {
    const x = 22 + Math.floor((i+offset)/7)*step;
    const y = 78 + ((i+offset)%7)*step;
    const column = Math.floor((i+offset)/7);
    const row = (i+offset)%7;
    const order = column*7 + (column%2 ? 6-row : row);
    route[order] = [x+step*.42,y+step*.42];
    return rect(x.toFixed(1),y.toFixed(1),(step*.83).toFixed(1),(step*.83).toFixed(1),step>10?3:1,
      {fill:count?c.cyan:c.cell,opacity:count?(.28+.72*Math.sqrt(count/peak)).toFixed(2):1});
  }).join('');
  const points = route.filter(Boolean).slice(-70).map(pair => pair.map(n => n.toFixed(1)).join(' '));
  const snake = points.length<2?'': path('M'+points.join('L'),{fill:'none',stroke:c.pink,
    'stroke-width':step*.63,'stroke-linecap':'round','stroke-linejoin':'round',pathLength:100,
    'stroke-dasharray':'14 110','stroke-dashoffset':-86,style:'--travel: 0',class:'snake-motion'});
  return glassCard(m,box,heading(m,'Contribution snake','activity')+cells+group(snake,{filter:m.bloom})+snake);
}

export function repositoryIndex(m,box,data) {
  const rows = data.repos.filter(r => r.name !== data.account).slice(0,5);
  return glassCard(m,box,heading(m,'Recent repositories','folder')
    + rows.map((repo,i) => {
      const y = 91+34*i;
      return text(24,y,trim(repo.name,box.w<400?24:48),{size:14,weight:600})
        + text(box.w-24,y,repo.pushed.slice(0,10),{size:12,fill:c.silver,family:fonts.mono,anchor:'end'})
        + (i<rows.length-1?divider(24,y+12,box.w-48):'');
    }).join(''));
}

function breakdown(data) {
  const repos=data.repos.filter(r=>r.language);
  return Object.entries(Object.groupBy(repos,r=>r.language))
    .map(([name,rows])=>({name,total:rows.length,share:rows.length/repos.length}))
    .sort((a,b)=>b.total-a.total);
}

export function languages(m,b,data) {
  const rows=breakdown(data).slice(0,3).map(({name,total},i)=>{
    const y=77+i*35;
    return text(36,y,name,{size:17,weight:600})
      +text(285,y,total+' repos',{size:14,anchor:'end'})
      +circle(308,y-6,8,{fill:m.spectrum,stroke:c.pearl});
  });
  return glassCard(m,b,heading(m,'Languages','language')+rows.join(''));
}

export function summary(m,b,data) {
  return glassCard(m,b,heading(m,'GitHub analytics','github')
    +stats(data).slice(0,3).map(([symbol,value],i)=>{
      const x=(i+.5)*b.w/3;
      return icon(symbol,x-12,59,24,c.pearl)
        +text(x,101,['Repos','Contributions','Stars'][i],{size:13,anchor:'middle'})
        +text(x,137,value,{size:24,weight:700,anchor:'middle',class:'figure'})
        +(i?path('M'+(x-b.w/6)+' 80v48',{stroke:c.rim}):'');
    }).join(''));
}

export function distribution(m,b,data) {
  const rows=breakdown(data);
  const colors=[c.cyan,c.pink,c.violet,'#FFD748','#13B6DD',c.lavender];
  let start=0;
  const chart=rows.slice(0,6).map(({name,share},i)=>{
    const x=94+(i%2)*116;
    const y=81+Math.floor(i/2)*29;
    const arc=circle(54,104,29,{fill:'none',stroke:colors[i],'stroke-width':12,
      pathLength:100,'stroke-dasharray':(share*100)+' 100','stroke-dashoffset':-start});
    start+=share*100;
    return group(arc,{class:'node-light',style:'animation-delay:-'+i+'s'})+circle(x,y-4,5,{fill:colors[i]})
      +text(x+10,y,trim(name,10),{size:11})+text(x+104,y,(share*100).toFixed(1)+'%',{size:11,anchor:'end'});
  }).join('');
  return glassCard(m,b,heading(m,'Top languages','layers')
    +circle(54,104,29,{fill:'none',stroke:c.rim,'stroke-width':12})+icon('code',43,93,22)+group(chart));
}

export function calendar(m,b,data) {
  const days=data.days.slice(-168);
  const offset=new Date(days[0].date).getUTCDay();
  const peak=Math.max(...days.map(d=>d.count),1);
  const cells=days.map(({date,count},i)=>{
    const col=Math.floor((i+offset)/7);
    const row=(i+offset)%7;
    const x=42+col*11.4;
    const y=75+row*11;
    const label=new Date(date).toLocaleString('en-US',{month:'short',timeZone:'UTC'});
    return rect(x.toFixed(1),y,9.3,9.3,1.4,{fill:count?'#18F67C':'#073E3B',opacity:count?.35+.65*Math.sqrt(count/peak):1})
      +(date.endsWith('-01')&&col<24?text(x,65,label,{size:11}):'');
  }).join('');
  return glassCard(m,b,heading(m,'Contributions','activity')+cells+
    ['Mon','Wed','Fri'].map((label,i)=>text(13,94+i*22,label,{size:10})).join(''));
}
