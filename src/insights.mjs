export function insights({days}) {
  let longest = 0;
  let current = 0;
  const months = {};
  for (const {date,count} of days) {
    const key = date.slice(0,7);
    months[key] = (months[key] ?? 0) + count;
    current = count > 0 ? current + 1 : 0;
    longest = Math.max(current,longest);
  }
  return {current,longest,months,total:days.reduce((n,d)=>n+d.count,0)};
}

export function projectRows(data) {
  return data.repos.filter(r=>!r.fork && r.name!==data.account && r.language)
    .slice(0,6);
}

