"""Run with python3 tests/u00.py using Playwright and Chromium."""
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which

from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Content-Security-Policy",
                         "default-src 'self' data: blob:; connect-src 'self'; "
                         "style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'")
        self.send_header("Cache-Control", "max-age=1800")
        super().end_headers()

    def send_error(self, code, *args):
        print("HTTP", code, self.path, flush=True)
        super().send_error(code, *args)

    def log_message(self, *args):
        pass


def check(browser, url, width, height):
    errors = []
    context = browser.new_context(viewport=dict(width=width, height=height),
                                  service_workers="block")

    def inspect(request):
        if not request.url.startswith((url + "dev/", "data:", "blob:", "https://fonts.googleapis.com/css2?")):
            errors.append(request.url)

    context.on("request", inspect)
    page = context.new_page()
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" and
            "fonts.googleapis.com" not in msg.text and "favicon.ico" not in msg.text else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.add_init_script("""
        for (const key of ['gh-mg2','gh-sect2','gh-pin','gh-soff'])
            if (!(key in localStorage)) localStorage.setItem(key,'sentinel');
    """)
    page.goto(url + "dev/?test=1")
    assert not errors, errors[:6]
    assert page.evaluate("window.__t.GH_DEV()")
    print("U05",page.evaluate(Path(__file__).with_name("looks.js").read_text()),flush=True)
    assets = page.evaluate("window.__t.assetAudit()")
    import json
    Path("/tmp/gangho-audit.json").write_text(json.dumps(assets,ensure_ascii=False))
    assert page.evaluate("""async () => {
      const paths=new Set(window.__t.assetAudit().map(r=>r[4]).filter(p=>p&&p!=='Canvas'));
      for(const path of paths){const im=new Image();im.src=path;await im.decode();if(!im.naturalWidth)return false}
      return true;
    }""")
    page.evaluate("""() => {
        const {DISC,store}=window.__t;
        store.set('gh-scroll','12000');
        window.__t.MG.load().frag.moon=3;window.__t.MG.save();
        DISC.load().frag.iyc=17;
        DISC.save();
        store.set('gh-probe','1');
        store.del('gh-probe');
    }""")
    assert page.evaluate("JSON.parse(localStorage['ghdev-mg2']).frag.iyc") == 17
    page.reload()
    page.wait_for_timeout(1500)
    assert page.evaluate("!window.__t.DISC.load().frag.iyc && !window.__t.MG.load().frag.moon")
    assert page.evaluate("Number(window.__t.store.get('gh-scroll'))") == 12020
    page.reload()
    assert page.evaluate("window.__t.DISC.load() && Number(window.__t.store.get('gh-scroll'))") == 12020
    for case in sorted(Path(__file__).parent.glob("u[0-9][0-9].js")):
        page.evaluate(case.read_text())
    page.reload()
    assert page.evaluate("""() => {const t=window.__t,q=t.DISC.load().list.find(q=>q.lv===50);return q.lv===50 && t.jl(q).gn===18 && t.talents(q)[0]==="sword2" && q.pt===1}""")
    assert page.evaluate("window.__t.DISC.own('dwg3')")
    assert page.evaluate("window.__t.DISC.load().list[0].inherited === 'iron'")
    assert page.evaluate("window.__t.DISC.load().list[0].qi.years===60")
    assert page.evaluate("window.__t.DISC.load().list.find(q=>q.lv===50).eq.aura==='aura'")
    page.evaluate(Path(__file__).with_name("sect.js").read_text())
    for panel in "main train cave lib inn elix elder bank mine herb quest pyo arm member".split():
        page.evaluate("(k)=>window.__t.uiTest(k)", panel)
        root = "#mwBody" if panel == "member" else "#svBody"
        assert page.locator(root).inner_text().strip(), panel
        assert page.locator(root).evaluate("e=>e.scrollWidth<=e.clientWidth+2"), panel
    personality = page.locator("#mwBody .mwNm .mwPersonality")
    assert personality.is_visible() and personality.inner_text() == page.evaluate("window.__t.DISC.load().list.find(q=>q.lv===50).personality")
    qi = page.locator("#mwBody .mwTop .mwTx > .mwQi")
    assert qi.is_visible() and "자연 상한" not in qi.inner_text() and "경지" in qi.locator(".qiRealm").inner_text()
    assert qi.locator(".qiOrb").inner_text() and "내공 " in qi.locator("b").inner_text()
    page.locator("#mwBody button.mwFace").click(timeout=5000)
    popup = page.locator("#mwM .mwAsk")
    for name in ("장발", "금장 장포"):
        popup.get_by_role("button", name=name, exact=True).click(timeout=5000)
    assert popup.locator(".dlook").evaluate("e=>e.scrollWidth<=e.clientWidth+2")
    popup.get_by_role("button", name="닫기", exact=True).click(timeout=5000)
    page.reload()
    assert page.evaluate("""() => {const q=window.__t.DISC.load().list.find(q=>q.lv===50);return q.look.hairShape==='long' && q.look.robeShape==='trim'}""")
    page.evaluate("window.__t.uiTest('close')")
    page.evaluate("window.__t.startGame()")
    assert page.evaluate("window.__t.P.resist === .2 && window.__t.P.maxHp > 0")
    print("accelerated",page.evaluate(Path(__file__).with_name("integration.js").read_text()),flush=True)
    page.wait_for_timeout(250)
    assert page.evaluate("""['gh-mg2','gh-sect2','gh-pin','gh-soff'].every(
        k=>localStorage[k]==='sentinel') && !('ghdev-probe' in localStorage)
        && Object.keys(localStorage).every(k=>k.startsWith('ghdev-')||localStorage[k]==='sentinel')""")
    assert not errors, errors[:5]
    page.evaluate(Path(__file__).with_name("sect-level5.js").read_text())
    page.evaluate(Path(__file__).with_name("max_buildings.js").read_text())
    page.reload()
    assert page.evaluate("()=>{const s=__t.SECT.load();return s.lv.main===30&&s.lv.inn===30&&!s.lv.lib&&s.ups.length===1}")
    context.close()
    print(width, height, "PASS", flush=True)


if __name__ == "__main__":
    ThreadingHTTPServer.request_queue_size = 128
    handler = partial(Handler, directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as p:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = p.chromium.launch(executable_path=which("chromium"))
        for size in [(1280, 720), (390, 844)]:
            check(browser, f"http://127.0.0.1:{server.server_port}/", *size)
        browser.close()
        server.shutdown()
