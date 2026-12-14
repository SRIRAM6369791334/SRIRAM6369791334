import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {checkSvg,checkProfile} from '../src/check.mjs';
import {validate} from '../src/data.mjs';
import {compose,pages} from '../src/layout.mjs';
const read = path=>readFileSync(path,'utf8').replaceAll('\r\n','\n');
const profile = JSON.parse(read('config/profile.json'));
checkProfile(profile);
const data = validate(JSON.parse(read('config/public.json')),profile.account);
const md = read('README.md');
const layouts = [compose(profile,data,false),compose(profile,data,true)];
for (const [index,assets] of layouts.entries()) {
  for (const [id,expected] of Object.entries(assets)) {
    const file = './assets/generated/'+id+(index?'-compact':'')+'.svg';
    assert(md.includes('/main/'+file.slice(2)+'?v='));
    const svg = read(file);
    checkSvg(svg);
    assert(svg===expected,'Stale '+file);
  }
}
const {readme,preview} = pages(profile,data,...layouts);
assert(md===readme && preview===read('preview/index.html'));
console.log('Both layouts match the validated data, README and preview.');
