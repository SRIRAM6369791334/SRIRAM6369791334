import assert from 'node:assert/strict';
import {SaxesParser} from 'saxes';

export function checkSvg(source) {
  const ids = new Set();
  const parser = new SaxesParser({xmlns:true});
  parser.on('opentag',node=>{
    assert(!['script','foreignObject','a'].includes(node.local));
    for (const {local,value} of Object.values(node.attributes)) {
      if (node.local==='image' && local==='href') {
        assert(/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/=]+$/.test(value));
      } else assert(!/^on|^href$/i.test(local));
      if (local==='id') {
        assert(!ids.has(value),'Duplicate id '+value);
        ids.add(value);
      }
    }
  });
  parser.write(source).close();
  assert(!/NaN|undefined|Infinity|<!DOCTYPE|@import|url\((?!#)/i.test(source.replace(/data:image\/jpeg;base64,[A-Za-z0-9+/=]+/g,'')));
  for (const [,id] of source.matchAll(/url\(#([^)]+)\)/g)) assert(ids.has(id),'Missing '+id);
  for (const [,name] of source.matchAll(/animation:\s*([\w-]+)/g)) {
    assert(name==='none'||source.includes('@keyframes '+name+' '));
  }
}

export function checkProfile(p) {
  assert(/^[\w-]+$/.test(p.account) && /^[A-Z]{2}$/.test(p.monogram));
  assert(p.skills.length===4 && p.experience.length===3 && p.education.metrics.length===3);
  assert(p.projects.length<=4 && p.projects.every(r=>/^[\w.-]+$/.test(r.repo)));
  assert(p.intro.length===2 && p.training.length<=2 && p.certifications.length<=2);
  assert(p.strengths.length<=3 && p.milestones.length<=4);
  for (const key of ['name','role','signature','location']) assert(typeof p[key]==='string' && p[key].trim());
}
