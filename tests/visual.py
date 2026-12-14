from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

output = Path(sys.argv[1])
output.mkdir(exist_ok=True, parents=True)
with sync_playwright() as driver:
    browser = driver.chromium.launch(channel="msedge")
    page = browser.new_page(reduced_motion="reduce")
    for width in [320,375,390,768,1024]:
        page.set_viewport_size({"width":width,"height":800})
        page.goto(Path("preview/index.html").resolve().as_uri())
        page.locator("summary").first.click()
        page.wait_for_function("Array.from(document.images).every(i=>i.complete && i.naturalWidth>0)")
        assert page.locator("img").count()==8
        assert page.evaluate("document.body.scrollWidth")<=width
        page.screenshot(path=output/f"{width}.png",full_page=True)
    failures = []
    for asset in Path("assets/generated").glob("*.svg"):
        if asset.stem.endswith(("-light","-dark")) or asset.stem=="missions":
            continue
        page.goto(asset.resolve().as_uri())
        issues = page.evaluate("""() => {
          const texts = Array.from(document.querySelectorAll('text'));
          const issues = [];
          for (const [i,t] of texts.entries()) {
            const b=t.getBoundingClientRect();
            const bounds=document.documentElement.getBoundingClientRect();
            if(b.left<bounds.left||b.right>bounds.right||b.bottom>bounds.bottom) issues.push(t.textContent);
            for(const other of texts.slice(0,i)){
              const r=other.getBoundingClientRect();
              if(Math.min(b.right,r.right)-Math.max(b.left,r.left)>2 &&
                 Math.min(b.bottom,r.bottom)-Math.max(b.top,r.top)>2) issues.push([t.textContent,other.textContent]);
            }
          }
          return issues;
        }""")
        if issues:
            failures.append((asset.name, issues))
        assert page.evaluate("document.getAnimations().length")==0
    page.emulate_media(reduced_motion="no-preference")
    page.goto(next(Path("assets/generated").glob("snake-????????????.svg")).resolve().as_uri())
    assert page.evaluate("document.getAnimations().some(a=>a.effect.getTiming().iterations===Infinity)")
    for section in ['identity','profile','activity','city']:
        page.goto(next(Path('assets/generated').glob(section+'-????????????.svg')).resolve().as_uri())
        assert page.evaluate("document.getAnimations().some(a=>a.effect.getTiming().iterations===Infinity)"), section
    browser.close()
    assert not failures, failures
