import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';

const validName = /^[\w.-]{1,100}$/;
const count = n => Number.isSafeInteger(n) && n >= 0;

export function validate(data, account) {
  assert.equal(data.account, account);
  assert(data.days.length >= 365 && data.days.length <= 367);
  data.days.forEach(({date, count: n}, i) => {
    assert(/^\d{4}-\d\d-\d\d$/.test(date) && count(n));
    assert.equal(Date.parse(date), Date.parse(data.days[0].date) + i * 86400000);
  });
  assert(data.repos.length && new Set(data.repos.map(r => r.name)).size === data.repos.length);
  for (const repo of data.repos) {
    assert(validName.test(repo.name) && count(repo.stars) && repo.public === true);
    assert(typeof repo.fork === 'boolean');
    assert(typeof repo.language === 'string' && repo.language.length <= 50);
    assert(Number.isFinite(Date.parse(repo.pushed)));
  }
  return data;
}

async function request(url, options = {}) {
  for (let attempt = 0; attempt < 3; attempt++) {
    let response;
    try {
      response = await fetch(url, {...options, signal: AbortSignal.timeout(30000)});
    } catch (error) {
      if (attempt === 2) throw error;
      await delay(1000 * 2 ** attempt);
      continue;
    }
    if (response.ok) return response;
    if (![403,429,500,502,503,504].includes(response.status)) throw Error('GitHub HTTP ' + response.status);
    const wait = Number(response.headers.get('retry-after')) || 2 ** attempt;
    if (wait > 30 || attempt === 2) throw Error(`GitHub HTTP ${response.status}, remaining quota ${response.headers.get('x-ratelimit-remaining')}. Keeping the last snapshot.`);
    await delay(wait * 1000);
  }
}

export async function refresh(account) {
  const headers = process.env.GH_TOKEN ? {Authorization: 'Bearer ' + process.env.GH_TOKEN} : {};
  const repos = [];
  for (let page = 1; ; page++) {
    const response = await request(`https://api.github.com/users/${account}/repos?type=owner&per_page=100&page=${page}`, {headers});
    const rows = await response.json();
    assert(Array.isArray(rows));
    for (const row of rows) {
      assert(row.private === false && row.visibility === 'public' && row.owner.login === account);
      repos.push({name: row.name, fork: row.fork, stars: row.stargazers_count, language: row.language ?? '', pushed: row.pushed_at, public: true});
    }
    if (rows.length < 100) break;
  }
  repos.sort((a,b) => b.pushed.localeCompare(a.pushed));
  let days;
  if (process.env.GH_TOKEN) {
    const query = 'query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{weeks{contributionDays{date count:contributionCount}}}}}}';
    const result = await (await request('https://api.github.com/graphql', {
      method:'POST', headers:{...headers,'Content-Type':'application/json'},
      body:JSON.stringify({query,variables:{login:account}})
    })).json();
    assert(!result.errors);
    days = result.data.user.contributionsCollection.contributionCalendar.weeks.flatMap(w => w.contributionDays);
  } else {
    const html = await (await request('https://github.com/users/' + account + '/contributions')).text();
    const counts = new Map([...html.matchAll(/<tool-tip[^>]*for="(contribution-day-component-[^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on/gi)]
      .map(([,id,n]) => [id,n === 'No' ? 0 : Number(n.replaceAll(',',''))]));
    days = [...html.matchAll(/<td[^>]*data-date="([^"]+)"[^>]*id="([^"]+)"[^>]*>/g)]
      .map(([,date,id]) => ({date,count:counts.get(id)})).sort((a,b) => a.date.localeCompare(b.date));
  }
  return validate({account,repos,days}, account);
}
