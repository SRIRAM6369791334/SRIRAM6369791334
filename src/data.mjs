import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';

const validName = /^[\w.-]{1,100}$/;
const count = n => Number.isSafeInteger(n) && n >= 0;

export function validate(data, account) {
  assert.equal(data.account, account);
  if (data.updated) assert(Number.isFinite(Date.parse(data.updated)));
  for (const key of ['followers','commits','previous']) {
    if (data[key] !== undefined) assert(count(data[key]));
  }
  assert(data.days.length >= 365 && data.days.length <= 367);
  data.days.forEach(({date, count: n}, i) => {
    assert(/^\d{4}-\d\d-\d\d$/.test(date) && count(n));
    assert.equal(Date.parse(date), Date.parse(data.days[0].date) + i * 86400000);
  });
  assert(data.repos.length && new Set(data.repos.map(r => r.name)).size === data.repos.length);
  for (const repo of data.repos) {
    assert(validName.test(repo.name) && count(repo.stars) && repo.public === true);
    if (repo.forks !== undefined) assert(count(repo.forks));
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
      repos.push({name: row.name, fork: row.fork, forks: row.forks_count, stars: row.stargazers_count, language: row.language ?? '', pushed: row.pushed_at, public: true});
    }
    if (rows.length < 100) break;
  }
  repos.sort((a,b) => b.pushed.localeCompare(a.pushed));
  const extra = {};
  let days;
  if (process.env.GH_TOKEN) {
    const end = new Date().toISOString();
    const from = new Date(Date.parse(end)-364*86400000).toISOString().slice(0,10)+'T00:00:00Z';
    const priorEnd = new Date(Date.parse(from)-1000).toISOString();
    const priorStart = new Date(Date.parse(from)-365*86400000).toISOString();
    const query = `query($login:String!, $from:DateTime!, $end:DateTime!, $priorStart:DateTime!, $priorEnd:DateTime!) {
      user(login:$login) {
        followers { totalCount }
        current:contributionsCollection(from:$from,to:$end) {
          totalCommitContributions
          contributionCalendar { weeks { contributionDays { date count:contributionCount } } }
        }
        prior:contributionsCollection(from:$priorStart,to:$priorEnd) {
          contributionCalendar { totalContributions }
        }
      }
    }`;
    const result = await (await request('https://api.github.com/graphql', {
      method:'POST', headers:{...headers,'Content-Type':'application/json'},
      body:JSON.stringify({query,variables:{login:account,from,end,priorEnd,priorStart}})
    })).json();
    if (result.errors) throw Error(result.errors.map(e=>e.message).join(", "));
    const {current,prior,followers} = result.data.user;
    extra.followers = followers.totalCount;
    extra.commits = current.totalCommitContributions;
    extra.previous = prior.contributionCalendar.totalContributions;
    days = current.contributionCalendar.weeks.flatMap(w => w.contributionDays);
  } else {
    const html = await (await request('https://github.com/users/' + account + '/contributions')).text();
    const counts = new Map([...html.matchAll(/<tool-tip[^>]*for="(contribution-day-component-[^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on/gi)]
      .map(([,id,n]) => [id,n === 'No' ? 0 : Number(n.replaceAll(',',''))]));
    days = [...html.matchAll(/<td[^>]*data-date="([^"]+)"[^>]*id="([^"]+)"[^>]*>/g)]
      .map(([,date,id]) => ({date,count:counts.get(id)})).sort((a,b) => a.date.localeCompare(b.date));
  }
  return validate({account,repos,days,...extra,updated:new Date().toISOString()}, account);
}
