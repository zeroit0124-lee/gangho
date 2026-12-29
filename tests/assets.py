"""Run from repository root after tests/u00.py. Compare dev with frozen main."""
from pathlib import Path
import json,re,shutil,subprocess
from collections import defaultdict
from PIL import Image
from playwright.sync_api import sync_playwright

def read(path):
    return subprocess.check_output(['git','show','3b0cf17:dev/'+path]).decode()

audit=Path('dev/js/99_test.js').read_text().split('  assetAudit(){')[1].split('  uiTest(k)')[0]
def inline(match):
    src=read(match[1]).replace('get MUG(){','assetAudit(){'+audit+'get MUG(){')
    return '<script>'+src.replace('</script','<\\/script')+'</script>'

html=re.sub('<script src="(js/[^?]+)[^"]*"></script>',inline,read('index.html'))
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which('chromium'))
    page=browser.new_page()
    page.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html') if r.request.resource_type=='document' else r.abort())
    page.add_init_script('window.requestAnimationFrame=()=>0;window.Image=class {set src(v){} };')
    page.goto('http://localhost/dev/?test=1',wait_until='domcontentloaded')
    old={r[0]:r for r in page.evaluate('window.__t.assetAudit()')}
    browser.close()
new={r[0]:r for r in json.loads(Path('/tmp/gangho-audit.json').read_text())}
print(len(old),len(new),old.keys()-new.keys(),new.keys()-old.keys())
out=Path('asset-map')
out.mkdir(exist_ok=True)
refs=defaultdict(list)
for src in [Path('index.html'),Path('dev/index.html'),*sorted(Path('dev/js').glob('*.js'))]:
    for line,s in enumerate(src.read_text().splitlines(),1):
        for m in re.finditer(r'assets/[\w.-]+\.webp',s):
            key=re.search(r"""([\w-]+)['"]?\s*[:=]\s*['"]$""",s[:m.start()])
            ref=f'{src}:{line} '+(key[1] if key else '')
            refs[str((Path('dev') if src.parts[0]=='dev' else Path())/m[0])].append(ref.strip())
sizes={}
with (out/'inventory.md').open('w') as f:
    print('# WebP 원본 전수 조사\n\n직접 문자열 참조 기준. 동적 경로는 별도 확인이 필요하며 참조 미확인 파일도 보존한다.\n\n경로|크기·모드|사용처·키|처리\n---|---|---|---',file=f)
    for root in ['assets','dev/assets']:
        for path in sorted(Path(root).rglob('*.webp')):
            with Image.open(path) as im:
                im.load()
                sizes[str(path)]=f'{im.width}×{im.height} {im.mode}'
            links=refs[str(path)]
            print(path,sizes[str(path)],', '.join(dict.fromkeys(links)) or '직접 참조 미확인','유지' if links else '신규 사용 제외·보존',sep='|',file=f)
with (out/'catalog.md').open('w') as f, (out/'production.md').open('w') as g:
    print('# 개발 도감 비교\n\n경로 기준 dev/. main 3b0cf17과 현재 런타임 비교.\n\n기존 ID·명칭·분류|기존 경로|V2 ID·명칭·분류|표시 키|현재 경로|현재 규격|처리\n---|---|---|---|---|---|---',file=f)
    print('# ChatGPT 제작 대기 목록\n\n아래 파일명은 납품용이며 아직 등록되지 않았다. 무공은 기존 카드 프레임을 참조한다. 별도 이펙트·캐릭터 규격은 [ASSETS](../ASSETS.md) 참조.\n\n파일|도감|분류|규격|현재 대체\n---|---|---|---|---',file=g)
    for k,r in new.items():
        _,n,kind,key,path=r
        prev=old.get(k)
        action='유지' if prev==r else '명칭·분류 또는 연결 수정' if prev else '신규 대기·임시 재사용' if path else '신규 대기·텍스트'
        size=sizes['dev/'+path] if path.startswith('assets/') else '—'
        print(' '.join(prev[:3]) if prev else '—',(prev[4] if prev else '') or '—',' '.join(r[:3]),key,path or '텍스트',size,action,sep='|',file=f)
        if not prev:
            print(k+'.webp',n,kind,'160×160 RGBA' if kind=='item' else '128×128 RGBA',path or '텍스트',sep='|',file=g)
    for k in old.keys()-new.keys():
        print(' '.join(old[k][:3]),old[k][4],'—','—','—','—','사용 제외',sep='|',file=f)
print(len(sizes),'decoded')
