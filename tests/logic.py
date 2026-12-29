from playwright.sync_api import sync_playwright
from pathlib import Path
import re,shutil
html=Path('dev/index.html').read_text()
def script(m):
    src=Path('dev',m[1]).read_text()
    return '<script>'+src.replace('</script','<\\/script')+'</script>'
html=re.sub('<script src="(js/[^?]+)[^"]*"></script>',script,html)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'))
 for w,h in [(1280,720),(390,844)]:
  page=b.new_page(viewport=dict(width=w,height=h))
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.route("**/*",lambda r:r.fulfill(body=html,content_type="text/html") if r.request.resource_type=="document" else r.abort())
  page.add_init_script("window.requestAnimationFrame=()=>0;window.Image=class {set src(v){} };")
  page.goto('http://localhost/dev/?test=1',wait_until='domcontentloaded')
  assert not errors,errors[:4]
  for case in sorted(Path('tests').glob('u??.js')):
   page.evaluate(case.read_text())
  page.reload(wait_until='domcontentloaded')
  assert page.evaluate('window.__t.DISC.load().list.some(q=>q.lv===50)')
  assert page.evaluate("window.__t.DISC.load().list[0].look.hairShape==='bun'")
  assert not errors,errors[:4]
  print(w,'logic PASS',flush=True)
  page.close()
 b.close()
