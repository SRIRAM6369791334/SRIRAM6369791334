import os,json,urllib.request, pathlib, html
owner=os.environ['GITHUB_REPOSITORY_OWNER']
query='query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{weeks{contributionDays{contributionCount date}}}} repositories(first:12,privacy:PUBLIC,ownerAffiliations:OWNER,orderBy:{field:UPDATED_AT,direction:DESC}){totalCount nodes{name url stargazerCount}}}}'
req=urllib.request.Request('https://api.github.com/graphql',data=json.dumps({'query':query,'variables':{'login':owner}}).encode(),headers={'Authorization':'Bearer '+os.environ['GH_TOKEN'],'Content-Type':'application/json','User-Agent':'profile-graphics'})
with urllib.request.urlopen(req,timeout=30) as response: data=json.load(response)
if data.get('errors'): raise RuntimeError(str(data['errors']))
user=data['data']['user']
weeks=user['contributionsCollection']['contributionCalendar']['weeks']
out=pathlib.Path('assets/generated');out.mkdir(parents=True,exist_ok=True)
for theme,bg,fg in [('dark','#0b1020','#e2e8f0'),('light','#f1f5f9','#172554')]:
    shapes=[]
    for i,w in enumerate(weeks):
        for j,d in enumerate(w['contributionDays']):
            n=d['contributionCount'];x=40+i*15+j*7;y=120+j*13-i*.85;h=min(65,n*3);c='#22d3ee' if n else '#64748b'
            shapes.append(f'<g><title>{d["date"]}: {n} contributions</title><path d="M{x} {y-h}l7 -4 7 4 -7 4z" fill="{c}" opacity="{1 if n else .3}"/><path d="M{x} {y-h}l7 4v{h}l-7 -4z" fill="#0891b2"/><path d="M{x+7} {y-h+4}l7 -4v{h}l-7 4z" fill="#6366f1"/></g>')
    total=sum(d['contributionCount'] for w in weeks for d in w['contributionDays'])
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 940 250"><rect width="940" height="250" rx="16" fill="{bg}"/><text x="24" y="32" font-family="monospace" font-size="17" fill="{fg}">CONTRIBUTION CITY / {total} visible contributions</text>{"".join(shapes)}<text x="24" y="228" font-family="monospace" font-size="12" fill="{fg}">ONE BUILDING PER DAY · HEIGHT = ACTIVITY</text></svg>'
    (out/f'city-{theme}.svg').write_text(svg)
repos=user['repositories']
rows=[]
for i,repo in enumerate(repos['nodes'][:5]):
    rows.append(f'<text x="30" y="{92+i*29}" fill="#e2e8f0" font-family="monospace" font-size="14">{html.escape(repo["name"])} · {repo["stargazerCount"]} stars</text>')
(out/'missions.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 255"><rect width="900" height="255" rx="16" fill="#0b1020"/><text x="30" y="35" fill="#67e8f9" font-family="monospace" font-size="18">PUBLIC MISSION INDEX / {repos["totalCount"]} repositories</text>{"".join(rows)}</svg>')
