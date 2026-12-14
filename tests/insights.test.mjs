import test from 'node:test';
import assert from 'node:assert/strict';
import {insights} from '../src/insights.mjs';

test('streaks count consecutive days and reset after a zero',()=>{
  const days=[1,3,4,0,2].map((count,i)=>({date:'2026-12-0'+(i+1),count}));
  assert.deepEqual(insights({days}),{total:10,longest:3,current:1,months:{'2026-12':10}});
  days.at(-1).count=0;
  assert.equal(insights({days}).current,0);
});

