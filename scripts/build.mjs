import {readFileSync,writeFileSync,mkdirSync,renameSync} from 'node:fs';
import {dirname} from 'node:path';
import {compose,pages} from '../src/layout.mjs';
import {refresh,validate} from '../src/data.mjs';
import {checkProfile,checkSvg} from '../src/check.mjs';

const p = JSON.parse(readFileSync('config/profile.json'));
checkProfile(p);
const live = process.argv.includes('--refresh');
const data = live ? await refresh(p.account) : validate(JSON.parse(readFileSync('config/public.json')),p.account);
const wide = compose(p,data,false);
const compact = compose(p,data,true);
const {readme,preview} = pages(p,data,wide,compact);
const files = new Map();
for (const id of Object.keys(wide)) {
  for (const [suffix,svg] of [['',wide[id]],['-compact',compact[id]]]) {
    checkSvg(svg);
    files.set('assets/generated/'+id+suffix+'.svg',svg);
  }
}
files.set('README.md',readme);
files.set('preview/index.html',preview);
if (live) files.set('config/public.json',JSON.stringify(data,null,2)+'\n');
for (const [path,source] of files) {
  mkdirSync(dirname(path),{recursive:true});
  writeFileSync(path+'.tmp',source);
  renameSync(path+'.tmp',path);
}
console.log('Rendered and checked',Object.keys(wide).length,'sections in two layouts.');
