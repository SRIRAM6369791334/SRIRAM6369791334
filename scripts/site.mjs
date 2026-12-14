import {copyFileSync,cpSync,existsSync,readFileSync,writeFileSync} from 'node:fs';
import {compose,assetFile} from '../src/layout.mjs';
import {insights} from '../src/insights.mjs';
import {validate} from '../src/data.mjs';
const profile=JSON.parse(readFileSync('config/profile.json'));
const data=validate(JSON.parse(readFileSync('config/public.json')),profile.account);
const photo=existsSync('assets/avatar.jpg');
cpSync('site','dist',{recursive:true});
for (const name of ['three.module.js','three.core.js']) copyFileSync('node_modules/three/build/'+name,'dist/'+name);
copyFileSync('node_modules/three/LICENSE','dist/THREE-LICENSE.txt');
if(photo) copyFileSync('assets/avatar.jpg','dist/avatar.jpg');
for (const compact of [false,true]) {
  const assets=compose(profile,data,compact);
  if (!compact) copyFileSync(assetFile('identity',assets.identity),'dist/identity.svg');
  for (const id of ['city','snake']) {
    const name=id+(compact?'-compact':'');
    copyFileSync(assetFile(name,assets[id]),'dist/'+name+'.svg');
  }
}
writeFileSync('dist/snapshot.js','window.snapshot='+JSON.stringify({profile,data,report:insights(data),photo})+';\n');
