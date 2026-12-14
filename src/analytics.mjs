import {c, fonts, path, rect, group, typography as text, trim} from './svg.mjs';
import {heading, progressBar, divider} from './components.mjs';
import {glassCard} from './glass.mjs';

export function languages(m, box, data) {
  const known = data.repos.filter(r => r.language);
  const counts = Object.entries(Object.groupBy(known,r => r.language))
    .sort((a,b) => b[1].length - a[1].length).slice(0,4);
  return glassCard(m,box,heading(m,'Languages','language')
    + text(24,78,'Primary language by public repository',{size:13,fill:c.silver})
    + counts.map(([name,rows],i) => {
      const y = 101 + i*21;
      return text(24,y,trim(name,12),{size:13})
        + progressBar(m,128,y-8,box.w-194,6,rows.length/known.length)
        + text(box.w-24,y,rows.length,{anchor:'end',size:13,family:fonts.mono});
    }).join(''));
}

export function activity(m,box,data) {
  const {days} = data;
  const small = box.w < 400;
  const months = Object.entries(Object.groupBy(days,d => d.date.slice(0,7)));
  const values = months.map(([,entries]) => entries.reduce((sum,d) => sum+d.count,0));
  const step = (box.w-44)/months.length;
  const total = days.reduce((sum,d) => sum+d.count,0);
  const chart = months.map(([month],i) => {
    const x = 22 + step*(i+.5);
    const h = Math.round(69*values[i]/Math.max(1,...values));
    const label = new Date(month+'-01').toLocaleString('en-US',{month:'short',timeZone:'UTC'});
    return (h ? rect(x-step*.26,203-h,step*.52,h,3,{fill:m.spectrum}) : '')
      + text(x,194-h,values[i],{size:small?10:14,anchor:'middle'})
      + text(x,222,label,{size:small?10:13,anchor:'middle',fill:c.silver});
  }).join('');
  return glassCard(m,box,heading(m,'GitHub activity','activity')
    + text(24,83,total.toLocaleString('en-US')+' visible contributions',{size:18,weight:600})
    + text(24,104,days[0].date+'  —  '+days.at(-1).date,{family:fonts.mono,size:13,fill:c.silver})
    + chart);
}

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
    return path(`M${x} ${(y-h).toFixed(1)}l8 4v${h}l-8 -4z`,{fill:c.sky})
      + path(`M${x+8} ${(y-h+4).toFixed(1)}l8 -4v${h}l-8 4z`,{fill:h>50?c.lavender:c.violet}) + roof;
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
  return glassCard(m,box,heading(m,'Contribution snake','activity')+cells+snake);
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

