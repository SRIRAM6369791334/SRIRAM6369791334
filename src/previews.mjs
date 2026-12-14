import {readFileSync} from 'node:fs';
import {at,rect,svg,typography as text,c,path,group} from './svg.mjs';
import {glassCard,light} from './glass.mjs';
import {orb} from './components.mjs';

const studio = readFileSync('assets/studio-preview.jpg').toString('base64');

function architecture(m,width) {
  const middle=width/2;
  const nodes=[
    ['react','React',middle-121,89],
    ['layers','NestJS',middle,89],
    ['database','MySQL',middle+121,89],
    ['terminal','Redis',middle,183]
  ];
  const route=`M${middle-121} 89h242 M${middle} 89v94`;
  return light(m,middle,110,150,123,true)
    +path(route,{stroke:c.rim,'stroke-width':2})
    +path(route,{stroke:c.cyan,'stroke-width':2,'stroke-dasharray':'10 40',class:'tracer'})
    +nodes.map(([symbol,label,x,y])=>orb(m,symbol,x,y,27)
      +rect(x-39,y+31,78,25,8,{fill:c.navy})
      +text(x,y+49,label,{size:15,weight:600,anchor:'middle'})).join('');
}

export function gallery(m,box,def,hasDashboard) {
  const small=box.w<700;
  const w=small||!hasDashboard?box.w:(box.w-14)/2;
  const h=small?307:352;
  const screen=def('preview-screen','clipPath',{},rect(15,16,w-30,h-106,15));
  const shot=svg('image',{x:15,y:16,width:w-30,height:h-106,'clip-path':screen,
    preserveAspectRatio:hasDashboard?'xMidYMid slice':'xMidYMid meet',href:'data:image/jpeg;base64,'+studio});
  const panel=(x,y,title,caption,graphic)=>glassCard(m,{x,y,w,h},
    rect(14,15,w-28,h-104,16,{fill:c.navy,stroke:m.rim})
    +graphic+text(24,h-54,title,{size:small?21:24,weight:650})
    +text(24,h-26,caption,{size:small?14:16,fill:c.silver}));
  const diagram=small?group(architecture(m,w),{transform:'translate(22 -4) scale(.88)'}):architecture(m,w);
  return at(box.x,box.y,panel(0,0,'Interactive portfolio','Three.js  /  WebGL  /  GitHub API',shot)
    +(hasDashboard?panel(small?0:w+14,small?h+14:0,'Glassmorphism Dashboard',
      'Application architecture',diagram):''));
}
