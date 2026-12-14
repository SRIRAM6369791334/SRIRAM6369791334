import {readFileSync,writeFileSync,mkdirSync,renameSync,readdirSync,unlinkSync} from 'node:fs';
import {dirname} from 'node:path';
import {assetFile,compose,pages} from '../src/layout.mjs';
import {refresh,validate} from '../src/data.mjs';
import {checkProfile,checkSvg} from '../src/check.mjs';

const p = JSON.parse(readFileSync('config/profile.json'));
checkProfile(p);
const live = process.argv.includes('--refresh');
const saved = validate(JSON.parse(readFileSync('config/public.json')),p.account);
let data = live ? await refresh(p.account) : saved;
if (live) {
  // Ignore the automation's own push time when checking for new public activity.
  const comparable = snapshot => JSON.stringify({
    ...snapshot, updated:undefined,
    repos:snapshot.repos.map(repo=>repo.name===p.account ? {...repo,pushed:undefined} : repo)
      .sort((a,b)=>a.name.localeCompare(b.name))
  });
  if (comparable(data)===comparable(saved)) data=saved;
}
const wide = compose(p,data,false);
const compact = compose(p,data,true);
const {readme,preview} = pages(p,data,wide,compact);
const files = new Map();
for (const id of Object.keys(wide)) {
  for (const [suffix,svg] of [['',wide[id]],['-compact',compact[id]]]) {
    checkSvg(svg);
    files.set(assetFile(id+suffix,svg),svg);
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
// Retire only old versions of files owned by these section generators.
for (const name of readdirSync('assets/generated')) {
  const base = name.replace(/(?:-compact)?(?:-[a-f0-9]{12})?\.svg$/, '');
  const file = 'assets/generated/'+name;
  if (name.endsWith('.svg') && Object.hasOwn(wide,base) && !files.has(file)) unlinkSync(file);
}
console.log('Rendered and checked',Object.keys(wide).length,'sections in two layouts.');
