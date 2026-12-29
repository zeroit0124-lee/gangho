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
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.add_init_script("""
        for (const key of ['gh-mg2','gh-sect2','gh-pin','gh-soff'])
            if (!(key in localStorage)) localStorage.setItem(key,'sentinel');
    """)
    page.goto(url + "dev/?test=1")
    assert not errors, errors[:6]
    assert page.evaluate("window.__t.GH_DEV()")
    page.evaluate("""() => {
        const {DISC,store}=window.__t;
        DISC.load().frag.iyc=17;
        DISC.save();
        store.set('gh-probe','1');
        store.del('gh-probe');
    }""")
    assert page.evaluate("JSON.parse(localStorage['ghdev-mg2']).frag.iyc") == 17
    page.reload()
    page.wait_for_timeout(1500)
    assert page.evaluate("window.__t.DISC.load().frag.iyc") == 17
    for case in sorted(Path(__file__).parent.glob("u[0-9][0-9].js")):
        page.evaluate(case.read_text())
    page.reload()
    assert page.evaluate("""() => {const t=window.__t,q=t.DISC.load().list.find(q=>q.lv===50);return q.lv===50 && t.jl(q).gn===18 && t.talents(q)[0]==="sword2" && q.pt===1}""")
    assert page.evaluate("window.__t.DISC.load().list[0].inherited === 'iron'")
    assert page.evaluate("window.__t.DISC.load().list[0].qi.years===60")
    assert page.evaluate("window.__t.DISC.load().list.find(q=>q.lv===50).eq.aura==='aura'")
    for panel in "main train cave lib inn elix elder bank mine herb quest pyo arm member".split():
        page.evaluate("(k)=>window.__t.uiTest(k)", panel)
        root = "#mwBody" if panel == "member" else "#svBody"
        assert page.locator(root).inner_text().strip(), panel
        assert page.locator(root).evaluate("e=>e.scrollWidth<=e.clientWidth+2"), panel
    page.evaluate("window.__t.uiTest('close')")
    page.evaluate("window.__t.startGame()")
    assert page.evaluate("window.__t.P.resist === .2 && window.__t.P.maxHp > 0")
    assert page.evaluate("""['gh-mg2','gh-sect2','gh-pin','gh-soff'].every(
        k=>localStorage[k]==='sentinel') && !('ghdev-probe' in localStorage)
        && Object.keys(localStorage).every(k=>k.startsWith('ghdev-')||localStorage[k]==='sentinel')""")
    assert not errors, errors[:5]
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
