import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {checkSvg,checkProfile} from '../src/check.mjs';
import {validate} from '../src/data.mjs';
import {compose,pages} from '../src/layout.mjs';
import {escapeXml} from '../src/svg.mjs';
const p = JSON.parse(readFileSync('config/profile.json'));
const data = JSON.parse(readFileSync('config/public.json'));

test('reject malformed identity, private repositories and calendar gaps',()=>{
  checkProfile(p);
  assert.throws(()=>checkProfile({...p,account:'../path'}));
  assert.throws(()=>validate({...data,repos:[{...data.repos[0],public:false}]},p.account));
  assert.throws(()=>validate({...data,days:data.days.slice(2)},p.account));
});
test('escape content and reject malformed or unsafe SVG',()=>{
  assert.equal(escapeXml('<&"'), '&lt;&amp;&quot;');
  for (const bad of ['<svg>','<svg><script/></svg>','<svg><g id="a"/><g id="a"/></svg>','<svg fill="url(#absent)"/>']) {
    assert.throws(()=>checkSvg(bad));
  }
});
test('reproducible layouts with complete calendar and local navigation',()=>{
  for (const small of [false,true]) {
    const assets = compose(p,data,small);
    assert.deepEqual(assets,compose(p,data,small));
    Object.values(assets).forEach(checkSvg);
    assert(assets.city.includes('Contribution city'));
    assert(assets.snake.match(/<rect /g).length>=data.days.length);
    assert(assets.snake.includes('prefers-reduced-motion'));
    assert(assets.activity.includes('Recent repositories'));
  }
});
test('removed projects disappear from cards and links',()=>{
  const missing = {...data,repos:data.repos.filter(r=>r.name!==p.projects[0].repo)};
  const assets = compose(p,missing,false);
  assert(!assets.showcase.includes('>'+p.projects[0].name+'<'));
  assert(!pages(p,missing,assets).readme.includes('/'+p.projects[0].repo+'"'));
});

